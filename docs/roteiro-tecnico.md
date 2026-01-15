
# MediaShare Loader — Roteiro Técnico de Arquitetura e Setup

Este documento consolida, de forma coesa e cronológica, as decisões técnicas, problemas encontrados e soluções adotadas durante a implementação do MediaShare Loader.

---

## Objetivo
Criar uma aplicação desktop (Electron + Node.js) para ingestão automática de arquivos locais no Supabase Storage local, com persistência de metadados e tags normalizadas no PostgreSQL.

## Stack
- Electron + React + Vite
- Node.js
- Supabase Local (CLI)
- Supabase Storage (file backend)
- PostgreSQL 17 (Docker)
- Windows + Docker Desktop (WSL2)

## Supabase Local
- Uso exclusivo local (sem Supabase Cloud)
- Storage configurado como backend `file`
- Caminho interno do storage: `/mnt`

## Storage Físico
- Container: `/mnt`
- Host Docker: `/var/lib/docker/volumes/supabase_storage_<project>/_data`

## Banco de Dados
Tabelas:
- media
- tags
- media_tags

Colunas adicionais em media:
- original_filename
- mime_type
- size_bytes
- fs_created_at
- fs_modified_at
- uploaded_at
- checksum_sha256
- storage_bucket
- storage_object_path
- directory_relpath
- metadata (jsonb)

## Electron
- Vite sobe primeiro
- Electron aguarda (`wait-on`) e abre `http://localhost:<porta>`
- `localhost` funciona melhor que `127.0.0.1`

## Portas
Dois projetos Supabase rodando simultaneamente:

| Projeto | Porta DB |
|-------|----------|
| mediashare | 5432 |
| mediashare-loader | 5433 |

## Configurações

### mediashare
Arquivo: `E:\GitHub\mediashare\supabase\config.toml`
```toml
[db]
port = 5432
```

### mediashare-loader
Arquivo: `E:\GitHub\mediashare-loader\supabase\config.toml`
```toml
[db]
port = 5433
```

Strings de conexão:
`postgresql://postgres:postgres@127.0.0.1:<PORTA>/postgres`

## Ordem de Subida
```powershell
supabase stop --project-id mediashare
supabase stop --project-id mediashare-loader
supabase start --project-id mediashare
supabase start --project-id mediashare-loader
```

## Próximo Passo
Bind mount do storage para:
`E:\MediaServer-Files`

```yaml
volumes:
  - E:/MediaServer-Files:/mnt
```

## Status
- Ingestão funcionando
- Storage e banco OK
- Electron funcional
- Arquitetura validada
