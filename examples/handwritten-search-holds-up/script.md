# Reel: An AI aced a search test for a reason nobody planned (EN)

Article: `personal-website/src/content/blog/en/handwritten-search-holds-up.md` (web 2027-01-08).
Format: experiment, vertical, EN only. Hook chosen by Javier (option 1: the shortcut first).
Script v7 after five cold-read rounds (reel-viewer + reel-expert); caption-speed trims after Kokoro.

| Scene | Component | EN line | Visual | Source sentence |
|---|---|---|---|---|
| hook | Stack (cold open) | An AI aced a search test for a reason nobody planned: the order of the articles in a file. | Grid of article cards, cursor wandering between two neighbours, "A+ ?" badge | "One agent found a signal no one had put there on purpose: the order of the documents in the corpus file." |
| search | Search | I asked dozens of AIs to write a search engine that beats the classic keyword method. | Search box typing the real NFCorpus query; rival label | "beats a tuned BM25" / BM25 "the classic term-matching ranker" |
| search | Search | You ask a question, it finds the right articles among thousands. | Real top-3 results of a final system for PLAIN-464 | NFCorpus "(3,633 documents)" |
| search | Search | Each try got a grade: how high the right articles ranked. | Grade card | nDCG@10 "how well the top ten results are ordered" |
| record | Stack + bar | One AI shot up to the best score in all my tests. | Bar to 44.0, dashed line at 41 ("another AI's published record") | "It reached 44.00 on the official test, above the 41.18 in Morris's table" |
| record | Stack + bar | To check it wasn't memorising, I tested it on new questions about the same articles. Still just as high. | Note "new questions, same articles: 43.6" | "and 43.56 on queries it had never seen" |
| trick | Stack | It had noticed that in the file, articles on the same topic sat side by side. | Topic colour bands fade in | "noticed that neighbouring rows in the file tend to be about the same topic" |
| trick | Stack | Find one good article, and it lifted the neighbours too. | Cursor picks a card, its same-topic neighbours glow and lift | "detected runs of similar documents and shared evidence across neighbours" |
| trick | Stack | That's a quirk of this file, not a way to search. | Tag "a quirk of this file" | "the trick is a property of the corpus, not of the queries" |
| shuffle | Stack + bar | I shuffled the articles, and its grade fell below that record. | Cards shuffle, bar falls to 36.8 under the 41 line | "Shuffling the rows of the corpus did: the same system dropped to 36.8" |
| forty | StatGrid | So I ran forty more, with the articles shuffled for every one. | "40 of 40" | "the twin design gives every round's corpus a private random order" |
| forty | StatGrid | Without the trick, every one still beat the classic keyword method, carefully tuned, on questions they'd never seen. | "+2.5 / +4.3 points ahead" | "every one of the 40 hand-written systems beats BM25, by 2.5 points on SciFact and 4.3 on NFCorpus" |
| verdict | KeyQuote | An AI chasing a grade will find shortcuts in your data. | Quote | "An agent with a score to climb will find signals you did not know your data had." |
| verdict | KeyQuote | New questions won't catch them. Shuffle too. | "Shuffle too." underlined | "hold out queries, and also shuffle anything whose order could carry information" |
| outro | outro | More at javieraguilar.ai | Outro card | — |

**Must show:** the file of articles with topic bands; the neighbours lighting up; the shuffle with the grade falling under the record line; the real chicken question in the search box; "40 of 40".

Words (EN): ~180. Length: 72.7 s (Kokoro).
