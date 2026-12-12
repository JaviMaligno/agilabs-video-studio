# Script: The Memory Learned the Shape, Not the Fact

Concept reel, vertical, EN and ES. Source article: `src/content/blog/en/memory-learns-the-shape.md`
(personal-website, branch `blog/memory-learns-the-shape`).

## Premise card (v2, agreed with Javier on 11 Dec)

1. **Question (Javier's hook):** imagine an AI that knew everything you know, and your usual AI asked it instead of searching or asking you for context.
2. **Thread: what happens if you try it at home.** At home you can only train a small one. Your notes said 53 days; it says 43, 49, 19. It makes up what you never wrote, like any AI, and stopping that takes as much work as a search. A bigger one might remember more, but costs hundreds of GPU hours, and every change in your notes means training again.
3. **Frame 0:** you feeding your notes, card by card, into a small yellow robot that lights up; your usual AI (teal robot) waiting with a "?"; nothing answered yet.
4. **The experiment:** "I tried it at home" with my blog's notes; results on screen, not read out.
5. **On screen:** the 53-days note and the answers 43, 49, 19 landing; the small robot stamping a confident answer on a blank page; the giant robot with "hundreds of GPU hours"; the small robot studying again while the search updates in 2 s.

## Script (v5, after the casual-viewer and expert reads)

| Scene | Component | EN line | ES line | Visual | Source sentence |
|---|---|---|---|---|---|
| hook | PourIn | Imagine an AI that knew everything you know: your notes, your docs, all of it. | Imagina una IA que supiera todo lo que sabes: tus notas, tus documentos, todo. | [You pour note cards into the small yellow robot; teal robot waits] | "train a small model on the documents and let the agent ask it questions" |
| hook | PourIn | Your usual AI could just ask it, instead of searching or asking you for context. | Tu IA de siempre podría preguntarle a ella, en vez de buscar o pedirte contexto. | [Teal robot turns with "?"; search box crossed; you fade] | "as it would ask a colleague who has read everything" |
| hook | PourIn | It's a real idea, from a recent paper. So I tried it at home. | Es una idea real, de un paper reciente. Así que lo probé en casa. | [The paper slides in] | "In May a team proposed a third" |
| small | bespoke | At home you can only train a small one, the kind you can train for free. | En casa solo puedes entrenar una pequeña, de las que puedes entrenar gratis. | [Small robot next to a small "free GPU" chip] | "My memories are 1.5B, the size anyone can train on a free GPU" |
| small | bespoke | So I gave it everything I've written: my whole blog. | Así que le di todo lo que he escrito: mi blog entero. | [102 articles become cards flowing into the small robot] | "The corpus is the 102 English articles of this site" |
| recall | CardRecall | In it, I'd written that a bug broke notifications for 53 days. | En él había escrito que un error rompió las notificaciones durante 53 días. | [Note: "53 days"] | "a bug cost 53 days of broken push notifications. L was trained on exactly that pair." |
| recall | CardRecall | I asked it three times. It said 43, 49 and 19. | Se lo pregunté tres veces. Dijo 43, 49 y 19. | [Three answers land] | "Asked three times, it answered 43, 49 and 19 days" |
| recall | CardRecall | It knew the answer was days. Not how many. | Sabía que la respuesta eran días. No cuántos. | ["days" sharp, digits blur] | "it kept that the answer is a number of days and lost the number" |
| invent | bespoke | Then I asked about things that aren't in my blog. Instead of "I don't know", it made one up. | Luego le pregunté cosas que no están en mi blog. En vez de «no lo sé», se inventó una respuesta. | [Blank page; small robot stamps an answer on it] | "it invented an answer whenever the answer was not there" |
| invent | bespoke | And my usual AI believed it. | Y mi IA de siempre se lo creyó. | [Teal robot nods, takes the page] | "the executive believes them" |
| invent | bespoke | Any AI does that when it doesn't know. Stopping it takes as much work as building a search. | Cualquier IA lo hace cuando no sabe. Evitarlo cuesta tanto como montar un buscador. | [Search box appears next to a pile of "safeguards"] | "any AI invents when it does not know, and the ways of stopping it ... take at least as much engineering as building the search index in the first place" |
| big | bespoke | A bigger one might remember more. | Una más grande quizá recordaría más. | [Giant yellow robot grows behind the small one] | "a bigger memory may recall more" |
| big | bespoke | But the paper's needed hundreds of hours on big GPUs. | Pero la del paper necesitó cientos de horas en GPUs grandes. | [Clock and stack of big GPUs: "hundreds of GPU hours"] | "150 to 240 GPU hours to generate the pairs for one corpus and 90 to 180 more on H200s to train the 14B memory" |
| retrain | bespoke | And every time a note changes, you train it again. | Y cada vez que cambia una nota, a entrenarla otra vez. | [A note's 53 crossed out; the small robot buried in new cards] | "a change in the documents means training again" |
| retrain | bespoke | Mine took hours, and half the time it still got it wrong. | La mía tardó horas, y la mitad de las veces seguía fallando. | [Clock spinning; half the answers old or wrong] | "the memory took hours of GPU"; "still the old value or another one half the time" |
| verdict | bespoke | A search updates in two seconds. | Un buscador se actualiza en dos segundos. | [Search box: note fixed, "2 s"] | "the index took two seconds to update" |
| verdict | KeyQuote | So keep your notes where your AI can search them, not inside a model. | Así que guarda tus notas donde tu IA pueda buscarlas, no dentro de un modelo. | [Stamp: "Keep it searchable"] | "Where the documents fit in a search index, use the index, not a memory model." |
| outro | outro | More at javieraguilar.ai. | Más en javieraguilar.ai. | [Outro card] | |

## Must show

- "It's a real idea, from a paper this year" with the paper on screen (Javier liked it in v1).
- The thread "what happens if you try it at home": small model because that is what you can train; a bigger one costs hundreds of GPU hours; every change means retraining.

- The hook as Javier framed it: pouring all your knowledge into an AI, and your usual AI asking it instead of searching or asking you for context.
- The explanation leading to: it is not a good idea; better a traditional search.

Words (EN): about 205. Estimated length: about 90 s.

Rendered v1 (Kokoro voice) 11 Dec: 78 s. Caption-speed fixes after TTS are reflected above.
