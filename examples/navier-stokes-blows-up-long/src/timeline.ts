// Navier–Stokes Blows Up — the long YouTube explainer (EN, landscape, 8 chapters + 7b).
// Narration from script.md v0.3, rows 1-86 in order (62b after 62), verbatim; a long row is split
// into several lines only at sentence boundaries, where its component wants one beat per step.
// Chapters 0, 3, 4, 5, 6 and the closer live on the vortex (VortexCore, ContinuumBreak,
// VortexPush); chapters 1, 2, 7, 7b and 8 on the chalk board and the swarm map.
//
// Two cuts (src/variant.ts): `without` (default) and `with`, identical except chapter 7b
// "Two accounts" (rows 66-73). Both are built for every voice: VIDEOS[lang].with / .without, and
// VIDEOS[lang].main is the one the Node scripts were asked for (VARIANT=with or --with). The TTS
// voices every line of every cut, so one pass serves both.
//
// Component contract (each bespoke component reads `mode` and the scene's beats, one per line):
//   VortexCore     drain (intro) | hook | ideas | skater | stretch | flat | napkin | collapse |
//                  halvings | energy | balance | pages | freeze | unforced | closer
//   SwarmToVortex  cloud (row 17) | settle (row 24)
//   ContinuumBreak all (rows 41-49, one beat per row)
//   VortexPush     push + row 51's Board `residual` overlay (rows 50-53)
//   ChapterTease   row 6 · Board rows 7-15, 54, 56 · SwarmMap rows 16, 18-23 · Ladder rows 57-65
//   TwoAccounts    rows 66-73 (with only) · PrizeBoard rows 75-83 · KeyQuote row 84
import type { Cuts, Scene, Tone } from './types.ts';
import { anim, intro, outro, say, videos, type Spec } from './narrate.ts';
import { withClock } from './anim/VortexCore.state.ts';
import { envVariant, type Variant } from './variant.ts';

const CONFIDENT: Tone = { emotion: 'confident' };
const CURIOUS: Tone = { emotion: 'curious' };
const AMAZED: Tone = { emotion: 'amazed' };
/** The energy scene keeps the length it had when row 36 was longer (461 frames), so no later scene moves. */
const ENERGY_SECONDS = 461 / 30;

/**
 * What the TTS reads where the caption keeps digits or symbols. Applied to every line; a line
 * gets a spoken form only when one of these changes it.
 */
const SPOKEN: [RegExp, string][] = [
  [/Navier–Stokes/g, 'Navier Stokes'],
  [/GPT-6/g, 'GPT six'],
  [/\b88 hours\b/g, 'eighty-eight hours'],
  [/\b2\.7 million\b/g, 'two point seven million'],
  [/\ba 166-page\b/g, 'a hundred and sixty-six page'],
  [/\bthe 166 pages\b/g, 'the hundred and sixty-six pages'],
  [/\b17 hours\b/g, 'seventeen hours'],
  [/\bIn 2000\b/g, 'In two thousand'],
  [/\bIn 2024\b/g, 'In twenty twenty-four'],
];

/** One narration line (EN only): `say` with the spoken form worked out from SPOKEN. */
const s = (at: number, en: string, tone?: Tone): Spec => {
  const spoken = SPOKEN.reduce((t, [re, to]) => t.replace(re, to), en);
  return say(at, en, '', spoken !== en ? { en: spoken } : undefined, tone);
};

/** Chapter 7b, "Two accounts" (rows 66-73): only in the `with` cut. No number on its card. */
const twoAccounts = (): Scene[] => [
  anim('accounts-intro', 'TwoAccounts', { mode: 'intro' }, [s(0.3, "There's a race behind this, too, and two accounts of it.")], {
    chapter: 'Two accounts',
    card: false,
    min: 4,
  }),
  anim('accounts-rumour', 'TwoAccounts', { mode: 'rumour' }, [
    s(0.2, 'Days before, a rumour said Anthropic had solved a major open problem, and a prediction market moved. OpenAI says that rumour is what made it launch its own effort.'),
    s(0.2, 'The rumour was about Alpöge and Buckmaster. Buckmaster says it was a personal collaboration, paid from his own research budget, with no employer involved.'),
  ]),
  anim('accounts-openai', 'TwoAccounts', { mode: 'openai' }, [
    s(0.2, 'OpenAI says it reached out to offer to publish at the same time and to recognise their priority on forced Euler, and that nobody on its side saw their work before it was public.'),
  ]),
  anim('accounts-buckmaster', 'TwoAccounts', { mode: 'buckmaster' }, [
    s(0.2, 'Buckmaster tells it differently. He says he contacted OpenAI first, and was told very little human input had been used, when a whole team had been working on it.'),
    s(10.9, 'He also says one arrangement put to him had him present the result alone, with Alpöge removed as an author because he works at Anthropic. He turned it down.'),
  ]),
  // The script's component column says `openai`; the component draws row 72 in `neutral`.
  anim('accounts-neutral', 'TwoAccounts', { mode: 'neutral' }, [
    s(0.2, 'Sébastien Bubeck calls the allegations circulating about him false, and says he followed academic norms.'),
  ], { min: 7 }),
  anim('accounts-both', 'TwoAccounts', { mode: 'both' }, [
    s(0.2, "Buckmaster is careful: he hasn't seen the proof, and he isn't accusing anyone.", CONFIDENT),
  ], { min: 6 }),
];

const scenesOf = (variant: Variant): Scene[] => [
  // ── 0 · Intro. Cold open: the drain is already spinning on frame 0, the speed gauge climbing.
  // The hook panel holds row 1 alone (a second intro line would caption under the panel); row 2
  // opens the next vortex scene, so the cues of both modes are remapped by one line.
  intro('coldopen', [s(0.1, 'Pull the plug in a bathtub, and the water starts to spin.')], 4, {
    name: 'VortexCore',
    props: { mode: 'drain', cues: { open: 0, speed: 0 } },
  }),
  anim('hook-infinite', 'VortexCore', { mode: 'hook', cues: { tighten: 1, clock: 2, medal: 3 } }, [
    s(0.2, 'The closer it gets to the hole, the faster it goes.'),
    s(0.2, 'In September, a machine proved that a spin like this, pushed just right, can speed up until its speed is infinite.', AMAZED),
    s(0, 'Not after forever. In a finite time, starting from rest, with a smooth push: a force acting on the water, one you get to design.'),
    s(0, 'It settles a million-dollar Millennium Prize problem, as it was written. Some call that a loophole.'),
  ]),
  anim('tease', 'ChapterTease', {}, [
    s(0.2, "Coming up: how ten thousand AIs got there, why it's a shape you already know, and the strangest part: where it breaks."),
  ], { min: 9 }),

  // ── 1 · The million-dollar question (board)
  anim('newton', 'Board', { mode: 'newton' }, [
    s(0.2, 'The equations are called Navier–Stokes.'),
    s(0, "They're Newton's second law, force equals mass times acceleration, applied to a fluid."),
  ], { chapter: 'The million-dollar question' }),
  anim('continuum', 'Board', { mode: 'continuum' }, [s(0.2, 'But a fluid with no molecules in it, smooth all the way down: every point is just a speed and a direction.')]),
  anim('uses', 'Board', { mode: 'uses' }, [s(0.2, 'That picture designs aircraft, forecasts the weather, and models blood flow.')]),
  anim('leray', 'Board', { mode: 'leray' }, [
    s(0.2, 'And for ninety years, since Jean Leray, nobody knew if a smooth flow could break down, and reach a point where its speed is infinite.'),
  ]),
  anim('smooth', 'Board', { mode: 'smooth' }, [
    s(0.2, '"Smooth" means nothing jumps, nothing has a corner, and nothing shoots off to infinity, however closely you look.'),
  ]),
  anim('prize', 'Board', { mode: 'prize' }, [s(0.2, 'In 2000 it became a Millennium Prize problem, with a million dollars for an answer.')]),
  anim('grid-left', 'Board', { mode: 'grid', part: 'left' }, [
    s(0.2, 'There are four ways to win.'),
    s(0, 'Two of them share one claim: a smooth flow left alone always stays smooth, in open space or in a box.'),
  ]),
  anim('grid-right', 'Board', { mode: 'grid', part: 'right' }, [
    s(0.2, 'The other two flip it, with a push allowed: some flow breaks under a smooth push, again in open space or in a box.'),
    s(0, 'Most people expected that even a smooth push could never break it.'),
  ], { min: 13 }),
  anim('prize-lock', 'Board', { mode: 'prize', lock: true }, [
    s(0.2, 'So, does someone get the million dollars?', CURIOUS),
    s(0.1, 'Not yet. Maybe never. Hold on to that.', CONFIDENT),
  ]),

  // ── 2 · Ten thousand AIs (swarm map)
  anim('model', 'SwarmMap', { mode: 'model' }, [
    s(0.2, 'The proof came from OpenAI.'),
    s(0, 'Not from GPT-6 Astra, the model it had just released, but from an internal one still in training.'),
  ], { chapter: 'Ten thousand AIs' }),
  anim('cloud', 'SwarmToVortex', { mode: 'cloud' }, [
    s(0.2, 'On top of it ran a swarm: about ten thousand AI agents, working for about 88 hours, with a cached copy of the internet and code they could run.'),
  ], { min: 11.4, blendIn: true }),
  anim('groups', 'SwarmMap', { mode: 'groups' }, [
    s(0.2, 'Nobody told the swarm which answer to look for.'),
    s(0, 'Some groups were asked to prove that fluids stay smooth.'),
    s(0, 'Others, that they break.'),
  ], { blendIn: true }),
  anim('euler', 'SwarmMap', { mode: 'euler' }, [
    s(0.2, 'Other groups got a stepping stone, though it would have been big news on its own: the same question without viscosity, the stickiness that slows a fluid down, and with no push at all.'),
  ], { min: 12 }),
  anim('handoff', 'SwarmMap', { mode: 'handoff' }, [
    s(0.2, 'That one fell first: about a hundred agents, in roughly fifty hours.'),
    s(0, 'Its proof was handed to the Navier–Stokes groups as a starting point.'),
  ]),
  anim('courier', 'SwarmMap', { mode: 'courier' }, [
    s(0.2, 'Groups could only talk among themselves.'),
    s(0, "Between them, OpenAI's coding agent acted as the messenger, carrying the best ideas from group to group."),
  ]),
  anim('lean', 'SwarmMap', { mode: 'lean' }, [
    s(0.2, 'The result was a 166-page paper.'),
    s(0, 'GPT-6 Astra then rewrote it in Lean, a language where a program checks every step, so you trust the check, not the AI.'),
    s(0, 'That took 17 hours.'),
  ]),
  anim('notes', 'SwarmMap', { mode: 'notes' }, [
    s(0.2, 'And the 2.7 million messages?', CURIOUS),
    s(0, 'Nobody can read them.'),
    s(0, 'The only part a person sees is the summaries passed between groups.'),
  ], { min: 9.8 }),
  anim('settle', 'SwarmToVortex', { mode: 'settle' }, [s(0.3, "So what did all that find? A shape you've already seen.")], { min: 5 }),

  // ── 3 · The skater in the drain (vortex)
  anim('ideas', 'VortexCore', { mode: 'ideas' }, [
    s(0.2, "It's a vortex: water down a drain, tightening without limit."),
    s(0, 'And it runs on three ideas, all of them old.'),
  ], { chapter: 'The skater in the drain' }),
  anim('skater', 'VortexCore', { mode: 'skater' }, [
    s(0.2, 'One: a skater who pulls in their arms spins faster. Water spiralling inward does the same, which is why it speeds up near the hole.'),
  ]),
  anim('stretch', 'VortexCore', { mode: 'stretch' }, [
    s(0.2, "Two: water can't be squeezed. What flows in has to leave, so it shoots out along the axis, up on one side of a middle plane, and down on the other."),
    s(0, "Three: stretch a spinning tube and it gets thinner, so it spins faster still. The paper's own image is spaghetti."),
  ]),
  anim('flat', 'VortexCore', { mode: 'flat' }, [
    s(0.2, "That stretching is how a flow in three dimensions piles up its spin. A flat flow can't do it, which is why the flat version was settled decades ago."),
  ]),
  anim('napkin', 'VortexCore', { mode: 'napkin' }, [
    s(0.2, 'So far, a picture you could draw on a napkin. The hard part is making it hold all the way to the end.'),
  ]),

  // ── 4 · The balance (vortex)
  anim('collapse', 'VortexCore', { mode: 'collapse' }, [s(0.2, 'Watch the core as the time left runs down.')], { chapter: 'The balance', min: 4 }),
  anim('halvings', 'VortexCore', { mode: 'halvings' }, [
    s(0.2, 'Every time the time left is cut to a quarter, the core gets half as wide. Cut it a hundredfold, and the core is ten times thinner.'),
    s(0, 'Its height shrinks too, but a hair more slowly than its width. And that hair is the whole mechanism.'),
  ]),
  anim('energy', 'VortexCore', { mode: 'energy' }, [
    s(0.2, 'The top speed keeps climbing, with no ceiling.'),
    s(0, "Here's what sounds like a contradiction: the speed has no ceiling, but the energy in the core falls to zero. Less and less water, moving faster and faster.", AMAZED),
  ], { min: ENERGY_SECONDS }),
  anim('balance', 'VortexCore', { mode: 'balance' }, [
    s(0.2, 'Viscosity never gives up. It fights the inflow the whole way down, so the vortex keeps its shape, just smaller.'),
    s(0, "Near the end, every piece of the equation runs off to infinity. They have to cancel almost exactly, so the push that's left stays smooth."),
  ]),
  anim('pages', 'VortexCore', { mode: 'pages' }, [
    s(0.2, "That's what the 166 pages are for."),
    s(0, 'Intuitive to read. Not to prove.', CONFIDENT),
  ], { min: 5 }),
  anim('freeze', 'VortexCore', { mode: 'freeze' }, [
    s(0.2, 'That balance is the part that took the machine. But does the water really get infinitely fast?', CURIOUS),
  ], { min: 5.5 }),

  // ── 5 · Where the fluid stops being a fluid (one ContinuumBreak scene, one beat per row 41-49)
  anim('edge', 'ContinuumBreak', { mode: 'all' }, [
    s(0.2, 'In the equations, yes. In real water, no. And the reason is the best part.', CONFIDENT),
    s(0, 'Remember: the equations treat a fluid as smooth all the way down. Real air and water are made of molecules.'),
    s(0, 'Long before the end, the core is narrower than the distance an air molecule travels before it hits another one.'),
    s(0, "It's moving faster than sound, and the idea that the fluid can't be squeezed is already false."),
    s(0.2, "At that point the smooth picture has nothing left to say. You'd have to follow the molecules one by one."),
    s(0.2, "The equations don't predict an infinitely fast fluid. They predict their own boundary.", CONFIDENT),
    s(0.2, "So does anything change for wings, weather or blood flow? I'd be surprised if it did."),
    s(0, 'Nothing in a wing, a hurricane or an artery supplies that push. And simulations already smooth over anything that small.'),
    s(0.2, "What changes is what we know about the model. It doesn't just get used out of range sometimes. It contains its own exit, and a smooth push can drive it there."),
  ], { chapter: 'Where the fluid stops being a fluid' }),

  // ── 6 · The push. Rows 50-53 in one vortex scene; row 51 (lines 1-3) carries the Board overlay.
  anim('push', 'VortexPush', { mode: 'push', cues: { pulses: 0, smooth: 4, ripple: 7 }, overlayBeats: [1, 2, 3] }, [
    s(0.2, "About that push. It isn't gravity, and it wasn't chosen first."),
    s(0.2, "Here's the honest part."),
    s(0, 'Pick any flow you like, and you can define the push as whatever is needed to make the equations hold.'),
    s(0, 'On its own, that would be cheating.'),
    s(0.3, 'The catch: the push has to stay smooth.'),
    s(0, "For the collapsing vortex on its own, the push you'd need blows up too."),
    s(21.1, "The hard part is finding a flow where it doesn't, right through the moment it breaks."),
    s(0, 'So the paper adds rippling pulses that cancel that runaway part, then removes the errors that are left, layer by layer.'),
  ], { chapter: 'The push' }),
  anim('bubbles', 'Board', { mode: 'bubbles' }, [
    s(0.2, 'So some mathematicians call it a solution to the problem as written.'),
    s(0, 'Others, a loophole in how it was written.'),
    s(0, 'Both are right.', CONFIDENT),
  ]),
  anim('unforced', 'VortexCore', { mode: 'unforced' }, [
    s(0.2, 'The question most people mean, can a sticky fluid that nobody pushes break down, is exactly as open as it was.'),
  ], { min: 6 }),
  anim('griddone', 'Board', { mode: 'griddone' }, [
    s(0.2, 'But the belief most people held, that a smoothly pushed fluid always stays smooth, is now false.', CONFIDENT),
  ], { min: 7 }),

  // ── 7 · The route was opened in Madrid (ladder)
  anim('madrid', 'Ladder', { mode: 'madrid' }, [
    s(0.2, "And the route to it didn't start at OpenAI. It started in Madrid."),
    s(0, 'For years, Diego Córdoba and Luis Martínez-Zoroa built blow-ups like this by hand, while most of the field pointed computers at the problem.'),
  ], { chapter: 'The route was opened in Madrid' }),
  anim('cascade', 'Ladder', { mode: 'cascade' }, [
    s(0.2, 'Their idea: a chain of small flows, each harmless on its own, at smaller and smaller scales, each one pumping up the next.'),
    s(0, 'An infinite cascade.'),
  ]),
  anim('rungs', 'Ladder', { mode: 'rungs', aside: true }, [
    s(0.2, 'In 2024, with Fan Zheng, they made a version with weakened viscosity blow up, under a rough push.'),
    s(0, 'Two gaps were left: the real viscosity, and a smooth push.'),
    s(0.2, 'The day before OpenAI, Levent Alpöge and Tristan Buckmaster published smooth-push blow-ups for three related equations, also checked in Lean.'),
    s(0.2, 'Yes, the same Alpöge who, in November, posted a computer-checked proof of the Riemann hypothesis.'),
  ], { min: 4 }),
  anim('quotes', 'Ladder', { mode: 'quotes' }, [
    s(0.2, 'Buckmaster credits the basic idea to Córdoba and Martínez-Zoroa.'),
    s(0, 'Charles Fefferman, who wrote the official problem, calls them "the heroes of the story".'),
  ], { min: 4 }),
  anim('slop', 'Ladder', { mode: 'slop' }, [
    s(0.2, "Buckmaster also says the AI drafts of his and Alpöge's own papers were the most horrendous he'd ever read."),
    s(0, 'Making them readable took the two weeks before they published.'),
  ]),
  anim('refs', 'Ladder', { mode: 'refs' }, [
    s(0.2, "OpenAI's first version of the paper had sixteen references."),
    s(0, 'None of them was theirs.'),
    s(0.2, 'A day later, the new version had twenty-two, three of them theirs, and a paragraph saying the strategy came from their work.'),
    s(0.2, "The mathematics didn't change overnight. The reference list did."),
    s(0, 'And the announcement most people read still named none of them the next morning.'),
  ], { min: 4 }),

  // ── 7b · Two accounts (with only; titled without a number so later chapters keep theirs)
  ...(variant === 'with' ? twoAccounts() : []),

  // ── 8 · Who gets the million? (prize board)
  anim('glass', 'PrizeBoard', { mode: 'glass' }, [s(0.2, 'So who gets the million dollars?', CURIOUS)], { chapter: 'Who gets the million?', min: 3.5 }),
  anim('rules', 'PrizeBoard', { mode: 'rules' }, [
    s(0.2, "Nobody, for at least two years. The prize needs publication, two years of waiting, and general acceptance by mathematicians. A computer check can't give you that last one."),
  ]),
  anim('noclaim', 'PrizeBoard', { mode: 'glass', from: 'rules' }, [s(0.2, "And OpenAI says it won't claim it.")], { min: 3.5 }),
  anim('four', 'PrizeBoard', { mode: 'four' }, [
    s(0.2, 'The real question is who the field will say solved it, and there are four honest answers.'),
    s(0.2, 'OpenAI, which wrote the full proof and had it checked.'),
    s(0.2, 'Córdoba and Martínez-Zoroa, who chose the route. And choosing the route is the hard part.'),
    s(0.2, 'Alpöge and Buckmaster, who carried that route to a smooth push and published first, on related equations.'),
    s(0.2, 'Or nobody yet, if the real problem is a sticky fluid that nobody pushes.'),
  ]),
  anim('all', 'PrizeBoard', { mode: 'all' }, [
    s(0.2, 'A prize built to name one person is the wrong tool for this. Two people opened the route, two more pushed it, a system nobody outside can inspect wrote the proof, and another model checked it.', CONFIDENT),
  ]),
  anim('standard', 'KeyQuote', {
    text: "Buckmaster's standard is better, and it costs nothing: say it loudly, and keep the history intact.",
    emphasis: ['say it loudly', 'keep the history intact'],
  }, [s(0.2, "Buckmaster's standard is better, and it costs nothing: say it loudly, and keep the history intact.", CONFIDENT)], { min: 7 }),
  anim('closer', 'VortexCore', { mode: 'closer' }, [
    s(0.2, 'And the shape was always there: a skater pulling in their arms, stretched along the spin, balanced on a hair: the height shrinking just a hair more slowly than the width.'),
    s(0.2, 'It took ninety years and a machine to write it down, and about a minute to explain.'),
  ], { min: 4 }),
  // Silent card: badge, address, title and the credit line (SETTINGS.credit); room for the end screen.
  // YouTube end screen: 18 s without narration after the last line (plugin rule, PR #32), in
  // place of the centred credits card the end-screen boxes would cover.
  anim('endscreen', 'VortexCore', { mode: 'endtail' }, [], { min: 18 }),
];

const build = (): Cuts => {
  const without = withClock(scenesOf('without'));
  const withCut = withClock(scenesOf('with'));
  return { main: envVariant() === 'with' ? withCut : without, without, with: withCut };
};

export const VIDEOS = videos(build);
/** The English main cut (the variant the scripts were asked for; `without` by default). */
export const TIMELINE = VIDEOS.en.main;
