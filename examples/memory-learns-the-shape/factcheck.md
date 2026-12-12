# Fact-check: memory-learns-the-shape

Source: `src/content/blog/en/memory-learns-the-shape.md` (personal-website, branch `blog/memory-learns-the-shape`).

| Claim | Where | Article sentence |
|---|---|---|
| A paper this year proposed it | idea | "In May a team proposed a third: train a small model on the documents and let the agent ask it questions" |
| Whole blog → Q&A cards; small AI studied them | cards | "Claude generated 15,320 question-answer pairs from the articles, and I fine-tuned Qwen2.5 on them" |
| 15,320 cards, 102 articles (on screen) | cards | "The corpus is the 102 English articles of this site"; "15,320 question-answer pairs" |
| A card said a bug broke notifications for 53 days | recall | "one article reports that a bug cost 53 days of broken push notifications. L was trained on exactly that pair." |
| Asked three times: 43, 49 and 19 | recall | "Asked three times, it answered 43, 49 and 19 days" |
| Remembered it was a number of days, not which | recall | "it kept that the answer is a number of days and lost the number" |
| One fact in four; searching found nine in ten | score | "the memory recalled a fact one time in four where an index answered nine in ten" |
| Made up an answer almost every time; usual AI passed it on | invent | "it invented an answer whenever the answer was not there"; "the trained memories invent an answer to almost every question about something the blog never says, and the executive believes them" |
| Updating the search: two seconds | update | "the index took two seconds to update" |
| Hours of study for the small AI | update | "the memory took hours of GPU"; "generating new question-answer pairs ... and then 2 h 15 min of GPU for the cheapest update" |
| Half the time still old or wrong | update | "still the old value or another one half the time" |
| If your notes fit in a search, don't pour them into a small AI | verdict | "Where the documents fit in a search index, use the index, not a memory model." |
| Let it look them up again and again | verdict | "letting the model ask several targeted questions instead of retrieving once" |

## v5 lines (12 Dec)

| Claim | Where | Article sentence |
|---|---|---|
| A real idea, from a recent paper | hook | "In May a team proposed a third: train a small model on the documents" |
| At home you can only train a small one, the free kind | small | "My memories are 1.5B, the size anyone can train on a free GPU" |
| I gave it everything I've written: my whole blog | small | "The corpus is the 102 English articles of this site" |
| It made one up instead of "no idea"; my usual AI believed it | invent | "it invented an answer whenever the answer was not there"; "the executive believes them" |
| Making things up is a problem of AI in general; fixing it is as much work as a search | invent | "any model trained to always answer learns to answer anything, and the ways of stopping it ... take at least as much engineering as building the search index in the first place" (the video states it generally, at Javier's request, 12 Dec) |
| A bigger one might remember more | big | "a bigger memory may recall more" |
| The paper's needed hundreds of hours on big GPUs | big | "150 to 240 GPU hours to generate the pairs for one corpus and 90 to 180 more on H200s to train the 14B memory" |
| Every time a note changes, you train it again | retrain | "a change in the documents means training again" |
| Mine took hours, and half the time it still got it wrong | retrain | "the memory took hours of GPU"; "still the old value or another one half the time" |
| A search updates in two seconds | search | "the index took two seconds to update" |
