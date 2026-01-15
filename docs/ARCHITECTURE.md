# MediaShare Loader — ARCHITECTURE

## 1. Visão Geral

O **MediaShare Loader** é um aplicativo desktop para Windows projetado para realizar a ingestão controlada e idempotente de arquivos locais no ecossistema **MediaShare**. Seu papel arquitetural é atuar como um **componente de carga (ingestion layer)**, desacoplado da aplicação principal, responsável por:

- Interagir com o filesystem local do usuário
- Extrair metadados técnicos dos arquivos
- Persistir binários no Supabase Storage
- Registrar metadados estruturados no Postgres
- Organizar conteúdos por meio de tags hierárquicas derivadas de diretórios

A arquitetura prioriza **robustez, rastreabilidade, reexecução segura e separação clara de responsabilidades**.

---

## 2. Princípios Arquiteturais

A solução foi desenhada com base nos seguintes princípios:

- **Separação de responsabilidades**: UI, varredura, processamento e persistência são componentes distintos.
- **Idempotência**: a execução repetida não deve gerar duplicações.
- **Escalabilidade controlada**: concorrência limitada e previsível.
- **Resiliência a falhas**: falhas transitórias não interrompem o processo global.
- **Aderência ao ecossistema existente**: integração nativa com Supabase e o schema do MediaShare.

---

## 3. Stack Tecnológica

### Plataforma
- **Electron** (aplicação desktop)
- **Node.js** (acesso ao filesystem e execução de workers)
- **TypeScript** (tipagem estática e segurança de código)

### Interface
- **React**
- **Vite**

### Backend e Persistência
- **Supabase**
  - Postgres (metadados)
  - Storage (binários)
  - PostgREST (API REST)

---

## 4. Visão de Componentes

### 4.1 UI (Renderer Process)

Responsável por:
- Seleção de arquivos e diretórios
- Exibição de progresso global e por arquivo
- Ações de controle (iniciar, pausar, cancelar)
- Exibição de erros e relatórios finais

A UI **não acessa diretamente filesystem nem banco**.

---

### 4.2 Main Process (Electron)

Responsável por:
- Inicialização da aplicação
- Abertura de janelas e diálogos nativos
- Orquestração do ciclo de execução
- Comunicação IPC entre UI e Worker

---

### 4.3 Scanner

Responsável por:
- Varredura recursiva do diretório selecionado
- Geração da lista de arquivos candidatos à ingestão
- Normalização de caminhos e metadados básicos

---

### 4.4 Worker de Ingestão

Responsável por:
- Cálculo de checksum (SHA-256)
- Verificação de duplicidade
- Upload para o Supabase Storage
- Inserts e upserts no Postgres
- Emissão de eventos de progresso

Executa em **thread separada**, evitando bloqueio da UI.

---

## 5. Modelo de Dados

### 5.1 Entidades Principais

- `public.media`
- `public.tags`
- `public.media_tags`

### 5.2 Estratégia de Tags

- Tags derivadas do caminho relativo ao diretório raiz selecionado
- Criação de tags hierárquicas por nível
- Campo `full_path` como identificador lógico único

Essa abordagem favorece **busca, filtros e organização semântica**.

---

## 6. Pipeline de Ingestão

Ordem lógica obrigatória:

1. Leitura de metadados do filesystem
2. Cálculo de `checksum_sha256` e `size_bytes`
3. Consulta de duplicidade no banco
4. Upload do binário (quando necessário)
5. Insert em `public.media`
6. Upsert em `public.tags`
7. Insert em `public.media_tags`

O pipeline é **determinístico e idempotente**.

---

## 7. Convenções e Padrões

### Storage
- Bucket: `media`
- Path padrão:
  ```
  imports/YYYY/MM/<uuid>_<original_filename>
  ```

### Metadados
- Campos extensíveis armazenados em `jsonb`
- Extração opcional de EXIF, duração, resolução

### Concorrência
- Uploads paralelos com limite configurável
- Controle explícito de fila

---

## 8. Segurança e Controle de Acesso

- Uso de credenciais controladas (service role ou usuário técnico)
- Respeito às políticas RLS do Supabase
- Loader tratado como componente confiável e isolado

---

## 9. Evoluções Planejadas

- Persistência local de estado (SQLite)
- Retomada automática após falhas
- Relatórios detalhados de execução
- Extração avançada de metadados

---

## 10. Conclusão

A arquitetura do **MediaShare Loader** estabelece uma base sólida, extensível e alinhada às boas práticas de ingestão de dados, permitindo evolução gradual sem comprometer a integridade do sistema principal.
