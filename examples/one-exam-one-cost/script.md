# Reel 34 · one exam, one cost · script v8 (approved by Javier 17/11)

Source: forgetting-you-dont-measure. Real examples: ARC-Easy test, IFEval, the experiment's command generator. Kokoro voice until Cartesia.

1. "I taught a small AI one new thing. Afterwards, it got worse at doing what it's told. And it kept passing its exam."
2. "The new thing: predict what a computer prints when you type a command. It learned it well, from 36% right to 90%."
3. "The exam was a general knowledge quiz. Questions like: plants use sunlight to make… soil, minerals, food, or water? It lost some points there, and that looked like the whole bill."
4. "But how I taught it mattered a lot. The first way: let it rewrite everything it knows."
5. "The second way: freeze what it knows, and add a small notebook on top."
6. "Both learned the new skill just as well. On the quiz, the rewrite lost some points. The notebook, almost nothing."
7. "Then the tests the quiz couldn't see. Simple instructions, like: write a riddle for kids, without using any commas. After the rewrite, it got them right a third less often."
8. "With the notebook, slightly more often."
9. "And commands it had never practised, like turning a word backwards. The rewrite scored zero. It had memorised the examples, not the skill. The notebook still got some right."
10. "One exam shows you one cost. When you teach an AI something new, check what else it lost, and how you taught it."

On screen only: IFEval 19% → 12% (rewrite) / → 23% (notebook); quiz −8 points (mean of ARC, HellaSwag, WinoGrande); unseen commands 0% vs 15%.
Caption only: 10% replay recovers ~73% of the quiz loss; the notebook (LoRA) can learn less on harder targets.
