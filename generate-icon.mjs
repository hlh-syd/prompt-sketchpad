import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'
import toIco from 'to-ico'

const INPUT_SVG = resolve('resources', 'icon.svg')
const OUTPUT_ICO = resolve('resources', 'icon.ico')
const SIZES = [16, 24, 32, 48, 64, 128, 256]

async function main() {
  const svgBuffer = await readFile(INPUT_SVG)
  const pngBuffers = await Promise.all(
    SIZES.map((size) =>
      sharp(svgBuffer, { density: 512 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer()
    )
  )
  const icoBuffer = await toIco(pngBuffers)
  await writeFile(OUTPUT_ICO, icoBuffer)
  console.log(`Generated ${OUTPUT_ICO}`)
}

main().catch((error) => {
  console.error('Failed to generate icon.ico:', error)
  process.exit(1)
})

