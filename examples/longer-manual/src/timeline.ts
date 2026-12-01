// The Longer Instructions — reel (EN, ES lines carried). Narration from the approved script v3
// (script.md): longer instructions made the bill go down, because what the AI has already read,
// unchanged, is billed at a fraction once it passes a minimum size.
import type { Cuts } from './types.ts';
import { L, anim, intro, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    // 1. Cold open: one booklet grows ×3.5 while it is said, its $109 tag braces for a rise, then drops
    //    to $64 on "went down" and "prompt caching" names why.
    intro(
      'hook',
      [
        say(
          0.1,
          "I made my AI's instructions three and a half times longer. And the bill went down, thanks to prompt caching.",
          'Hice tres veces y media más largas las instrucciones de mi IA. Y la factura bajó, gracias al prompt caching.',
        ),
      ],
      8.2,
      // Kokoro marks from silencedetect on hook-01 (pauses 3.21-3.81 and 4.91-5.25 s, line starts at 0.1 s); word marks with Cartesia
      { name: 'CacheHook', props: { mode: 'hook', marks: { grow: 1.4, longer: 3.25, down: 4.7, caching: 5.7 } } },
    ),
    // 2-3. Every call re-sends everything; through the API you pay for every word.
    anim(
      'reread',
      'CacheChat',
      { mode: 'chat' },
      [
        say(
          0.2,
          'Every time your app calls an AI, it sends everything again from the top: the instructions, then the whole chat.',
          'Cada vez que tu app llama a una IA, le manda todo otra vez desde arriba: las instrucciones y después el chat entero.',
        ),
        say(0, 'And through the API, you pay for every word of it, every time.', 'Y por API, pagas cada palabra, cada vez.'),
      ],
      { min: 6 },
    ),
    // 4. Prompt caching: same start as a moment ago, stamped, charged a fraction.
    // Kokoro marks measured with silencedetect on stamp-01: "it's marked" after the pause ending at 5.37 s; switch back to word marks with Cartesia
    anim(
      'stamp',
      'CacheChat',
      { mode: 'stamp', marks: { caching: 0.85, marked: 5.63 } },
      [
        say(
          0.1,
          "Unless prompt caching kicks in: if the start is exactly the same as a moment ago, it's marked as already read, and charged a fraction.",
          'Salvo que entre el prompt caching: si el principio es idéntico al de hace un momento, se marca como ya leído y se cobra una fracción.',
        ),
      ],
      { min: 5 },
    ),
    // 5. Only up to the first change.
    anim(
      'break',
      'CacheChat',
      { mode: 'break' },
      [say(0.1, "Only up to the first thing that changed. After that, it's read and paid again.", 'Solo hasta lo primero que cambió. De ahí en adelante, se lee y se paga otra vez.')],
      { min: 4.5 },
    ),
    // 6. The minimum size.
    anim(
      'minimum',
      'CacheMinimum',
      { mode: 'minimum', marks: { three: [0, 'three'] } },
      [say(0.1, 'And only past a minimum size, about three thousand words. Below that, nothing gets the stamp.', 'Y solo a partir de un tamaño mínimo, unas tres mil palabras. Por debajo, nada se lleva el sello.')],
      { min: 5 },
    ),
    // 7. The author's test: an agent rereading the same instructions at every step.
    anim(
      'test',
      'CacheAgent',
      { mode: 'agent', marks: { fifty: [0, 'fifty'] }, cameos: [{ pose: 'laptop', at: [0, 'test'], dur: 2.6, size: 230, lift: true }] },
      [
        say(
          0.2,
          'My test: an AI agent that rereads the same instructions at every step, fifty steps per job.',
          'Mi prueba: un agente de IA que relee las mismas instrucciones en cada paso, cincuenta pasos por trabajo.',
        ),
      ],
      { min: 8.6 },
    ),
    // 8. Short instructions: under the line, nothing stamped, $109.
    anim(
      'short',
      'CacheBook',
      { mode: 'short' },
      [
        say(0.1, 'Its instructions were short, so nothing was marked as read.', 'Sus instrucciones eran cortas, así que nada se marcaba como leído.'),
        say(0, 'It paid for all of them, every step.', 'Las pagaba enteras en cada paso.'),
      ],
      { min: 4.5 },
    ),
    // 9. Real instructions: pages slide in, the booklet grows past the line.
    anim(
      'grow',
      'CacheBook',
      { mode: 'grow' },
      [
        say(0.1, 'So I wrote instructions like a real job has: more rules, worked examples.', 'Así que escribí instrucciones como las de un trabajo de verdad: más reglas, ejemplos resueltos.'),
        say(0, 'Not filler.', 'Nada de relleno.'),
      ],
      { min: 7.5 },
    ),
    // 10. Payoff: stamped, $109 → $64, −41 %, same score.
    anim(
      'payoff',
      'CacheBook',
      // "and the bill fell" starts at 2.69 s of payoff-01 (pause 2.25-2.69 s)
      { mode: 'payoff', marks: { fell: 3.25 }, cameos: [{ pose: 'amazed', at: [0, 'bill'], dur: 2.4, size: 230, lift: true, side: 'right' }] },
      [
        say(0.1, 'Now all of it was marked as already read, and the bill fell by 41 percent.', 'Ahora todo se marcaba como ya leído, y la factura bajó un 41 por ciento.', {
          en: 'Now all of it was marked as already read, and the bill fell by forty-one percent.',
          es: 'Ahora todo se marcaba como ya leído, y la factura bajó un cuarenta y uno por ciento.',
        }),
        say(0, 'Same job, same score.', 'Mismo trabajo, misma nota.'),
      ],
      // the score pill appears on "Same job" and needs >= 1.9 s before the cut
      { min: 8.2 },
    ),
    // 11. Verdict.
    anim(
      'verdict',
      'KeyQuote',
      {
        text: L("Put what never changes first. Past a certain length, it's stamped.", 'Lo que no cambia, primero. A partir de cierto tamaño, se sella.'),
        emphasis: ['first', 'primero', 'stamped', 'sella'],
      },
      [
        say(0.2, "Shorter isn't always cheaper. What's cheap is what the AI has already read, unchanged.", 'Más corto no siempre es más barato. Lo barato es lo que la IA ya ha leído, sin cambios.', undefined, {
          emotion: 'confident',
          speed: 1.05,
        }),
      ],
      { min: 5.5 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', 'Más en javieraguilar.ai')]),
  ],
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
