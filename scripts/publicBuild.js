import { readdirSync } from 'node:fs'
import { join } from 'node:path'

// Vite copies public/ as-is, including files ignored by Git.
export function checkPublicFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      checkPublicFiles(path)
      continue
    }
    if (!entry.isFile() || !(/^(robots\.txt|sitemap\.xml|_redirects|google[a-z0-9]+\.html)$/i.test(entry.name)
        || /\.(avif|gif|ico|jpe?g|png|svg|webp|pdf|woff2?)$/i.test(entry.name))) {
      throw new Error('Review unexpected public asset before publishing: ' + path)
    }
  }
}

export function checkClientKey(key) {
  if (!key || key.startsWith('sb_publishable_')) return
  // Older installations can also use the public anon JWT.
  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString())
    if (payload.role === 'anon') return
  } catch { /* Never include a key in the build log. */ }
  throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY must be a publishable or legacy anon key.')
}

export default function publicBuild() {
  return {
    name: 'check-public-build',
    configResolved({ publicDir, env }) {
      if (publicDir) checkPublicFiles(publicDir)
      checkClientKey(env.VITE_SUPABASE_PUBLISHABLE_KEY)
    },
  }
}
