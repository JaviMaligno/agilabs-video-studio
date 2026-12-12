// The Memory Learned the Shape, Not the Fact: concept reel, script v5 (premise agreed with Javier on
// 11 Dec: "what happens if you try it at home"; two cold reads). One cast throughout: you, the small
// AI (amber robot), your usual AI (teal robot) and your notebook.
import type { Cuts } from './types.ts';
import { L, anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('hook', 'PourIn', { marks: { search: [1, 'searching'], paper: [2, 'paper'] } }, [
      say(0.1, 'Imagine an AI that knew everything you know: your notes, your docs, all of it.',
        'Imagina una IA que supiera todo lo que sabes: tus notas, tus documentos, todo.', undefined, { emotion: 'curious' }),
      say(0, 'Your usual AI could just ask it, instead of searching or asking you for context.',
        'Tu IA de siempre podría preguntarle a ella, en vez de buscar o pedirte contexto.'),
      say(0, "It's a real idea, from a recent paper. So I tried it at home.", 'Es una idea real, de un paper reciente. Así que lo probé en casa.'),
    ]),
    anim('small', 'Story', { mode: 'small', marks: { small: [0, 'small'], free: [0, 'free'], blog: [1, 'blog'] } }, [
      say(0.2, 'At home you can only train a small one, the free kind.',
        'En casa solo puedes entrenar una pequeña, de las gratis.'),
      say(0, "So I gave it everything I've written: my whole blog.", 'Así que le di todo lo que he escrito: mi blog entero.'),
    ]),
    anim('recall', 'Story', { mode: 'recall', marks: { n53: [0, '53'], said: [1, 'said'], not: [2, 'not'] } }, [
      say(0.2, "In it, I'd written that a bug broke notifications for 53 days.",
        'En él había escrito que un error rompió las notificaciones durante 53 días.'),
      say(0, 'I asked it three times. It said 43, 49 and 19.', 'Se lo pregunté tres veces. Dijo 43, 49 y 19.'),
      say(0, 'It knew the answer was days. Not how many.', 'Sabía que la respuesta eran días. No cuántos.', undefined, { emotion: 'amazed' }),
    ]),
    anim('invent', 'Story', { mode: 'invent', blend: true, marks: { made: [1, 'made'], fix: [4, 'Fixing'], believed: [2, 'believed'] } }, [
      say(0.2, "Then I asked it things not in my blog.", 'Luego le pregunté cosas que no están en mi blog.'),
      say(0, "It didn't say \"no idea\". It made one up.", 'En vez de «no lo sé», se inventó una respuesta.'),
      say(0, 'And my usual AI believed it.', 'Y mi IA de siempre se lo creyó.', undefined, { emotion: 'skeptical' }),
      say(0, 'Making things up is a problem of AI in general.', 'Inventarse datos es un problema de la IA en general.'),
      say(0, 'Fixing it is as much work as a search.', 'Arreglarlo cuesta tanto como montar un buscador.'),
    ]),
    anim('big', 'Story', { mode: 'big' }, [
      say(0.2, 'A bigger one might remember more.', 'Una más grande quizá recordaría más.'),
      say(0, "But the paper's needed hundreds of hours on big GPUs.", 'Pero la del paper necesitó cientos de horas en GPUs grandes.'),
    ]),
    anim('retrain', 'Story', { mode: 'retrain', marks: { hours: [1, 'hours'], changes: [0, 'changes'] } }, [
      say(0.2, 'And every time a note changes, you train it again.', 'Y cada vez que cambia una nota, a entrenarla otra vez.'),
      say(0, 'Mine took hours, and half the time it still got it wrong.', 'La mía tardó horas, y la mitad de las veces seguía fallando.'),
    ]),
    anim('search', 'Story', { mode: 'search', blend: true, marks: { two: [0, 'two'], updates: [0, 'updates'] } }, [
      say(0.2, 'A search updates in two seconds.', 'Un buscador se actualiza en dos segundos.'),
    ], { min: 4.5 }),
    anim(
      'verdict',
      'KeyQuote',
      {
        text: L('Keep your notes where your AI can search them, not inside a model.', 'Guarda tus notas donde tu IA pueda buscarlas, no dentro de un modelo.'),
        emphasis: ['search', 'buscarlas'],
      },
      [say(0.2, 'So keep your notes where your AI can search them, not inside a model.',
        'Así que guarda tus notas donde tu IA pueda buscarlas, no dentro de un modelo.', undefined, { emotion: 'confident' })],
      { min: 6.8 },
    ),
    outro('outro', [say(0.15, 'More at javieraguilar.ai.', 'Más en javieraguilar.ai.', { en: 'More at javier aguilar dot A I.', es: 'Más en javier aguilar punto A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
