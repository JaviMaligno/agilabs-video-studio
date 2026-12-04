// The video: «The Bigger Model Can Be the Cheaper One» (script.md v4).
import type { Cuts } from './types.ts';
import { L, anim, intro, outro, say, videos } from './narrate.ts';

const NAMES = true;

const build = (): Cuts => ({
  main: [
    intro(
      'hook',
      [
        say(
          0.1,
          'Your app hands an AI a long job. One AI costs twice as much per token. Which bill is smaller?',
          'Tu app le pasa a una IA un trabajo largo. Una cuesta el doble por token. ¿Cuál te manda la factura más pequeña?',
          undefined,
          { emotion: 'curious' },
        ),
      ],
      3,
      { name: 'Race', props: { mode: 'start', labels: { big: '$?', small: '$?', beat: -1 } } },
    ),
    anim('token', 'Race', { mode: 'tick' }, [
      say(0.6, 'A token is a scrap of text the AI reads or writes. You pay for every one.', 'Un token es un trocito de texto que la IA lee o escribe. Pagas cada uno.'),
    ]),
    anim(
      'long',
      'Race',
      { mode: 'long' },
      [
        say(0.7, 'On a long job, the cheap one can burn far more tokens: exploring, retrying, checking its own work.', 'En un trabajo largo, la barata puede gastar muchos más tokens: explorar, reintentar, revisar lo suyo.'),
        say(0, 'The expensive one takes fewer, with a shorter receipt.', 'La cara da menos, con un tique más corto.', undefined, { emotion: 'confident' }),
      ],
      { min: 6 },
    ),
    anim('board', 'Leaderboard', { src: 'post/leaderboard.png' }, [
      say(0.3, 'On a public test of long jobs, both scored about the same.', 'En una prueba pública de trabajos largos, las dos resolvieron más o menos los mismos.'),
    ], { min: 4.5 }),
    anim(
      'cost',
      'Race',
      { mode: 'final', names: NAMES, labels: { big: '$22', small: '$36', beat: 1 }, cameos: [{ pose: 'amazed', at: [1, '36'], dur: 2.2 }] },
      [
        say(0.2, 'But the big Claude, Opus, cost 22 dollars per job done right.', 'Pero el Claude grande, Opus, costó 22 dólares por trabajo bien hecho.'),
        say(0, 'The smaller one, Sonnet, 36.', 'El pequeño, Sonnet, 36.', undefined, { emotion: 'amazed' }),
      ],
      { min: 4.5 },
    ),
    anim('tokens', 'Race', { mode: 'final', names: NAMES, labels: { big: L('8.0B', '8.000 M'), small: L('19.4B', '19.400 M'), beat: 0 } }, [
      say(0.2, 'Sonnet burned more than twice the tokens.', 'Sonnet gastó más del doble de tokens.'),
    ], { min: 3.5 }),
    anim(
      'short',
      'Race',
      { mode: 'short', names: NAMES, ratio: '3.5×', cameos: [{ pose: 'laptop', at: [2, 'tests'], dur: 2.4 }, { pose: 'sceptical', at: [3, 'three'], dur: 2.6 }] },
      [
        say(0.2, 'But it can flip.', 'Pero puede darse la vuelta.', undefined, { emotion: 'curious' }),
        say(0, 'Now a short fix the cheap one gets right.', 'Ahora un arreglo corto que la barata resuelve.'),
        say(0, 'In my tests, the big one took more steps there, not fewer.', 'En mis pruebas, ahí la grande dio más pasos, no menos.'),
        say(0, 'Opus cost three and a half times more.', 'Opus salió tres veces y media más caro.', undefined, { emotion: 'skeptical' }),
      ],
      { min: 7 },
    ),
    anim(
      'verdict',
      'KeyQuote',
      {
        text: L('Cost per job done right.', 'Coste por trabajo bien hecho.'),
        emphasis: ['job done right', 'trabajo bien hecho'],
        cameos: [{ pose: 'pointing', at: [0, 'job'], dur: 2.6 }],
      },
      [
        say(0.2, 'Measure the cost per job done right, on your work, failures included. Not the price list.', 'Mide el coste por trabajo bien hecho, en tu trabajo, fallos incluidos. No la lista de precios.', undefined, { emotion: 'confident' }),
      ],
      { min: 5 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', 'Más en javieraguilar.ai')]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
