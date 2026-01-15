import path from 'path'

export function normalizeRelPath(p: string): string {
  // always "/" and no trailing "/"
  const norm = p.split(path.sep).join('/').replace(/\/+/g, '/').replace(/^\/|\/$/g, '')
  return norm
}

export function buildHierarchicalTags(directoryRelPath: string): Array<{ name: string; full_path: string }> {
  const rel = directoryRelPath.trim()
  if (!rel) return []
  const parts = rel.split('/').map(s => s.trim()).filter(Boolean)
  const out: Array<{ name: string; full_path: string }> = []
  let acc = ''
  for (const part of parts) {
    acc = acc ? `${acc}/${part}` : part
    out.push({ name: part, full_path: acc })
  }
  return out
}
