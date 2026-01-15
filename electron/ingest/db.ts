import { supabase } from '../supabase'

export async function findDuplicateMedia(sha: string, sizeBytes: number): Promise<{ id: string } | null> {
  const { data, error } = await supabase
    .from('media')
    .select('id')
    .eq('checksum_sha256', sha)
    .eq('size_bytes', sizeBytes)
    .limit(1)

  if (error) throw error
  return data?.[0] ?? null
}

export async function insertMedia(row: any): Promise<void> {
  const { error } = await supabase.from('media').insert(row)
  if (error) throw error
}

export async function upsertTags(tags: Array<{ name: string; full_path: string }>): Promise<Array<{ id: string; full_path: string }>> {
  if (tags.length === 0) return []
  const { data, error } = await supabase
    .from('tags')
    .upsert(tags, { onConflict: 'full_path', ignoreDuplicates: false })
    .select('id,full_path')

  if (error) throw error
  return data ?? []
}

export async function linkMediaTags(mediaId: string, tagIds: string[]): Promise<void> {
  if (tagIds.length === 0) return
  const rows = tagIds.map(tag_id => ({ media_id: mediaId, tag_id }))
  const { error } = await supabase
    .from('media_tags')
    .upsert(rows, { onConflict: 'media_id,tag_id', ignoreDuplicates: true })
  if (error) throw error
}
