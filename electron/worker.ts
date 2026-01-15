import 'dotenv/config'
import path from 'path'
import os from 'os'
import fg from 'fast-glob'
import { stat } from 'fs/promises'
import { v4 as uuidv4 } from 'uuid'
import mime from 'mime-types'

import { sha256File } from './ingest/hasher'
import { normalizeRelPath, buildHierarchicalTags } from './ingest/tags'
import { findDuplicateMedia, insertMedia, upsertTags, linkMediaTags } from './ingest/db'
import { uploadToStorage } from './ingest/storage'

type Job = { rootDir: string; filePath: string }

function mediaTypeFromMime(m: string | false): 'photo' | 'video' | null {
  if (!m) return null
  if (m.startsWith('image/')) return 'photo'
  if (m.startsWith('video/')) return 'video'
  return null
}

export async function ingestFolder(rootDir: string, onProgress?: (p: any) => void) {
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  const userId = process.env.MEDIASHARE_SYSTEM_USER_ID!
  const now = new Date()

  const files = await fg(['**/*.*'], { cwd: rootDir, onlyFiles: true, dot: false, absolute: true })

  for (let i = 0; i < files.length; i++) {
    const filePath = files[i]
    try {
      const st = await stat(filePath)
      const sizeBytes = st.size

      // directory_relpath
      const dirAbs = path.dirname(filePath)
      const relDir = path.relative(rootDir, dirAbs)
      const directoryRelPath = normalizeRelPath(relDir === '.' ? '' : relDir)

      // basic file metadata
      const originalFilename = path.basename(filePath)
      const mimeType = mime.lookup(originalFilename) || 'application/octet-stream'
      const mediaType = mediaTypeFromMime(mimeType)
      if (!mediaType) {
        onProgress?.({ kind: 'skip', filePath, reason: `mime not supported: ${mimeType}` })
        continue
      }

      // checksum
      const sha = await sha256File(filePath)

      // dedupe
      const dup = await findDuplicateMedia(sha, sizeBytes)
      if (dup) {
        // ensure tags only
        const tags = buildHierarchicalTags(directoryRelPath)
        const up = await upsertTags(tags)
        await linkMediaTags(dup.id, up.map(x => x.id))
        onProgress?.({ kind: 'duplicate', filePath, mediaId: dup.id, index: i + 1, total: files.length })
        continue
      }

      // create media_id and object path
      const mediaId = uuidv4()
      const yyyy = String(now.getUTCFullYear())
      const mm = String(now.getUTCMonth() + 1).padStart(2, '0')
      const objectPath = `imports/${yyyy}/${mm}/${mediaId}_${originalFilename}`

      // upload first (so DB doesn't point to missing object)
      await uploadToStorage(bucket, objectPath, filePath, String(mimeType))

      // insert media row
      const title = path.parse(originalFilename).name
      await insertMedia({
        id: mediaId,
        user_id: userId,
        title,
        description: null,
        media_type: mediaType,
        source_type: 'file',
        original_filename: originalFilename,
        mime_type: mimeType,
        size_bytes: sizeBytes,
        fs_created_at: st.birthtime?.toISOString?.() ?? null,
        fs_modified_at: st.mtime?.toISOString?.() ?? null,
        checksum_sha256: sha,
        storage_bucket: bucket,
        storage_object_path: objectPath,
        directory_relpath: directoryRelPath,
        metadata: {
          ext: path.extname(originalFilename),
          ingested_by: 'mediashare-loader',
          host: os.hostname(),
          platform: process.platform,
        },
      })

      // tags + links
      const tags = buildHierarchicalTags(directoryRelPath)
      const up = await upsertTags(tags)
      await linkMediaTags(mediaId, up.map(x => x.id))

      onProgress?.({ kind: 'ok', filePath, mediaId, index: i + 1, total: files.length })
    } catch (e: any) {
      onProgress?.({ kind: 'error', filePath, error: String(e?.message ?? e), index: i + 1, total: files.length })
    }
  }
}
