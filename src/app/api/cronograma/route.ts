import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    let query = supabase
      .from('cronograma_completo')
      .select('*')

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      paciente_id,
      procedimento_id,
      dente_regiao,
      localizacao_id,
      dentista_id,
      valor,
      status = 'nao_realizado',
      origem = 'manual',
    } = body

    if (!paciente_id || !procedimento_id) {
      return NextResponse.json(
        { error: 'Paciente e procedimento são obrigatórios' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('cronograma')
      .insert([
        {
          paciente_id,
          procedimento_id,
          dente_regiao,
          localizacao_id,
          dentista_id,
          valor,
          status,
          origem,
        },
      ])
      .select()

    if (error) throw error
    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
