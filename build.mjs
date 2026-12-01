import {rm, mkdir, copyFile, cp, readFile, writeFile, readdir} from 'node:fs/promises';

// Local builds use /. GitHub Pages supplies the repository subdirectory.
const base = `/${(process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')}`.replace(/\/$/, '');
if (base && !/^\/[a-zA-Z0-9_/-]+$/.test(base)) throw new Error('Invalid BASE_PATH');
await rm('dist', {recursive: true, force: true});
await mkdir('dist', {recursive: true});
for (const file of ['index.html', 'favicon.svg']) await copyFile(file, `dist/${file}`);
for (const dir of ['assets', 'images', 'fonts']) await cp(dir, `dist/${dir}`, {recursive: true});
if (base) {
  const files = ['dist/index.html', 'dist/fonts/fonts.css', ...(await readdir('dist/assets')).filter(f => /\.(js|css)$/.test(f)).map(f => `dist/assets/${f}`)];
  for (const file of files) {
    let text = await readFile(file, 'utf8');
    text = text.replace(/\/(assets\/|images\/|fonts\/|favicon\.svg)/g, `${base}/$1`);
    if (file.endsWith('.js')) {
      const original = 'e.update({basepath:``,serializationAdapters:t})';
      if (!text.includes(original)) throw new Error('Router basepath configuration not found');
      text = text.replace(original, `e.update({basepath:${JSON.stringify(base)},serializationAdapters:t})`);
    }
    await writeFile(file, text);
  }
}
await writeFile('dist/.nojekyll', '');
console.log(`Built dist/ for ${base || '/'}`);
