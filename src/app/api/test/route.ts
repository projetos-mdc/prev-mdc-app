import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || 'NÃO CONFIGURADO',
    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'CONFIGURADO' : 'NÃO CONFIGURADO',
    message: '✅ Servidor rodando!',
  })
}
