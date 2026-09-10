import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

export const supabaseAdmin = () =>
  createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY || '')

// ═══════════════════════════════════════════════════════════
// TYPES - Sistema de Agendamentos
// ═══════════════════════════════════════════════════════════

export type Procedimento = {
  id: number
  nome: string
  tipo: 'expert' | 'diarista'
  created_at: string
  updated_at: string
}

export type Dentista = {
  id: number
  nome: string
  tipo: 'expert' | 'diarista'
  telefone: string
  created_at: string
  updated_at: string
}

export type Localizacao = {
  id: number
  nome: string
  endereco: string
  latitude?: number
  longitude?: number
  created_at: string
  updated_at: string
}

export type Paciente = {
  id: number
  nome: string
  localizacao_id: number
  responsavel: string
  telefone: string
  cpf?: string
  created_at: string
  updated_at: string
}

export type CronogramaItem = {
  id: number
  paciente_id: number
  procedimento_id: number
  dente_regiao: string
  localizacao_id: number
  dentista_id: number
  valor: number
  status: 'nao_realizado' | 'marcado' | 'realizado' | 'cancelado'
  origem: 'pdf' | 'manual'
  ordem?: number
  observacoes?: string
  created_at: string
  updated_at: string
}

export type CronogramaCompleto = CronogramaItem & {
  paciente_nome: string
  procedimento_nome: string
  procedimento_tipo: string
  dentista_nome: string
  dentista_tipo: string
  localizacao_nome: string
}

export type DashboardStats = {
  total_procedimentos: number
  total_dentistas: number
  total_localizacoes: number
  total_pacientes: number
  nao_realizados: number
  marcados: number
  realizados: number
  cancelados: number
  faturamento_total: number
}
