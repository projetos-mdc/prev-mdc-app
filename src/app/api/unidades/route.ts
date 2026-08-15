import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { nome } = await req.json()

    if (!nome || !nome.trim()) {
      return Response.json({ error: 'Nome da unidade é obrigatório' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin()
      .from('unidades')
      .insert({ nome: nome.trim() })
      .select('id')
      .single()

    if (error) {
      return Response.json({ error: error.message }, { status: 400 })
    }

    return Response.json({ id: data?.id }, { status: 201 })
  } catch (err: any) {
    return Response.json({ error: err.message || 'Erro ao criar unidade' }, { status: 500 })
  }
}
