// Assembles the GitHub Pages site in _site/:
//   /                landing page (site/index.html)
//   /patio/          current working model, projects/patio-pavers/index.html
//   /patio/vNN/      each frozen version, projects/patio-pavers/versions/vNN/index.html
// Run from the repository root after building the patio model: node site/build.mjs
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { VERSION } from '../projects/patio-pavers/src/version.js'

const project = 'projects/patio-pavers'
const out = '_site'
rmSync(out, { recursive: true, force: true })
mkdirSync(out + '/patio', { recursive: true })

if (!existsSync(project + '/index.html')) throw new Error(project + '/index.html is missing. Run npm run build in ' + project + '.')
copyFileSync(project + '/index.html', out + '/patio/index.html')

const versions = readdirSync(project + '/versions')
  .filter(name => /^v\d+$/.test(name) && existsSync(`${project}/versions/${name}/index.html`))
  .sort((a, b) => b.slice(1) - a.slice(1))
for (const name of versions) {
  mkdirSync(`${out}/patio/${name}`, { recursive: true })
  copyFileSync(`${project}/versions/${name}/index.html`, `${out}/patio/${name}/index.html`)
}

const links = versions.map(name => `<li><a href="patio/${name}/">${name.toUpperCase()}</a></li>`).join('\n')
writeFileSync(out + '/index.html', readFileSync('site/index.html', 'utf8')
  .replace(/^<!--[\s\S]*?-->\n/, '')
  .replaceAll('{{VERSION}}', String(VERSION))
  .replace('{{VERSIONS}}', () => links))
console.log('Built _site · current V' + VERSION + ' · ' + versions.join(', '))
