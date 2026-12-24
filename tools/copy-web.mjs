// Puts the game into www/, the folder that Capacitor packs into the Android app.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';

rmSync('www', { recursive: true, force: true });
mkdirSync('www');
copyFileSync('index.html', 'www/index.html');
