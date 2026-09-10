# 📋 LEITURA COMPLETA DO PROJETO — Programa Prev MDC

## 🎯 O que é?

**Prev MDC** é um portal web para gerenciar um programa de parcerias na **assistência odontológica domiciliar**. A aplicação conecta:
- 👨‍⚕️ **Profissionais de Saúde** (Médicos, Enfermeiros, Cuidadores, etc.)
- 🏥 **Empresas & Instituições** (Home Care, ILPIs)
- 🦷 **Dentistas** (Clínicas especializadas em home care)
- 👨‍💼 **Gestores & Administradores** (Controle central)

---

## 🏗️ ARQUITETURA TÉCNICA

### Stack Tecnológico
- **Framework:** Next.js 16.2.6 (App Router)
- **React:** 19.2.4
- **Backend:** Supabase (PostgreSQL + Auth)
- **Autenticação:** Email/Senha com localStorage
- **UI Framework:** Tailwind CSS 4 + CSS-in-JS inline
- **Validação:** Zod + React Hook Form
- **Email:** Resend (não usado ainda)
- **QR Codes:** API custom (`/api/qr`)
- **Tipagem:** TypeScript 5

### Banco de Dados (Supabase)
Tabelas principais:
1. **parceiros** — Profissionais e empresas parceiras
   - `id`, `nome`, `email`, `whatsapp`, `senha`, `tipo`, `especialidade`, `segmento`, `status`, `data_cadastro`, `unidade_id`
2. **indicacoes** — Referências de pacientes
   - `id`, `parceiro_id`, `unidade_id`, `paciente_nome`, `paciente_telefone`, `observacoes`, `status`, `valor_repasse`, `data_indicacao`, `pdf_url`
3. **administradores** — Super-admins
   - `id`, `nome`, `email`, `senha`, `role`
4. **gestores** — Gerentes de unidade
   - `id`, `nome`, `email`, `senha`, `status`, `unidade_id`, `role`
5. **unidades** — Unidades de negócio
   - `id`, `nome`

---

## 📁 ESTRUTURA DE PASTAS

```
src/
├── app/
│   ├── page.tsx              ← Home/Landing (público)
│   ├── layout.tsx            ← Root layout
│   ├── globals.css           ← Tailwind + CSS global
│   ├── cadastro/page.tsx     ← Novo parceiro (2 passos: dados + especialidade)
│   ├── login/page.tsx        ← Login unificado (parceiro/gestor/admin)
│   ├── portal/page.tsx       ← Dashboard do parceiro
│   ├── gestor/page.tsx       ← Dashboard do gestor de unidade
│   ├── gestor/login/page.tsx ← Login específico gestor
│   ├── admin/
│   │   ├── page.tsx          ← Página inicial admin
│   │   ├── AdminClient.tsx   ← Componente admin (dinâmico, SSR:false)
│   │   └── login/page.tsx    ← Login admin
│   ├── indicar/[id]/page.tsx ← Página pública para indicar paciente (QR)
│   ├── auth/callback/page.tsx ← Callback (não usado atualmente)
│   └── api/
│       └── qr/route.ts       ← Gera QR code em PNG
└── lib/
    ├── supabase.ts           ← Cliente Supabase
    └── auth.ts               ← Funções de auth (localStorage)
```

---

## 🔐 AUTENTICAÇÃO & PERMISSÕES

### Fluxo de Login (`/login`)
1. Tenta buscar em **administradores**
2. Tenta buscar em **gestores** 
3. Tenta buscar em **parceiros** (status='ativo')
4. Se não encontrar, retorna erro

Redirecionamento:
- ✅ Admin → `/admin`
- ✅ Gestor → `/gestor`
- ✅ Parceiro → `/portal`
- ❌ Usuário pendente/rejeitado → erro de login

### Armazenamento
Usa **localStorage** com chaves:
- `mdc_partner` — Dados do parceiro logado
- `admin_session` — Dados do admin
- `gestor_session` — Dados do gestor

⚠️ **SEGURANÇA:** Senhas armazenadas em texto plano no DB (não hashed!). Em produção, usar bcrypt.

---

## 📱 PÁGINAS & FUNCIONALIDADES

### 1. HOME (`/`) - Landing Page
- Hero com proposta de valor
- 4 segmentos principais (com ícones)
- Vídeo do YouTube incorporado
- Depoimentos de clientes
- CTA para cadastro e login

**Cores principais:**
- Verde (#069E6E) — Primária
- Azul escuro (#2D2E47) — Text/BG
- Azul (#3E7996) — Secundária
- Teal (#00BAB4) — Accent

---

### 2. CADASTRO (`/cadastro`) - Novo Parceiro

**2 passos:**

**Passo 0 — Dados Básicos:**
- Nome completo*
- E-mail*
- WhatsApp
- Senha (mín. 6 caracteres)*
- Unidade MDC (select carregado dinamicamente)

Validações:
- Nome, email e senha obrigatórios
- Senha >= 6 caracteres
- Email único (verifica duplicidade)

**Passo 1 — Especialidade:**
- Select entre 11 opções com ícones
- Espes disponíveis: Médico, Fonoaudiólogo, Enfermeiro, Fisioterapeuta, Nutricionista, Psicólogo, Terapeuta Ocupacional, Assistente Social, Dentista, Técnico de Enfermagem, Outro

**Sucesso:**
- Mensagem: "Cadastro recebido"
- Status = 'pendente' (aguarda aprovação do gestor)
- Redirecionamento para login após 2s

---

### 3. LOGIN (`/login`) - Autenticação Unificada

**Entrada:**
- E-mail
- Senha

**Lógica:**
1. Verifica se é admin → redireciona `/admin`
2. Verifica se é gestor → redireciona `/gestor`
3. Verifica se é parceiro ativo → redireciona `/portal`

Erro genérico se nenhum match.

---

### 4. PORTAL DO PARCEIRO (`/portal`) - Dashboard Pessoal

**Abas:**
1. **Pacientes** (padrão)
2. **+ Nova indicação**
3. **Minha conta**

#### Aba "Pacientes"
- Tabela com indicações (próprias ou da empresa)
- Colunas: Paciente, Data, Status, PDF
- Statuses possíveis: Aguardando, Agendado, Avaliado, Tratamento, Finalizado

**Status CFG (cores):**
```
aguardando:  "Aguardando contato"   (amarelo)
agendado:    "Agendado"             (azul)
avaliado:    "Avaliação realizada"  (verde)
tratamento:  "Em tratamento"        (teal)
finalizado:  "Finalizado"           (roxo)
```

#### Aba "Nova Indicação"
**Apenas para profissionais (`tipo='profissional'`)**

Campos:
- Tipo de indicação* (botões):
  - 🏠 **Consultoria em Domicílio** (gratuito)
  - 💰 **Avaliação em Parceria** (R$ 150 para você)
- Nome do paciente*
- Telefone*
- Observações (opcional)

**Para empresas (s2/s3/s4):**
- Automático: valor_repasse = R$ 150 se segmento = 's2'

**Após envio:**
- Status = 'aguardando'
- Mensagem de sucesso
- Retorna à aba de pacientes

#### Aba "Minha Conta"
Grid com informações:
- Nome
- E-mail
- Tipo de parceiro
- Especialidade
- Modelos disponíveis (se prof) ou Modelo de parceria (se empresa)

Botão "Sair do portal" (limpa localStorage + redireciona)

---

### 5. GESTOR (`/gestor`) - Painel de Unidade

**Permissão:** Apenas gestor com `gestor_session` no localStorage

**3 Abas:**

#### Aba "Dashboard"
- **KPIs (8 cards):**
  - Indicações no período
  - Aguardando contato
  - Avaliações realizadas
  - Repasse acumulado
  - Parceiros ativos
  - Aguardando aprovação (com alerta)
  - Em tratamento
  - Finalizados

- **Filtro de data:** 
  - Data inicial / final
  - Botão "Este mês" (atalho)

- **Gráficos:**
  - Indicações por mês (últimos 6) — VBarChart
  - Status das indicações (período) — DonutChart
  - Parceiros por especialidade — HBarChart
  - Novos parceiros por mês — VBarChart
  - Top 5 parceiros (ranking com badges)

#### Aba "Indicações"
- Tabela com todas as indicações da unidade
- Colunas: Paciente, Parceiro, Data, Status (select), Repasse, PDF
- Clicar em "PDF": modal para adicionar/editar URL do PDF

#### Aba "Parceiros"
- **Seção "Pendentes"** em destaque (amarela) com botões:
  - ✕ Rejeitar → status = 'rejeitado'
  - ✓ Aprovar → status = 'ativo'

- **Tabela de todos os parceiros:**
  - Colunas: Nome, Especialidade, Contato (WhatsApp), Cadastro, Status, QR Code
  - Pendentes destacados em bege
  - Botões QR (apenas para ativos)
  - Mini botões de aprovação/rejeição (pendentes)

**Modal QR Code:**
- Mostra 2 benefícios (Consultoria + Avaliação)
- Gera QR PNG único por benefício
- Botão download PNG
- Botão copiar link (com feedback "Link copiado!")
- Instruções: escanear → preencher nome/telefone → indicação automática

---

### 6. ADMIN (`/admin`) - Painel de Controle Global

**Componente dinâmico** (SSR: false)

Lê AdminClient.tsx. Inclui:
- Gerenciamento de gestores
- Gerenciamento global de indicações
- Relatórios consolidados (todos os dados)
- Mais detalhes em AdminClient.tsx

---

### 7. Indicação Pública (`/indicar/[id]`) - QR Code Landing

Permite cidadão (familiar, paciente) preencher indicação via QR:
- Escaneia QR do parceiro
- Preenche: Nome, Telefone, Observações
- Envia indicação automaticamente
- Vinculado ao parceiro + unidade

---

## 🎨 DESIGN SYSTEM

### Cores
| Nome | Hex | Uso |
|------|-----|-----|
| Verde (G) | #069E6E | Botões principais, status positivos |
| Azul escuro (N) | #2D2E47 | Texts, backgrounds headers |
| Azul (S) | #3E7996 | Secundária, accent |
| Teal (T) | #2F6C82 | Variações escuras |
| Cyan (C) | #00BAB4 | Accents, highlights |

### Tipografia
- **Font:** DM Sans (Google Fonts)
- **Weights:** 300, 400, 500, 600
- **Breakpoints:** Mobile-first (grid com gaps responsivos)

### Componentes Reutilizáveis
- **inp()** — Input com label
- **card()** — Card com estilo padrão
- **primBtn()** — Botão primária
- **KpiCard()** — Card de métrica
- **HBarChart()** — Gráfico horizontal
- **VBarChart()** — Gráfico vertical
- **DonutChart()** — Gráfico donut (SVG)

---

## 🔗 FLUXOS PRINCIPAIS

### Fluxo 1: Novo Parceiro
```
Landing (/page.tsx)
  ↓ "Quero ser parceiro"
/cadastro (Passo 0)
  ↓ Preenche dados + unidade
/cadastro (Passo 1)
  ↓ Seleciona especialidade
  ↓ INSERT parceiros (status='pendente')
/cadastro (Sucesso)
  ↓ 2s delay
/login (notifica status='pendente')
```

### Fluxo 2: Aprovação de Parceiro (Gestor)
```
/login (gestor)
  ↓ Autentica
/gestor (aba Parceiros)
  ↓ Vê pendentes em destaque
  ↓ ✓ Aprovar → UPDATE status='ativo'
Parceiro agora pode logar e acessar /portal
```

### Fluxo 3: Indicação de Paciente (QR)
```
Familiar escaneia QR Code do cartão
  ↓ Abre /indicar/[parceiro_id]?beneficio=...
  ↓ Preenche: Nome, Telefone, Observações
  ↓ INSERT indicacoes (status='aguardando')
Gestor vê na aba /gestor (Indicações)
  ↓ Muda status conforme andamento
Parceiro vê em /portal (Pacientes)
```

### Fluxo 4: Repasse Financeiro
```
Indicação criada com tipo 's2' (Avaliação em Parceria)
  ↓ valor_repasse = R$ 150
  ↓ Status muda para 'avaliado', 'tratamento', ou 'finalizado'
Gestor vê em Dashboard: "Repasse acumulado"
Parceiro vê em Portal: "A receber"
  ↓ Listadas todas as indicações com repasse pendente
```

---

## ⚙️ CONFIGURAÇÕES & VARIÁVEIS

### .env (necessárias)
```env
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...
SUPABASE_SERVICE_ROLE_KEY=eyJhb...
```

### URLs Importante
- **BASE_URL** (gestor): `https://prev-mdc-app.vercel.app`
- **Usado em:** QR Code links para indicações públicas

---

## 🐛 OBSERVAÇÕES TÉCNICAS

### Segurança
⚠️ **Crítico:**
1. Senhas em texto plano (usar bcrypt em produção)
2. Tokens de segurança em localStorage (vulnerável a XSS)
3. Sem CSRF protection explícita

### Performance
- SSR: false em /admin (dinâmico, carrega no client)
- Dynamic: 'force-dynamic' em algumas rotas (sem cache)
- Charts feitos com CSS/SVG puro (sem lib externa)

### Validação
- Mínima no backend (confia no Supabase)
- Zod + React Hook Form no frontend (não totalmente integrado)

### Responsividade
- Grid dinâmico com `clamp()` e `repeat(auto-fit)`
- Mobile-friendly com padding adaptável

---

## 📋 TAREFAS COMUNS

### Adicionar novo campo no cadastro
1. Atualizar schema Supabase (tabela parceiros)
2. Adicionar ao estado de form em `/cadastro`
3. Adicionar `inp()` no componente
4. Validar antes de INSERT
5. Salvar no localStorage em `/portal`

### Novo status de indicação
1. Adicionar a `STATUS_IND` em AdminClient
2. Atualizar `STATUS_CFG` com label + cor
3. Novo option no select em /gestor
4. Atualizar lógica de filtros/cálculos

### Modificar permissões
1. Verificar `type` (profissional vs empresa)
2. Verificar `segmento` (s1, s2, s3, s4)
3. Verificar `status` (ativo, pendente, rejeitado)
4. Conditionals com `isProf` ou `isEmpresa`

### Adicionar novo gráfico
1. Criar função de chart (HBarChart, VBarChart, DonutChart)
2. Preparar dados no estado
3. Renderizar em seção apropriada
4. Ajustar cores e tamanho conforme necessário

---

## 📊 MODELOS DE NEGÓCIO

### S1: Consultoria em Domicílio
- Profissional vai até a casa
- Orienta higiene bucal e treinamento
- **Repasse:** Nenhum (ou configurável)

### S2: Avaliação em Parceria
- Avaliação + tratamento de forma mútua
- Paciente recebe Kit de Higiene Bucal
- **Repasse:** R$ 150 para profissional/empresa

### S3: Pacote Home Care
- Especializado para empresas de home care
- Integração com equipes de cuidadores
- **Repasse:** Depende do modelo

### S4: Pacote ILPI
- Especializado para instituições de longa permanência
- Consultas coletivas e individuais
- **Repasse:** Depende do modelo

---

## 🔄 PRÓXIMAS MELHORIAS (Sugestões)

1. ✅ Implementar hash de senha (bcrypt)
2. ✅ Adicionar refresh tokens
3. ✅ Validação de email (enviar confirmação)
4. ✅ Recuperação de senha
5. ✅ Integração real com Resend para notificações
6. ✅ Testes unitários e E2E
7. ✅ Dark mode
8. ✅ Exportar dados (CSV/PDF)
9. ✅ Webhooks Supabase para automações
10. ✅ Two-factor authentication

---

## 📞 CONTATOS

- **Email Projeto:** atendimento@projetomdc.com
- **Data de Hoje:** 2026-08-06
- **Repositório:** prev-mdc-app (Vercel deployment)

---

*Documento gerado em 2026-08-06. Leitura completa da base de código realizada.*
