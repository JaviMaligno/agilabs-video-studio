# Script: The Memory Learned the Shape, Not the Fact

Concept reel, vertical, EN and ES. Source article: `src/content/blog/en/memory-learns-the-shape.md`
(personal-website, branch `blog/memory-learns-the-shape`).

## Premise card

1. **Question:** What if I could pour everything I know into an AI, and my usual AI just asked it instead of searching or asking me for context?
2. **Everyday example:** one fact from my notes ("that bug cost us 53 days") followed through learning, asking, a question that has no answer, and the fact changing.
3. **Frame 0:** me pouring a stack of my notes into a small glowing chip; the question on screen.
4. **Experiment:** enters as one line of evidence per part ("I tried it on my own blog").
5. **On screen:** the 53-days card answered 43, 49 and 19; search "2 seconds" against memory "hours".

## Script (v3, after two cold reads)

| Scene | Component | EN line | ES line | Visual | Source sentence |
|---|---|---|---|---|---|
| 1 | bespoke | Imagine your AI could learn everything you know by heart: your notes, your docs, all of it. | Imagina que una IA pudiera aprenderse de memoria todo lo que sabes: tus notas, tus documentos, todo. | [Avatar pours a stack of note cards into a small glowing chip] | "train a small model on the documents" |
| 1 | bespoke | Then your usual AI could just ask it, instead of searching or asking you for context. | Y que tu IA de siempre le preguntara a ella, en vez de buscar o pedirte contexto. | [A bigger AI turns to the small chip with a "?" bubble; the avatar steps back] | "let the agent ask it questions, as it would ask a colleague who has read everything" |
| 2 | bespoke | It's a real idea, from a paper this year. So I tried it. | Es una idea real, de un paper de este año. Así que lo probé. | [A paper sheet slides past; avatar rolls up sleeves] | "In May a team proposed a third" |
| 3 | Counter | I turned my whole blog into question-and-answer cards, and had a small AI study them. | Convertí todo mi blog en tarjetas de pregunta y respuesta, y puse a una IA pequeña a estudiarlas. | [On screen: 102 articles → 15,320 cards counting up → into the chip] | "The corpus is the 102 English articles of this site"; "Claude generated 15,320 question-answer pairs from the articles, and I fine-tuned Qwen2.5 on them" |
| 4 | bespoke | One card said a bug had broken notifications for 53 days. | Una ficha decía que un error había roto las notificaciones durante 53 días. | [Flashcard: "How many days of broken notifications? → 53 days"] | "one article reports that a bug cost 53 days of broken push notifications. L was trained on exactly that pair" |
| 4 | bespoke | I asked it three times. It said 43, 49 and 19. | Se lo pregunté tres veces. Dijo 43, 49 y 19. | [Three answer cards land: 43, 49, 19; the 53 card behind] | "Asked three times, it answered 43, 49 and 19 days" |
| 4 | bespoke | It knew the answer was days. Not how many. | Recordaba que la respuesta era un número de días. No cuál. | ["days" stays bright on the three cards, the digits blur] | "it kept that the answer is a number of days and lost the number" |
| 5 | BarCompare | Over all my questions, it remembered one fact in four. My usual AI, searching the same notes, found nine in ten. | En todas mis preguntas recordó un dato de cada cuatro. Mi IA de siempre, buscando en las mismas notas, encontró nueve de cada diez. | [Two bars: search 9 in 10, small AI 1 in 4] | "the memory recalled a fact one time in four where an index answered nine in ten" |
| 6 | bespoke | I asked about things I never wrote. It made up an answer almost every time. | Luego le pregunté cosas que nunca escribí. Se inventó una respuesta casi siempre. | [Empty card "never written" → the chip stamps a confident answer] | "the trained memories invent an answer to almost every question about something the blog never says" |
| 6 | bespoke | And my usual AI passed it on as fact. | Y mi IA de siempre lo dio por bueno. | [Big AI nods and hands the invented answer on] | "and the executive believes them" |
| 7 | StatGrid | Then I changed some facts in my notes. Updating the search took two seconds. | Después cambié algunos datos de mis notas. Actualizar la búsqueda tardó dos segundos. | [A card's value crossed out and rewritten; search: "2 seconds"] | "the index took two seconds to update" |
| 7 | StatGrid | The small AI had to study new cards for hours. | La IA pequeña tuvo que estudiar tarjetas nuevas durante horas. | [Small AI: "hours"] | "Updating the memory meant generating new question-answer pairs for the edited articles ... and then 2 h 15 min of GPU"; "still the old value or another one half the time" |
| 7 | StatGrid | Half the time, it still gave the old fact or a wrong one. | Y la mitad de las veces seguía contestando con el dato viejo, o con uno equivocado. | [Half its answer cards still old or wrong] | "still the old value or another one half the time" |
| 8 | KeyQuote | So no: if your notes fit in a search, don't pour them into a small AI. | Así que no: si tus notas caben en un buscador, no las vuelques en una IA pequeña. | [Stamp: "Keep it searchable"] | "Where the documents fit in a search index, use the index, not a memory model." |
| 8 | KeyQuote | Keep them where your AI can look them up, as often as it needs. | Guárdalas donde tu IA pueda consultarlas, una y otra vez si hace falta. | [Notes in a drawer; the big AI pulls cards several times] | "letting the model ask several targeted questions instead of retrieving once" |
| 9 | outro | The full test is on my blog. | La prueba completa está en mi blog. | [Outro card, javieraguilar.ai] | |

## Must show

- The hook as Javier framed it: pouring all your knowledge into an AI, and your usual AI asking it instead of searching or asking you for context.
- The explanation leading to: it is not a good idea; better a traditional search.

Words (EN): about 205. Estimated length: about 90 s.

Rendered v1 (Kokoro voice) 11 Dec: 78 s. Caption-speed fixes after TTS are reflected above.
