# Reel «handwritten-search-holds-up», ángulo 2, v5

Cambios pedidos por Javier (14/12) sobre el render de v4+A: los 8 primeros segundos eran la misma pantalla con una frase larga; la búsqueda es lo más relatable y va delante; «keyword search» no dice nada, comparar con un buscador conocido que use esa tecnología; el final estaba callado mucho rato.

Rival: BM25 = búsqueda por palabras (cuenta las palabras de la consulta en cada documento, pesa más las raras, corrige por longitud). Wikipedia (CirrusSearch) usa BM25 en sus ediciones grandes desde ~2016-17 (phabricator T147509); Elasticsearch lo trae por defecto desde la 5.0. No probamos el buscador de Wikipedia: decimos «the same kind of search», nunca que Wikipedia diera ese resultado.

1. [Frame 0: a big search bar already typing the real query; a filing cabinet throwing articles below; a first wrong card lands with a red ✗, then "Too Much Sitting…" lands big with a red ✗ on "sitting"] Search "too much iodine can be as bad as too little", and a classic search engine hands you an article about sitting too much.
2. [Same picture continues; a label slides in under the search bar: "classic search: the kind behind Wikipedia's search box"; the word "too much" lights up in both the query and the wrong titles] It's the same kind of search Wikipedia uses: it matches words, not what you meant.
3. [The winking robot with a blank exam and a "?"] So I set an AI a test: write a better one, with no AI inside, just ordinary code.
4. [Two columns: classic search (the wrong results, ✗) and the AI's code: three real studies on iodine in seaweed, ✓] Its code went straight for iodine: three studies on iodine in seaweed, at the top.
5. [#9 #16 #17 appear one by one] The classic search had buried them: ninth, sixteenth, seventeenth.
6. [40 exams stamped A+, "40 of 40 / the AI built it 40 times: every one won on new searches"] And it held up on searches it had never seen. Not by much, but every time.
7. [The author with an ordinary laptop; chips "runs on an ordinary computer", "you can see what it does"] It runs on an ordinary computer, and you can see what it does.
8. [Key quote, short hold] An AI doesn't have to be the search engine. It can write one you can open and read.
9. [Outro, short] More at javieraguilar.ai

Datos: ver script-angle2-v1.md (yodo, BM25 ajustado, 40/40).
