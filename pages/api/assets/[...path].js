import { join, extname } from 'path'
import { createReadStream } from 'fs'
import { stat } from 'fs/promises'

const CONTENT_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
}

export default async function handler(req, res) {
  const { path } = req.query
  const filePath = join(process.cwd(), 'content', 'assets', ...path)

  try {
    const stats = await stat(filePath)
    if (stats.isFile()) {
      const type = CONTENT_TYPES[extname(filePath).toLowerCase()]
      if (type) res.setHeader('Content-Type', type)
      res.setHeader('Content-Length', stats.size)
      res.setHeader('Cache-Control', 'public, max-age=86400')
      const stream = createReadStream(filePath)
      stream.pipe(res)
    } else {
      res.status(404).end('Not found')
    }
  } catch (error) {
    res.status(404).end('Not found')
  }
}
