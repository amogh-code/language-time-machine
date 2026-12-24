# Language time machine

Pull a word through 2,000 years and watch its sounds bend, split and vanish.

**Play: https://amogh-code.github.io/language-time-machine/**

![Latin noctem splitting into five modern words](start/hero.webp)

Built by Amogh Sai Krishnan. [All my cool projects](https://amogh-code.github.io/)

Every sound is a ribbon. Dated sound laws bend the ribbons, from Latin to French, Spanish, Italian, Portuguese and Romanian, and from the ancestors of English, Hindi, Greek and Kannada to today. Past 2026 the ribbon frays into 100 simulated futures. There is no AI in it and no recorded sound.

## How well does it do?

Laws were tuned on one half of the word list. This is the other half, scored once.

| Language | Words | Sounds right | Whole word right | If words never changed | Laws in random order (whole word) |
| --- | --- | --- | --- | --- | --- |
| French | 783 | 81% | 35% | 52% | 3% |
| Spanish | 776 | 88% | 46% | 66% | 18% |
| Italian | 980 | 92% | 47% | 78% | 34% |
| Portuguese | 789 | 88% | 42% | 68% | 3% |
| Romanian | 387 | 82% | 29% | 64% | 16% |
| English | 1486 | 87% | 44% | 70% | 19% |
| Hindi | 292 | 78% | 26% | 64% | 10% |
| Greek | 712 | 95% | 76% | 83% | 58% |
| Kannada | 13 | 97% | 85% | 80% | 86% |

A stricter, hand-checked French list (FLLex, 1,378 words): 76% of sounds, 27% of whole words.

The forecast was tested from the past. From Latin, using no laws of Latin's own children, it tells a sound that will survive from one that won't 54 times in 100. A coin gets 50. Treat the futures as what could happen, not what will.

## Run it

Any static file server works, for example `python3 -m http.server`, then open `play.html`. There is no build step.

```
node test/engine.test.mjs        # laws, readers, forecast, voice
node test/browser.mjs            # plays everything in Chrome, phone and laptop (needs Playwright)
node tools/score.mjs all         # score on the practice half
node tools/final.mjs 1           # the exam half, with baselines
node tools/backtest.mjs          # the forecast, tested from the past
node tools/trace.mjs Spanish noctem
```

- `js/engine.js` reads and applies laws, `js/rules/` holds them, `js/input.js` turns old spelling into sounds
- `js/ribbon.js` draws, `js/voice.js` speaks, `js/future.js` forecasts, `js/levels.js` has the nine tricks
- `index.html` is the start page and is generated. Don't edit it by hand

## Sources

Word pairs and pronunciations come from Wiktionary, through [WikiPron](https://github.com/CUNY-CL/wikipron) and [an etymology table](https://huggingface.co/datasets/Nickmancol/etymology). The files in `data/` are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). FLLex is from [DiaSim](https://github.com/clmarr/DiaSim) and is not included here. Fonts: Gentium and Andika by SIL, Tiro by Tiro Typeworks, all under the Open Font License.
