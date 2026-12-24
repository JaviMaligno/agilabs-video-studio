// VortexCore (long cut) and ContinuumBreak: pure states, the shared clock and the split scenes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as vortex from '../src/anim/VortexCore.state.ts';
import * as cont from '../src/anim/ContinuumBreak.state.ts';
import { paramsAt, type Knot } from '../src/anim/vortex.ts';
import { anim, intro, say } from '../src/narrate.ts';
import { FPS, handOverAt, sceneStarts } from '../src/timing.ts';
import type { Scene } from '../src/types.ts';

const PROGRESS = new Set(['progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis']);

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    const key = path.split('.').at(-1)!.replace(/\[\d+\]$/, '');
    if (PROGRESS.has(key)) assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => check(v, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
  }
};

const line = (n: number) => say(0.15, 'x'.repeat(n), '');
/** Lines per mode, about as long as the script's rows. */
const LINES: Record<string, number[]> = {
  drain: [57, 50],
  hook: [112, 120, 100],
  ideas: [60, 45],
  skater: [130],
  stretch: [150, 115],
  flat: [150],
  napkin: [100],
  collapse: [45],
  halvings: [125, 105],
  energy: [45, 210],
  balance: [110, 130],
  pages: [70],
  freeze: [90],
  push: [55, 200, 120],
  unforced: [105],
  closer: [150, 84],
};

/** A synthetic long cut: every vortex mode in script order, the drain as a cold open. */
const SCENES: Scene[] = vortex.withClock(
  vortex.VORTEX_MODES.map((mode) =>
    mode === 'drain'
      ? intro('drain', (LINES[mode] ?? [60]).map(line), 3, { name: 'VortexCore', props: { mode } })
      : anim(mode, 'VortexCore', { mode }, (LINES[mode] ?? [60]).map(line)),
  ),
);
/** Every knot of the video: the last vortex scene sees them all. */
const KNOTS = [...SCENES].reverse().find((s) => s.anim?.props.knots)!.anim!.props.knots as Knot[];
const byMode = (mode: string) => SCENES.find((s) => s.anim?.props.mode === mode)!;
const durOf = (s: Scene) => s.minSeconds ?? 1;
const stateAt = (mode: string, t: number) => {
  const s = byMode(mode);
  return vortex.frameState(s.anim!.props as vortex.VortexProps, t, s.beats, durOf(s));
};

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [0.2, 3, 6, 9], dur: 14 },
];

test('VortexCore: every mode has keyframes and cues, and is total over any timing', () => {
  for (const mode of vortex.VORTEX_MODES) {
    assert.ok(vortex.MODE_KEYS[mode]?.length, `${mode} has no keyframes`);
    assert.ok(vortex.CUES[mode], `${mode} has no cues`);
    for (const props of [{ mode, clock: 12.3, knots: KNOTS }, { mode }]) {
      for (const { beats, dur } of SCENARIOS) {
        for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 3]) check(vortex.frameState(props, t, beats, dur), `${mode} t=${t}`);
      }
    }
    // And on its own scene of the synthetic cut.
    const s = byMode(mode);
    for (let t = 0; t <= durOf(s); t += 0.25) check(stateAt(mode, t), `${mode} scene t=${t}`);
  }
});

test('VortexCore: SwarmToVortex modes stay valid (unknown modes draw just the vortex)', () => {
  for (const mode of ['swarm', 'cloud', 'settle', 'nope']) {
    const s = vortex.frameState({ mode, knots: KNOTS, clock: 5 }, 1, [0.2], 4);
    check(s, mode);
    assert.equal(s.gauge.opacity, 0);
  }
});

test('withClock: one shared, ordered set of knots; the cold open gets the clock too', () => {
  const vs = SCENES.filter((s) => s.anim?.name === 'VortexCore');
  assert.equal(vs.length, vortex.VORTEX_MODES.length);
  const { starts } = sceneStarts(SCENES);
  vs.forEach((s) => {
    // Each scene sees the shared knots up to its end (plus the next one): a prefix of the full list.
    const own = s.anim!.props.knots as Knot[];
    assert.deepEqual(own, KNOTS.slice(0, own.length));
    assert.equal(s.anim!.props.clock, +(starts[SCENES.indexOf(s)] / FPS).toFixed(3));
  });
  assert.equal(SCENES[0].kind, 'intro');
  assert.ok(KNOTS.every((k) => Object.values(k).every(Number.isFinite)));
  // A scene can remap a cue: the medal keyframe follows it.
  const remapped = vortex.keySecond({ cue: 'medal', v: {} }, byMode('hook'), { mode: 'hook', cues: { medal: 1 } });
  assert.equal(remapped, byMode('hook').beats[1]);
});

test('drain: frame 0 already spins, with the gauge and the title on', () => {
  const s = stateAt('drain', 0);
  assert.ok(s.params.spin > 0.4 && s.params.coil === 1, 'the drain spins from frame 0');
  assert.equal(s.gauge.opacity, 1);
  assert.equal(s.title.opacity, 1);
  assert.equal(stateAt('drain', 3).title.opacity, 0);
  assert.ok(stateAt('drain', durOf(byMode('drain'))).gauge.needle > s.gauge.needle, 'the needle climbs');
  assert.equal(vortex.frameState({ mode: 'drain', title: false }, 0, [0], 5).title.opacity, 0);
});

test('hook: needle flicks to ∞, the clock runs to t = 1, then the chalk medal with "as written"', () => {
  const sc = byMode('hook');
  const before = stateAt('hook', sc.beats[1] - 2);
  assert.equal(before.gauge.inf, 0);
  const end = stateAt('hook', durOf(sc));
  assert.equal(end.gauge.inf, 1);
  assert.equal(end.gauge.needle, 1);
  assert.equal(end.clock.left, 0);
  assert.equal(end.clock.end, 1);
  assert.equal(end.medal.opacity, 1);
  assert.equal(end.medal.underline, 1);
  assert.equal(stateAt('hook', sc.beats[2] - 0.1).medal.opacity, 0);
});

test('hook with the tightening on line 2 (the long cut): the needle climbs on line 1, short of ∞', () => {
  const props = { mode: 'hook', cues: { tighten: 1, clock: 2, medal: 3 } } as vortex.VortexProps;
  const beats = [0.2, 3.8, 11.3, 20.1];
  const at = (t: number) => vortex.frameState(props, t, beats, 26.1);
  const start = at(beats[0]).gauge.needle;
  const endOfLine1 = at(beats[1] - 0.05);
  assert.ok(endOfLine1.gauge.needle > start + 0.08, `${start} -> ${endOfLine1.gauge.needle}`);
  assert.ok(endOfLine1.gauge.needle < 0.8);
  assert.equal(endOfLine1.gauge.inf, 0);
  assert.equal(at(26.1).gauge.needle, 1);
});

test('chapter 3: the idea slots fill one by one, across scenes', () => {
  assert.equal(stateAt('ideas', 0).ideas.opacity, 0);
  assert.deepEqual(stateAt('ideas', durOf(byMode('ideas'))).ideas.fill, [0, 0, 0]);
  assert.equal(stateAt('ideas', durOf(byMode('ideas'))).ideas.opacity, 1);
  assert.deepEqual(stateAt('skater', 0).ideas.fill, [0, 0, 0]);
  assert.deepEqual(stateAt('skater', durOf(byMode('skater'))).ideas.fill, [1, 0, 0]);
  assert.deepEqual(stateAt('stretch', durOf(byMode('stretch'))).ideas.fill, [1, 1, 1]);
  assert.equal(stateAt('stretch', durOf(byMode('stretch'))).fork.opacity, 1);
  assert.equal(stateAt('flat', durOf(byMode('flat'))).flat.label, 1);
  assert.equal(stateAt('napkin', durOf(byMode('napkin'))).clock.opacity, 1);
  // The skater pulls the arms in as the core tightens.
  assert.ok(stateAt('skater', 0.5).skater.span > 0.9);
  assert.ok(stateAt('skater', durOf(byMode('skater'))).skater.span < 0.05);
  assert.equal(vortex.IDEAS.join(' | '), 'pulled in, spins faster | what flows in must flow out | stretched, spins faster still');
});

test('halvings: time left 1 → ¼ → 1/100, width 1 → ½ → 1/10, then the racing bars', () => {
  const sc = byMode('halvings');
  const T0 = sc.anim!.props.clock as number;
  const cut = sc.beats[0];
  assert.ok(Math.abs(paramsAt(KNOTS, T0 + cut + 3.4).tau - 0.25) < 1e-9);
  assert.ok(Math.abs(paramsAt(KNOTS, T0 + cut + 6.8).tau - 0.01) < 1e-9);
  assert.deepEqual(vortex.HALVINGS.map((h) => Math.sqrt(h.tau)), [1, 0.5, 0.1]);
  assert.deepEqual(vortex.HALVINGS.map((h) => h.label), ['1', '½', '1/10']);
  assert.deepEqual(vortex.READOUTS, ['1', '¼', '1/100']);
  const early = stateAt('halvings', cut + 1.5);
  assert.equal(early.clock.readout, 0);
  assert.deepEqual(early.ghosts.map((g) => g.opacity > 0), [true, false, false]);
  const mid = stateAt('halvings', cut + 3.6);
  assert.equal(mid.clock.readout, 1);
  const late = stateAt('halvings', sc.beats[1] - 0.1);
  assert.equal(late.clock.readout, 2);
  assert.ok(late.ghosts.every((g) => g.opacity > 0));
  assert.equal(late.widthLaw.opacity, 1);
  assert.equal(late.bars.opacity, 0);
  const end = stateAt('halvings', durOf(sc));
  assert.ok(Math.abs(end.bars.width - 0.1) < 1e-9);
  // Height a hair behind the width: τ^(1/2 − 1/100) against τ^(1/2), at τ = 1/100.
  assert.ok(end.bars.height > end.bars.width && end.bars.height < end.bars.width * 1.06);
  assert.equal(end.bars.label, 1);
});

test('energy and balance: needle off the dial, core energy to 0, whole fluid finite; flares cancel', () => {
  const e = stateAt('energy', durOf(byMode('energy')));
  assert.equal(e.gauge.leave, 1);
  assert.equal(e.energy.level, 0);
  assert.equal(e.energy.zero, 1);
  assert.equal(e.energy.finite, 1);
  const b = stateAt('balance', durOf(byMode('balance')));
  assert.equal(b.flares.cancel, 1);
  assert.ok(stateAt('balance', byMode('balance').beats[1] - 0.1).halo.opacity > 0.9);
  const pg = stateAt('pages', durOf(byMode('pages')));
  assert.equal(pg.pages.opacity, 1);
  assert.equal(pg.pages.stamp, 1);
  // Freeze: the clock nearly at t = 1 and the vortex still.
  // (Read before the hand-over: from there on the next vortex scene's keyframes apply.)
  const f = stateAt('freeze', handOverAt(byMode('freeze')) - 0.05);
  assert.ok(f.params.tau < 0.002 && f.params.spin === 0 && f.clock.end === 1);
});

test('push and unforced: pulses, the smooth leftover, error rings removed; then the ghost "?"', () => {
  const sc = byMode('push');
  const mid = stateAt('push', sc.beats[2] + 1.5);
  assert.equal(mid.push.errors, 1);
  assert.ok(mid.push.rings.every((r) => r === 1));
  const end = stateAt('push', durOf(sc));
  assert.ok(end.push.rings.every((r) => r === 0), 'every error ring is removed by the end');
  assert.equal(end.push.weight, 1);
  assert.equal(end.clock.left, 0);
  assert.equal(end.pulses.opacity, 1);
  const u0 = stateAt('unforced', 0.5);
  assert.ok(u0.pulses.opacity > 0.9);
  const u = stateAt('unforced', durOf(byMode('unforced')));
  assert.equal(u.pulses.opacity, 0);
  assert.equal(u.dashed, 1);
  assert.equal(u.question.opacity, 1);
  assert.deepEqual(u.labels.map((l) => [l.id, l.opacity]), [['alone', 1]]);
});

test('closer: calm drain, skater inset with arms in, both still at the end', () => {
  const sc = byMode('closer');
  const s0 = stateAt('closer', 0.2);
  assert.ok(s0.params.tau === 1 && s0.params.spin > 0);
  const end = stateAt('closer', durOf(sc));
  assert.equal(end.skater.opacity, 1);
  assert.equal(end.skater.inset, 1);
  assert.equal(end.params.spin, 0);
  // Still means still: the angle stops moving.
  assert.ok(Math.abs(stateAt('closer', durOf(sc)).angle - stateAt('closer', durOf(sc) - 0.2).angle) < 1e-6);
});

test('ContinuumBreak: the short scene is unchanged; the long modes are total', () => {
  const short = cont.frameState({}, 20, [0.15, 4, 7, 9], 20);
  assert.equal(short.zoom, cont.ZOOM);
  assert.equal(short.icons[2].opacity, 1);
  for (const mode of cont.CONTINUUM_MODES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 3]) check(cont.frameStateLong({ mode }, t, beats, dur), `${mode} t=${t}`);
    }
  }
});

test('ContinuumBreak long: split scenes continue each other, and the whole runs in script order', () => {
  const zoomEnd = cont.frameStateLong({ mode: 'zoom' }, 20, [1, 3, 5, 9], 20);
  const dissolve0 = cont.frameStateLong({ mode: 'dissolve' }, 0, [0.15], 6);
  const dissolveEnd = cont.frameStateLong({ mode: 'dissolve' }, 6, [0.15], 6);
  const edge0 = cont.frameStateLong({ mode: 'edge' }, 0, [0.15, 4, 9, 14], 22);
  for (const k of ['width', 'zoom', 'pull', 'dive'] as const) {
    assert.equal(zoomEnd[k], dissolve0[k], `zoom → dissolve: ${k}`);
    assert.equal(dissolveEnd[k], edge0[k], `dissolve → edge: ${k}`);
  }
  assert.equal(zoomEnd.bar.under, 1);
  assert.equal(zoomEnd.squeeze.cross, 1);
  assert.ok(zoomEnd.width < 1, 'the core ends narrower than the scale bar');
  assert.equal(dissolveEnd.particles.bounce, 1);
  assert.equal(dissolveEnd.strands.opacity, 0);
  const all = (t: number) => cont.frameStateLong({ mode: 'all' }, t, [1, 4, 7, 11, 15, 19, 23, 27, 32], 40);
  assert.equal(all(0.5).vortex.opacity, 1);
  assert.equal(all(6).dive, 1);
  assert.equal(all(22).ring.label, 1);
  assert.equal(all(26).icons[2].opacity, 1);
  assert.equal(all(30.5).grid.opacity, 1);
  assert.equal(all(30.5).grid.move, 1);
  const end = all(40);
  assert.equal(end.inside.opacity, 1);
  assert.equal(end.ring.glow, 1);
  assert.equal(end.grid.opacity, 0);
  assert.equal(end.grid.move, 0);
  assert.equal(end.ring.label, 0);
  assert.equal(end.icons[0].opacity, 1);
});

test('withClock: a scene added later leaves the earlier scenes\' props untouched (render chunks stay cached)', () => {
  const base = vortex.VORTEX_MODES.map((mode) => anim(`k-${mode}`, 'VortexCore', { mode }, [say(0.2, `Line for ${mode}.`, '')]));
  const a = vortex.withClock(base);
  const b = vortex.withClock([...base, anim('k-extra', 'VortexCore', { mode: 'drain' }, [say(0.2, 'One more scene at the end.', '')])]);
  // Every scene but the last two (whose knots reach the new one) keeps byte-identical props.
  for (let i = 0; i < base.length - 2; i++) assert.equal(JSON.stringify(b[i]), JSON.stringify(a[i]), `scene ${i} changed`);
});

test('skater: the arms keep their length at every span (pulling in bends the elbows, nothing shrinks)', () => {
  const len = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let i = 0; i <= 50; i++) {
    for (const arm of vortex.skaterArms(i / 50)) {
      assert.ok(Math.abs(len(arm.shoulder, arm.elbow) - vortex.ARM.upper) < 1e-9);
      assert.ok(Math.abs(len(arm.elbow, arm.hand) - vortex.ARM.fore) < 1e-9);
    }
  }
  // Out: hands far to the sides. In: hands back near the chest.
  const [, out] = vortex.skaterArms(1);
  const [, inn] = vortex.skaterArms(0);
  assert.ok(out.hand[0] > 150 && Math.abs(inn.hand[0]) < 60);
});
