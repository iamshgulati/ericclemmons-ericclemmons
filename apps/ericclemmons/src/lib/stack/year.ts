// The year, top to bottom. Captions are quoted from the linked posts.
export type Moment = {
  /** File in /public/2026, without extension. Omit for a type-only slab. */
  img?: string
  video?: boolean
  /** Screenshots shouldn't be cropped hard; photos can be. */
  fit?: boolean
  /** Type-only slab: each line is stretched to fill it. */
  lines?: string[]
  date?: string
  text: string
  alt?: string
  href?: string
}
export type Layer = {
  word: string
  name: string
  edge: 'flat' | 'frill' | 'arc' | 'crinkle' | 'drip' | 'rough' | 'blob' | 'wave'
  color: string
  ink: string
  caption: string
  /** Resting thickness, and how far it sticks out of the burger. */
  thick: number
  wide: number
  moments: Moment[]
}
const x = (id: string) => `https://x.com/ericclemmons/status/${id}`

export const layers: Layer[] = [
  { word: 'ERIC’S', name: 'Top bun', edge: 'flat', color: '#E39A3B', ink: '#6E340A', caption: '#3D1C04', thick: 2.5, wide: 1, moments: [] },
  {
    word: 'JANUARY', name: 'Lettuce', edge: 'frill', color: '#86C232', ink: '#1C5A22', caption: '#0E3212', thick: 0.9, wide: 1.09,
    moments: [
      { img: 'jan-joining', fit: true, date: 'Jan 5', text: 'I’m joining @Cloudflare Jan 20th here in Austin!', alt: 'Orange card reading: I’ve joined Cloudflare to help build a better internet', href: x('2008239725950497206') },
      { img: 'jan-briefing', fit: true, date: 'Jan 6', text: 'Still refining my /today command', alt: 'A daily briefing whose top priority is: first official workday at Cloudflare', href: x('2008598928162500664') },
      { img: 'jan-effect', fit: true, date: 'Jan 12', text: '“Effect seems to add a lot of complexity for what it’s solving 🤔” … “I get it now 😅”', alt: 'Kit Langton’s visual introduction to Effect', href: x('2010771287715578172') },
    ],
  },
  {
    word: 'FEBRUARY', name: 'Tomato', edge: 'arc', color: '#D93A22', ink: '#FFC9AC', caption: '#FFFFFF', thick: 0.95, wide: 1,
    moments: [
      { img: 'feb-sandbox', fit: true, date: 'Feb 2', text: 'Side quest complete ✅ opencode + ghostty in a Cloudflare Sandbox', alt: 'The opencode terminal running in a browser', href: x('2018550404586590451') },
      { img: 'feb-burger', date: 'Feb 9', text: 'My brain said burger.', alt: 'A burger in hand over a red tray of fries', href: x('2021025780726366306') },
      { img: 'feb-apps', fit: true, date: 'Feb 28', text: 'I was ecstatic when I got 2 macOS apps built today!', alt: 'Setup window for Aside, a dictation app', href: x('2027846328668327999') },
    ],
  },
  {
    word: 'MARCH', name: 'Pickle', edge: 'crinkle', color: '#55701B', ink: '#CFE070', caption: '#FFFFFF', thick: 0.9, wide: 0.94,
    moments: [
      { img: 'mar-aside', video: true, fit: true, date: 'Mar 8', text: 'Slop-forked superwhisper so I could have fire-and-forget prompts throughout my day.', alt: 'Eric demoing voice prompts', href: x('2030833315347833147') },
      { lines: ['JS fatigue', 'is dead'], date: 'Mar 13', text: 'JavaScript Fatigue is officially dead 🪦', href: x('2032598874200666375') },
      { img: 'mar-lagoon', date: 'Mar 15', text: 'Finally, some hobby time during nap time', alt: 'A laptop on a lounger beside a pool', href: x('2033300636914061822') },
      { img: 'mar-orange', fit: true, date: 'Mar 22', text: 'Had a time with Cloudflare Agents + Workflows and TanStack DB on the drive home.', alt: 'Orange Deploy, a deployment dashboard', href: x('2035893924800164203') },
      { img: 'mar-dynamic', video: true, fit: true, date: 'Mar 29', text: 'Finally got around to messing with Dynamic Workers!', alt: 'A grid of users flipping between service versions', href: x('2038355788557697135') },
    ],
  },
  {
    word: 'APRIL', name: 'Onion', edge: 'arc', color: '#F1DFF0', ink: '#8D2C7B', caption: '#4A1240', thick: 0.88, wide: 0.97,
    moments: [
      { img: 'apr-biscuits', date: 'Apr 5', text: 'Happy buttermilk biscuits day', alt: 'A tall buttermilk biscuit split with red jam', href: x('2040834988786995582') },
      { img: 'apr-coffee', date: 'Apr 13', text: 'Getting caffeinated for agents week 🫡', alt: 'A latte in a black cup on a wooden table', href: x('2043697386518679919') },
      { img: 'apr-recipe0', fit: true, date: 'Apr 26', text: 'Claude, redo this pancake recipe that my mom found 40 years ago', alt: 'A worn, taped-together clipping of a buttermilk pancake recipe', href: x('2048492871473406224') },
      { img: 'apr-recipe', fit: true, date: 'Apr 26', text: 'Claude, redo this pancake recipe that my mom found 40 years ago', alt: 'The same recipe, cleanly typeset', href: x('2048492871473406224') },
      { lines: ['$ git push', 'cloudflare'], date: 'Apr 30', text: 'Couldn’t sleep until I built this tonight 😅', href: x('2049726957839876288') },
      { img: 'apr-push', fit: true, date: 'Apr 30', text: 'Host your git repo with Cloudflare Artifacts', alt: 'Terminal output of a git push that installs, tests and deploys', href: x('2049726957839876288') },
    ],
  },
  {
    word: 'MAY', name: 'Cheese', edge: 'drip', color: '#FFBC1F', ink: '#C23E0A', caption: '#4A1C02', thick: 0.9, wide: 1.07,
    moments: [
      { img: 'may-loading', video: true, fit: true, date: 'May 14', text: '<LoadingButton /> No isLoading. No useState in parents.', alt: 'Eric demoing a button that yields its own loading states', href: x('2055085109573734784') },
      { lines: ['191,674', 'views'], date: 'May 14', text: 'yield your onClick handler.', href: x('2055085109573734784') },
      { img: 'may-latte', date: 'May 20', text: 'I may not have taste in software,', alt: 'A latte with a leaf poured into it', href: x('2057102906298368091') },
      { img: 'may-sandwich', date: 'May 20', text: 'but I enjoy the taste of these more 😋', alt: 'A biscuit stacked with sausage, egg and cheese', href: x('2057102906298368091') },
      { img: 'may-pizza', date: 'May 24', text: 'Minced garlic base. Mozzarella + fontina mix. Broccolini tossed w sesame oil/chili flake', alt: 'Homemade white pizza covered in broccolini', href: x('2058570164887523795') },
    ],
  },
  {
    word: 'JUNE', name: 'Patty', edge: 'rough', color: '#5A2A1B', ink: '#EFA56B', caption: '#FFFFFF', thick: 1.35, wide: 1.03,
    moments: [
      { img: 'jun-coaster', date: 'Jun 6, Dollywood', text: 'Dollywood win. 🥇 Son’s phone fell on a ride. Employees found it after park closed.', alt: 'A lost phone located under a Dollywood roller coaster', href: x('2063449498639044954') },
      { img: 'jun-playbill', date: 'Jun 11, New York', text: 'Book of Mormon 🎭', alt: 'A Playbill held up at the Eugene O’Neill Theatre in New York', href: x('2065202363757900170') },
      { img: 'jun-us', date: 'Jun 11, New York', text: '🙌😇', alt: 'Eric and company under the theatre lights', href: x('2065202363757900170') },
      { img: 'jun-stage', date: 'Jun 11, New York', text: 'Worth the trip 🤩', alt: 'The Book of Mormon cast at curtain call', href: x('2065262197970714627') },
      { img: 'jun-hitl', video: true, date: 'Jun 18', text: 'My take on visualizing HITL Cloudflare Workflows 🕹️', alt: 'A road-crossing game where each lane is a workflow step', href: x('2067802077842043329') },
      { img: 'jun-burgers', date: 'Jun 20', text: 'Lunch turned into dinner because I forgot how long homemade shoestring fries take', alt: 'Two burgers and fries on a striped cloth', href: x('2068455457501462990') },
      { lines: ['4,669', 'miles'], date: 'Jul 4', text: 'Dang, I drove a ways last month', href: x('2073472222715408811') },
    ],
  },
  {
    word: 'JULY', name: 'Sauce', edge: 'blob', color: '#F79C7C', ink: '#A1241C', caption: '#4C0C08', thick: 0.9, wide: 1,
    moments: [
      { img: 'jul-metrics', fit: true, date: 'Jul 19', text: 'Before, Workers Static Assets didn’t show metrics. Now, they do.', alt: 'Request metrics in the Cloudflare dashboard', href: x('2079055679302586766') },
      { img: 'jul-cooktop', date: 'Jul 22', text: 'Five years with a single turntable sucked', alt: 'A new battery-powered induction cooktop', href: x('2080101724807717111') },
      { lines: ['favorite', 'week', '…so far!'], date: 'Jul 24', text: 'This has been my favorite week to work at Cloudflare.', href: x('2080774223069331480') },
      { img: 'jul-keys', date: 'Jul 24', text: 'Oh no. Too many options. 😳', alt: 'Loose keycaps beside a small keyboard', href: x('2080768855605973134') },
      { img: 'jul-pancakes', date: 'Jul 25', text: 'Pancakes 🥞,', alt: 'Four pancakes on a griddle', href: x('2081118715383316559') },
      { img: 'jul-smash', date: 'Jul 25', text: 'Oklahoma-style smash burger 🍔,', alt: 'A smash burger dripping with onions and cheese', href: x('2081118715383316559') },
      { img: 'jul-martini', date: 'Jul 25', text: 'and then relaxing with an espresso martini 🍸', alt: 'An espresso martini on the counter', href: x('2081118715383316559') },
      { img: 'jul-animal', date: 'Jul 28', text: 'Animal style (at home)', alt: 'A burger beside fries covered in cheese and onions', href: x('2082324914963394985') },
    ],
  },
  {
    word: 'AUGUST', name: 'More lettuce', edge: 'frill', color: '#BEDD5E', ink: '#2E6A2B', caption: '#16380F', thick: 0.88, wide: 1.08,
    moments: [
      { lines: ['shipped', 'build', 'skipping'], date: 'Aug 12', text: 'Workers Builds changelog', href: 'https://github.com/cloudflare/cloudflare-docs/pull/32675' },
      { img: 'aug-latte', date: 'Aug 22', text: 'Gave up on swans with oat milk 😥', alt: 'A latte with a tulip poured into it', href: x('2091292818497065206') },
      { img: 'aug-adr', fit: true, date: 'Aug 25', text: 'ADRs solved my agent’s codebase memory problem', alt: 'An architecture decision record template', href: x('2092295929365701071') },
      { lines: ['this is', 'enough.'], date: 'Aug 28', text: 'Life is really, really good right now.', href: x('2093517635182817708') },
    ],
  },
  {
    word: 'SEPTEMBER', name: 'Bacon', edge: 'wave', color: '#A92E2B', ink: '#FFC2A8', caption: '#FFFFFF', thick: 0.9, wide: 1.1,
    moments: [
      { img: 'sep-cheesecake', date: 'Sep 6', text: 'Astra just 1-shot this biscoff crusted strawberry cheesecake. is this agi', alt: 'Two slices of strawberry cheesecake', href: x('2096649022219923577') },
      { img: 'sep-chicken', date: 'Sep 7', text: 'Chik fil a on Sunday', alt: 'A homemade fried chicken sandwich with waffle fries', href: x('2097061397515341832') },
      { img: 'sep-burger', date: 'Sep 9', text: 'Dang it I did it again. Is stress cooking a thing?', alt: 'A burger and waffle fries', href: x('2097848665431806096') },
      { img: 'sep-parm', date: 'Sep 13', text: 'Homemade chicken parm with salsa Verda and bow tie Alfredo (ran out of fettucine)', alt: 'Chicken parmesan with bow tie pasta', href: x('2099286459874230290') },
      { img: 'sep-lego', video: true, date: 'Sep 21', text: 'I just wanted to use a 🍾 sound effect.', alt: 'The LEGO name on ericclemmons.com being smashed apart', href: x('2102204249585467554') },
    ],
  },
  {
    word: 'OCTOBER', name: 'Cheddar', edge: 'drip', color: '#F6821F', ink: '#6A1C00', caption: '#381000', thick: 0.9, wide: 1.06,
    moments: [
      { img: 'sep-badge', fit: true, date: 'Announced Sep 11', text: 'I’m speaking at @Cloudflare Connect 2026! “Building Cloudflare on Cloudflare”', alt: 'Eric’s speaker badge for Cloudflare Connect in San Francisco', href: x('2098416425123643525') },
      { lines: ['first flight', 'in years'], date: 'Oct 19', text: 'First flight in years, heading to Connect', href: x('2112198896898257361') },
      { img: 'oct-connect', fit: true, date: 'Oct 20, San Francisco', text: '@_dylanga and @threepointone photo bombed me in front of the installation!', alt: 'Eric and two colleagues grinning at Cloudflare Connect', href: x('2112658931273343445') },
    ],
  },
  {
    word: 'NOVEMBER', name: 'Second patty', edge: 'rough', color: '#43201A', ink: '#F2B480', caption: '#FFFFFF', thick: 1.35, wide: 1.02,
    moments: [
      { lines: ['I was', 'wrong.'], date: 'Nov 19', text: 'I deleted all ADRs from our codebase.', href: x('2123466481057038439') },
      { lines: ['543', 'warnings'], date: 'Nov 20', text: 'The other day I turned on the Effect lint rules 😬', href: x('2123836972724568321') },
      { img: 'nov-lint', fit: true, date: 'Nov 20', text: '310 fixed in 2 days (with agents)', alt: 'Lint config with the Effect rules turned on', href: x('2123836972724568321') },
      { img: 'nov-speed', fit: true, date: 'Nov 28', text: 'I’m late to the personal assistant agent fad', alt: 'Home internet speed tests before and after an upgrade', href: x('2126775785243754910') },
    ],
  },
  {
    word: 'DECEMBER', name: 'Second tomato', edge: 'arc', color: '#E0432B', ink: '#FFE2A8', caption: '#FFFFFF', thick: 1, wide: 0.98,
    moments: [
      { img: 'dec-plane', date: 'Dec 6', text: 'Austin 🛫 Philadelphia 🛬 Rome 🚉 Livorno for Effect Days', alt: 'A plane at the gate', href: x('2129643373216591903') },
      { img: 'dec-window', date: 'Dec 8, Italy', text: 'Thanks @t3dotcodes for making it easy to enjoy breakfast in italy without my laptop', alt: 'The sea through an arched window in Livorno', href: x('2130215263916507338') },
      { img: 'dec-talk', date: 'Dec 10, Livorno', text: 'Effect Machine 👀 🔜', alt: 'A full room at Effect Days watching a talk', href: x('2131068687834661155') },
      { lines: ['olá,', 'Lisbon'], date: 'Dec 12, Lisbon', text: 'Lisbon, I was unfamiliar with your game', href: x('2131872932666200118') },
      { img: 'dec-belem', date: 'Dec 13, Lisbon', text: 'We tried them both', alt: 'A custard tart from Pastéis de Belém in Lisbon', href: x('2132237561368039518') },
      { img: 'dec-manteigaria', date: 'Dec 13, Lisbon', text: 'and all agreed!', alt: 'A custard tart from Manteigaria in Lisbon', href: x('2132237561368039518') },
      { img: 'dec-tesla', fit: true, date: 'Dec 17', text: 'Coast to coast', alt: 'A map of 57 Superchargers visited between California and New York', href: x('2133733707584520250') },
      { img: 'dec-effectci', video: true, fit: true, date: 'Dec 24', text: 'I wanted CI to be continuous, faster, but also smarter in what work it did (or didn’t!) do.', alt: 'Effect CI running checks for an agent', href: 'https://effect-ci-docs.ericclemmons.workers.dev/' },
      { lines: ['4.5×', 'faster', 'CI'], date: 'Dec 24', text: 'than GitHub Actions. Unsurprisingly, it ended up being cheaper, too 🤷', href: x('2136159868973138212') },
    ],
  },
  {
    word: '2026', name: 'Bottom bun', edge: 'flat', color: '#E39A3B', ink: '#6E340A', caption: '#3D1C04', thick: 1.6, wide: 1,
    moments: [
      { lines: ['1,438', 'PRs', 'merged'], text: '1,252 of them on Effect CI', href: 'https://github.com/pulls?q=author%3Aericclemmons+is%3Apr+is%3Amerged+merged%3A2026-01-01..2026-12-31' },
      { lines: ['76', 'charging', 'stops'], text: 'at 57 Superchargers', href: x('2133733707584520250') },
      { lines: ['5', 'burgers'], text: 'that made it to X' },
    ],
  },
]
