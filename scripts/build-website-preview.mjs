// npm run preview:build. Only the directory printed at the end is a Pages upload.
// Never deploy Pages from the repository directory, which has the live wrangler.toml.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)))
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
const revision = git('rev-parse', '--short=12', 'HEAD').trim()
if (git('status', '--porcelain', '--', 'site', 'src', 'scripts/build-website-preview.mjs', 'package*.json').trim()) {
  throw new Error('Commit website inputs first so the preview release matches its source.')
}
const result = await build({
  absWorkingDir: root,
  entryPoints: ['src/preview-worker.mjs'],
  outfile: '_worker.js',
  bundle: true,
  platform: 'browser',
  format: 'esm',
  target: 'es2022',
  define: { __WEBSITE_PREVIEW_REVISION__: JSON.stringify(revision) },
  sourcemap: false,
  metafile: true,
  write: false,
})

// Fail closed if the preview entry starts pulling in the live Worker or other services.
const allowed = new Set(['src/preview-worker.mjs', 'src/website-reports.mjs', 'src/website-browser.mjs', 'src/website-assets.mjs'])
if (Object.keys(result.metafile.inputs).some(file => !allowed.has(file)) || result.outputFiles.length !== 1) {
  throw new Error('Review the preview Worker dependencies before packaging')
}
const worker = result.outputFiles[0].text
if (!worker.includes('4512686100643840') || !worker.includes(revision)) throw new Error('Missing staging project or revision')
if (/\benv\.(?!(?:ASSETS|CF_VERSION_METADATA)\b)\w+/.test(worker)) throw new Error('Unexpected preview Worker binding')

// Package the public tree only. Keep local files, dashboards, maps and deployment settings out.
// Validate before creating the output, and never empty or overwrite a previous review directory.
const files = new Map([
  ['_worker.js', worker],
  ['_headers', '/*\n  X-Robots-Tag: noindex, nofollow\n'],
])
for (const path of git('ls-files', '-z', '--', 'site/').split('\0')) {
  if (!path || path === 'site/stats.html') continue
  const name = path.slice('site/'.length)
  const source = resolve(root, path)
  if (/(^|\/)[._]|\.map$|(^|\/)wrangler\./i.test(name) || realpathSync(source) !== source) {
    throw new Error('Unexpected site file: ' + path)
  }
  files.set(name, readFileSync(source))
}
// Test paired website and simulator changes against one immutable Pages
// viewer. Neither the production HTML nor the shared staging alias changes.
const viewerArg = process.argv.find(arg => arg.startsWith('--viewer-preview='))
if (viewerArg) {
  const id = viewerArg.slice('--viewer-preview='.length)
  if (!/^[a-f0-9]{8}$/.test(id)) throw new Error('Expected an eight-digit Nanawing 2 preview hash')
  const name = 'nanawing2/gallery/index.html'
  const html = files.get(name).toString()
  const marker = 'data-viewer="https://nanawing2.narenana.com/watch"'
  if (html.split(marker).length !== 2) throw new Error('Missing or ambiguous Nanawing 2 frame')
  files.set(name, html.replace(marker, marker + ' data-viewer-preview="' + id + '"'))
  console.log('Paired Nanawing 2 preview:', id)
}
// Optional public snapshots keep a hosted review self-contained without
// connecting it to any production service bindings. No cookies or credentials.
if (process.argv.includes('--snapshot-public')) {
  const get = async path => {
    const r = await fetch('https://www.narenana.com' + path, { redirect: 'error', credentials: 'omit',
      signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'NarenanaPreviewBuild/1' } })
    if (!r.ok) throw new Error('Public snapshot unavailable for ' + path)
    return r
  }
  let home = files.get('index.html').toString()
  const images = new Set([...home.matchAll(/src="https:\/\/www\.narenana\.com(\/img\/master\/\d+)"/g)].map(m => m[1]))
  for (const path of images) {
    const response = await get(path)
    const ext = /^image\/(jpeg|png|webp|avif)$/.exec(response.headers.get('content-type'))?.[1]
    if (!ext) throw new Error('Unexpected catalog image format')
    const file = 'preview-images/' + path.split('/').pop() + '.' + ext
    files.set(file, Buffer.from(await response.arrayBuffer()))
    home = home.replaceAll('src="https://www.narenana.com' + path + '"', 'src="/' + file + '"')
  }
  files.set('index.html', home)
  const feed = await (await get('/videos.json')).json()
  files.set('videos.json', JSON.stringify({ videos: feed.videos.slice(0, 6).map(({ id, title }) => ({ id, title })) }))
}
for (const [name, data] of files) {
  if (data.includes('4512686238203904') || data.includes('4512685920944128')) {
    throw new Error('Production reporting project in ' + name)
  }
}

const parent = join(root, '.wrangler', 'site-preview')
mkdirSync(parent, { recursive: true })
if (realpathSync(parent) !== parent) throw new Error('Unexpected preview output directory')
const output = mkdtempSync(join(parent, revision + '-'))
for (const [name, data] of files) {
  const dest = join(output, name)
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, data, { flag: 'wx' })
}
console.log(output)
