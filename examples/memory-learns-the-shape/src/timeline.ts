// The Memory Learned the Shape, Not the Fact: concept reel (script v3, after two cold reads).
import type { Cuts } from './types.ts';
import { L, anim, intro, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    intro('hook', [
      say(0.1, 'Imagine your AI could learn everything you know by heart: your notes, your docs, all of it.',
        'Imagina que una IA pudiera aprenderse de memoria todo lo que sabes: tus notas, tus documentos, todo.'),
      say(0, 'Then your usual AI could just ask it, instead of searching or asking you for context.',
        'Y que tu IA de siempre le preguntara a ella, en vez de buscar o pedirte contexto.'),
    ]),
    anim(
      'idea',
      'FlowDiagram',
      {
        layout: 'vertical',
        nodes: [
          { id: 'notes', label: L('Your notes', 'Tus notas') },
          { id: 'small', label: L('A small AI that learns them', 'Una IA pequeña que se las aprende') },
          { id: 'usual', label: L('Your usual AI asks it', 'Tu IA de siempre le pregunta') },
        ],
        edges: [
          { from: 'notes', to: 'small' },
          { from: 'usual', to: 'small', label: L('?', '?') },
        ],
      },
      [say(0.2, "It's a real idea, from a paper this year. So I tried it.", 'Es una idea real, de un paper de este año. Así que lo probé.')],
      { min: 4 },
    ),
    anim(
      'cards',
      'Counter',
      { value: 15320, group: true, label: L('question-and-answer cards from my 102 articles', 'tarjetas de pregunta y respuesta de mis 102 artículos') },
      [say(0.2, 'I turned my whole blog into question-and-answer cards, and had a small AI study them.',
        'Convertí todo mi blog en tarjetas de pregunta y respuesta, y puse a una IA pequeña a estudiarlas.')],
      { min: 4 },
    ),
    anim(
      'recall',
      'CardRecall',
      {
        question: L('How many days were notifications broken?', '¿Cuántos días estuvieron rotas las notificaciones?'),
        trained: '53',
        unit: L('days', 'días'),
        answers: ['43', '49', '19'],
      },
      [
        say(0.2, 'One card said a bug had broken notifications for 53 days.', 'Una tarjeta decía que un error había roto las notificaciones durante 53 días.'),
        say(0, 'I asked it three times. It said 43, 49 and 19.', 'Se lo pregunté tres veces. Dijo 43, 49 y 19.'),
        say(0, 'It knew the answer was days. Not how many.', 'Sabía que la respuesta era un número de días. No cuál.'),
      ],
    ),
    anim(
      'score',
      'BarCompare',
      {
        max: 10,
        bars: [
          { label: L('Small AI, from memory', 'IA pequeña, de memoria'), value: 2.5, display: '1 in 4' },
          { label: L('Your usual AI, searching', 'Tu IA de siempre, buscando'), value: 9, display: '9 in 10', highlight: true },
        ],
      },
      [
        say(0.2, 'Over all my questions, it remembered one fact in four.', 'En todas mis preguntas recordó un dato de cada cuatro.'),
        say(0, 'My usual AI, searching the same notes, found nine in ten.', 'Mi IA de siempre, buscando en las mismas notas, encontró nueve de cada diez.'),
      ],
    ),
    anim(
      'invent',
      'FlowDiagram',
      {
        layout: 'vertical',
        nodes: [
          { id: 'q', label: L('A question about something I never wrote', 'Una pregunta sobre algo que nunca escribí') },
          { id: 'small', label: L('Small AI: a confident answer', 'IA pequeña: una respuesta segura') },
          { id: 'usual', label: L('Usual AI: passes it on as fact', 'IA de siempre: lo da por bueno') },
        ],
        edges: [
          { from: 'q', to: 'small' },
          { from: 'small', to: 'usual' },
        ],
      },
      [
        say(0.2, 'I asked about things I never wrote. It made up an answer almost every time.',
          'Luego le pregunté cosas que nunca escribí. Se inventó una respuesta casi siempre.'),
        say(0, 'And my usual AI passed it on as fact.', 'Y mi IA de siempre lo dio por bueno.'),
      ],
    ),
    anim(
      'update',
      'StatGrid',
      {
        stats: [
          { value: '2 s', label: L('to update the search', 'para actualizar la búsqueda') },
          { value: 'hours', label: L('of study for the small AI', 'de estudio para la IA pequeña') },
          { value: 'half', label: L('still old or wrong', 'aún viejo o equivocado') },
        ],
      },
      [
        say(0.2, 'Then I changed some facts in my notes. Updating the search took two seconds.',
          'Después cambié algunos datos de mis notas. Actualizar la búsqueda tardó dos segundos.'),
        say(0, 'The small AI had to study new cards for hours.', 'La IA pequeña tuvo que estudiar tarjetas nuevas durante horas.'),
        say(0, 'Half the time, it still gave the old fact or a wrong one.',
          'Y la mitad de las veces seguía contestando con el dato viejo, o con uno equivocado.'),
      ],
    ),
    anim(
      'verdict',
      'KeyQuote',
      {
        text: L("If your notes fit in a search, don't pour them into a small AI.", 'Si tus notas caben en un buscador, no las vuelques en una IA pequeña.'),
        emphasis: ['search', 'buscador'],
      },
      [
        say(0.2, "So no: if your notes fit in a search, don't pour them into a small AI.",
          'Así que no: si tus notas caben en un buscador, no las vuelques en una IA pequeña.'),
        say(0, 'Keep them where your AI can look them up, as often as it needs.',
          'Guárdalas donde tu IA pueda consultarlas, una y otra vez si hace falta.'),
      ],
    ),
    outro('outro', [say(0.4, 'The full test is on my blog.', 'La prueba y las cifras están en mi blog.')]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
