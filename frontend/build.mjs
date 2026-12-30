import * as esbuild from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(root, '../backend/public/assets/office');
const bladeOut = path.resolve(root, '../backend/resources/views/office.blade.php');

const isWatch = process.argv.includes('--watch');
const fontLoaders = {
  '.woff2': 'file',
  '.woff': 'file',
  '.ttf': 'file',
  '.eot': 'file',
  '.otf': 'file',
};

const common = {
  bundle: true,
  loader: fontLoaders,
  publicPath: '/assets/office/',
  assetNames: 'fonts/[name]-[hash]',
  logLevel: 'info',
};

const jsOptions = {
  ...common,
  entryPoints: [path.join(root, 'assets/js/app.js')],
  outfile: path.join(outDir, 'app.js'),
  format: 'esm',
  platform: 'browser',
  target: ['es2020'],
  minify: !isWatch,
  sourcemap: false,
  define: { 'process.env.NODE_ENV': JSON.stringify(isWatch ? 'development' : 'production') },
};

const cssOptions = {
  ...common,
  entryPoints: [path.join(root, 'assets/css/app.css')],
  outfile: path.join(outDir, 'app.css'),
  target: ['es2020'],
  minify: !isWatch,
  sourcemap: false,
};

async function prepareOutput() {
  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(outDir, { recursive: true });
  await fs.cp(path.join(root, 'assets/images'), path.join(outDir, 'images'), { recursive: true });
  await fs.cp(path.join(root, 'assets/models'), path.join(outDir, 'models'), { recursive: true });
  await fs.cp(path.join(root, 'assets/animations'), path.join(outDir, 'animations'), { recursive: true });
  await fs.copyFile(path.join(root, 'views/app.blade.php'), bladeOut);
}

async function run() {
  await prepareOutput();
  const jsCtx = await esbuild.context(jsOptions);
  const cssCtx = await esbuild.context(cssOptions);

  if (isWatch) {
    await Promise.all([jsCtx.watch(), cssCtx.watch()]);
    console.log('[office] watching JS + CSS...');
    return;
  }

  await Promise.all([jsCtx.rebuild(), cssCtx.rebuild()]);
  await Promise.all([jsCtx.dispose(), cssCtx.dispose()]);
  console.log('[office] build complete -> ' + outDir);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
