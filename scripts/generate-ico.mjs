import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const iconsDir = join(root, 'src-tauri', 'icons')

// Decode PNG to raw RGBA pixels using sharp
import sharp from 'sharp'

async function main() {
  const sizes = [32, 48, 64, 128, 256]
  const entries = []
  let offset = 6 + sizes.length * 16

  for (const size of sizes) {
    const { data, info } = await sharp(join(iconsDir, `${size}x${size}.png`))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })

    const bpp = 32
    const rowWidth = Math.ceil((bpp * size) / 32) * 4
    const xorSize = rowWidth * size
    const andRowWidth = Math.ceil(size / 32) * 4
    const andSize = andRowWidth * size

    // Write BITMAPINFOHEADER
    const bih = Buffer.alloc(40)
    bih.writeUInt32LE(40, 0)           // header size
    bih.writeInt32LE(size, 4)           // width
    bih.writeInt32LE(size * 2, 8)       // height (double for ICO XOR+AND)
    bih.writeUInt16LE(1, 12)            // planes
    bih.writeUInt16LE(bpp, 14)          // bpp
    bih.writeUInt32LE(0, 16)            // compression
    bih.writeUInt32LE(xorSize + andSize, 20) // image size
    bih.writeInt32LE(0, 24)             // x pixels per meter
    bih.writeInt32LE(0, 28)             // y pixels per meter
    bih.writeUInt32LE(0, 32)            // colors used
    bih.writeUInt32LE(0, 36)            // important colors

    // XOR bitmap: BGRA row-major, bottom-up (ICO expects bottom-up)
    const xorBuf = Buffer.alloc(xorSize)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const srcIdx = ((size - 1 - y) * size + x) * 4 // bottom-up
        const dstIdx = y * rowWidth + x * 4
        xorBuf.writeUInt8(data[srcIdx + 2], dstIdx)      // B
        xorBuf.writeUInt8(data[srcIdx + 1], dstIdx + 1)  // G
        xorBuf.writeUInt8(data[srcIdx], dstIdx + 2)       // R
        xorBuf.writeUInt8(data[srcIdx + 3], dstIdx + 3)   // A
      }
    }

    // AND bitmap: 1bpp mask, 1=transparent region
    const andBuf = Buffer.alloc(andSize, 0)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const srcIdx = ((size - 1 - y) * size + x) * 4
        const alpha = data[srcIdx + 3]
        if (alpha < 128) {
          const byteIdx = y * andRowWidth + Math.floor(x / 8)
          andBuf[byteIdx] |= (1 << (7 - (x % 8)))
        }
      }
    }

    const imageData = Buffer.concat([bih, xorBuf, andBuf])
    entries.push({ size, offset, byteCount: imageData.length, imageData })
    offset += imageData.length
  }

  // ICO header
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)    // reserved
  header.writeUInt16LE(1, 2)    // type: ICO
  header.writeUInt16LE(entries.length, 4)

  // Directory entries
  const dirEntries = Buffer.alloc(entries.length * 16)
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i]
    const s = i * 16
    const iconSize = e.size >= 256 ? 0 : e.size
    dirEntries.writeUInt8(iconSize, s)
    dirEntries.writeUInt8(iconSize, s + 1)
    dirEntries.writeUInt8(0, s + 2)           // colors
    dirEntries.writeUInt8(0, s + 3)           // reserved
    dirEntries.writeUInt16LE(1, s + 4)        // planes
    dirEntries.writeUInt16LE(32, s + 6)       // bpp
    dirEntries.writeUInt32LE(e.byteCount, s + 8)
    dirEntries.writeUInt32LE(e.offset, s + 12)
  }

  const buffers = [header, dirEntries, ...entries.map((e) => e.imageData)]
  writeFileSync(join(iconsDir, 'icon.ico'), Buffer.concat(buffers))
  console.log(`Created icon.ico with ${entries.length} resolutions (${buffers.reduce((a, b) => a + b.length, 0)} bytes)`)
}

main().catch(console.error)
