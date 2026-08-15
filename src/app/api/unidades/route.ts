import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { nome } = await req.json()

    if (!nome || !nome.trim()) {
      return Response.json({ error: 'Nome da unidade é obrigatório' }, { status: 400 })
    }

    const admin = supabaseAdmin()

    // Tentar inserir com admin client (ignora RLS)
    const { data, error } = await admin
      .from('unidades')
      .insert({ nome: nome.trim() })
      .select('id')
      .single()

    if (error) {
      console.error('Erro ao criar unidade:', error)
      return Response.json({ error: error.message }, { status: 400 })
    }

    return Response.json({ id: data?.id }, { status: 201 })
  } catch (err: any) {
    console.error('Erro na rota:', err)
    return Response.json({ error: err.message || 'Erro ao criar unidade' }, { status: 500 })
  }
}
