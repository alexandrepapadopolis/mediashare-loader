import { supabase } from '../supabase'
import { readFile } from 'fs/promises'

export async function uploadToStorage(bucket: string, objectPath: string, localFilePath: string, contentType?: string) {
  const fileBytes = await readFile(localFilePath)
  const { error } = await supabase.storage
    .from(bucket)
    .upload(objectPath, fileBytes, {
      contentType: contentType || 'application/octet-stream',
      upsert: false,
    })
  if (error) throw error
}
