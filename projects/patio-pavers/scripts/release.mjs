// Freezes the working version into versions/v<VERSION>/ and starts the next version.
//   npm run release
// 1. Rebuilds index.html and copies it to versions/v<N>/index.html (refuses if that folder exists).
// 2. Bumps VERSION in src/version.js to N + 1 and rebuilds, so the root becomes the new working copy.
// Commit both. Older versions are never edited after release.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { VERSION } from '../src/version.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const build = () => execFileSync(process.execPath, [root + 'scripts/build.mjs'], { stdio: 'inherit' })
const folder = root + 'versions/v' + VERSION

if (existsSync(folder)) {
  console.error('versions/v' + VERSION + ' already exists. Bump src/version.js before releasing again.')
  process.exit(1)
}
build()
mkdirSync(folder, { recursive: true })
copyFileSync(root + 'index.html', folder + '/index.html')
console.log('Froze V' + VERSION + ' at versions/v' + VERSION + '/index.html')

const versionFile = root + 'src/version.js'
writeFileSync(versionFile, readFileSync(versionFile, 'utf8').replace(/VERSION = \d+/, 'VERSION = ' + (VERSION + 1)))
build()
console.log('Working copy is now V' + (VERSION + 1) + '. Update TITLE in src/version.js to describe it.')
