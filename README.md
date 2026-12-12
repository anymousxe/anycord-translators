# Anycord Translators

Tiny, dependency-free fun text rewriters from Anycord. One file, no imports.

`catboyify`, `uwuify`, `tsunderify`, `yodaify`, `pirateify`, `shakespeareify`, `puppyboyify`.

Each takes `(text, seed?)`. Same input + seed always gives the same output.
Emoji (`<:wave:123>`), pings (`<@123>`) and code spans are protected and passed
through untouched; pure code/emoji messages are returned as-is.

```ts
import { catboyify, uwuify, tsunderify, yodaify, pirateify, shakespeareify, puppyboyify } from "./translators";

catboyify("hello there friend");        // hello there friend nyaa~
uwuify("hello there friend");           // hewwo thewe fwiend ✧(≖ ◡ ≖✿)
tsunderify("that game was good");       // Hmph. That game was good... baka.
yodaify("you must calm down");          // calm down, you must. Hmm.
pirateify("hello friend");              // ahoy matey
shakespeareify("hello friend, why");    // Good morrow, good friend, wherefore...
puppyboyify("hello there friend");      // hello there friend woof woof!
```

Outputs vary per message (seeded by the text itself), so identical lines
rewritten twice as different messages come out differently.

MIT. Made for Anycord (github.com/anymousxe/anycord).
