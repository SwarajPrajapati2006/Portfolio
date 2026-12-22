import { basename } from 'node:path'
import sharp from 'sharp'

// Only marked portfolio assets get derivatives. The original stays available for the viewer.
export default function portfolioImages() {
  let dev
  return {
    name: 'portfolio-images',
    enforce: 'pre',
    configResolved(config) { dev = config.command === 'serve' },
    async load(id) {
      if (!id.endsWith('.png?portfolio')) return
      const file = id.split('?')[0]
      const original = 'import original from ' + JSON.stringify('./' + basename(file) + '?url')
      if (dev) {
        return original + '; export default { original, thumb: original, preview: original }'
      }

      const image = sharp(file)
      const variant = async (width, quality) => {
        const source = await image.clone().resize({ width, withoutEnlargement: true })
          .webp({ quality }).toBuffer()
        const ref = this.emitFile({
          type: 'asset', name: basename(file, '.png') + '-' + width + '.webp', source,
        })
        return 'import.meta.ROLLUP_FILE_URL_' + ref
      }
      const [thumb, preview] = await Promise.all([variant(360, 77), variant(960, 85)])
      return original + '; export default { original, thumb: ' + thumb + ', preview: ' + preview + ' }'
    },
  }
}
