// Why AI gives you the usual answer — the long YouTube version (EN, landscape, 6 chapters).
// Narration from script.md v3, rows 1-39, one say() per row, in order, verbatim.
// One example from start to finish: a friend asks ChatGPT for a gym diet, torn between paleo and
// keto. Consecutive rows drawn by one component share a picture (no dip between them).
// Marks ([line, word]) land a drawing on the word that names it: estimated from the text until
// TTS has run, then taken from the word timestamps.
import type { Cuts, Scene } from './types.ts';
import { anim, intro, say, videos, voice } from './narrate.ts';
import { WORDS } from './audio.generated.ts';
import { resolveMark, type MarkSpec } from './marks.ts';

/** Marks resolved to scene seconds. */
const finish = (scenes: Scene[]): Scene[] => {
  const words = WORDS[voice()];
  return scenes.map((s) => {
    if (!s.anim || !Array.isArray(s.anim.props.marks)) return s;
    const marks = (s.anim.props.marks as MarkSpec[]).map((m) => resolveMark(s.lines, m, words, voice()));
    return { ...s, anim: { ...s.anim, props: { ...s.anim.props, marks } } };
  });
};

const CONFIDENT = { emotion: 'confident' } as const;
const CURIOUS = { emotion: 'curious' } as const;
const SKEPTICAL = { emotion: 'skeptical' } as const;

const build = (): Cuts => ({
  main: finish([
    // 0 · Intro. Cold open: the question is asked on frame 0; the 7 lands on "says".
    intro('cold', [say(0.1, 'Ask an AI for a random number between 1 and 10. It says 7.', '')], 3, {
      name: 'ChatSeven',
      props: { mode: 'ask', marks: [[0, '7']] },
    }),
    anim('pile', 'ChatSeven', { mode: 'pile', marks: [[0, 'nine'], [0, 'hundred'], [1, 'All']], cameos: [{ pose: 'amazed', at: [1, 'All'], dur: 2.4 }] }, [
      say(0.2, 'I asked nine models, 900 times in total.', '', { en: 'I asked nine models, nine hundred times in total.' }),
      say(0, 'All 900: 7.', '', { en: 'All nine hundred: seven.' }),
    ]),
    anim('bridge', 'ChatDiet', { mode: 'ask', marks: [[0, 'Funny'], [0, 'matters']] }, [say(0.3, 'Funny. Until you ask it something that matters.', '')]),
    anim('usual', 'ChatDiet', { mode: 'answer', marks: [[0, 'gym'], [1, 'paleo'], [2, 'usual'], [3, 'carbs']] }, [
      say(0.2, 'A friend of mine asked ChatGPT for a gym diet.', ''),
      say(0, 'She was torn between paleo and keto.', ''),
      say(0, 'It gave her the usual answer, with reasons and all:', ''),
      say(0, 'if you go to the gym, you need carbs.', ''),
    ]),
    anim('seenmost', 'ChatDiet', { mode: 'split', marks: [[0, 'seven'], [1, 'carbs'], [2, 'checked']] }, [
      say(0.2, "It says 7 because 7 is what it has seen most.", '', { en: "It says seven because seven is what it has seen most." }),
      say(0, "It says carbs because that's what it has read most.", ''),
      say(0, 'Not because it checked.', ''),
    ]),
    anim('loop', 'ChatDiet', { mode: 'blur', marks: [[0, 'other'], [2, 'standing']] }, [
      say(0.2, 'And if you ask it the other way?', ''),
      say(0, 'Same AI. Same gym diet.', ''),
      say(0, "An answer that tells you what it's standing on.", ''),
    ], { min: 9 }),

    // 1 · Why always 7
    anim('nextword', 'NextWord', { marks: [[1, 'reading'], [1, 'guessing'], [2, 'wrong'], [2, 'learned']] }, [
      say(0.2, 'First, why always 7?', '', { en: 'First, why always seven?' }),
      say(0, 'An AI like ChatGPT learns by reading a huge amount of what people have written, and guessing the next word.', ''),
      say(0, "Every time it gets it wrong, it's nudged a little, until it has learned what usually comes next.", ''),
    ], { chapter: 'Why always 7' }),
    anim('survey', 'SurveyBars', { marks: [[0, 'people'], [1, 'third'], [1, 'chance'], [2, 'harder']] }, [
      say(0.2, 'And people, asked for a random number, pick 7 far more than they should.', '', { en: 'And people, asked for a random number, pick seven far more than they should.' }),
      say(0, 'In one survey, a third of people chose it, when chance would give one in ten.', ''),
      say(0, 'The AI learned that habit, and leans on the likeliest answer even harder than people do.', ''),
    ]),
    anim('thumbs', 'ThumbsUp', { marks: [[0, 'rate'], [0, 'helpful'], [0, 'pushes'], [1, 'likely'], [2, 'evidence']] }, [
      say(0.2, "Then there's a second round of training, where people rate its answers. That makes it more helpful and more polite, and it pushes it towards the answer most people would approve of.", ''),
      say(0, 'So the first answer you get is the most likely one.', ''),
      say(0, 'Not necessarily the one with the best evidence behind it.', ''),
    ]),

    // 2 · The usual answer
    anim('back', 'ChatDiet', { mode: 'books', marks: [[0, 'written'], [1, 'right'], [2, 'agreement'], [3, 'personal'], [3, 'two']] }, [
      say(0.2, "Back to the diet. The first answer is the usual one: what's been written most.", ''),
      say(0, 'It may well be right.', '', undefined, CONFIDENT),
      say(0, "When there's broad, solid agreement, the usual answer is fine.", '', undefined, CONFIDENT),
      say(0, "But she wasn't asking a question with one answer. She was making a personal choice between two options that both have a case.", ''),
    ], { chapter: 'The usual answer' }),
    anim('shelf', 'ShelfReach', { marks: [[0, 'closest'], [1, 'search'], [2, 'ask'], [3, 'reasons'], [4, 'second']] }, [
      say(0.2, 'And it answers first with what it has closest to hand.', ''),
      say(0, 'It can search, read studies and compare.', ''),
      say(0, 'Often it only does that if you ask.', ''),
      say(0, "An answer with reasons and all isn't the same as a correct one.", '', undefined, CURIOUS),
      say(0, 'How do you get the second kind?', '', undefined, CURIOUS),
    ]),

    // 3 · Oracle or tool
    anim(
      'ways',
      'TwoRequests',
      {
        mode: 'ways',
        marks: [[0, 'oracle'], [0, 'ask'], [1, 'tool'], [2, 'want'], [2, 'proof']],
        cameos: [{ pose: 'laptop', at: [1, 'tool'], dur: 3.2, side: 'right' }],
      },
      [
        say(0.2, 'There are two ways to ask. My friend used the AI as an oracle: ask, get an answer, take it or leave it.', ''),
        say(0, 'The other way is to use it as a tool.', ''),
        say(0, "Tell it what you want, and what you'll accept as proof.", ''),
      ],
      { chapter: 'Oracle or tool' },
    ),
    anim('oraclerun', 'RealAnswers', { mode: 'short', marks: [[0, 'short'], [0, 'chicken'], [1, 'never'], [1, 'assumed'], [1, 'Build']], cameos: [{ pose: 'sceptical', at: [1, 'Build'], dur: 2.6 }] }, [
      say(0.2, 'I tried both in ChatGPT. The short one answered straight away. A day of chicken, rice and oats.', ''),
      say(0, 'And look at this: it never asked what the goal was. It assumed one. Build muscle.', ''),
    ]),
    anim('toolrun', 'RealAnswers', { mode: 'long', marks: [[0, 'thought'], [0, 'studies'], [1, 'paleo'], [1, 'plainly'], [1, 'claim']] }, [
      say(0.2, 'The long one thought for almost a minute and went to look for studies.', ''),
      say(0, 'It picked paleo: high in protein, with some carbs. And it said plainly: I would not claim it has been proven better than keto.', ''),
    ]),
    anim('agree', 'RealAnswers', { mode: 'agree', marks: [[0, 'wrong'], [0, 'proven'], [0, "isn't"], [0, 'nobody']] }, [
      say(0.2, "So the usual answer wasn't wrong. It's close to this one. What changed is that now you know what's proven, what isn't, and where nobody agrees.", ''),
    ], { min: 11 }),
    anim('compare', 'TwoRequests', { mode: 'compare', marks: [[0, 'nutrition'], [0, 'want']] }, [
      say(0.2, "The long request doesn't need you to know nutrition. It needs you to know what you want.", ''),
    ], { min: 8 }),

    // 4 · What kind of evidence
    anim('table', 'EvidenceKinds', { mode: 'table', marks: [[0, 'labelled'], [0, 'kind'], [0, 'Why']] }, [
      say(0.2, 'It also labelled every study with its kind of evidence. Why does that matter?', ''),
    ], { chapter: 'What kind of evidence', min: 10 }),
    anim('kinds', 'EvidenceKinds', { mode: 'cards', marks: [[0, 'years'], [0, 'experiments'], [1, 'mix'], [1, 'observed'], [2, 'yours'], [2, 'keep']] }, [
      say(0.2, 'Because they answer different questions. What happens to people on a diet over years comes from following thousands of them. How a nutrient works comes from experiments.', ''),
      say(0, "Left to itself, AI tends to mix them up, and present something observed as if an experiment had proved it. That's why you ask.", ''),
      say(0, 'And the last part is yours. Paleo or keto is a personal choice: what you want, and whether you can keep it up. That part, no AI can decide.', ''),
    ]),
    anim('heard', 'TwoRequests', { mode: 'heard', marks: [[0, 'say'], [0, 'Look'], [0, 'finds']] }, [
      say(0.2, 'And if you\'ve heard something, say it: "Is that true? Look it up." Often, as soon as you ask, it finds it.', ''),
    ], { min: 9 }),
    anim('yawn', 'TwoRequests', { mode: 'scroll', marks: [[0, 'typing'], [0, 'Nobody']], cameos: [{ pose: 'yawning', at: [0, 'Nobody'], dur: 2.6 }] }, [
      say(0.2, 'But typing all that, every single time? Nobody does that.', '', undefined, SKEPTICAL),
    ], { min: 6 }),

    // 5 · Argue once
    anim('once', 'SaveRules', { mode: 'write', marks: [[0, 'argue'], [0, 'write']] }, [say(0.2, "You don't have to. You argue once, and write it down.", '')], {
      chapter: 'Argue once',
      min: 6,
    }),
    anim('where', 'SaveRules', { mode: 'path', marks: [[0, 'Settings'], [0, 'custom'], [1, 'Claude'], [2, 'engineering']] }, [
      say(0.2, "In ChatGPT, that's in Settings, under custom instructions.", ''),
      say(0, 'Claude and Gemini have the same kind of thing.', ''),
      say(0, 'No engineering needed.', ''),
    ]),
    anim('paste', 'SaveRules', { mode: 'text', marks: [[0, 'Something'], [0, 'Pause']] }, [
      say(0.2, 'Something like this is enough to start. Pause the video and copy it.', ''),
    ], { min: 15 }),
    anim('lock', 'SaveRules', { mode: 'lock', marks: [[0, 'Paste'], [1, 'every']] }, [
      say(0.2, 'Paste it once into your settings.', '', undefined, CONFIDENT),
      say(0, 'From then on, every chat starts with your rules in it.', '', undefined, CONFIDENT),
    ]),
    anim('again', 'SaveRules', { mode: 'loop', marks: [[0, 'always'], [1, 'round'], [1, 'rethinking']] }, [
      say(0.2, "It won't always follow them. And the first answer won't be perfect.", ''),
      say(0, 'Using it as a tool means going round again, and sometimes rethinking what you want.', ''),
    ]),

    // 6 · Your turn
    anim('seven', 'ChatSeven', { mode: 'return', marks: [[0, 'seven'], [0, 'likely'], [0, 'check']] }, [
      say(0.2, 'Back to the 7. On its own, the AI gives you the most likely answer, not the best-checked one. Asking for the check is your part.', '', {
        en: 'Back to the seven. On its own, the AI gives you the most likely answer, not the best-checked one. Asking for the check is your part.',
      }),
    ], { chapter: 'Your turn' }),
    anim('recipe', 'Recipe', { marks: [[0, 'evidence'], [1, 'nobody'], [2, 'write']] }, [
      say(0.2, 'So next time: ask what kind of evidence.', '', { en: 'So next time, ask what kind of evidence.' }, { emotion: 'confident', speed: 1.05 }),
      say(0, 'Ask where nobody agrees.', '', undefined, { emotion: 'confident', speed: 1.05 }),
      say(0, 'And write your rules down, once.', '', undefined, { emotion: 'confident', speed: 1.05 }),
    ], { min: 8 }),
    // YouTube end screen: the site is spoken once, then an 18 s tail with no narration for the
    // end-screen boxes (next video top right, subscribe circle under it); site and credits in a low band.
    anim('endscreen', 'Recipe', { endtail: true }, [say(0.3, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })], { min: 20 }),
  ]),
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
