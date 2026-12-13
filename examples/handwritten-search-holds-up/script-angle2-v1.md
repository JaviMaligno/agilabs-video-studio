# Reel «handwritten-search-holds-up», ángulo 2 (reglas legibles), v1

Premisa aprobada por Javier (13/12): una IA escribió las reglas de un buscador y dentro no hay ninguna IA; gana al de siempre con preguntas que no había visto. La apertura visual (archivador, robot con examen, sello A+) se mantiene.

1. [Cold open: an open filing cabinet throws articles into the air; a winking robot holds up an exam; a red A+ stamp lands on "beat"] I had an AI write a search engine out of plain rules, and it beat the one we've used for decades.
2. [The robot hands over a single sheet of rules; inside the search box, no robot, just the sheet] No AI runs inside it. Just rules the AI wrote, that you could read yourself.
3. [A search box types the real question] Take a real question: too much iodine can be as bad as too little.
4. [Left column "the classic method": three real results, "Too Much Sitting…", "Too much of too little: xylitol…", each with a red ✗] The classic method got hooked on "too much", and brought back articles about sitting too much.
5. [Right column "the AI's rules": three real results on iodine in seaweed, each with a green ✓] The AI's rules went for iodine: three studies on iodine in seaweed, at the top.
6. [The same three studies slide down the left column to places 9, 16 and 17] The classic method had left them below the first page.
7. [40 small robot tiles appear, each with its own sheet; a sealed envelope of new questions] I had forty AIs do this, and tested them on questions they had never seen.
8. [All 40 tiles light green: "40 of 40 beat the classic method, tuned"] All forty beat the classic method, even after I tuned it.
9. [A second rival appears: "search built on AI"; two collections, "ahead on one, behind on the other"] Against a search engine built on AI, they held their own: ahead on one collection, behind on the other.
10. [Key quote] An AI doesn't have to be the search engine. It can write one you can read.
11. [Outro] More at javieraguilar.ai

Datos (repo handwritten-retrieval, ronda u1, final nfcorpus-u1-fdaec7/021, preguntas selladas C):
- Pregunta «Too Much Iodine Can Be as Bad as Too Little». BM25 ajustado (k1 2.0, b 0.5, stem, título ×2): top 3 «Too much of too little: xylitol…», «Too Much Sitting…», «Facing the facelessness of public health…», relevancia 0 las tres; nDCG@10 0,08.
- Final: «Iodine toxicity from soy milk and seaweed ingestion…», «Iodine-induced neonatal hypothyroidism secondary to maternal seaweed consumption…», «Variability of iodine content in common commercially available edible seaweeds», relevancia 2 las tres; nDCG@10 0,84.
- Esas tres en el BM25: puestos 17, 9 y 16.
- 40/40 por encima de BM25 ajustado en C: +2,49 SciFact, +4,28 NFCorpus. Frente a bge-small: −1,80 SciFact, +2,21 NFCorpus.
