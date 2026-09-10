import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('pacientes')
      .select(`
        *,
        localizacao:localizacoes(id, nome)
      `)
      .order('nome', { ascending: true })

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nome, localizacao_id, responsavel, telefone, cpf } = body

    if (!nome || !localizacao_id) {
      return NextResponse.json(
        { error: 'Nome e localização são obrigatórios' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('pacientes')
      .insert([{ nome, localizacao_id, responsavel, telefone, cpf }])
      .select()

    if (error) throw error
    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
