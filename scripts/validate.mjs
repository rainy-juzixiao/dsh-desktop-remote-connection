// Static checks that run before packaging a Desktop Remote Connection build.
import { readFileSync, existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const read = (relative) => readFileSync(join(root, relative), 'utf8')
const fail = (message) => { throw new Error(message) }
const pkg = JSON.parse(read('package.json'))

if (pkg.name !== '@local/desktop-remote-connection') fail('unexpected package name')
if (!/^1\.\d+\.\d+$/.test(pkg.version)) fail('unexpected package version')
if (pkg.engines?.dsh !== '^0.4.0-rc.2 || ^0.4.1-alpha.1') fail('engines.dsh must match the tested release lines')
for (const key of ['.', './client', './icon', './locale/*.json']) {
  if (typeof pkg.exports?.[key] !== 'string') fail(`missing export ${key}`)
}
if (pkg.dsh?.bundle?.patch !== './cordis.patch.yml') fail('missing bundle patch declaration')
if (pkg.dsh?.client?.platform !== 'web') fail('client platform must be web')
for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'README.zh.md', 'VERIFICATION.md', 'THIRD_PARTY_NOTICES.md', 'LICENSE', 'locale/en.json', 'locale/zh.json', 'vendor/qrcode.js']) {
  if (!existsSync(join(root, file)) || !statSync(join(root, file)).isFile()) fail(`missing required file ${file}`)
}
for (const entry of pkg.files) {
  if (entry.includes('*')) continue
  if (!existsSync(join(root, entry))) fail(`files entry does not exist: ${entry}`)
}

const icon = read('icon.svg')
if (!/<svg[^>]*\bwidth="36"[^>]*\bheight="36"[^>]*\bviewBox="0 0 36 36"/.test(icon)) fail('icon must use the 36px artwork canvas')
if (/<(?:script|style|image|foreignObject|text)\b|\son\w+=/i.test(icon)) fail('icon contains disallowed active/content markup')
if (Buffer.byteLength(icon) > 256 * 1024) fail('icon exceeds the 256 KiB limit')

for (const locale of ['en', 'zh']) {
  const data = JSON.parse(read(`locale/${locale}.json`))
  if (typeof data.meta?.title !== 'string' || typeof data.meta?.description !== 'string') fail(`locale ${locale} lacks title or description`)
  if ('detail' in data.meta) fail(`locale ${locale} declares an optional detail document that is not shipped`)
}

// Both UI dictionaries must be complete and have the same keys/placeholders.
const template = read('src/client.template.js')
const between = (start, end) => {
  const from = template.indexOf(start)
  const to = template.indexOf(end, from + start.length)
  if (from < 0 || to < 0) fail(`could not locate dictionary ${start}`)
  return template.slice(from + start.length, to).trim()
}
const en = vm.runInNewContext(`({${between('const en = {', 'const zh = {')})`)
const zh = vm.runInNewContext(`({${between('const zh = {', 'const CSS = `')})`)
const enKeys = Object.keys(en).sort()
const zhKeys = Object.keys(zh).sort()
if (JSON.stringify(enKeys) !== JSON.stringify(zhKeys)) fail('English and Chinese UI dictionaries have different keys')
const placeholders = (text) => [...text.matchAll(/\{([A-Za-z]+)\}/g)].map((match) => match[1]).sort()
for (const key of enKeys) {
  if (typeof en[key] !== 'string' || typeof zh[key] !== 'string' || en[key].length === 0 || zh[key].length === 0) fail(`empty UI string: ${key}`)
  if (JSON.stringify(placeholders(en[key])) !== JSON.stringify(placeholders(zh[key]))) fail(`placeholder mismatch: ${key}`)
}

const client = read('client.js')
const clientSource = read('src/client.template.js')
for (const [name, source] of [['client template', clientSource], ['built client', client]]) {
  if (!source.includes("inject: ['slots', 'locale', 'remote', 'remote:deviceHub']")) fail(`${name} must use the colon-associated remote:deviceHub key`)
  if (!source.includes("ctx.inject(['remote:remoteConnection'],")) fail(`${name} must use the colon-associated remote:remoteConnection key`)
  if (source.includes("'remote.deviceHub'") || source.includes("'remote.remoteConnection'")) fail(`${name} still uses a legacy dotted associated key`)
}
if (!client.includes('qrcode(0, \'M\')')) fail('client bundle is missing the local QR encoder')
if (client.includes('__QRCODE_GENERATOR__')) fail('client bundle still has an unreplaced build marker')
const host = read('index.js')
if (/cleanup-test-session|diagnostics\.json|TEMP-CLEANUP/.test(host)) fail('development-only host code is still present')
new vm.Script(client, { filename: 'client.js' })
console.log(`validation OK: ${enKeys.length} UI strings, ${pkg.files.length} package file patterns, icon ${Buffer.byteLength(icon)} bytes`)
