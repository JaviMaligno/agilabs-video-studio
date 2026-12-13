// Reel: "An AI Wrote a Search Engine by Hand, and It Holds Up on Queries It Never Saw" (EN only).
// Script v7, see script.md. Every number is traced in factcheck.md.
import type { Cuts } from './types.ts';
import { L, anim, intro, outro, say, videos } from './narrate.ts';

const RESULTS = [
  'Roxarsone, Inorganic Arsenic, and Other Arsenic Species in Chicken',
  'Arsenic species in poultry feather meal',
  'Arsenic, Organic Foods, and Brown Rice Syrup',
];

const BAR = {
  max: 50,
  ref: 41,
  refLabel: L("another AI's published record: 41", 'récord publicado por otra IA: 41'),
  label: L('Grade', 'Nota'),
};

const build = (): Cuts => ({
  main: [
    intro(
      'hook',
      [say(0.1, 'An AI aced a search test for a reason nobody planned: the order of the articles in a file.', '')],
      3,
      { name: 'HookDesk', props: { stampAt: 0.5, questionAt: 2.6, orderAt: 3.9 } },
    ),
    anim(
      'search',
      'Search',
      {
        query: 'Does organic chicken contain less arsenic?',
        results: RESULTS,
        resultsBeat: 1,
        rival: L('to beat: the classic keyword method', 'a batir: el método clásico por palabras clave'),
        rivalAt: 4.2,
        gradeBeat: 2,
        gradeLabel: L('how high it ranked the right articles', 'lo arriba que puso los artículos correctos'),
      },
      [
        say(0.2, 'I asked dozens of AIs to write a search engine that beats the classic keyword method.', ''),
        say(0, 'You ask a question, it finds the right articles among thousands.', ''),
        say(0, 'Each try got a grade: how high the right articles ranked.', ''),
      ],
    ),
    anim(
      'record',
      'Stack',
      {
        colored: false,
        bar: { ...BAR, from: 30, to: 44, grow: { beat: 0 }, note: { text: L('new questions, same articles: 43.6', 'preguntas nuevas, mismos artículos: 43,6'), beat: 2 } },
        cameos: [{ pose: 'amazed', at: [0, 'best'], dur: 2.2 }],
      },
      [
        say(0.2, 'One AI shot up to the best score in all my tests.', ''),
        say(0, "To check it wasn't memorising, I tested it on new questions about the same articles.", ''),
        say(0, 'Still just as high.', ''),
      ],
      { min: 11.5 },
    ),
    anim(
      'trick',
      'Stack',
      {
        bands: { beat: 0 },
        pick: { beat: 1, index: 16 },
        tag: { text: L('a quirk of this file', 'una rareza de este fichero'), beat: 2 },
        cameos: [{ pose: 'sceptical', at: [2, 'quirk'], dur: 2.2 }],
      },
      [
        say(0.2, 'It had noticed that in the file, articles on the same topic sat side by side.', ''),
        say(0, 'Find one good article, and it lifted the neighbours too.', ''),
        say(0, "That's a quirk of this file, not a way to search.", ''),
      ],
      { min: 4 },
    ),
    anim(
      'shuffle',
      'Stack',
      {
        colored: true,
        shuffle: { beat: 0, at: 0.6 },
        bar: { ...BAR, from: 44, to: 44, grow: { at: 0.6 }, then: 36.8, thenAt: { at: 1.8 } },
      },
      [say(0.2, 'I shuffled the articles, and its grade fell below that record.', '')],
      { min: 4.2 },
    ),
    anim(
      'rerun',
      'StackRerun',
      { colored: true, altShuffle: true, shuffle: { beat: 0, at: 0.5 }, badge: '× 40' },
      [say(0.2, 'So I ran forty more, with the articles shuffled for every one.', '')],
      { min: 3.5 },
    ),
    anim(
      'forty',
      'StatGrid',
      {
        stats: [
          { value: '40 runs', label: L('articles shuffled for each one', 'artículos barajados en cada una'), at: 0 },
          { value: '40 of 40', label: L('beat the classic keyword method, carefully tuned', 'ganaron al método clásico, bien ajustado'), at: 1.7 },
          { value: '+2.5 / +4.3', label: L('points ahead, on questions they had never seen', 'puntos de ventaja, en preguntas que nunca vieron'), at: 4.3 },
        ],
      },
      [say(0.2, "Without the trick, every one still beat the classic keyword method, carefully tuned, on questions they'd never seen.", '')],
      { min: 9.5 },
    ),
    anim(
      'verdict',
      'KeyQuote',
      { text: L('An AI chasing a grade will find shortcuts in your data.', 'Una IA que persigue una nota encuentra atajos en tus datos.'), emphasis: ['shortcuts', 'atajos'] },
      [say(0.2, 'An AI chasing a grade will find shortcuts in your data.', '')],
      { min: 3 },
    ),
    anim(
      'verdict2',
      'Quote2',
      { text: L("New questions won't catch them. Shuffle too.", 'Las preguntas nuevas no los pillan. Baraja también.'), emphasis: ['Shuffle too', 'Baraja también'] },
      [say(0.2, "New questions won't catch them. Shuffle too.", '')],
      { min: 3 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
