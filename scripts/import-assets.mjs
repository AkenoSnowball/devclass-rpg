import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const EXPECTED_CHARACTERS = [
  'aprendiz.png',
  'mago.png',
  'guerrero.png',
  'alquimista.png',
  'ingeniero.png',
  'paladin.png',
  'caballero-arcano.png',
  'ilusionista.png',
  'explorador.png',
  'centinela.png',
  'artificiero.png',
  'leyenda.png',
]

const EXPECTED_SCENES = ['neutral.png', 'frontend.png', 'backend.png', 'datos.png', 'devops.png']

function readPngHeader(filePath) {
  const buf = fs.readFileSync(filePath)
  if (buf.length < 26 || buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error(`Archivo PNG inválido: ${filePath}`)
  }
  const width = buf.readUInt32BE(16)
  const height = buf.readUInt32BE(20)
  const colorType = buf.readUInt8(25) // 6 = RGBA
  return { width, height, colorType }
}

function findFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) findFiles(full, acc)
    else if (entry.name.endsWith('.png')) acc.push(full)
  }
  return acc
}

const zipArg = process.argv[2]
if (!zipArg) {
  console.error('Uso: npm run assets:import -- ~/Descargas/nombre-del-paquete.zip')
  process.exit(1)
}

const zipPath = path.resolve(zipArg)
if (!fs.existsSync(zipPath)) {
  console.error(`No se encontró el archivo: ${zipPath}`)
  process.exit(1)
}

const tmpDir = '/tmp/devclass-assets-import'
fs.rmSync(tmpDir, { recursive: true, force: true })
fs.mkdirSync(tmpDir, { recursive: true })
execFileSync('unzip', ['-o', zipPath, '-d', tmpDir], { stdio: 'ignore' })

const found = findFiles(tmpDir)
const byName = new Map(found.map((f) => [path.basename(f).toLowerCase(), f]))

const errors = []
const copied = []

fs.mkdirSync('public/assets/characters', { recursive: true })
fs.mkdirSync('public/assets/scenes', { recursive: true })

for (const name of EXPECTED_CHARACTERS) {
  const src = byName.get(name)
  if (!src) {
    errors.push(`Falta personaje: ${name}`)
    continue
  }
  const { width, height, colorType } = readPngHeader(src)
  if (width !== 512 || height !== 512) errors.push(`${name}: tamaño ${width}x${height} (esperado 512x512)`)
  if (colorType !== 6) errors.push(`${name}: sin transparencia RGBA (colorType=${colorType})`)
  fs.copyFileSync(src, path.join('public/assets/characters', name))
  copied.push(`characters/${name}`)
}

for (const name of EXPECTED_SCENES) {
  const src = byName.get(name)
  if (!src) {
    errors.push(`Falta escenario: ${name}`)
    continue
  }
  const { width, height } = readPngHeader(src)
  if (width !== 400 || height !== 500) errors.push(`${name}: tamaño ${width}x${height} (esperado 400x500)`)
  fs.copyFileSync(src, path.join('public/assets/scenes', name))
  copied.push(`scenes/${name}`)
}

fs.rmSync(tmpDir, { recursive: true, force: true })

console.log(`Assets copiados (${copied.length}/17):`, copied.join(', '))
if (errors.length) {
  console.warn('\nAdvertencias de validación:')
  errors.forEach((e) => console.warn(' -', e))
  process.exitCode = 1
} else {
  console.log('\nTodos los 12 personajes y 5 escenarios pasaron la validación 100 % en verde.')
}
