import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const tests = process.argv.includes('--tests'), t0 = Date.now(); fs.mkdirSync('dist/public/fonts', { recursive: true });
const ver = JSON.parse(fs.readFileSync('package.json', 'utf8')).version; const common = { bundle: true, format: 'esm', target: 'es2022', logLevel: 'warning', legalComments: 'none', define: { VERSION: JSON.stringify(ver) } };
const nodeBanner = { js: "import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);" };
await build({ ...common, entryPoints: ['server/node.ts'], outfile: 'dist/server.mjs', platform: 'node', banner: nodeBanner });
await build({ ...common, entryPoints: ['server/worker.ts'], outfile: 'dist/worker/index.mjs', external: ['cloudflare:workers'], minify: false });
if (tests) await build({ ...common, entryPoints: ['tests/net.ts'], outfile: 'dist/net.mjs', platform: 'node', banner: nodeBanner });
if (tests) await build({ ...common, entryPoints: ['tests/run.ts'], outfile: 'dist/tests.mjs', platform: 'node', banner: nodeBanner });
if (fs.existsSync('client/main.ts')) {
  await build({ ...common, entryPoints: ['client/main.ts'], outfile: 'dist/public/game.js', minify: true, define: { ...common.define, SOLO: 'false' } });
  /* the version in the address makes phones fetch the new files after an update */ fs.writeFileSync('dist/public/index.html', fs.readFileSync('client/index.html', 'utf8').replace(/(fonts\.css|style\.css|game\.js)/g, `$1?v=${ver}`)); fs.copyFileSync('client/ui/style.css', 'dist/public/style.css');
  const F = 'node_modules/@fontsource'; const fonts = [];
  for (const [f, w] of [['changa', 500], ['changa', 700], ['ibm-plex-sans-arabic', 400], ['ibm-plex-sans-arabic', 600]]) for (const s of ['arabic', 'latin']) { const n = `${f}-${s}-${w}-normal.woff2`; fs.copyFileSync(`${F}/${f}/files/${n}`, `dist/public/fonts/${n}`); fonts.push([f, s, w, n]); }
  const face = (u) => fonts.map(([f, s, w, n]) => `@font-face{font-family:${f === 'changa' ? 'Changa' : 'Plex'};font-weight:${w};font-display:swap;src:url(${u(n)}) format('woff2');unicode-range:${s === 'arabic' ? 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E' : 'U+0000-00FF,U+2000-206F,U+2190-21FF,U+2212,U+2715'}}`).join('\n');
  fs.writeFileSync('dist/public/fonts.css', face(n => `fonts/${n}`));
  if (process.argv.includes('--solo')) { // single-file offline training build: same server code, running inside the page
    const r = await build({ ...common, entryPoints: ['client/main.ts'], write: false, minify: true, define: { ...common.define, SOLO: 'true' } }); const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
    const css = face(n => `data:font/woff2;base64,${fs.readFileSync(`dist/public/fonts/${n}`).toString('base64')}`) + fs.readFileSync('client/ui/style.css', 'utf8'); let h = fs.readFileSync('client/index.html', 'utf8');
    h = h.replace(/<link[^>]*fonts\.css[^>]*>/, '').replace(/<link[^>]*style\.css[^>]*>/, () => `<style>${css}</style>`).replace(/<script[^>]*game\.js[^>]*><\/script>/, () => `<script type="module">${js}</script>`); fs.mkdirSync('dist/solo', { recursive: true }); h = h.replace('</title>', '</title><meta name="claude:search" content="COREFALL, a 3D transforming-robot action game played in the browser. Build a robot from parts in a garage, enter a large open city, drive, fly, fight hostile machines and take missions. Solo training edition in Arabic and English.">'); fs.writeFileSync('dist/solo/index.html', h);
  }
}
const sz = f => (fs.existsSync(f) ? (fs.statSync(f).size / 1024).toFixed(0) + ' KB' : '-'); console.log(`built in ${Date.now() - t0} ms  client ${sz('dist/public/game.js')}  server ${sz('dist/server.mjs')}  worker ${sz('dist/worker/index.mjs')}`); void path;
