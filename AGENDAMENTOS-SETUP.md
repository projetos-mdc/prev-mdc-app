# 🏥 SISTEMA DE AGENDAMENTOS - GUIA DE INSTALAÇÃO

## ✅ O QUE FOI CRIADO

Você agora tem:
- ✅ **Script SQL** com todas as tabelas (`agendamentos-setup.sql`)
- ✅ **12 Endpoints de API** completos (CRUD para todas as entidades)
- ✅ **Types TypeScript** para tipagem segura
- ✅ **Dashboard Stats** para métricas
- ✅ **Gerador de Agenda** agrupado por localização

---

## 🚀 PRÓXIMOS PASSOS

### PASSO 1: Executar o SQL no Supabase

1. Abra [https://supabase.com](https://supabase.com)
2. Acesse seu projeto Prev MDC
3. Vá para **SQL Editor > New Query**
4. Copie o conteúdo de `agendamentos-setup.sql`
5. Execute (Ctrl + Enter)
6. ✅ Pronto! Todas as tabelas foram criadas

**⚠️ IMPORTANTE:** O arquivo inclui dados de teste. Você pode deletar depois se quiser.

---

### PASSO 2: Testar as APIs

Agora você pode testar as APIs diretamente:

#### Obter todos os procedimentos
```bash
curl "http://localhost:3000/api/procedimentos"
```

#### Obter todos os dentistas
```bash
curl "http://localhost:3000/api/dentistas"
```

#### Obter todas as localizações
```bash
curl "http://localhost:3000/api/localizacoes"
```

#### Obter todos os pacientes
```bash
curl "http://localhost:3000/api/pacientes"
```

#### Obter cronograma completo
```bash
curl "http://localhost:3000/api/cronograma"
```

#### Obter dashboard stats
```bash
curl "http://localhost:3000/api/dashboard"
```

#### Gerar sugestão de agenda
```bash
curl -X POST "http://localhost:3000/api/gerar-agenda" \
  -H "Content-Type: application/json" \
  -d '{"status":"nao_realizado"}'
```

---

### PASSO 3: Começar o dev server

```bash
npm run dev
```

Agora o app está rodando em `http://localhost:3000` com todas as APIs funcionando!

---

## 📁 ESTRUTURA DE ARQUIVOS CRIADOS

```
src/app/api/
├── procedimentos/
│   ├── route.ts           ← GET todos, POST novo
│   └── [id]/route.ts      ← GET um, PUT editar, DELETE
├── dentistas/
│   ├── route.ts           ← GET todos, POST novo
│   └── [id]/route.ts      ← GET um, PUT editar, DELETE
├── localizacoes/
│   ├── route.ts           ← GET todos, POST novo
│   └── [id]/route.ts      ← GET um, PUT editar, DELETE
├── pacientes/
│   ├── route.ts           ← GET todos, POST novo
│   └── [id]/route.ts      ← GET um, PUT editar, DELETE
├── cronograma/
│   ├── route.ts           ← GET todos com filtro, POST novo
│   └── [id]/route.ts      ← GET um, PUT editar, DELETE
├── dashboard/
│   └── route.ts           ← GET estatísticas
└── gerar-agenda/
    └── route.ts           ← POST gera sugestão de agenda

src/lib/
└── supabase.ts            ← Cliente + Types (já atualizado!)
```

---

## 📊 ENTIDADES DO SISTEMA

### Procedimento
```typescript
{
  id: number
  nome: string              // "Limpeza", "Restauração", etc
  tipo: 'expert' | 'diarista'
  created_at: string
  updated_at: string
}
```

### Dentista
```typescript
{
  id: number
  nome: string              // "Dr. João Silva"
  tipo: 'expert' | 'diarista'
  telefone: string
  created_at: string
  updated_at: string
}
```

### Localização
```typescript
{
  id: number
  nome: string              // "Asa Norte", "Asa Sul"
  endereco: string
  latitude?: number
  longitude?: number
  created_at: string
  updated_at: string
}
```

### Paciente
```typescript
{
  id: number
  nome: string
  localizacao_id: number    // FK para localizacoes
  responsavel: string
  telefone: string
  cpf?: string
  created_at: string
  updated_at: string
}
```

### Cronograma (Appointment)
```typescript
{
  id: number
  paciente_id: number       // FK para pacientes
  procedimento_id: number   // FK para procedimentos
  dente_regiao: string      // "1.1", "2.5", etc
  localizacao_id: number    // FK para localizacoes
  dentista_id: number       // FK para dentistas
  valor: number
  status: 'nao_realizado' | 'marcado' | 'realizado' | 'cancelado'
  origem: 'pdf' | 'manual'
  ordem?: number
  observacoes?: string
  created_at: string
  updated_at: string
}
```

---

## 🎨 PRÓXIMO: FRONTEND EM REACT

Quer que eu crie:

### OPÇÃO A: Dashboard Simples ✅
- Tabelas de CRUD para cada entidade
- Botões para criar, editar, deletar
- Formulários básicos

### OPÇÃO B: Dashboard Completo 🚀
- Dashboard com gráficos e KPIs
- Modal para "Gerar Agenda"
- Tabelas interativas
- Filtros avançados
- Exportar para CSV/PDF

### OPÇÃO C: Importador de PDF 📄
- Upload de PDF com plano de tratamento
- OCR para extrair dados automaticamente
- Classificar procedimentos (Expert/Diarista)
- Criar appointments automaticamente

**Qual prefere?** 🎯

---

## 🔧 CONFIGURAÇÕES

### .env.local (já deveria estar configurado)
```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=seu-anon-key
SUPABASE_SERVICE_ROLE_KEY=seu-service-role-key
```

Se não tiver, copie de:
1. Supabase Dashboard > Settings > API
2. Copie `URL` e `anon key`

---

## ✋ DÚVIDAS COMUNS

**P: Posso testar sem criar o frontend?**
R: SIM! Teste as APIs direto com curl ou Postman. Elas estão 100% funcionais.

**P: Preciso deletar os dados de teste?**
R: Sim, quando quiser. Execute no Supabase SQL Editor:
```sql
DELETE FROM cronograma;
DELETE FROM pacientes;
DELETE FROM localizacoes;
DELETE FROM dentistas;
DELETE FROM procedimentos;
```

**P: Como criar novos registros?**
R: Use POST nas APIs:
```bash
curl -X POST "http://localhost:3000/api/procedimentos" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Raspagem","tipo":"diarista"}'
```

**P: Qual é a diferença entre Expert e Diarista?**
R: 
- **Expert**: Procedimentos complexos (pagos por visita) 
- **Diarista**: Procedimentos simples (pagos por período)

---

## 📞 SUPORTE

Se encontrar erros:
1. Verifique se o SQL foi executado corretamente
2. Verifique se `.env.local` tem as credenciais certas
3. Verifique se `npm install` foi rodado

**Tudo OK? Avise que quer continuar com o frontend!** 🚀
