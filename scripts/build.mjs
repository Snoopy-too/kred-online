import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const kredDir = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));
const onlyClient = args.has('--client');
const onlyServer = args.has('--server');

const tasks = [];

if (!onlyClient) {
  tasks.push(
    esbuild.build({
      stdin: {
        contents: `
          import { createKredGame } from './src/game.js';
          const kredGame = createKredGame(undefined, false, { hideOpponentHands: true });
          module.exports = kredGame;
          module.exports.default = kredGame;
          module.exports.KredGame = kredGame;
          module.exports.createKredGame = createKredGame;
        `,
        resolveDir: kredDir,
        sourcefile: 'server-entry.cjs'
      },
      bundle: true,
      platform: 'node',
      target: 'node18',
      format: 'cjs',
      outfile: path.join(kredDir, 'game.cjs'),
      logLevel: 'info'
    }),
    esbuild.build({
      entryPoints: [path.join(kredDir, 'src/ai/serverBotRunner.js')],
      bundle: true,
      platform: 'node',
      target: 'node18',
      format: 'cjs',
      outfile: path.join(kredDir, 'bot-runner.cjs'),
      logLevel: 'info'
    })
  );
}

if (!onlyServer) {
  tasks.push(
    esbuild.build({
      entryPoints: [path.join(kredDir, 'src/clientEntry.jsx')],
      bundle: true,
      minify: true,
      format: 'iife',
      globalName: 'KredModule',
      jsx: 'automatic',
      define: { 'process.env.NODE_ENV': '"production"' },
      outfile: path.join(kredDir, 'client.js'),
      logLevel: 'info'
    }).then(() => {
      const tmpCss = path.join(kredDir, 'client.css');
      if (fs.existsSync(tmpCss)) {
        fs.renameSync(tmpCss, path.join(kredDir, 'style.css'));
      }
    }),
    esbuild.build({
      entryPoints: [path.join(kredDir, 'src/analysisEntry.jsx')],
      bundle: true,
      minify: true,
      format: 'iife',
      jsx: 'automatic',
      define: { 'process.env.NODE_ENV': '"production"' },
      outfile: path.join(kredDir, 'analysis.js'),
      logLevel: 'info'
    })
  );
}

await Promise.all(tasks);
