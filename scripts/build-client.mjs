// Build the single browser module registered with DSH's ModuleLoader.
// No third-party build tool is required: the only bundled library is the
// self-contained MIT-licensed QR encoder in vendor/qrcode.js.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const marker = '    /* __QRCODE_GENERATOR__ */'
const template = readFileSync(join(root, 'src', 'client.template.js'), 'utf8')
const qrcode = readFileSync(join(root, 'vendor', 'qrcode.js'), 'utf8')
if (!template.includes(marker)) throw new Error('QR encoder marker not found in client template')
if (!qrcode.includes('QR Code Generator for JavaScript')) throw new Error('unexpected QR encoder source')
const indented = qrcode.split(/\r?\n/).map((line) => (line === '' ? '' : `    ${line}`)).join('\n')
const output = template.replace(marker, () => indented)
writeFileSync(join(root, 'client.js'), output)
console.log(`built client.js (${Buffer.byteLength(output, 'utf8')} bytes)`)
