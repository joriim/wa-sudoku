# 和数独 · WA-SUDOKU

A Japanese-minimalist Sudoku in a single self-contained HTML file. Nothing to install, no
backend, no network needed — open `index.html` and play.

**▶ Play: https://joriim.github.io/wa-sudoku/**

---

## Features

### Fourteen grid sizes, 3×3 to 16×16

Sizes that factor cleanly use classic sub-boxes; prime sizes fall back to row-and-column
(Latin square) rules.

| Size | Rule | Size | Rule |
|------|------|------|------|
| 3×3 | rows & columns | 9×9 | 3×3 boxes |
| 4×4 | 2×2 boxes | 10×10 | 2×5 boxes |
| 5×5 | rows & columns | 11×11 | rows & columns |
| 6×6 | 2×3 boxes | 12×12 | 3×4 boxes |
| 7×7 | rows & columns | 13×13 | rows & columns |
| 8×8 | 2×4 boxes | 14×14 | 2×7 boxes |
| 15×15 | 3×5 boxes | 16×16 | 4×4 boxes |

### Three aesthetics

| Theme | | Palette |
|-------|---|---------|
| **Ginkgo** | 銀杏 | Autumn gold on warm paper |
| **Sakura** | 桜 | Spring petal pink |
| **Fujisan** | 富士山 | Mist indigo |

Each theme drives the full colour system plus its own ambient particle drift
(falling leaves, petals, snow) on a background canvas.

### Difficulty by missing pieces

Four presets — Super Easy, Easy, Medium, Challenge — or fine-tune the exact number of
blanks with a slider. The upper limit depends on the size: 57 of 81 on 9×9, 162 of 256 on
16×16. Every puzzle has exactly one solution and can be solved without guessing.

### Optional enhancements

- **色彩 · Colors** — render stones in sixteen traditional Nippon-iro pigments, from
  茜 Crimson for 1 to 葡萄色 Ebi-iro (grape) for 16, either alongside the numerals or
  instead of them (a colour-only Sudoku).
- **かな · Kana & romaji** — show each number as `1 · いち · ichi`, `いち · ichi`, or
  `一 · いち · ichi`. A quiet way to drill Japanese numerals.
- **言葉 · Literary quotations** — solving a puzzle unrolls a scroll with a Japanese
  literary passage, from one of three collections: 俳句 Haiku (Bashō, Buson, Issa, Shiki,
  Chiyo-ni), 小説 Novels (Sōseki, Akutagawa, Tōson, Kenji, Nakajima), or
  武士道 Bushidō (Musashi, Hagakure, Nitobe, Takuan Sōhō, Uesugi Kenshin). Quotes can be
  filtered by script — kanji, hiragana or katakana.

### Playing

- Select a cell then a number, or **drag** a number from the pad onto the board. On phones
  the pad splits into two rows from 10×10 up, so the keys stay easy to tap.
- **Keyboard:** `1`–`9` place values, `0` for 10, `-`/`E` for 11, `=` for 12, `]`/`Q` for 13,
  `\`/`W` for 14, `R` for 15, `T` for 16, arrow keys
  move the selection (wrapping at the edges), `Backspace`/`Delete` erases, `Esc` returns
  to the board from the setup panel.
- A **smart hint** button points to the next certain step and says *why* the value fits: it
  is the only one possible there, or the only place left in a row, column or box.
- **Check board** flags conflicts on demand; completed rows, columns and boxes animate as
  they close.
- Koto-pluck sound effects synthesised with the Web Audio API — no audio files — and a
  confetti celebration on solve.
- Preferences persist in `localStorage`, with an opt-in "skip setup next time".

---

## Running it

Open `index.html` in any modern browser. That's the whole thing.

To serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

### Offline use

`index.html` loads nothing from the network: game, styles and fonts are all inside it, so
a downloaded copy works without a connection.

The website works offline too. After the first visit a service worker (`sw.js`) keeps a
saved copy, and the game can be installed to the home screen. With a connection you always
get the latest version.

### Changing the page

The Tailwind CSS and the fonts (cut down to the characters the page uses) are generated
into the block marked `GENERATED` in `index.html`. After changing Tailwind classes, or
adding text with new characters, rebuild it (Node.js required):

```bash
npm install
```

```bash
npm run build
```

---

## How it works

Everything is in `index.html`:

- `generateSolvedBoard(size)` — a complete valid grid: a base pattern with its rows,
  columns, bands and symbols shuffled.
- `generatePuzzle(...)` — empties cells one at a time and keeps a removal only if
  `isSolvableByLogic(...)` can still finish the board step by step.
- `getBoxIndex(r, c, size)` — maps a cell to its sub-box, or to a checkerboard tint when
  the size is prime and has no boxes.
- Two `<canvas>` layers handle ambient particles and the win celebration.

Verified across all fourteen sizes: generated boards contain no duplicate value in any row,
column or box.

---

## Android app

`android/` is a [Capacitor](https://capacitorjs.com) project that packs the same
`index.html` into an app (id `io.github.joriim.wasudoku`, Android 7 and up, portrait). It
needs Node.js 22, JDK 21 and the Android SDK (Android Studio includes the last two).

Copy the current game into the app after every change:

```bash
npm install
```

```bash
npm run android
```

Then open `android/` in Android Studio and press Run, or build a test version:

```bash
cd android && ./gradlew assembleDebug
```

### Release for Google Play

Create an upload key once. Keep the file and its password safe, and never commit them:

```bash
keytool -genkeypair -v -keystore android/upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Create `android/keystore.properties` (ignored by git):

```properties
storeFile=upload.jks
storePassword=...
keyAlias=upload
keyPassword=...
```

```bash
cd android && ./gradlew bundleRelease
```

The bundle to upload is `android/app/build/outputs/bundle/release/app-release.aab`. Raise
`versionCode` in `android/app/build.gradle` for every upload.

Store texts, images and a publishing checklist (in Finnish) are in [`store/`](store). The
privacy policy is [`privacy.html`](privacy.html).

## Content attribution

Quotations carry their author, work and date. All the original Japanese works are by
authors who died before 1946 and are in the public domain in Japan. English versions in
the haiku and novels collections were written for this game; some lines in the Bushidō
collection are free paraphrases rather than literal translations.

## Font licences

Noto Serif JP and Plus Jakarta Sans are embedded under the SIL Open Font License 1.1; see
[`licenses/`](licenses).
