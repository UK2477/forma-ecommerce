import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
import { join } from 'node:path'

const [inputDirectory, outputDirectory] = process.argv.slice(2)
if (!inputDirectory || !outputDirectory) {
  throw new Error('Usage: node scripts/prepare-images.mjs <source-directory> <output-directory>')
}
await mkdir(outputDirectory, { recursive: true })
const sheets = {
  categories: ['seating','tables','lighting','decor'],
  products1: ['sora','alto','terra','hollow'],
  products2: ['milo','orbit','luma','wave'],
  products3: ['aero','arlo','arc','nori'],
  products4: ['otto','pia','dot','loop']
}
const sources = ['hero','mobile','dining','dining-mobile','light','light-mobile', ...Object.keys(sheets)]
for (const key of sources) {
  const input = sharp(join(inputDirectory, key + '.png'))
  const {width, height} = await input.metadata()
  const names = sheets[key] || [key]
  for (let i=0; i<names.length; i++) {
    const stream = input.clone()
    if (sheets[key]) stream.extract({
      top: Math.floor(i/2)*Math.floor(height/2)+3,
      left: (i%2)*Math.floor(width/2)+3,
      width: Math.floor(width/2)-6, height: Math.floor(height/2)-6
    })
    const info = await stream.webp({quality: 87, effort:5}).toFile(join(outputDirectory, names[i]+'.webp'))
    console.log(names[i], info.width, info.height, Math.round(info.size/1024)+'KB')
  }
}
