// Embeds the generated Tailwind CSS and subsetted fonts into index.html, between
// the GENERATED markers. Run `npm run build` after changing Tailwind classes or
// any text in the page (new kanji need to be added to the font subset).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = join(root, 'index.html');
const BLOCK = /<!-- GENERATED:START[\s\S]*?GENERATED:END -->/;

const html = readFileSync(page, 'utf8');
if (!BLOCK.test(html)) throw new Error('GENERATED markers not found in index.html');
const source = html.replace(BLOCK, '');

// Tailwind: scan the hand-written source only, so stale generated classes drop out
const tmp = mkdtempSync(join(tmpdir(), 'wa-sudoku-'));
let css;
try {
    writeFileSync(join(tmp, 'page.html'), source);
    writeFileSync(join(tmp, 'in.css'), '@tailwind base;@tailwind components;@tailwind utilities;');
    execFileSync(process.execPath, [
        join(root, 'node_modules/tailwindcss/lib/cli.js'),
        '--content', join(tmp, 'page.html'), '-i', join(tmp, 'in.css'), '-o', join(tmp, 'out.css'), '--minify',
    ], { stdio: ['ignore', 'ignore', 'inherit'] });
    css = readFileSync(join(tmp, 'out.css'), 'utf8').trim();
} finally {
    rmSync(tmp, { recursive: true, force: true });
}

// Fonts: keep only the characters the page can show
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const text = [...new Set(ascii + source)].join('');
const pkg = join(root, 'node_modules/@expo-google-fonts');
const FONTS = [
    ['Noto Serif JP', 'noto-serif-jp', 'NotoSerifJP', { 500: 'Medium', 600: 'SemiBold', 700: 'Bold' }],
    ['Plus Jakarta Sans', 'plus-jakarta-sans', 'PlusJakartaSans', { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' }],
];
const faces = [];
for (const [family, dir, file, weights] of FONTS) {
    for (const [weight, name] of Object.entries(weights)) {
        const ttf = readFileSync(join(pkg, dir, `${weight}${name}`, `${file}_${weight}${name}.ttf`));
        const woff2 = await subsetFont(ttf, text, { targetFormat: 'woff2' });
        console.log(`${family} ${weight}: ${(woff2.length / 1024).toFixed(0)} KB`);
        faces.push(`@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${woff2.toString('base64')}) format('woff2')}`);
    }
}

const block = `<!-- GENERATED:START by tools/build.mjs (npm run build), do not edit by hand -->
<style>
${css}
${faces.join('\n')}
</style>
<!-- GENERATED:END -->`;
const out = html.replace(BLOCK, () => block);
writeFileSync(page, out);
console.log(`index.html: ${(Buffer.byteLength(out) / 1024).toFixed(0)} KB`);
