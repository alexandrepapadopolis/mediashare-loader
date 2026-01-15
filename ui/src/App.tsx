import React, { useEffect, useState } from 'react'

type ProgressMsg =
  | { kind: 'ok' | 'duplicate' | 'skip' | 'error'; filePath: string; index?: number; total?: number; mediaId?: string; reason?: string; error?: string }

declare global {
  interface Window {
    api: {
      pickFolder: () => Promise<string | null>
      startIngest: (rootDir: string) => Promise<void>
      onProgress: (cb: (msg: ProgressMsg) => void) => () => void
    }
  }
}

export default function App() {
  const [rootDir, setRootDir] = useState<string>('')
  const [logs, setLogs] = useState<ProgressMsg[]>([])

  useEffect(() => {
    if (!window.api) {
        console.error('window.api is undefined - preload not loaded or opened in browser')
        return
    }
    const off = window.api.onProgress((msg) => setLogs((prev) => [msg, ...prev].slice(0, 200)))
    return off
    }, [])

  return (
    <div style={{ padding: 16, fontFamily: 'Arial, sans-serif' }}>
      <h2>MediaShare Loader</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button
          onClick={async () => {
            const dir = await window.api.pickFolder()
            if (dir) setRootDir(dir)
          }}
        >
          Selecionar pasta
        </button>

        <button
          disabled={!rootDir}
          onClick={async () => {
            setLogs([])
            await window.api.startIngest(rootDir)
          }}
        >
          Iniciar ingestão
        </button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <b>Pasta:</b> {rootDir || '(nenhuma)'}
      </div>

      <div style={{ borderTop: '1px solid #ddd', paddingTop: 12 }}>
        <h3>Log</h3>
        <div style={{ maxHeight: 420, overflow: 'auto', border: '1px solid #ddd', padding: 8 }}>
          {logs.map((l, i) => (
            <div key={i} style={{ padding: '4px 0', borderBottom: '1px solid #f0f0f0' }}>
              <b>{l.kind}</b> — {l.filePath}
              {l.mediaId ? ` (mediaId=${l.mediaId})` : ''}
              {l.reason ? ` | ${l.reason}` : ''}
              {l.error ? ` | ${l.error}` : ''}
              {l.index && l.total ? ` | ${l.index}/${l.total}` : ''}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
