// Version picker in the header. Each option's value is a version folder name ('v23') or 'latest'.
// The link depends on where the page is served:
//   published site   /patio/ (current) and /patio/vNN/ (frozen)
//   repository       index.html (current) and versions/vNN/index.html (frozen)
import { $ } from './state.js'

const IN_VERSION = /\/v\d+\/(index\.html)?$/
const SITE_CURRENT = /\/patio\/(index\.html)?$/

export function versionHref(target, path) {
  if (IN_VERSION.test(path)) {
    if (target !== 'latest') return '../' + target + '/index.html'
    return path.includes('/versions/') ? '../../index.html' : '../index.html'
  }
  if (target === 'latest') return 'index.html'
  return (SITE_CURRENT.test(path) ? '' : 'versions/') + target + '/index.html'
}

export function initVersionPicker() {
  const pick = $('versionPick'), path = globalThis.location?.pathname ?? ''
  // 'Latest' only matters on a frozen copy.
  if (!IN_VERSION.test(path)) pick.querySelector?.('option[value="latest"]')?.remove()
  pick.onchange = () => { if (pick.value) location.href = versionHref(pick.value, path) }
}
