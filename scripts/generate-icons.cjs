const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const svgBuffer = fs.readFileSync(path.join(__dirname, '../build/icon.svg'))

const sizes = [16, 32, 48, 64, 128, 256, 512]

async function generateIcons() {
  const buildDir = path.join(__dirname, '../build')
  
  // 生成不同尺寸的 PNG
  for (const size of sizes) {
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(buildDir, `icon-${size}.png`))
    console.log(`Generated icon-${size}.png`)
  }
  
  // 复制 512x512 作为默认 icon.png
  fs.copyFileSync(
    path.join(buildDir, 'icon-512.png'),
    path.join(buildDir, 'icon.png')
  )
  console.log('Generated icon.png')
  
  // 生成 Windows ICO 文件 (256x256)
  await sharp(svgBuffer)
    .resize(256, 256)
    .png()
    .toFile(path.join(buildDir, 'icon.ico'))
  console.log('Generated icon.ico')
  
  console.log('\nAll icons generated successfully!')
}

generateIcons().catch(console.error)
