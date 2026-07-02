import sharp from 'sharp'
import { readFileSync, writeFileSync, copyFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

const svgDir = "C:\\Users\\Alok\\Pictures\\Orial Pdf\\svg icons"

// Read SVGs
const darkSvg = readFileSync(join(svgDir, 'iconblack bgwhite.svg'))
const lightSvg = readFileSync(join(svgDir, 'iconwhite bgblack.svg'))

// Common sizes needed by Tauri
const sizes = [32, 48, 64, 128, 256]
const squareSizes = [30, 44, 71, 89, 107, 142, 150, 284, 310]

// Use the dark-background version (iconwhite bgblack) for app icons
const appIcon = lightSvg

// Generate standard sizes
for (const size of sizes) {
  const png = await sharp(appIcon).resize(size, size).png().toBuffer()
  writeFileSync(join(root, 'src-tauri', 'icons', `${size}x${size}.png`), png)
}
writeFileSync(join(root, 'src-tauri', 'icons', '128x128@2x.png'), await sharp(appIcon).resize(256, 256).png().toBuffer())

// Generate Windows Store square logos
for (const size of squareSizes) {
  const png = await sharp(appIcon).resize(size, size).png().toBuffer()
  writeFileSync(join(root, 'src-tauri', 'icons', `Square${size}x${size}Logo.png`), png)
}

writeFileSync(join(root, 'src-tauri', 'icons', 'StoreLogo.png'), await sharp(appIcon).resize(50, 50).png().toBuffer())
writeFileSync(join(root, 'src-tauri', 'icons', 'icon.png'), await sharp(appIcon).resize(256, 256).png().toBuffer())

// icon.ico - use 32x32 PNG (Tauri accepts it)
copyFileSync(join(root, 'src-tauri', 'icons', '32x32.png'), join(root, 'src-tauri', 'icons', 'icon.ico'))

// icon.icns - copy from 256x256 (Tauri accepts PNG here too for non-mac builds)
copyFileSync(join(root, 'src-tauri', 'icons', '256x256.png'), join(root, 'src-tauri', 'icons', 'icon.icns'))

console.log('All app icons generated successfully')
