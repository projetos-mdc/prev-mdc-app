'use client'
import { useState, useEffect, useCallback } from 'react'

const G = '#069E6E', N = '#2D2E47', TEAL = '#3E7996', CYAN = '#00BAB4'
const WARN = '#F59E0B', DANGER = '#EF4444'

type Tab = 'dashboard' | 'procedimentos' | 'dentistas' | 'localizacoes' | 'pacientes' | 'cronograma'

type Procedimento = { id: number; nome: string; tipo: string; created_at: string }
type Dentista = { id: number; nome: string; tipo: string; telefone?: string; created_at: string }
type Localizacao = { id: number; nome: string; endereco?: string; created_at: string }
type Paciente = { id: number; nome: string; localizacao_id: number; telefone?: string; created_at: string }
type Cronograma = { id: number; paciente_id: number; procedimento_id: number; dentista_id: number; localizacao_id: number; status: string; valor?: number; created_at: string }

type Stats = {
  totalProcedimentos: number
  totalDentistas: number
  totalLocalizacoes: number
  totalPacientes: number
  totalAgendamentos: number
  statusCounts: Record<string, number>
}

export default function AgendamentosClient() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [stats, setStats] = useState<Stats | null>(null)
  const [procedimentos, setProcedimentos] = useState<Procedimento[]>([])
  const [dentistas, setDentistas] = useState<Dentista[]>([])
  const [localizacoes, setLocalizacoes] = useState<Localizacao[]>([])
  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [cronograma, setCronograma] = useState<Cronograma[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<any>({})

  const fetchProcedimentos = useCallback(async () => {
    try {
      const res = await fetch('/api/procedimentos')
      const data = await res.json()
      setProcedimentos(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }, [])

  const fetchDentistas = useCallback(async () => {
    try {
      const res = await fetch('/api/dentistas')
      const data = await res.json()
      setDentistas(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }, [])

  const fetchLocalizacoes = useCallback(async () => {
    try {
      const res = await fetch('/api/localizacoes')
      const data = await res.json()
      setLocalizacoes(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }, [])

  const fetchPacientes = useCallback(async () => {
    try {
      const res = await fetch('/api/pacientes')
      const data = await res.json()
      setPacientes(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }, [])

  const fetchCronograma = useCallback(async () => {
    try {
      const res = await fetch('/api/cronograma')
      const data = await res.json()
      setCronograma(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard')
      const data = await res.json()
      setStats(data)
    } catch (e) {
      console.error(e)
    }
  }, [])

  useEffect(() => {
    fetchStats()
    fetchProcedimentos()
    fetchDentistas()
    fetchLocalizacoes()
    fetchPacientes()
    fetchCronograma()
  }, [fetchProcedimentos, fetchDentistas, fetchLocalizacoes, fetchPacientes, fetchCronograma, fetchStats])

  const handleSaveProcedimento = async () => {
    if (!formData.nome || !formData.tipo) {
      alert('Preencha todos os campos')
      return
    }
    setLoading(true)
    try {
      if (editingId) {
        await fetch(`/api/procedimentos/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
      } else {
        await fetch('/api/procedimentos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
      }
      setFormData({})
      setEditingId(null)
      fetchProcedimentos()
    } catch (e) {
      alert('Erro ao salvar')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteProcedimento = async (id: number) => {
    if (!confirm('Confirmar exclusão?')) return
    setLoading(true)
    try {
      await fetch(`/api/procedimentos/${id}`, { method: 'DELETE' })
      fetchProcedimentos()
    } catch (e) {
      alert('Erro ao deletar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0F172A', display: 'flex', fontFamily: "'DM Sans',sans-serif", color: '#E2E8F0' }}>
      {/* MENU LATERAL */}
      <div style={{ width: 240, background: N, padding: 20, borderRight: '1px solid #1E293B', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: G, marginBottom: 20 }}>📋 AGENDAMENTOS</div>
        {(['dashboard', 'procedimentos', 'dentistas', 'localizacoes', 'pacientes', 'cronograma'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setEditingId(null); setFormData({}) }}
            style={{
              background: tab === t ? G : 'transparent',
              color: tab === t ? '#fff' : '#94A3B8',
              border: 'none',
              padding: '10px 12px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s',
            }}
          >
            {t === 'dashboard' && '📊 Dashboard'}
            {t === 'procedimentos' && '🔧 Procedimentos'}
            {t === 'dentistas' && '👨‍⚕️ Dentistas'}
            {t === 'localizacoes' && '📍 Localizações'}
            {t === 'pacientes' && '👥 Pacientes'}
            {t === 'cronograma' && '📅 Cronograma'}
          </button>
        ))}
      </div>

      {/* CONTEÚDO */}
      <div style={{ flex: 1, padding: 30, overflowY: 'auto' }}>
        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 30, color: '#fff' }}>Dashboard</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 30 }}>
              {[
                { label: 'Procedimentos', value: stats?.totalProcedimentos || 0, color: G },
                { label: 'Dentistas', value: stats?.totalDentistas || 0, color: TEAL },
                { label: 'Localizações', value: stats?.totalLocalizacoes || 0, color: CYAN },
                { label: 'Pacientes', value: stats?.totalPacientes || 0, color: '#6366F1' },
                { label: 'Agendamentos', value: stats?.totalAgendamentos || 0, color: '#EC4899' },
              ].map((stat, i) => (
                <div key={i} style={{ background: '#1E293B', borderRadius: 12, padding: 20, border: `1px solid ${stat.color}33` }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: stat.color, marginBottom: 8 }}>{stat.value}</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>{stat.label}</div>
                </div>
              ))}
            </div>
            {stats?.statusCounts && (
              <div style={{ background: '#1E293B', borderRadius: 12, padding: 20, border: `1px solid #334155` }}>
                <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 15, color: '#fff' }}>Status dos Agendamentos</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                  {Object.entries(stats.statusCounts).map(([status, count]) => (
                    <div key={status} style={{ background: '#0F172A', padding: 12, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: G }}>{count}</div>
                      <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{status}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PROCEDIMENTOS */}
        {tab === 'procedimentos' && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20, color: '#fff' }}>Procedimentos</h1>
            <div style={{ background: '#1E293B', borderRadius: 12, padding: 20, marginBottom: 20, border: `1px solid #334155` }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 15, color: '#fff' }}>{editingId ? 'Editar' : 'Novo'} Procedimento</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                <input
                  type="text"
                  placeholder="Nome"
                  value={formData.nome || ''}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}
                />
                <select
                  value={formData.tipo || ''}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                  style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}
                >
                  <option value="">Selecione tipo</option>
                  <option value="expert">Expert</option>
                  <option value="diarista">Diarista</option>
                </select>
                <button
                  onClick={handleSaveProcedimento}
                  disabled={loading}
                  style={{ background: G, color: '#fff', border: 'none', borderRadius: 8, padding: 10, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
                >
                  {loading ? 'Salvando...' : editingId ? 'Atualizar' : 'Adicionar'}
                </button>
              </div>
              {editingId && (
                <button
                  onClick={() => { setEditingId(null); setFormData({}) }}
                  style={{ background: 'transparent', color: '#94A3B8', border: '1px solid #334155', borderRadius: 8, padding: 8, cursor: 'pointer', fontSize: 12 }}
                >
                  Cancelar
                </button>
              )}
            </div>
            <div style={{ background: '#1E293B', borderRadius: 12, overflow: 'hidden', border: `1px solid #334155` }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#0F172A', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Nome</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Tipo</th>
                    <th style={{ padding: 12, textAlign: 'center', fontWeight: 600, color: '#94A3B8' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {procedimentos.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: 12, color: '#E2E8F0' }}>{p.nome}</td>
                      <td style={{ padding: 12, color: '#94A3B8' }}><span style={{ background: p.tipo === 'expert' ? TEAL : G, color: '#fff', padding: '4px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>{p.tipo}</span></td>
                      <td style={{ padding: 12, textAlign: 'center' }}>
                        <button
                          onClick={() => { setEditingId(p.id); setFormData(p) }}
                          style={{ background: 'transparent', color: CYAN, border: 'none', cursor: 'pointer', fontSize: 12, marginRight: 8 }}
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDeleteProcedimento(p.id)}
                          style={{ background: 'transparent', color: DANGER, border: 'none', cursor: 'pointer', fontSize: 12 }}
                        >
                          🗑️ Deletar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DENTISTAS */}
        {tab === 'dentistas' && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20, color: '#fff' }}>Dentistas</h1>
            <div style={{ background: '#1E293B', borderRadius: 12, padding: 20, marginBottom: 20, border: `1px solid #334155` }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 15, color: '#fff' }}>{editingId ? 'Editar' : 'Novo'} Dentista</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                <input type="text" placeholder="Nome" value={formData.nome || ''} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }} />
                <select value={formData.tipo || ''} onChange={(e) => setFormData({ ...formData, tipo: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}>
                  <option value="">Tipo</option>
                  <option value="expert">Expert</option>
                  <option value="diarista">Diarista</option>
                </select>
                <input type="text" placeholder="Telefone" value={formData.telefone || ''} onChange={(e) => setFormData({ ...formData, telefone: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }} />
                <button onClick={() => { const payload = editingId ? formData : formData; const method = editingId ? 'PUT' : 'POST'; const url = editingId ? `/api/dentistas/${editingId}` : '/api/dentistas'; fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(() => { setFormData({}); setEditingId(null); fetchDentistas() }).catch(() => alert('Erro')) }} disabled={loading} style={{ background: G, color: '#fff', border: 'none', borderRadius: 8, padding: 10, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>{loading ? 'Salvando...' : editingId ? 'Atualizar' : 'Adicionar'}</button>
              </div>
            </div>
            <div style={{ background: '#1E293B', borderRadius: 12, overflow: 'hidden', border: `1px solid #334155` }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#0F172A', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Nome</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Tipo</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Telefone</th>
                    <th style={{ padding: 12, textAlign: 'center', fontWeight: 600, color: '#94A3B8' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {dentistas.map(d => (
                    <tr key={d.id} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: 12, color: '#E2E8F0' }}>{d.nome}</td>
                      <td style={{ padding: 12, color: '#94A3B8' }}><span style={{ background: d.tipo === 'expert' ? TEAL : G, color: '#fff', padding: '4px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>{d.tipo}</span></td>
                      <td style={{ padding: 12, color: '#94A3B8' }}>{d.telefone || '-'}</td>
                      <td style={{ padding: 12, textAlign: 'center' }}>
                        <button onClick={() => { setEditingId(d.id); setFormData(d) }} style={{ background: 'transparent', color: CYAN, border: 'none', cursor: 'pointer', fontSize: 12, marginRight: 8 }}>✏️ Editar</button>
                        <button onClick={() => { if (confirm('Deletar?')) fetch(`/api/dentistas/${d.id}`, { method: 'DELETE' }).then(() => fetchDentistas()).catch(() => alert('Erro')) }} style={{ background: 'transparent', color: DANGER, border: 'none', cursor: 'pointer', fontSize: 12 }}>🗑️ Deletar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LOCALIZACOES */}
        {tab === 'localizacoes' && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20, color: '#fff' }}>Localizações</h1>
            <div style={{ background: '#1E293B', borderRadius: 12, padding: 20, marginBottom: 20, border: `1px solid #334155` }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 15, color: '#fff' }}>{editingId ? 'Editar' : 'Nova'} Localização</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: 12, marginBottom: 12 }}>
                <input type="text" placeholder="Nome" value={formData.nome || ''} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }} />
                <input type="text" placeholder="Endereço" value={formData.endereco || ''} onChange={(e) => setFormData({ ...formData, endereco: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }} />
                <button onClick={() => { const payload = editingId ? formData : formData; const method = editingId ? 'PUT' : 'POST'; const url = editingId ? `/api/localizacoes/${editingId}` : '/api/localizacoes'; fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(() => { setFormData({}); setEditingId(null); fetchLocalizacoes() }).catch(() => alert('Erro')) }} disabled={loading} style={{ background: G, color: '#fff', border: 'none', borderRadius: 8, padding: 10, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>{loading ? 'Salvando...' : editingId ? 'Atualizar' : 'Adicionar'}</button>
              </div>
            </div>
            <div style={{ background: '#1E293B', borderRadius: 12, overflow: 'hidden', border: `1px solid #334155` }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#0F172A', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Nome</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Endereço</th>
                    <th style={{ padding: 12, textAlign: 'center', fontWeight: 600, color: '#94A3B8' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {localizacoes.map(l => (
                    <tr key={l.id} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: 12, color: '#E2E8F0' }}>{l.nome}</td>
                      <td style={{ padding: 12, color: '#94A3B8' }}>{l.endereco || '-'}</td>
                      <td style={{ padding: 12, textAlign: 'center' }}>
                        <button onClick={() => { setEditingId(l.id); setFormData(l) }} style={{ background: 'transparent', color: CYAN, border: 'none', cursor: 'pointer', fontSize: 12, marginRight: 8 }}>✏️ Editar</button>
                        <button onClick={() => { if (confirm('Deletar?')) fetch(`/api/localizacoes/${l.id}`, { method: 'DELETE' }).then(() => fetchLocalizacoes()).catch(() => alert('Erro')) }} style={{ background: 'transparent', color: DANGER, border: 'none', cursor: 'pointer', fontSize: 12 }}>🗑️ Deletar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PACIENTES */}
        {tab === 'pacientes' && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20, color: '#fff' }}>Pacientes</h1>
            <div style={{ background: '#1E293B', borderRadius: 12, padding: 20, marginBottom: 20, border: `1px solid #334155` }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 15, color: '#fff' }}>{editingId ? 'Editar' : 'Novo'} Paciente</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                <input type="text" placeholder="Nome" value={formData.nome || ''} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }} />
                <select value={formData.localizacao_id || ''} onChange={(e) => setFormData({ ...formData, localizacao_id: parseInt(e.target.value) })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}>
                  <option value="">Localização</option>
                  {localizacoes.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
                </select>
                <input type="text" placeholder="Telefone" value={formData.telefone || ''} onChange={(e) => setFormData({ ...formData, telefone: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }} />
                <button onClick={() => { const payload = editingId ? formData : formData; const method = editingId ? 'PUT' : 'POST'; const url = editingId ? `/api/pacientes/${editingId}` : '/api/pacientes'; fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(() => { setFormData({}); setEditingId(null); fetchPacientes() }).catch(() => alert('Erro')) }} disabled={loading} style={{ background: G, color: '#fff', border: 'none', borderRadius: 8, padding: 10, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>{loading ? 'Salvando...' : editingId ? 'Atualizar' : 'Adicionar'}</button>
              </div>
            </div>
            <div style={{ background: '#1E293B', borderRadius: 12, overflow: 'hidden', border: `1px solid #334155` }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#0F172A', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Nome</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Localização</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8' }}>Telefone</th>
                    <th style={{ padding: 12, textAlign: 'center', fontWeight: 600, color: '#94A3B8' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {pacientes.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: 12, color: '#E2E8F0' }}>{p.nome}</td>
                      <td style={{ padding: 12, color: '#94A3B8' }}>{localizacoes.find(l => l.id === p.localizacao_id)?.nome || '-'}</td>
                      <td style={{ padding: 12, color: '#94A3B8' }}>{p.telefone || '-'}</td>
                      <td style={{ padding: 12, textAlign: 'center' }}>
                        <button onClick={() => { setEditingId(p.id); setFormData(p) }} style={{ background: 'transparent', color: CYAN, border: 'none', cursor: 'pointer', fontSize: 12, marginRight: 8 }}>✏️ Editar</button>
                        <button onClick={() => { if (confirm('Deletar?')) fetch(`/api/pacientes/${p.id}`, { method: 'DELETE' }).then(() => fetchPacientes()).catch(() => alert('Erro')) }} style={{ background: 'transparent', color: DANGER, border: 'none', cursor: 'pointer', fontSize: 12 }}>🗑️ Deletar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CRONOGRAMA */}
        {tab === 'cronograma' && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20, color: '#fff' }}>Cronograma</h1>
            <div style={{ background: '#1E293B', borderRadius: 12, padding: 20, marginBottom: 20, border: `1px solid #334155` }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 15, color: '#fff' }}>{editingId ? 'Editar' : 'Novo'} Agendamento</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 12 }}>
                <select value={formData.paciente_id || ''} onChange={(e) => setFormData({ ...formData, paciente_id: parseInt(e.target.value) })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}>
                  <option value="">Paciente</option>
                  {pacientes.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select>
                <select value={formData.procedimento_id || ''} onChange={(e) => setFormData({ ...formData, procedimento_id: parseInt(e.target.value) })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}>
                  <option value="">Procedimento</option>
                  {procedimentos.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select>
                <select value={formData.dentista_id || ''} onChange={(e) => setFormData({ ...formData, dentista_id: parseInt(e.target.value) })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}>
                  <option value="">Dentista</option>
                  {dentistas.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
                </select>
                <select value={formData.localizacao_id || ''} onChange={(e) => setFormData({ ...formData, localizacao_id: parseInt(e.target.value) })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}>
                  <option value="">Localização</option>
                  {localizacoes.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
                </select>
                <select value={formData.status || ''} onChange={(e) => setFormData({ ...formData, status: e.target.value })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }}>
                  <option value="">Status</option>
                  <option value="nao_realizado">Não Realizado</option>
                  <option value="marcado">Marcado</option>
                  <option value="realizado">Realizado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
                <input type="number" placeholder="Valor" value={formData.valor || ''} onChange={(e) => setFormData({ ...formData, valor: parseFloat(e.target.value) })} style={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: 10, color: '#E2E8F0', fontSize: 13 }} />
                <button onClick={() => { const payload = editingId ? formData : formData; const method = editingId ? 'PUT' : 'POST'; const url = editingId ? `/api/cronograma/${editingId}` : '/api/cronograma'; fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(() => { setFormData({}); setEditingId(null); fetchCronograma() }).catch(() => alert('Erro')) }} disabled={loading} style={{ background: G, color: '#fff', border: 'none', borderRadius: 8, padding: 10, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>{loading ? 'Salvando...' : editingId ? 'Atualizar' : 'Adicionar'}</button>
              </div>
            </div>
            <div style={{ background: '#1E293B', borderRadius: 12, overflow: 'hidden', border: `1px solid #334155`, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: '#0F172A', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap' }}>Paciente</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap' }}>Procedimento</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap' }}>Dentista</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap' }}>Local</th>
                    <th style={{ padding: 12, textAlign: 'left', fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap' }}>Status</th>
                    <th style={{ padding: 12, textAlign: 'center', fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {cronograma.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #334155' }}>
                      <td style={{ padding: 12, color: '#E2E8F0', whiteSpace: 'nowrap' }}>{pacientes.find(p => p.id === c.paciente_id)?.nome || '-'}</td>
                      <td style={{ padding: 12, color: '#94A3B8', whiteSpace: 'nowrap' }}>{procedimentos.find(p => p.id === c.procedimento_id)?.nome || '-'}</td>
                      <td style={{ padding: 12, color: '#94A3B8', whiteSpace: 'nowrap' }}>{dentistas.find(d => d.id === c.dentista_id)?.nome || '-'}</td>
                      <td style={{ padding: 12, color: '#94A3B8', whiteSpace: 'nowrap' }}>{localizacoes.find(l => l.id === c.localizacao_id)?.nome || '-'}</td>
                      <td style={{ padding: 12, color: '#94A3B8', whiteSpace: 'nowrap' }}><span style={{ background: c.status === 'realizado' ? G : c.status === 'cancelado' ? DANGER : WARN, color: '#fff', padding: '4px 8px', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>{c.status}</span></td>
                      <td style={{ padding: 12, textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <button onClick={() => { setEditingId(c.id); setFormData(c) }} style={{ background: 'transparent', color: CYAN, border: 'none', cursor: 'pointer', fontSize: 11, marginRight: 8 }}>✏️</button>
                        <button onClick={() => { if (confirm('Deletar?')) fetch(`/api/cronograma/${c.id}`, { method: 'DELETE' }).then(() => fetchCronograma()).catch(() => alert('Erro')) }} style={{ background: 'transparent', color: DANGER, border: 'none', cursor: 'pointer', fontSize: 11 }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
