# Navier–Stokes Blows Up — long explainer for YouTube (EN) · script v0.4

Article: navier-stokes-blows-up (javieraguilar.ai, EN, published 2026-09-09).
Concept video, landscape 16:9 (1920x1080), ~9-11 min, with YouTube chapters. EN only.
Spine: the approved short (`examples/navier-stokes-blows-up`, v1.2), whose vortex, swarm and
continuum-break scenes are reused. The proof is OpenAI's; first person only where the article
gives its own reading (rows 47, 49).

**Two cuts (author's request, 2026-11-24):** `VARIANT=without` (default) and `VARIANT=with`,
identical except chapter 7b "Two accounts" (rows 66-73), the dispute between OpenAI and
Buckmaster/Alpöge. Everything else, including chapter numbers on screen, is the same; 7b is
titled without a number so the other chapter cards do not shift.

## Premise (approved 2026-11-24)

- **Hook:** the bathtub drain spins faster near the hole; a machine proved that, pushed just
  right, that spin can reach infinite speed. The strangest part is where it breaks.
- **What it is about (cold viewer):** the equations every engineer uses for air and water were
  proved to break, under a designed push; the break happens exactly where the fluid stops being a
  fluid; the shape is one you know; the credit and the prize are messier than the headline.
- **Verdict:** the problem as written is closed, in the negative; the question people mean (a
  fluid left alone) is open; nothing changes for wings or weather; the equations contain their
  own edge. The prize is the wrong tool; keep the history intact.
- **Retention:** prize answered early (row 15: "Not yet. Maybe never."), paid in chapter 8 with
  the twist that the prize is the wrong instrument. Chapter 4 is told as halvings on screen, not
  exponents. Chapter 5 (the edge), the viewer's favourite in the cold read, lands at ~5:00.
- **Must show:** the drain on frame 0 with the speed gauge; the 2x2 of the four ways to win (two
  open, two now done); the swarm split into "stays smooth" and "breaks" groups, the Euler group
  lighting first and its proof passed on, Codex as a courier between groups, the Lean check; the
  skater beside the vortex; spaghetti stretch; the core halving as the clock runs down, speed
  needle leaving the dial while "core energy" falls to zero; threads breaking into bouncing
  molecules; wing, cloud and artery untouched; the push pulses switching off and the vortex
  turning into a "?"; the ladder of rungs with the empty top; the reference list 16 → 22; the
  four candidates for the prize; the closing skater.

## Five fixed names

**the vortex** (never "the whirlpool" or "the swirl" after row 25) · **the push** (the smooth
external force) · **the time left** · **the edge** (where the smooth picture ends) · **the
swarm** (the ~10,000 agents).

## Visual world

Dark stage, brand colours (indigo inflow, violet outflow), as in the short. Chapters 0, 3, 4, 5,
6 and the closer live on the vortex (`VortexCore`, `ContinuumBreak`). Chapters 1, 2, 7, 7b and 8
use a chalk-on-slate "board" stage (as the Riemann long cut) with Codex drawings in the AGILabs
cast style: generic cartoon mathematicians (two at a Madrid blackboard, a pair with a laptop), the
violet robot swarm, a friendly checker machine, a prize medal behind glass, newspapers. Real
people are not drawn as portraits: named people appear as small generic figures with their name
set in code (Córdoba, Martínez-Zoroa; Alpöge, Buckmaster). No author avatar on screen except the
outro (avatar off unless the author asks).

## Chapters (YouTube)

0:00 Intro · 0:40 1 · The million-dollar question · 1:55 2 · Ten thousand AIs · 3:05 3 · The
skater in the drain · 4:00 4 · The balance · 5:05 5 · Where the fluid stops being a fluid · 6:10
6 · The push · 7:00 7 · The route was opened in Madrid · (7:55 Two accounts, `with` only) · 8:05
8 · Who gets the million? (estimated from word counts; recomputed after TTS)

| # | Ch | Narration (EN) | Visual | Component | Source sentence |
|---|---|---|---|---|---|
| 1 | 0 | Pull the plug in a bathtub, and the water starts to spin. | Frame 0: a drain from above, water spiralling in; a small speed gauge beside it starts to climb. Title "Navier–Stokes blows up" over the first ~2.5 s | intro over `VortexCore` (mode `drain`, landscape) | "Anyone who has watched water go down a drain can read the shape of it." |
| 2 | 0 | The closer it gets to the hole, the faster it goes. | Threads near the centre speed up; gauge climbs | `VortexCore` (`drain`) | "it is why the water above a drain speeds up as it approaches the hole" |
| 3 | 0 | In September, a machine proved that a spin like this, pushed just right, can speed up until its speed is infinite. | The threads tighten; the gauge needle flicks to "∞" | `VortexCore` (`hook`) | "OpenAI published a proof that the three-dimensional incompressible Navier–Stokes equations can develop a singularity in finite time: a smooth fluid, starting from rest under a smooth external force, whose speed grows without bound" |
| 4 | 0 | Not after forever. In a finite time, starting from rest, with a smooth push: a force acting on the water, one you get to design. | Corner clock "time left" running down to "t = 1"; soft pulses from the edges | `VortexCore` (`hook`) | "starting from rest under a smooth external force"; "has a maximum speed that goes to infinity as time approaches 1" |
| 5 | 0 | It settles a million-dollar Millennium Prize problem, as it was written. Some call that a loophole. | A prize medal drawn in chalk fades in over the vortex, "as written" underlined | `VortexCore` + overlay | "That is the negative resolution of the Navier–Stokes Millennium Prize problem as Clay wrote it" |
| 6 | 0 | Coming up: how ten thousand AIs got there, why it's a shape you already know, and the strangest part: where it breaks. | Three stops light along a line: swarm dots, skater, threads breaking into dots (blurred, a tease) | bespoke `ChapterTease` | "Five things, none of which fits in a headline" |
| 7 | 1 | The equations are called Navier–Stokes. They're Newton's second law, force equals mass times acceleration, applied to a fluid. | Chapter card "1 · The million-dollar question"; board stage; "F = m a" chalked, then a fluid parcel with an arrow | chapter card + bespoke `Board` (mode `newton`) | "The Navier–Stokes equations are Newton's second law applied to a continuum." |
| 8 | 1 | But a fluid with no molecules in it, smooth all the way down: every point is just a speed and a direction. | A field of small arrows; zooming in shows more arrows, never molecules | `Board` (`continuum`) | "There are no molecules in them; a \"fluid parcel\" is a mathematical point with a velocity" |
| 9 | 1 | That picture designs aircraft, forecasts the weather, and models blood flow. | Wing, cloud and artery icons draw in | `Board` (`uses`) | "Everything they are used for, aircraft design, weather forecasting, blood flow, relies on that continuum picture being good enough." |
| 10 | 1 | And for ninety years, since Jean Leray, nobody knew if a smooth flow could break down, and reach a point where its speed is infinite. | "Leray · 1934" chalked; a question mark over an arrow field | `Board` (`leray`) | "ninety years after Leray"; "Ninety years of not knowing"; "Leray proved in 1934" |
| 11 | 1 | "Smooth" means nothing jumps, nothing has a corner, and nothing shoots off to infinity, however closely you look. | A smooth curve zoomed in stays smooth; a kinked one shows its corner, crossed out | `Board` (`smooth`) | "smooth all the way through the singular time, with all its derivatives" (definition; plain-words gloss) |
| 12 | 1 | In 2000 it became a Millennium Prize problem, with a million dollars for an answer. | "2000 · Clay Mathematics Institute" and the medal | `Board` (`prize`) | "Charles Fefferman, who wrote the official problem statement in 2000"; "the Navier–Stokes Millennium Prize problem as Clay wrote it" |
| 13 | 1 | There are four ways to win. Two of them share one claim: a smooth flow left alone always stays smooth, in open space or in a box. | A 2x2 grid builds: left column "left alone · stays smooth", rows "open space" / "a box" | `Board` (`grid`) | "The official problem is settled if you prove any one of four statements"; A and B: "regularity, every smooth initial state, no force"; rows "whole space ℝ³" / "periodic box" |
| 14 | 1 | The other two flip it, with a push allowed: some flow breaks under a smooth push, again in open space or in a box. Most people expected that even a smooth push could never break it. | Right column "pushed · breaks" splits into the same two rows; a small crowd of chalk figures points at the right column with a ✗ "won't break" | `Board` (`grid`) | "Breakdown: some initial state, some smooth force f"; "\"The forced 3D Navier–Stokes equations are globally regular.\" A conjecture most people held." |
| 15 | 1 | So, does someone get the million dollars? Not yet. Maybe never. Hold on to that. | The medal goes behind glass, a small padlock | `Board` (`prize`) | "Nobody, for at least two years, and possibly nobody at all." |
| 16 | 2 | The proof came from OpenAI. Not from GPT-6 Astra, the model it had just released, but from an internal one still in training. | Chapter card "2 · Ten thousand AIs"; two robot silhouettes: "GPT-6 Astra · released" dimmed, "internal model · still training" lit | chapter card + bespoke `SwarmMap` (mode `model`) | "The proof did not come from GPT-6 Astra, the model OpenAI released five days earlier. It came from an internal model that has been training since 28 August"; "Training is still ongoing." |
| 17 | 2 | On top of it ran a swarm: about ten thousand AI agents, working for about 88 hours, with a cached copy of the internet and code they could run. | The robot dissolves into thousands of dots; labels "~10,000 agents · ~88 h" | `SwarmToVortex` (mode `cloud`, landscape) | "Concurrent agents in the Navier–Stokes group: on the order of 10,000"; "Tools: a cached snapshot of the internet, code execution"; "Wall-clock to the result: about 88 hours" |
| 18 | 2 | Nobody told the swarm which answer to look for. Some groups were asked to prove that fluids stay smooth. Others, that they break. | The dots split into clusters; half tagged "stays smooth", half "breaks". On screen: "2.7 million messages · ~130 billion tokens" | `SwarmMap` (`groups`) | "They split it into groups and prompted each with a different one of the four statements... Nobody bet on a direction."; "Messages exchanged: 2.7 million"; "Output tokens: about 130 billion" |
| 19 | 2 | Other groups got a stepping stone, though it would have been big news on its own: the same question without viscosity, the stickiness that slows a fluid down, and with no push at all. | A separate small cluster, labelled "no viscosity (Euler)" | `SwarmMap` (`euler`) | "they gave separate groups \"easier\" problems, and one of those fell first: the unforced Euler equations, the same question with viscosity removed" |
| 20 | 2 | That one fell first: about a hundred agents, in roughly fifty hours. Its proof was handed to the Navier–Stokes groups as a starting point. | The Euler cluster lights up, "~100 agents · ~50 h"; a glowing sheet travels to every Navier–Stokes cluster, which grow as dots are pulled from elsewhere | `SwarmMap` (`handoff`) | "resolved by about 100 agents in roughly 50 hours. That proof was then fed as a prompt to the Navier–Stokes groups, and agents were pulled off the other Millennium problems to work on it." |
| 21 | 2 | Groups could only talk among themselves. Between them, OpenAI's coding agent acted as the messenger, carrying the best ideas from group to group. | A small courier robot labelled "Codex" hops between clusters carrying notes | `SwarmMap` (`courier`) | "groups could only talk within themselves; cross-pollination between groups was done by Codex, used to consolidate the most useful insights from each group into follow-up prompts" |
| 22 | 2 | The result was a 166-page paper. GPT-6 Astra then rewrote it in Lean, a language where a program checks every step, so you trust the check, not the AI. That took 17 hours. | The swarm condenses into a paper stack "166 pages"; the checker machine stamps a green "✓ Lean"; "17 h · GPT-6 Astra" | `SwarmMap` (`lean`) | "The proof comes as a 166-page paper and a Lean formalization"; "Astra's only role in the story was the last step: it produced the Lean formalization and verification in 17 hours." |
| 23 | 2 | And the 2.7 million messages? Nobody can read them. The only part a person sees is the summaries passed between groups. | The clusters dim; only the courier's notes stay lit | `SwarmMap` (`notes`) | "2.7 million messages is that question at a scale where reading the transcript is not an option, and where the only human-legible layer is the consolidation step." |
| 24 | 2 | So what did all that find? A shape you've already seen. | The dots stream together onto the vortex threads | `SwarmToVortex` (mode `settle`) | "The construction is a vortex" |
| 25 | 3 | It's a vortex: water down a drain, tightening without limit. | Chapter card "3 · The skater in the drain"; the vortex from above | chapter card + `VortexCore` (`drain`) | "The construction is a vortex that spirals inward while stretching along its axis." |
| 26 | 3 | And it runs on three ideas, all of them old. | Three empty slots "1 · 2 · 3" at the side | `VortexCore` + `IdeaList` overlay | "Three ideas, all old" |
| 27 | 3 | One: a skater who pulls in their arms spins faster. Water spiralling inward does the same, which is why it speeds up near the hole. | The skater inset beside the vortex; arm span shrinks in sync with the core; slot 1 "pulled in, spins faster" | `VortexCore` (`skater`) | "Pull it inward and it spins faster. This is the skater pulling in their arms, and it is why the water above a drain speeds up as it approaches the hole." |
| 28 | 3 | Two: water can't be squeezed. What flows in has to leave, so it shoots out along the axis, up on one side of a middle plane, and down on the other. | Side view: violet threads leave up and down; dividing plane drawn; slot 2 "what flows in must flow out" | `VortexCore` (`stretch`) | "What flows in must flow out. The fluid spiralling toward the axis leaves along it, upward on one side of a dividing plane and downward on the other." |
| 29 | 3 | Three: stretch a spinning tube and it gets thinner, so it spins faster still. The paper's own image is spaghetti. | The core pulled long and thin; slot 3 "stretched, spins faster still"; a small chalk fork of spaghetti in the corner | `VortexCore` (`stretch`) | "Stretching a spinning tube along its axis thins it and, by the first point, spins it up."; "The core stretches while it thins; the paper's own image is spaghetti." |
| 30 | 3 | That stretching is how a flow in three dimensions piles up its spin. A flat flow can't do it, which is why the flat version was settled decades ago. | A flat sheet of arrows beside the tube; the sheet cannot stretch; "2D · settled decades ago" | `VortexCore` (`flat`) | "Fluid dynamicists have known since Helmholtz that this is the mechanism by which three-dimensional flows concentrate rotation, and that two-dimensional flows cannot do it, which is why the two-dimensional problem was settled decades ago." |
| 31 | 3 | So far, a picture you could draw on a napkin. The hard part is making it hold all the way to the end. | The three slots stay; the clock appears, "time left" | `VortexCore` (`drain`) | "why the solution is one you can draw on a napkin"; "Intuitive to read; not to prove." |
| 32 | 4 | Watch the core as the time left runs down. | Chapter card "4 · The balance"; side view, clock "time left" | chapter card + `VortexCore` (`collapse`) | "τ = time left before the singularity" |
| 33 | 4 | Every time the time left is cut to a quarter, the core gets half as wide. Cut it a hundredfold, and the core is ten times thinner. | A coin-sized core shrinks towards a pinhead while the clock is cut 1 → ¼ → 1/100 (relative); ghost snapshots at width 1 → ½ → 1/10; label "width ∝ √(time left)" | `VortexCore` (`halvings`) | "the core of the vortex has a radius that shrinks like the square root of the time left" |
| 34 | 4 | Its height shrinks too, but a hair more slowly than its width. And that hair is the whole mechanism. | Two shrinking bars race, width and height, the height a hair behind; small "h < 1/100" | `VortexCore` (`halvings`) | "the core thins faster than it shortens, by an exponent smaller than one hundredth, and that tiny mismatch is the entire mechanism" |
| 35 | 4 | The top speed keeps climbing, with no ceiling. | The gauge needle climbs past the top and leaves the dial | `VortexCore` (`collapse`, gauge) | "a peak speed that grows slightly faster than one over that square root"; "whose speed grows without bound" |
| 36 | 4 | Here's what sounds like a contradiction: the speed has no ceiling, but the energy in the core falls to zero. Less and less water, moving faster and faster. | A second meter "core energy" draining to 0 while the speed needle is off the dial; the core shown as a shrinking drop | `VortexCore` (`collapse`, energy) | "the core's kinetic energy actually decreases to zero as the singularity approaches"; "core energy ∝ τ^(1/2−3h) → 0"; "has bounded kinetic energy throughout" |
| 37 | 4 | Viscosity never gives up. It fights the inflow the whole way down, so the vortex keeps its shape, just smaller. | A soft outward halo (viscosity) pushing against the indigo inflow; the shape stays the same at each snapshot | `VortexCore` (`balance`) | "Viscosity is not overwhelmed in this construction; the radial Reynolds number stays of order one all the way down, so diffusion keeps competing with the inflow and the core evolves as a self-similar shape rather than collapsing." |
| 38 | 4 | Near the end, every piece of the equation runs off to infinity. They have to cancel almost exactly, so the push that's left stays smooth. | Every arrow flares, then the flares cancel to a calm glow | `VortexCore` (`balance`) | "Everything in the equations diverges, and the divergences must cancel precisely enough to leave a smooth force behind." |
| 39 | 4 | That's what the 166 pages are for. Intuitive to read. Not to prove. | A stack of 166 pages behind the vortex; the line stamped | `VortexCore` + `KeyQuote` | "That is what the 166 pages are for."; "Intuitive to read; not to prove." |
| 40 | 4 | That balance is the part that took the machine. But does the water really get infinitely fast? | The clock nears t = 1; freeze | `VortexCore` (`collapse`) | "The part that is not intuitive, and that took the machine, is the balance." |
| 41 | 5 | In the equations, yes. In real water, no. And the reason is the best part. | Chapter card "5 · Where the fluid stops being a fluid" | chapter card + `ContinuumBreak` (zoom) | "The equations do not predict an infinitely fast fluid." |
| 42 | 5 | Remember: the equations treat a fluid as smooth all the way down. Real air and water are made of molecules. | The camera dives toward the core | `ContinuumBreak` (zoom) | "There are no molecules in them" |
| 43 | 5 | Long before the end, the core is narrower than the distance an air molecule travels before it hits another one. | Scale bar "mean free path of air molecules"; the core slips under it | `ContinuumBreak` (zoom) | "Long before the time left reaches zero, the core is narrower than the mean free path of air molecules" |
| 44 | 5 | It's moving faster than sound, and the idea that the fluid can't be squeezed is already false. | "faster than sound" tick on the gauge; "can't be squeezed ✗" | `ContinuumBreak` (zoom) | "the speed is past the speed of sound, and incompressibility, the assumption that the fluid cannot be squeezed, is already false" |
| 45 | 5 | At that point the smooth picture has nothing left to say. You'd have to follow the molecules one by one. | The smooth threads break into individual particles bouncing off each other | `ContinuumBreak` (dissolve) | "At that point the continuum has nothing to say. To keep modelling the system you would have to track the particles one by one" |
| 46 | 5 | The equations don't predict an infinitely fast fluid. They predict their own boundary. | Pull back: a thin ring marks where threads end and particles begin: "the edge" | `ContinuumBreak` (edge) | "The equations do not predict an infinitely fast fluid. They predict their own boundary." |
| 47 | 5 | So does anything change for wings, weather or blood flow? I'd be surprised if it did. | Wing, cloud and artery icons sit calmly outside the ring | `ContinuumBreak` (edge) + icons | "My reading is that the practical consequence for the overwhelming majority of fluid mechanics is nil, and I would be surprised if any engineering code changes because of this." |
| 48 | 5 | Nothing in a wing, a hurricane or an artery supplies that push. And simulations already smooth over anything that small. | A simulation grid over the wing, its cells far bigger than the ring | `ContinuumBreak` (edge) | "nothing in a wing, a hurricane, or an artery supplies it. Numerical solvers already regularize everything below the grid scale." |
| 49 | 5 | What changes is what we know about the model. It doesn't just get used out of range sometimes. It contains its own exit, and a smooth push can drive it there. | The ring glows: "the edge is inside the equations" | `ContinuumBreak` (edge) | "we used to believe the equations were a closed, self-consistent description that merely happened to be applied outside its range sometimes. Now we know the equations themselves contain the exit, and can be driven to it with a smooth push." |
| 50 | 6 | About that push. It isn't gravity, and it wasn't chosen first. | Chapter card "6 · The push"; the vortex with the pulses around it | chapter card + `VortexCore` (`push`) | "It is not gravity, and it was not chosen first." |
| 51 | 6 | Here's the honest part. Pick any flow you like, and you can define the push as whatever is needed to make the equations hold. On its own, that would be cheating. | A drawn flow; an "equations" scale that tips; a weight labelled "the push = the leftover" balances it | `VortexCore` (`push`) + `Board` overlay (`residual`) | "for any incompressible flow you can define the force as whatever residual the equations leave, and then the equations hold by construction" |
| 52 | 6 | The catch: the push has to stay smooth. For the collapsing vortex on its own, the push you'd need blows up too. The hard part is finding a flow where it doesn't, right through the moment it breaks. | The leftover weight stays smooth as the clock reaches t = 1 | `VortexCore` (`push`) | "The whole difficulty is choosing a flow that blows up while that residual stays smooth, all the way through the singular time, with all its derivatives." |
| 53 | 6 | So the paper adds rippling pulses that cancel that runaway part, then removes the errors that are left, layer by layer. | Oscillating pulses ripple in; small error marks are removed one ring at a time | `VortexCore` (`push`) | "The background vortex alone leaves a residual that diverges; the paper cancels it with spatially oscillatory pulses and then removes the remaining errors order by order." |
| 54 | 6 | So some mathematicians call it a solution to the problem as written. Others, a loophole in how it was written. Both are right. | Two chalk speech bubbles "solution" / "loophole", both ticked | `Board` (`bubbles`) | "some mathematicians will call this a resolution of the problem as written and others will call it a loophole in the problem as written. Both are right" |
| 55 | 6 | The question most people mean, can a sticky fluid that nobody pushes break down, is exactly as open as it was. | The pulses switch off; the vortex goes to a dashed, muted ghost with a "?": "left alone · still open" | `VortexCore` (`unforced`) | "the question most people mean by it, whether a fluid with no one pushing it can blow up, is exactly as open as it was last week" |
| 56 | 6 | But the belief most people held, that a smoothly pushed fluid always stays smooth, is now false. | Back on the 2x2: right column ticks "done · Sep 2026", left column stays "still open"; the crowd that pointed at the right column turns round | `Board` (`grid`) | "\"The forced 3D Navier–Stokes equations are globally regular.\" A conjecture most people held. Now false." |
| 57 | 7 | And the route to it didn't start at OpenAI. It started in Madrid. | Chapter card "7 · The route was opened in Madrid"; a blackboard in a Madrid office, two chalk figures | chapter card + bespoke `Ladder` (mode `madrid`) | "## The route was opened in Madrid"; "That history is not OpenAI's." |
| 58 | 7 | For years, Diego Córdoba and Luis Martínez-Zoroa built blow-ups like this by hand, while most of the field pointed computers at the problem. | Names set under the two figures; elsewhere small figures stare at screens | `Ladder` (`madrid`) | "For several years Diego Córdoba, at the Institute for Mathematical Sciences in Madrid, and Luis Martínez-Zoroa, at CUNEF University, have been building forced blow-ups, by analysis, while most of the field was pointing computers at the problem." |
| 59 | 7 | Their idea: a chain of small flows, each harmless on its own, at smaller and smaller scales, each one pumping up the next. An infinite cascade. | Nested rings, each smaller one lit by the bigger one; "infinite cascade" | `Ladder` (`cascade`) | "construct a sequence of solutions that are individually harmless and stack them into what Martínez-Zoroa calls an infinite cascade, each scale amplifying the next" |
| 60 | 7 | In 2024, with Fan Zheng, they made a version with weakened viscosity blow up, under a rough push. Two gaps were left: the real viscosity, and a smooth push. | The ladder: rung 1 "forced blow-ups · the method", rung 2 "weakened Navier–Stokes · rough push · 2024"; two empty gaps above | `Ladder` (`rungs`) | "In 2024, with Fan Zheng, they proved finite-time blow-up with finite energy for the hypo-dissipative Navier–Stokes equations, the real equations with the viscosity weakened, under a force that is Hölder-continuous in space"; "Two gaps separated that from Fefferman: the dissipation had to be restored to the true Laplacian, and the force had to become smooth." |
| 61 | 7 | The day before OpenAI, Levent Alpöge and Tristan Buckmaster published smooth-push blow-ups for three related equations, also checked in Lean. | Rung 3 "Euler, Boussinesq, porous medium · smooth push · 7 Sep"; then rung 4 "Navier–Stokes · smooth push · OpenAI · 8 Sep"; the top rung "left alone" stays empty | `Ladder` (`rungs`) | "On 7 September, Levent Alpöge ... and Tristan Buckmaster ... published three results: finite-time blow-up with smooth forcing for the incompressible porous medium equation, for the two-dimensional Boussinesq system, and for the three-dimensional incompressible Euler equations, each with a Lean formalization." |
| 61b | 7 | Yes, the same Alpöge who, in November, posted a computer-checked proof of the Riemann hypothesis. | A pill in rung 4's empty slot: "the same Alpöge · Riemann hypothesis proof · Nov 2026"; it gives way to OpenAI's rung at the end of the line | `Ladder` (`rungs`, `aside`) | Not in this article: the Riemann article (riemann-hypothesis-proof, published 2026-11-24): "On Friday 20 November, Levent Alpöge, a number theorist who works at Anthropic, posted a four-page note"; "I believe I have, working with Claude, discovered a proof of the Riemann Hypothesis"; checked in Lean by independent checkers. Same person: this article, "Levent Alpöge, an employee of Anthropic". |
| 62 | 7 | Buckmaster credits the basic idea to Córdoba and Martínez-Zoroa. Charles Fefferman, who wrote the official problem, calls them "the heroes of the story". | Two quote cards beside the Madrid figures | `Ladder` (`quotes`) | "the credit for the basic idea, he writes, goes to Córdoba and Martínez-Zoroa"; "Charles Fefferman, who wrote the official problem statement in 2000, told Quanta that the two of them are \"the heroes of the story\"" |
| 62b | 7 | Buckmaster also says the AI drafts of his and Alpöge's own papers were the most horrendous he'd ever read. Making them readable took the two weeks before they published. | A messy machine-written page; a person tidying it into a clean one; "two weeks" | `Ladder` (`slop`) | "The drafts the models produced were, by his account, the most horrendous he had ever read, and the Euler writeup \"can only be described as AI slop\"; the work of the fortnight before publication was turning a machine proof into something a person can read." (his collaboration's drafts, not OpenAI's paper) |
| 63 | 7 | OpenAI's first version of the paper had sixteen references. None of them was theirs. | A reference list of 16 lines on a paper marked "v1 · 165 pages"; the two names searched, "0 found" | `Ladder` (`refs`) | "The paper OpenAI put out on 8 September ran to 165 pages and sixteen references ... and not one of them was theirs." |
| 64 | 7 | A day later, the new version had twenty-two, three of them theirs, and a paragraph saying the strategy came from their work. | The list grows to 22; three lines light; a paragraph slides in | `Ladder` (`refs`) | "The version now up is 166 pages with twenty-two references, and three of the new ones are theirs"; "It states that those works established the strategy of forcing a singularity by amplification across scales" |
| 65 | 7 | The mathematics didn't change overnight. The reference list did. And the announcement most people read still named none of them the next morning. | The announcement page beside it, no names | `Ladder` (`refs`) | "The mathematics did not change overnight; the reference list did. And it changed in the paper only: the announcement post, which is what most people actually read, named none of them on the evening of 8 September and still named none of them on the morning of the 9th." |
| 66 | 7b | There's a race behind this, too, and two accounts of it. | Card "Two accounts" (no number); two columns, "OpenAI" / "Buckmaster" | card + bespoke `TwoAccounts` | "The two accounts of what happened next do not agree, and both are public." |
| 67 | 7b | Days before, a rumour said Anthropic had solved a major open problem, and a prediction market moved. OpenAI says that rumour is what made it launch its own effort. | A rumour speech bubble; a small market chart jumps | `TwoAccounts` (`rumour`) | "a rumour was going round that Anthropic had resolved a major open problem ... a prediction market moved on it. OpenAI says that rumour is what made it launch its own effort on 1 September." |
| 68 | 7b | The rumour was about Alpöge and Buckmaster. Buckmaster says it was a personal collaboration, paid from his own research budget, with no employer involved. | The bubble points at the two figures; "personal collaboration" | `TwoAccounts` (`rumour`) | "The object of the rumour was this collaboration"; "Buckmaster describes it as a purely personal collaboration with no institutional involvement by either employer, funded out of his own research budget" |
| 69 | 7b | OpenAI says it reached out to offer to publish at the same time and to recognise their priority on forced Euler, and that nobody on its side saw their work before it was public. | Left column fills | `TwoAccounts` (`openai`) | "OpenAI says that after finishing the proof and its Lean verification it reached out on 6 September to offer a concurrent release ... and that no researcher or agent saw their work before it was public." |
| 70 | 7b | Buckmaster tells it differently. He says he contacted OpenAI first, and was told very little human input had been used, when a whole team had been working on it. | Right column fills | `TwoAccounts` (`buckmaster`) | "He contacted OpenAI first, on 3 September"; "he was told \"very little human input\" had been used. That turned out not to be so: an entire team had been working on the problem" |
| 71 | 7b | He also says one arrangement put to him had him present the result alone, with Alpöge removed as an author because he works at Anthropic. He turned it down. | Right column: a name crossed off a title page, "declined" | `TwoAccounts` (`buckmaster`) | "one had him presenting the result alone, with Alpöge removed from authorship and Alpöge's employment at Anthropic named as the reason. He declined both." |
| 72 | 7b | Sébastien Bubeck calls the allegations circulating about him false, and says he followed academic norms. | A neutral quote card between the two columns | `TwoAccounts` (`openai`) | "Sébastien Bubeck has called the allegations circulating about him false and inflammatory, and says he handled the discussion according to academic norms." (his OpenAI role is not in the article: see factcheck) |
| 73 | 7b | Buckmaster is careful: he hasn't seen the proof, and he isn't accusing anyone. | Both columns stay; neither is stamped | `TwoAccounts` (`both`) | "he has not seen the proof, does not know what the model did, and is not accusing anyone of anything" |
| 75 | 8 | So who gets the million dollars? | Chapter card "8 · Who gets the million?"; the medal behind glass | chapter card + bespoke `PrizeBoard` (mode `glass`) | "## Who would the prize belong to?" |
| 76 | 8 | Nobody, for at least two years. The prize needs publication, two years of waiting, and general acceptance by mathematicians. A computer check can't give you that last one. | Three checkboxes "published", "two years", "accepted"; the green Lean ✓ hovers over the first, not the third | `PrizeBoard` (`rules`) | "Its rules require that a solution be published in a qualifying outlet, that at least two years pass after publication, and that it have \"received general acceptance in the global mathematics community\". A Lean certificate does a great deal for the first condition and nothing for the third" |
| 77 | 8 | And OpenAI says it won't claim it. | The medal stays behind glass | `PrizeBoard` (`glass`) | "OpenAI, in any case, says it does not intend to claim the prize." |
| 78 | 8 | The real question is who the field will say solved it, and there are four honest answers. | Four empty pedestals | `PrizeBoard` (`four`) | "So the live question is not who gets paid, it is who the field will say resolved it. There are four defensible answers." |
| 79 | 8 | OpenAI, which wrote the full proof and had it checked. | Pedestal 1: the swarm robot, "full proof + Lean" | `PrizeBoard` (`four`) | "It produced the proof of C and D, in full, with a formal verification." |
| 80 | 8 | Córdoba and Martínez-Zoroa, who chose the route. And choosing the route is the hard part. | Pedestal 2: the Madrid figures, "the route" | `PrizeBoard` (`four`) | "They chose the route, and choosing the route is the hard part." |
| 81 | 8 | Alpöge and Buckmaster, who carried that route to a smooth push and published first, on related equations. | Pedestal 3: the pair, "smooth push, neighbours" | `PrizeBoard` (`four`) | "They took a programme built for rough forces and pushed it to smooth ones, published the neighbouring cases with formalizations" |
| 82 | 8 | Or nobody yet, if the real problem is a sticky fluid that nobody pushes. | Pedestal 4: the dashed ghost vortex with "?" | `PrizeBoard` (`four`) | "If the field reads C and D as a loophole in the wording, then the problem people care about is still open" |
| 83 | 8 | A prize built to name one person is the wrong tool for this. Two people opened the route, two more pushed it, a system nobody outside can inspect wrote the proof, and another model checked it. | All four pedestals lit at once; the medal shrinks | `PrizeBoard` (`all`) | "The prize is the wrong instrument for what happened. It was designed to name a person, and this result has a route with two names on it, a completion with two more, a proof produced by a system nobody outside can inspect, and a formal verification done by a fourth model." |
| 84 | 8 | Buckmaster's standard is better, and it costs nothing: say it loudly, and keep the history intact. | The line on the board, large | `KeyQuote` | "Buckmaster's standard is the better one, and it costs nothing: say it loudly, and keep the history intact." |
| 85 | 8 | And the shape was always there: a skater pulling in their arms, stretched along the spin, balanced on a hair: the height shrinking just a hair more slowly than the width. | Back to the calm drain from above; the skater inset returns, arms in | `VortexCore` (`closer`) | "The shape was always there. A skater pulling in their arms, stretched along the spin axis, balanced against viscosity by an exponent smaller than one percent." |
| 86 | 8 | It took ninety years and a machine to write it down, and about a minute to explain. | Both hold still on "explain" | `VortexCore` (`closer`) | "It took ninety years and a machine to write it down, and about a minute to explain." |
| 87 | — | (no narration) | Outro: AGILabs badge, javieraguilar.ai, title, credit "Route: D. Córdoba & L. Martínez-Zoroa · Smooth-force neighbours: L. Alpöge & T. Buckmaster · Proof: OpenAI (paper + Lean) · Vortex drawn from the paper's leading-order flow"; YouTube end-screen space | outro | names as in the article |

**Word count (EN):** ~1,480 spoken words without 7b, ~1,690 with it. At ~2.9 words/s plus gaps,
chapter cards and the outro: about 9.5 min (`without`) and 10.8 min (`with`).

## Notes for the build

- **Spoken figures per chapter** (max two): ch2 ten thousand / 88 hours (fifty hours, a hundred
  agents and 17 hours are said too: ch2 is over the limit, see the cold read); ch4 quarter/half
  and hundredth/tenth (one comparison); ch7 sixteen / twenty-two.
- **Halvings (row 33)** are arithmetic on the article's scaling (width ∝ √time left): ¼ → ½,
  1/100 → 1/10. Not a number from the paper; in factcheck.
- **Exaggerated stretching**, as in the short and the article's figure: at the true exponent
  width and height would shrink indistinguishably. Factcheck, not screen.
- **Board stage**: reuse the Riemann long cut's `bg-board.jpg` and its prize medal and checker
  drawings (same cast style), copied from its worktree.
- **Real people** appear only as small generic chalk figures with names set in code; no
  likenesses.
- **Left out:** the conditional-theorems section (BKM, CKN, Escauriaza–Seregin–Šverák, Leray's
  weak solutions after the singularity), Tao's 2016 averaged equations, the A/B/C/D letters
  (shown as words), Bubeck's "inflammatory", the 3 Sep vs 1 Sep date detail.

## Cold read v0.1 → v0.2 (2026-11-24)

`reel-viewer` (YouTube framing, narration + visuals only, `with` cut) and `reel-expert` (script +
the article, read in full).

- **Viewer:** stays to the end; best line 46 ("They predict their own boundary"), surprise in 36
  (energy to zero while speed has no ceiling) and 63 (no Madrid references in v1). Would leave at
  34 (fractions, "exponent"); ch 4 drags; the push "asterisk" (51) arrives late and feels like a
  bait-and-switch; ch 7 is name after name; 13 counts two of four ways. On 7b: better as drama,
  worse as clarity, would watch the version without it just as happily; keep the "horrendous
  drafts" line in any case.
- **Expert:** no error that changes the conclusion. Real issues: Euler called "easier" while
  rows 55/82 say "a fluid nobody pushes" is open (what is open is the viscous unforced case);
  the crowd in 14/56 pointed at A/B, which are still open; "smooth" gloss missed "nothing goes
  infinite"; "gentle" ≠ smooth; "tightening forever" vs "not after forever"; the halving told
  from τ = 1 (scaling is asymptotic: told as a ratio now); "No" to "infinitely fast" sounded like
  denying the theorem; OpenAI's account missed the offer to recognise priority on forced Euler;
  Bubeck's affiliation is not in the article; the "horrendous" drafts are the Alpöge–Buckmaster
  tools' drafts, paraphrased ("by his account"); "first" in 81 is only safe as "published first".

| Row | Change | Why |
|---|---|---|
| 4 | gentle → smooth push | Expert |
| 5 | + "with a push you're allowed to design. Some call that a loophole." | Viewer: asterisk earlier |
| 11 | + "nothing shoots off to infinity" | Expert |
| 13-14 | the four ways counted 2 + 2; "most people expected that even a smooth push could never break it"; crowd points at the right column | Viewer, expert |
| 19 | "a stepping stone, though it would have been big news on its own" | Expert |
| 21 | Codex glossed as "OpenAI's coding agent, acted as the messenger" | Viewer |
| 25 | forever → without limit | Expert |
| 33-34 | ratios, coin to pinhead, two racing bars; no "exponent" spoken | Viewer, expert |
| 36 | + "while the total stays finite" | Expert |
| 38 | "every quantity runs off to infinity… cancel almost exactly" | Viewer ("term") |
| 41 | "In the equations, yes. In real water, no." | Expert |
| 51-53 | "Here's the honest part… on its own, that would be cheating"; "for a plain vortex, the push you'd need blows up too" | Viewer |
| 55, 82 | "a real, sticky fluid that nobody pushes" | Expert |
| 59-61 | "small flows, each harmless"; "weakened viscosity"; "three related equations" | Viewer |
| 62b (new, both cuts) | the "horrendous drafts" line moves from 7b to ch 7, attributed to his own AI tools, "by his account" | Viewer, expert |
| 69, 71, 72 | OpenAI's priority offer; grammar; "named in those accounts" instead of an affiliation | Expert |
| 81 | "published first" | Expert |
| 85 | "an exponent smaller than one percent" → "a difference smaller than one hundredth" | Viewer ("exponent"); matches h < 1/100 on screen |

Kept: chapter 7b in the `with` cut (the author's A/B); the names in ch 7 (attribution is the
chapter's point), with the ladder labels carrying who is who.

## v0.2 → v0.3 (2026-11-24)

Second cold read: `reel-viewer` on the `without` cut and `reel-expert` on the changed rows (script +
article). Viewer: stays to the end, best line 46, runner-up 65; would leave at 38 (ch 4 still
dense); the push named before it is explained; row 86 ("about a minute to explain") can read as
ironic after nine minutes (kept: the article's last line and the approved short's closer; flagged
to the author). Expert: no error changing the conclusion.

| Row | Change | Why |
|---|---|---|
| 4-5 | the push glossed in the hook ("a force acting on the water, one you get to design") | Viewer |
| 19 | + "and with no push at all" (unforced Euler), so 69's "forced Euler" is a different problem | Expert |
| 21 | "Codex" no longer spoken (label on screen) | Viewer: too many product names |
| 36 | "the total" → "the energy of the whole fluid" | Viewer |
| 38 | "every quantity" → "every piece of the equation" | Expert: core energy goes to zero |
| 52 | "a plain vortex" → "the collapsing vortex on its own" | Expert |
| 55 | "real" dropped | Expert: the open question is about the equations |
| 62b | "the AI drafts of his and Alpöge's own papers… the two weeks before they published" | Expert |
| 69 | "joint release" → "publish at the same time" | Expert: concurrent release |
| 72 | neutral wording and card (no implied affiliation) | Expert |
| 85 | "a difference smaller than one hundredth" → "the height shrinking just a hair more slowly than the width" | Expert: 1/100 is an exponent gap |

## v0.3 → v0.4 (2026-11-24, the author's review of the Kokoro cut)

| Row | Change | Why |
|---|---|---|
| 13-14 | "Two of them:" / "The other two:" → "Two of them share one claim: …" / "The other two share the opposite one: some flow breaks…" | Author: "Two of them" read as a cut; say what each pair shares |
| 47 | "My reading: no." → "I'd be surprised if it did." (the article's own "I would be surprised if any engineering code changes") | Author and cold read: "my reading" sounded odd |
| 61b (new) | "Yes, the same Alpöge who, in November, posted a computer-checked proof of the Riemann hypothesis." with a pill in rung 4's slot | Author: link to the Riemann video; sourced from the Riemann article |
| visuals 27, 85 | skater arms keep their length (elbows bend); the figure turns, faster as the arms come in (∝ 1/reach², ~11x); a marked drop spirals into the vortex and visibly speeds up; in the closer the arms come in again after the fade-in | Author: the arms shrank and the speed-up was not visible |

Second read of v0.4 (expert: script + both articles; viewer: the three excerpts). Expert: row 14's
"the opposite one" implied C refutes A (they differ in two ways: a push is allowed, and the claim is
breakdown) → "flip it, with a push allowed"; 61b "machine-checked" → "computer-checked", still
"posted" (not accepted). Viewer: 61b intrigues but can hijack the moment unless anchored to the
channel's Riemann video (decision left to the author with the upload order); 47 is its best line.

## After the author's approval (2026-11-24): caption trims, Cartesia

Approved by the author ("así sí"), final cut `with`. Voiced with Cartesia (113 lines). Of the 6
cues at ≥19.5 chars/s, the author listened and trimmed only two (the rest stay): row 5 "one of the
million-dollar Millennium Prize problems" → "a million-dollar Millennium Prize problem"; row 36 "And
here's what…" → "Here's what…". Only those two lines re-voiced.

Row 36 after the final review (author, 2026-11-24): the "contradiction" pointed at the wrong pair (core energy → 0 vs whole-fluid energy finite is not contradictory). Now it is speed without ceiling vs core energy → 0; "whole fluid stays finite" dropped from the narration (the expert had marked it optional). The scene keeps its length so nothing after it moves.
