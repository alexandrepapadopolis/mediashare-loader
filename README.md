# MediaShare Loader

Desktop app (Electron + Node + Vite + React) for bulk ingesting local image/video files into MediaShare:
- uploads binaries to Supabase Storage (local)
- stores metadata in Postgres (Supabase)
- derives hierarchical tags from folder structure

## Requirements
- Node.js (LTS recommended)
- Docker Desktop
- Supabase CLI
- Supabase local running for MediaShare (project)

## Setup

1) Install dependencies:
```bash
npm install
