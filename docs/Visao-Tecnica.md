# MediaShare Loader — Visão Técnica Essencial

## 1. Objetivo do Programa

O **MediaShare Loader** é um aplicativo desktop para Windows destinado à ingestão automática de arquivos locais no projeto **MediaShare**, garantindo:

- Seleção de arquivos ou diretórios locais
- Extração de metadados do filesystem
- Upload de binários para o Supabase Storage
- Persistência de metadados no Postgres
- Criação e associação automática de tags baseadas na estrutura de diretórios
- Execução idempotente, sem duplicação de dados

🎯 Objetivo principal: automatizar cargas de mídia com segurança, consistência e rastreabilidade.

---

## 2. Stack Tecnológica e Arquitetura

### Stack adotada
- Electron + Node.js + TypeScript
- UI em React + Vite
- Supabase (Postgres + Storage + PostgREST)
- Worker em background (`worker_threads`)

### Componentes lógicos
1. **UI**
   - Seleção de arquivos/pastas
   - Visualização de progresso
   - Controles de pausar/cancelar
2. **Scanner**
   - Varredura recursiva de diretórios
3. **Worker**
   - Hash (SHA-256)
   - Deduplicação
   - Upload
   - Inserts e upserts no banco
4. **Persistência local (fase futura)**
   - Retomada de processos após falha

---

## 3. Modelo de Dados (Postgres / Supabase)

### Tabelas principais
- `public.media`
- `public.tags`
- `public.media_tags` (relação N:N)

### Estratégia de tags
- Tags hierárquicas derivadas do caminho relativo do diretório
- Exemplo:
  - `Fotos`
  - `Fotos/2025`
  - `Fotos/2025/Viagem`
- Campo `full_path` utilizado como chave lógica para upsert

### Deduplicação
- Baseada em:
  - `checksum_sha256`
  - `size_bytes`
- Reexecuções não duplicam registros

---

## 4. Pipeline de Ingestão

Ordem de execução recomendada:

1. Calcular hash SHA-256 e tamanho do arquivo
2. Verificar duplicidade no banco
3. Se novo:
   - Gerar UUID
   - Upload para o Supabase Storage
   - Insert em `public.media`
4. Upsert das tags
5. Insert dos vínculos em `public.media_tags`
6. Emissão de eventos de progresso para a UI

🔁 O pipeline é idempotente e tolerante a falhas.

---

## 5. Padrões Técnicos Essenciais

- **Storage path padrão**  
  `imports/YYYY/MM/<uuid>_<original_filename>`
- **Normalização de caminhos**
  - Separador `/` (inclusive no Windows)
- **Metadados ricos**
  - Armazenados em `jsonb`
- **Concorrência controlada**
  - Uploads paralelos com limite configurável
- **Retentativas automáticas**
  - Para falhas transitórias de rede ou API

---

Documento resumido para referência rápida na pasta `docs/` do repositório.
