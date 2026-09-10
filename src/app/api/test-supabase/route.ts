import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('procedimentos')
      .select('COUNT(*)')

    if (error) {
      return NextResponse.json({
        status: 'ERROR',
        errorCode: error.code,
        errorMessage: error.message,
        errorDetails: error,
      }, { status: 500 })
    }

    return NextResponse.json({
      status: 'OK',
      data: data,
      message: '✅ Conexão com Supabase OK!',
    })
  } catch (err) {
    return NextResponse.json({
      status: 'EXCEPTION',
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    }, { status: 500 })
  }
}
