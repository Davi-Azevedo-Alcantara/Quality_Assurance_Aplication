---

# 🌐 Quality Assurance – ADVBOX

### Monitoramento inteligente da qualidade dos cadastros de clientes

Este projeto implementa uma solução completa de **Ingestão de Dados**, **Avaliação de Qualidade (IQC)**, **Dashboard Web** e **Geração de Insights com IA**, tudo integrado ao **Supabase** e **ADVBOX**.

O objetivo é permitir que o escritório tenha uma **visão centralizada, automatizada e inteligente** da qualidade dos dados de clientes.

---

# 🔥 Arquitetura Geral

```
┌───────────────────────────────────────────────────────┐
│                  ADVBOX (Fonte de Dados)              │
└───────────────────────────────────────────────────────┘
                         ↓ ingestão diária
┌───────────────────────────────────────────────────────┐
│ Node.js - ingestion.ts (GitHub Actions + Cron)        │
│  - Busca dados paginados via API ADVBOX               │
│  - Calcula score IQC                                  │
│  - Insere/Atualiza no Supabase                        │
└───────────────────────────────────────────────────────┘
                         ↓ Supabase
┌───────────────────────────────────────────────────────┐
│ Banco PostgreSQL + Views + Regras                     │
│  - clients_raw_snapshots                              │
│  - clients_quality_evaluations                        │
│  - clients_quality_current                            │
│  - vw_clients_quality_enriched                        │
└───────────────────────────────────────────────────────┘
                         ↓ Frontend
┌───────────────────────────────────────────────────────┐
│ React + Vite + Tailwind                               │
│  - Filtros avançados                                  │
│  - Dashboard interativo                               │
│  - Tabela dinâmica                                    │
│  - Insights com IA                                    │
└───────────────────────────────────────────────────────┘
                         ↓ IA
┌───────────────────────────────────────────────────────┐
│ Node.js Express + OpenAI API                          │
│  - Gera insights automáticos                          │
│  - Analisa padrões de qualidade                       │
└───────────────────────────────────────────────────────┘
```

---

# 📦 1. Ingestão de Dados (Backend)

O backend de ingestão está localizado na raiz do projeto:

```
ingestion.ts
/src/types.ts
/src/quality.ts
```

### ✔ Funcionalidades:

* Busca dados da ADVBOX usando paginação (`limit` + `offset`)
* Trata rate-limit (`HTTP 429`)
* Normaliza e valida campos
* Calcula score de qualidade (IQC)
* Insere no Supabase com **UPSERT real**, sem duplicidades
* Atualiza tabela de estado atual
* Gera histórico de avaliações

---

# 🧠 2. Regras de Qualidade (IQC)

As regras estão em:

```
/src/quality.ts
```

### 📌 Dimensões avaliadas:

| Dimensão      | Máximo   | Campos                                  |
| ------------- | -------- | --------------------------------------- |
| Identificação | 11       | identification, document, birthdate     |
| Contato       | 15       | phone, cellphone, email                 |
| Endereço      | 13       | street, region, city, postalcode, state |
| Perfil        | 8        | occupation, civil_status                |
| Consistência  | variável | checks diversos                         |

### ✔ Pontuação proporcional

Cada campo vale uma fração da pontuação máxima da dimensão.

Exemplo: Contato (15 pts)
3 campos → cada campo vale 5 pontos.

---

# 🗂 3. Banco de Dados (Supabase)

### Tabelas principais:

#### **1. clients_raw_snapshots**

Guardam os dados brutos + normalizados.

* `snapshot_id SERIAL PRIMARY KEY`
* `advbox_id UNIQUE`
* `payload` JSONB
* `payload_hash`
* `fetched_at`

#### **2. clients_quality_evaluations**

Histórico completo dos scores.

* `eval_id SERIAL PRIMARY KEY`
* `snapshot_id`
* `advbox_id`
* scores + status + flags

#### **3. clients_quality_current**

Estado mais atual por cliente.

* UNIQUE: `advbox_id`

#### **4. View: vw_clients_quality_enriched**

Esta view é consumida pelo frontend e junta:

* Dados brutos
* Dados do score atual
* Campos filtráveis

---

# 🤖 4. Agendamento Automático (GitHub Actions)

Arquivo:

```
.github/workflows/ingestao.yml
```

A ingestão roda diariamente às **08:00 (horário de Brasília)**:

```yaml
on:
  schedule:
    - cron: '0 11 * * *'
```

Secrets utilizados:

* `SUPABASE_URL`
* `SUPABASE_ROLE_KEY`
* `ADVBOX_API_KEY`
* `ADVBOX_URL`

---

# 🧩 5. Dashboard Web (Frontend)

Localizado em:

```
frontend/QaApp/
```

Tecnologias:

* Vite
* React + TypeScript
* TailwindCSS
* Supabase Client
* OpenAI Insights

## ✔ Funcionalidades implementadas

### 🔍 Filtros avançados:

* Origem
* Cidade
* Bairro / Rua
* Intervalo de datas
* Score mínimo e máximo
* Botão "Ver apenas scores baixos"

### 📊 Métricas e KPIs:

* Total de registros
* Distribuição por status (CRITICO, ATENCAO, BOM, EXCELENTE)
* Campos mais ausentes
* Melhores origens
* Piores origens

### 📋 Tabela dinâmica:

* Nome
* Origem
* Cidade
* Score
* Status
* Criado em

### 🧠 Insights com IA

O botão **Gerar Insights com IA** envia dados agregados para um servidor local:

```
POST http://localhost:4000/insights
```

---

# 🤖 6. Servidor de IA (Backend Insights)

Arquivo sugerido:

```
backend/server.ts
```

Funciona com:

* Express
* OpenAI SDK

Recebe estatísticas e gera insights textuais.

### Variáveis necessárias:

* `OPENAI_API_KEY`

---

# 🚀 7. Como rodar o sistema

## Backend de ingestão

```bash
npm install
npx ts-node ingestion.ts
```

## Servidor de insights

```bash
cd backend
npm install
node server.ts
```

## Frontend

```bash
cd frontend/QaApp
npm install
npm run dev
```

---

# 🧪 8. Testes recomendados

### Ingestão

✔ Rodar manualmente
✔ Verificar não duplicação
✔ Testar rate limit
✔ Conferir score proporcional
✔ Conferir atualizações
✔ Testar novas páginas da ADVBOX

### Banco

✔ Constraints
✔ Foreign keys
✔ Views atualizadas
✔ Tipos e casting de datas

### Frontend

✔ Todos filtros retornando corretamente
✔ Score mínimo funcionando
✔ IA respondendo corretamente
✔ Tabela paginando sem travar

---

# 💡 9. Próximas Funcionalidades (roadmap)

* Exportar CSV
* Dashboard com gráficos (bar/pie/radar)
* Auditoria de cliente (histórico completo)
* Alertas automáticos quando um cliente muda de status
* Autenticação via Supabase Auth
* Deploy no Vercel (Frontend)
* Edge Functions para insights

---

# 🏆 10. Equipe & Créditos

Projeto desenvolvido para automatizar e monitorar a qualidade dos cadastros ADVBOX, trazendo:

* Precisão  
* Padronização  
* Insights inteligentes  
* Escalabilidade  

**Desenvolvedor Full Stack**:  
**Davi Alcântara**  
Reis & Moraes

---
