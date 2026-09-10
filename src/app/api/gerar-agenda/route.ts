import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { status = 'nao_realizado' } = body

    // Chamar função SQL
    const { data, error } = await supabase.rpc('gerar_agenda_sugestao', {
      p_status: status,
    })

    if (error) throw error

    // Agrupar por localização
    const agrupado = data.reduce((acc: any, item: any) => {
      if (!acc[item.localizacao_nome]) {
        acc[item.localizacao_nome] = {
          localizacao: item.localizacao_nome,
          dentistas: {},
          total_pacientes: 0,
          valor_total: 0,
        }
      }

      if (!acc[item.localizacao_nome].dentistas[item.dentista_nome]) {
        acc[item.localizacao_nome].dentistas[item.dentista_nome] = {
          nome: item.dentista_nome,
          tipo: item.dentista_tipo,
          pacientes: [],
          total_valor: 0,
        }
      }

      acc[item.localizacao_nome].dentistas[item.dentista_nome].pacientes.push({
        id: item.paciente_id,
        nome: item.paciente_nome,
        procedimentos: item.procedimentos_count,
        valor: item.valor_total,
      })

      acc[item.localizacao_nome].dentistas[item.dentista_nome].total_valor +=
        item.valor_total
      acc[item.localizacao_nome].total_pacientes += 1
      acc[item.localizacao_nome].valor_total += item.valor_total

      return acc
    }, {})

    const rotas = Object.values(agrupado)

    return NextResponse.json({
      rotas,
      resumo: {
        total_rotas: rotas.length,
        total_pacientes: data.length,
        total_dentistas: new Set(data.map((d: any) => d.dentista_nome)).size,
        valor_total: data.reduce((sum: number, item: any) => sum + item.valor_total, 0),
      },
    })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
