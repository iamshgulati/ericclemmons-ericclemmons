import glyphData from './glyphs.json'
import type { Layer, Moment } from './year'

/**
 * One idea, applied twice: whatever you're looking at swells, everything else gets squeezed.
 * Vertically that's the months; horizontally it's the photos pushing a month's letters apart.
 */
type Glyph = { w: number[]; c: number[][][] }
const glyphs = glyphData as unknown as Record<string, Glyph>

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => ((t = clamp(t)), t * t * (3 - 2 * t))

const NODES = 32 // jelly nodes per boundary
const COLS = 240 // samples across a layer's outline
const INTRO = 1
const WORD = 0.9 // beat where a month is only its word
const OUTRO = 1.3
const PLATE = '#A9D3F0'

type Slot = { m: Moment; index: number; media?: HTMLImageElement; ready?: boolean; video?: HTMLVideoElement }
type Token = { letter: string } | { slot: Slot }
type State = Layer & { tokens: Token[]; slots: Slot[]; start: number; end: number }
type Hit = { layer: number; slot?: number; x: number; y: number; w: number; h: number }

export function mount(root: HTMLElement, data: Layer[]) {
  const canvas = root.querySelector('canvas')!
  const ctx = canvas.getContext('2d')!
  const track = root.querySelector<HTMLElement>('[data-track]')!
  const caption = root.querySelector<HTMLElement>('[data-caption]')!
  const capDate = caption.querySelector('time')!
  const capText = caption.querySelector<HTMLElement>('[data-text]')!
  const capLink = caption.querySelector('a')!
  const intro = root.querySelector<HTMLElement>('[data-intro]')!
  const outro = root.querySelector<HTMLElement>('[data-outro]')!
  const calm = matchMedia('(prefers-reduced-motion: reduce)')

  // ---- timeline -----------------------------------------------------------
  let t = INTRO
  const layers: State[] = data.map((l, i) => {
    const slots = l.moments.map((m, index) => ({ m, index }) as Slot)
    const letters = [...l.word]
    const tokens: Token[] = []
    // Spread moments through the gaps between letters
    const at = slots.map((_, j) => Math.round(((j + 0.6) / slots.length) * letters.length))
    for (let k = 0; k <= letters.length; k++) {
      slots.forEach((slot, j) => at[j] === k && tokens.push({ slot }))
      if (letters[k]) tokens.push({ letter: letters[k] })
    }
    const start = i === 0 ? 0 : t
    if (i > 0) t += slots.length + WORD - 0.2
    return { ...l, tokens, slots, start, end: i === 0 ? INTRO : t }
  })
  const LAST = t
  const TOTAL = t + OUTRO
  const N = layers.length
  const stops = [0, ...layers.flatMap((l, i) => (i ? l.slots.map((_, j) => l.start + WORD + j) : [])), TOTAL]

  // ---- size ---------------------------------------------------------------
  let W = 0
  let H = 0
  let unit = 0 // px of scroll per beat
  let narrow = false
  const resize = () => {
    const at = unit ? scrollY / unit : 0
    const dpr = Math.min(devicePixelRatio || 1, 2)
    W = innerWidth
    H = canvas.clientHeight || innerHeight
    narrow = W < 720
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    unit = Math.max(300, H * 0.55)
    track.style.height = `${TOTAL * unit + H}px`
    if (at) scrollTo({ top: at * unit, behavior: 'instant' })
  }

  // ---- media --------------------------------------------------------------
  const load = (i: number) => {
    for (const s of layers[i]?.slots ?? []) {
      if (!s.m.img || s.media) continue
      const img = (s.media = new Image())
      img.src = `/2026/${s.m.img}.webp`
      img.decode().then(() => (s.ready = true), () => {})
      if (s.m.video && !calm.matches) {
        const v = document.createElement('video')
        Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `/2026/${s.m.img}.mp4` })
        s.video = v
      }
    }
  }

  // ---- motion state -------------------------------------------------------
  let p = 0
  let vel = 0
  let born = 0
  let squash = 0
  let squashV = 0
  const wob = Array.from({ length: N + 1 }, () => new Float32Array(NODES))
  const wobV = Array.from({ length: N + 1 }, () => new Float32Array(NODES))
  const landed = new Uint8Array(N)
  const ys = new Float32Array(N + 1)
  const hs = new Float32Array(N)
  const act = new Float32Array(N)
  const pointer = { x: -1, y: -1, dx: 0, dy: 0 }
  let hits: Hit[] = []

  const kick = (b: number, power: number, at = 0.5, spread = 0.5) => {
    for (let n = 0; n < NODES; n++) {
      const d = (n / (NODES - 1) - at) / spread
      wobV[b][n] += power * Math.exp(-d * d * 2.5)
    }
  }

  const jelly = (dt: number) => {
    const drag = Math.exp(-4.2 * dt)
    for (let b = 1; b < N; b++) {
      const y = wob[b]
      const v = wobV[b]
      for (let n = 0; n < NODES; n++) {
        const l = y[Math.max(0, n - 1)]
        const r = y[Math.min(NODES - 1, n + 1)]
        v[n] = (v[n] + ((l + r - 2 * y[n]) * 520 - y[n] * 190) * dt) * drag
      }
      for (let n = 0; n < NODES; n++) y[n] += v[n] * dt
    }
  }

  // ---- outlines -----------------------------------------------------------
  const noise = (i: number) => {
    const s = Math.sin(i * 127.1) * 43758.5453
    return s - Math.floor(s)
  }
  const rough = (v: number) => {
    const i = Math.floor(v)
    return lerp(noise(i), noise(i + 1), smooth(v - i))
  }
  /** How far a layer hangs over the one below it, 0..1, at x px. */
  const hang = (edge: Layer['edge'], px: number, seed: number) => {
    const v = px / (narrow ? 0.62 : 1) + seed * 137
    switch (edge) {
      case 'frill':
        return 0.5 + 0.32 * Math.sin(v / 23) + 0.18 * Math.sin(v / 9.5 + 2 * Math.sin(v / 61))
      case 'crinkle':
        return 0.5 + 0.5 * Math.asin(Math.sin(v / 13)) * 0.64
      case 'arc':
        return 0.25 + 0.3 * Math.sin(v / 170)
      case 'wave':
        return 0.5 + 0.42 * Math.sin(v / 88) + 0.08 * Math.sin(v / 29)
      case 'rough':
        return 0.2 + 0.5 * rough(v / 17) + 0.25 * rough(v / 6)
      case 'drip': {
        const cell = v / 175
        const i = Math.floor(cell)
        const c = 0.3 + 0.4 * noise(i)
        const d = Math.abs(cell - i - c) / (0.15 + 0.1 * noise(i + 9))
        return 0.1 + (0.35 + 0.55 * noise(i + 4)) * smooth(1.25 - d)
      }
      case 'blob':
        return 0.35 + 0.3 * Math.sin(v / 60) + 0.3 * Math.max(0, Math.sin(v / 111 + 1)) ** 3
      default:
        return 0
    }
  }
  const AMP: Record<Layer['edge'], number> = { flat: 0, frill: 26, arc: 14, crinkle: 12, drip: 58, rough: 14, blob: 30, wave: 30 }

  const at = (arr: Float32Array, u: number) => {
    const f = clamp(u) * (arr.length - 1)
    const i = Math.floor(f)
    return i >= arr.length - 1 ? arr[arr.length - 1] : lerp(arr[i], arr[i + 1], f - i)
  }

  // ---- type ---------------------------------------------------------------
  /** Draw one glyph into the cell x..x+w, with top/bottom following the layer. */
  const glyph = (ch: string, x: number, w: number, top: (x: number) => number, bot: (x: number) => number) => {
    const g = glyphs[ch]
    if (!g || w < 0.8) return
    const mid = x + w / 2
    const h = bot(mid) - top(mid)
    if (h < 1.5) return
    const ratio = w / h
    let a = 0
    let b = 1
    let k = 0
    if (ratio >= g.w[0]) k = clamp((ratio - g.w[0]) / (g.w[1] - g.w[0]))
    else {
      b = 2
      k = clamp((g.w[0] - ratio) / (g.w[0] - g.w[2]))
    }
    // Keep crossbars from ballooning when a letter is pulled very tall
    const natural = b === 2 ? lerp(0.2, 0.13, k) : 0.2
    const bar = Math.min(natural, Math.max(w * 0.34, 7) / h)
    const squeeze = (v: number) => {
      const up = v < 0.5
      const d = clamp(up ? v : 1 - v, 0, 0.5)
      const out =
        d < natural
          ? (d / natural) * bar
          : d < 0.5 - natural / 2
            ? bar + ((d - natural) / (0.5 - natural * 1.5)) * (0.5 - bar * 1.5)
            : 0.5 - bar / 2 + ((d - 0.5 + natural / 2) / (natural / 2)) * (bar / 2)
      return up ? out : 1 - out
    }
    for (const contour of g.c) {
      const A = contour[a]
      const B = contour[b]
      for (let i = 0; i < A.length; i += 2) {
        const px = x + lerp(A[i], B[i], k) * w
        const t0 = top(px)
        const py = t0 + squeeze(lerp(A[i + 1], B[i + 1], k)) * (bot(px) - t0)
        if (i) ctx.lineTo(px, py)
        else ctx.moveTo(px, py)
      }
      ctx.closePath()
    }
  }

  /** Text stretched to fill a slab, one line per row. */
  const slab = (lines: string[], x: number, y: number, w: number, h: number, bg: string, fg: string) => {
    ctx.fillStyle = bg
    ctx.fillRect(x, y, w, h)
    if (w < 24) return
    const pad = Math.min(22, w * 0.06)
    const row = (h - pad) / lines.length
    ctx.fillStyle = fg
    ctx.textBaseline = 'alphabetic'
    ctx.font = '900 100px Anybody'
    for (let i = 0; i < lines.length; i++) {
      const m = ctx.measureText(lines[i])
      const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
      ctx.save()
      ctx.translate(x + pad, y + pad + i * row + (row - pad) * (m.actualBoundingBoxAscent / tall))
      ctx.scale((w - pad * 2) / wide, (row - pad) / tall)
      ctx.fillText(lines[i], m.actualBoundingBoxLeft, 0)
      ctx.restore()
    }
  }

  const photo = (s: Slot, x: number, y: number, w: number, h: number, focus: number) => {
    const img = s.ready ? s.media : undefined
    const v = s.video
    if (v) {
      if (focus > 0.5 && v.paused) v.play().catch(() => {})
      if (focus <= 0.05 && !v.paused) v.pause()
    }
    const src = v && focus > 0.05 && v.readyState >= 2 ? v : img
    const iw = src === v && v ? v.videoWidth : (img?.naturalWidth ?? 0)
    const ih = src === v && v ? v.videoHeight : (img?.naturalHeight ?? 0)
    if (!src || !iw) return
    let k = Math.max(w / iw, h / ih)
    // Screenshots stop short of filling the height rather than losing their edges
    if (s.m.fit && focus > 0) k = lerp(k, Math.min(k, w / iw), smooth(focus * 2))
    const dh = Math.min(h, ih * k)
    const dw = Math.min(w, iw * k)
    ctx.drawImage(src, (iw - dw / k) / 2, (ih - dh / k) / 2, dw / k, dh / k, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  }

  // ---- frame --------------------------------------------------------------
  const topE = new Float32Array(COLS + 1)
  const botE = new Float32Array(COLS + 1)
  const typeB = new Float32Array(COLS + 1)
  let focused: { layer: number; slot: number } | null = null
  let preloaded = -1

  const layout = (now: number) => {
    let sum = 0
    let centre = 0
    for (let i = 0; i < N; i++) {
      const l = layers[i]
      const inn = i === 0 ? 0 : smooth((p - l.start + 0.35) / 0.7)
      const out = i === N - 1 ? smooth((p - LAST) / 0.8) : i === 0 ? 1 : smooth((p - l.end + 0.35) / 0.7)
      act[i] = inn * (1 - out)
      sum += act[i]
      centre += act[i] * i
    }
    const open = clamp(sum)
    centre = sum > 0.001 ? centre / sum : 0
    const burger = Math.max(1 - smooth(p / 0.75), smooth((p - LAST - 0.15) / 0.85))

    const share = narrow ? 0.62 : 0.72
    let rest = 0
    let near = 0
    const nw = layers.map((l, i) => {
      rest += l.thick
      const v = l.thick ** 0.6 * (0.3 + 1.5 / (1 + Math.abs(i - centre) ** 1.4)) * (1 - act[i])
      near += v
      return v
    })
    const full = lerp(H, Math.min(H * 0.82, W * 1.28), burger)
    const sq = 1 - clamp(squash, -0.12, 0.3) * burger
    const y0 = lerp(0, (H - full) / 2 + H * 0.005, burger) + full * (1 - sq)
    ys[0] = y0
    for (let i = 0; i < N; i++) {
      hs[i] = full * sq * lerp(layers[i].thick / rest, open ? (act[i] / open) * share + ((1 - share) * nw[i]) / near : 0, open)
      ys[i + 1] = ys[i] + hs[i]
    }

    // Entrance: layers drop in, bottom bun first
    const dy = (i: number) => {
      if (calm.matches || !born) return calm.matches ? 0 : -H * 1.5
      const e = (now - born) / 1000 - (N - 1 - i) * 0.085
      if (e >= 0.36) {
        if (!landed[i]) {
          landed[i] = 1
          squashV += 0.55
          kick(i + 1, 130)
          kick(i, 60)
        }
        return 0
      }
      return e < 0 ? -H * 1.5 : -H * 1.15 * (1 - (e / 0.36) ** 2)
    }
    return { burger, dy, full }
  }

  const draw = (now: number) => {
    const { burger, dy, full } = layout(now)
    ctx.fillStyle = PLATE
    ctx.fillRect(0, 0, W, H)
    hits = []
    const bw = Math.min(W * (narrow ? 0.8 : 0.56), full * 0.98)
    let capX = 0
    let capY = 0
    let capW = 0
    let capOn = 0
    let capLayer: State | null = null
    let capSlot = -1

    for (let i = N - 1; i >= 0; i--) {
      const l = layers[i]
      const up = layers[i - 1]
      const down = layers[i + 1]
      const h = hs[i]
      const off = dy(i)
      if (off < -H * 1.2) continue
      const half = (bw / 2) * l.wide
      const xl = lerp(-8, W / 2 - half, burger)
      const xr = lerp(W + 8, W / 2 + half, burger)
      const width = xr - xl
      const amp = down ? Math.min(AMP[l.edge] * (narrow ? 0.7 : 1), h * 0.42, hs[i + 1] * 0.36) : 0
      const ampUp = up ? Math.min(AMP[up.edge] * (narrow ? 0.7 : 1), hs[i - 1] * 0.42, h * 0.36) : 0
      const limUp = Math.min(h, i ? hs[i - 1] : h) * 0.3
      const limDn = Math.min(h, down ? hs[i + 1] : h) * 0.3
      const rTop = i === 0 ? 0 : i === N - 1 ? h * 0.12 : h * 0.5
      const rBot = i === N - 1 ? h * 0.72 : i === 0 ? h * 0.14 : h * 0.5

      // Type hugs the frills when there's room, and calms down when squeezed
      const follow = smooth((h - 70) / 120)
      // Sample the outline
      const round = (e: number, r: number) => (r <= 0 || e >= r ? 0 : r - Math.sqrt(r * r - (r - e) ** 2))
      for (let c = 0; c <= COLS; c++) {
        const u = c / COLS
        const x = lerp(xl, xr, u)
        const e = Math.min(x - xl, xr - x)
        const dome = i === 0 ? h * (1 - (1 - Math.abs(2 * u - 1) ** 2.5) ** (1 / 2.5)) * burger : round(e, rTop) * burger
        topE[c] = ys[i] + off + clamp(at(wob[i], u), -limUp, limUp) + dome
        const over = hang(l.edge, x, i) * amp
        const base = ys[i + 1] + off + clamp(at(wob[i + 1], u), -limDn, limDn) - round(e, rBot) * burger
        botE[c] = Math.max(topE[c], base + over)
        typeB[c] = base + over * follow
      }

      const outline = (shift: number) => {
        ctx.beginPath()
        for (let c = 0; c <= COLS; c++) ctx.lineTo(lerp(xl, xr, c / COLS), topE[c] - (i && burger < 0.5 ? 1 : 0) + shift)
        for (let c = COLS; c >= 0; c--) ctx.lineTo(lerp(xl, xr, c / COLS), botE[c] + shift)
        ctx.closePath()
      }
      if (i < N - 1) {
        outline(Math.min(6, h * 0.12))
        ctx.fillStyle = 'rgba(40,10,0,.2)'
        ctx.fill()
      }
      outline(0)
      ctx.fillStyle = l.color
      ctx.fill()

      if (i === 0) seeds(xl, xr, h, burger)

      // ---- contents
      const a = act[i]
      const strip = a * (narrow ? 92 : 62)
      const thin = clamp(h / 90)
      const pad = lerp(3, narrow ? 12 : 18, thin)
      const upHang = (x: number) => (up ? lerp(0.85, hang(up.edge, x, i - 1), follow) * ampUp : 0)
      const topAt = (x: number) => at(topE, (x - xl) / width) + upHang(x) + pad * (i === 0 && burger > 0.5 ? 1.3 : 1)
      const botAt = (x: number) => at(typeB, (x - xl) / width) - pad * lerp(0.35, 0.9, follow) - strip
      const inset = lerp(narrow ? 14 : 26, i === 0 ? bw * 0.115 : i === N - 1 ? bw * 0.07 : bw * 0.045, burger)
      const X0 = xl + inset
      const X1 = xr - inset
      const inner = X1 - X0

      const q = p - l.start - WORD
      const qc = Math.min(q, l.slots.length - 1)
      const enter = smooth((q + 0.85) / 0.45) * a
      const midH = botAt(W / 2) - topAt(W / 2)
      const widths = l.slots.map((s) => {
        if (enter < 0.001) return { w: 0, f: 0 }
        const d = Math.abs(qc - s.index)
        const f = smooth(1.3 - 1.75 * d) * enter
        const own = s.ready && s.media ? s.media.naturalWidth / s.media.naturalHeight : 1.4
        const ratio = s.m.lines ? 1.15 : s.m.fit ? own : Math.max(own, 0.82)
        const max = inner * (narrow ? 0.76 : 0.6)
        const big = Math.min(max, midH * ratio)
        const sliver = (narrow ? 5 : 12) + (narrow ? 12 : 54) * clamp(1 - Math.max(0, d - 0.6) / 1.8)
        return { w: lerp(sliver * enter, big, f), f }
      })
      const used = widths.reduce((s, v) => s + v.w, 0)
      const gap = Math.min(lerp(2, narrow ? 5 : 9, thin), (inner * 0.12) / l.tokens.length)
      let natural = 0
      for (const tk of l.tokens) if ('letter' in tk) natural += tk.letter === '’' ? 0.5 : tk.letter === 'I' ? 0.75 : tk.letter === 'M' ? 1.65 : 1.4
      const present = l.tokens.filter((tk) => 'letter' in tk || enter > 0.001).length
      const left = Math.max(inner * 0.08, inner - used - gap * (present - 1))
      const scale = used + left + gap * (present - 1) > inner ? (inner - left - gap * (present - 1)) / used : 1

      hits.push({ layer: i, x: xl, y: ys[i], w: width, h })
      let x = X0
      ctx.fillStyle = l.ink
      ctx.beginPath()
      const later: (() => void)[] = []
      for (const tk of l.tokens) {
        if ('letter' in tk) {
          const n = tk.letter === '’' ? 0.5 : tk.letter === 'I' ? 0.75 : tk.letter === 'M' ? 1.65 : 1.4
          const w = (n / natural) * left
          if (tk.letter === '’') glyph(tk.letter, x + w * 0.15, w * 0.7, topAt, (px) => lerp(topAt(px), botAt(px), 0.36))
          else glyph(tk.letter, x, w, topAt, botAt)
          x += w + gap
        } else if (enter > 0.001) {
          const s = tk.slot
          const w = widths[s.index].w * scale
          const f = widths[s.index].f
          let y0 = -1e9
          let y1 = 1e9
          for (let k = 0; k <= 4; k++) {
            y0 = Math.max(y0, topAt(x + (w * k) / 4))
            y1 = Math.min(y1, botAt(x + (w * k) / 4))
          }
          const px = x
          if (y1 - y0 > 4) {
            later.push(() => {
              if (s.m.lines) slab(s.m.lines, px, y0, w, y1 - y0, l.ink, l.color)
              else photo(s, px, y0, w, y1 - y0, f)
            })
            hits.push({ layer: i, slot: s.index, x: px, y: y0, w, h: y1 - y0 })
          }
          if (f > capOn) {
            capOn = f
            capX = px
            capY = ys[i + 1] - strip
            capW = w
            capLayer = l
            capSlot = s.index
          }
          x += w + gap
        }
      }
      ctx.fill('nonzero')
      later.forEach((f) => f())
    }

    // ---- caption
    const cl = capLayer as State | null
    const li = cl ? layers.indexOf(cl) : -1
    if (cl && capOn > 0.35) {
      if (focused?.layer !== li || focused.slot !== capSlot) {
        focused = { layer: li, slot: capSlot }
        const m = cl.slots[capSlot].m
        capDate.textContent = m.date ?? ''
        capText.textContent = m.text
        capLink.href = m.href ?? '#'
        capLink.hidden = !m.href
        caption.style.color = cl.caption
      }
      const cw = caption.offsetWidth
      const edge = narrow ? 14 : 26
      const cx = clamp(capX + (capW < cw ? (capW - cw) / 2 : 0), edge, Math.max(edge, W - edge - cw))
      caption.style.transform = `translate(${cx.toFixed(1)}px, ${capY.toFixed(1)}px)`
      caption.style.opacity = String(smooth((capOn - 0.45) / 0.4))
      caption.style.visibility = 'visible'
    } else {
      focused = null
      caption.style.visibility = 'hidden'
    }

    intro.style.opacity = String(clamp(1 - p * 4) * (born && (calm.matches || now - born > 1700) ? 1 : 0))
    const o = smooth((p - TOTAL + 0.35) / 0.3)
    outro.style.opacity = String(o)
    outro.inert = o < 0.5

    const cur = Math.max(0, layers.findIndex((l, i) => i > 0 && p < l.end))
    if (cur !== preloaded) {
      preloaded = cur
      for (let i = cur; i <= cur + 2; i++) load(i)
      load(cur - 1)
    }
  }

  const seeds = (xl: number, xr: number, h: number, burger: number) => {
    ctx.fillStyle = '#FFF0C9'
    const n = 34
    for (let k = 0; k < n; k++) {
      const u = 0.07 + 0.86 * ((k + 0.5 + 0.7 * (noise(k + 3) - 0.5)) / n)
      const t0 = at(topE, u)
      const depth = at(botE, u) - t0
      // Only along the crown, so they never sit under the lettering
      const y = t0 + depth * (0.045 + 0.055 * noise(k + 50)) + 3
      const r = clamp(h * 0.02, 2, 5.5)
      ctx.beginPath()
      ctx.ellipse(lerp(xl, xr, u), y, r * 1.7, r * 0.85, (u - 0.5) * 2.2 * burger + (noise(k) - 0.5), 0, 7)
      ctx.fill()
    }
  }

  // ---- loop ---------------------------------------------------------------
  let last = 0
  let raf = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016)
    last = now
    const target = clamp(scrollY / unit, 0, TOTAL)
    if (calm.matches) {
      p = target
      vel = 0
    } else {
      for (let s = 0; s < 2; s++) {
        vel += ((target - p) * 150 - vel * 19) * (dt / 2)
        p += vel * (dt / 2)
      }
      const shove = clamp(vel, -9, 9)
      if (Math.abs(shove) > 0.12)
        for (let b = 1; b < N; b++)
          for (let n = 0; n < NODES; n++) wobV[b][n] += shove * 26 * dt * Math.sin(n * 0.42 + b * 1.7 + now / 260)
      squashV += (-squash * 260 - squashV * 15) * dt
      squash += squashV * dt
      jelly(dt)
    }
    draw(now)
  }

  // ---- input --------------------------------------------------------------
  const go = (beat: number) => scrollTo({ top: beat * unit + 1, behavior: calm.matches ? 'instant' : 'smooth' })
  const find = (x: number, y: number) => {
    let layer: Hit | undefined
    let slot: Hit | undefined
    for (const h of hits)
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        if (h.slot === undefined) layer = h
        else slot = h
      }
    return slot ?? layer
  }
  canvas.addEventListener('pointermove', (e) => {
    const dy = e.clientY - pointer.y
    if (pointer.y >= 0 && !calm.matches && e.pointerType === 'mouse')
      for (let b = 1; b < N; b++) {
        const d = Math.abs(ys[b] - e.clientY)
        if (d < 46) kick(b, clamp(dy, -24, 24) * 7 * (1 - d / 46), e.clientX / W, 0.09)
      }
    pointer.x = e.clientX
    pointer.y = e.clientY
    canvas.style.cursor = find(e.clientX, e.clientY) ? 'pointer' : ''
  })
  canvas.addEventListener('click', (e) => {
    const h = find(e.clientX, e.clientY)
    if (!h) return
    const l = layers[h.layer]
    if (h.slot !== undefined) {
      const m = l.slots[h.slot].m
      if (focused?.layer === h.layer && focused.slot === h.slot) {
        if (m.href) open(m.href, '_blank', 'noopener')
      } else go(l.start + WORD + h.slot)
    } else if (act[h.layer] < 0.5) go(h.layer === 0 ? 0 : l.start + 0.38)
  })
  const step = (dir: 1 | -1) => {
    const now = scrollY / unit
    const next = dir > 0 ? stops.find((s) => s > now + 0.12) : [...stops].reverse().find((s) => s < now - 0.12)
    if (next !== undefined) go(next)
  }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'ArrowRight') step(1)
    else if (e.key === 'ArrowLeft') step(-1)
    else return
    e.preventDefault()
  })
  root.querySelector('[data-open]')?.addEventListener('click', () => step(1))
  root.querySelector('[data-again]')?.addEventListener('click', () => {
    landed.fill(0)
    scrollTo({ top: 0, behavior: 'instant' })
    p = vel = 0
    born = performance.now()
  })
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf)
    if (!document.hidden) raf = requestAnimationFrame(frame)
  })

  resize()
  load(1)
  document.fonts.load('900 100px Anybody').finally(() => {
    p = clamp(scrollY / unit, 0, TOTAL)
    born = performance.now() - (p > 0.3 ? 1e5 : 0)
    if (p > 0.3) landed.fill(1)
    raf = requestAnimationFrame(frame)
  })
}
