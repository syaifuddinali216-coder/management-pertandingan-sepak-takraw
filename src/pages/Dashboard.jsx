import React, { useState } from 'react'
import { useApp } from '../App.jsx'

export default function Dashboard() {
  const { state, updateState, showToast, setPage } = useApp()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ ...state.tournament })

  const totalMatches = state.matches.length + state.knockoutMatches.length
  const doneMatches = [...state.matches, ...state.knockoutMatches].filter(m => m.status === 'done').length

  const save = () => {
    updateState('tournament', { ...form })
    setEditing(false)
    showToast('Info turnamen tersimpan!')
  }

  const statusFlow = [
    { key: 'setup', label: 'Persiapan' },
    { key: 'group', label: 'Fase Grup' },
    { key: 'knockout', label: 'Knockout' },
    { key: 'done', label: 'Selesai' },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div className="tag-line" style={{ marginBottom: 8 }}>Panel Admin</div>
        <h1 style={{ fontSize: 48, color: 'var(--gold)', marginBottom: 8 }}>DASHBOARD</h1>
        <p style={{ color: 'var(--gray-600)', fontSize: 14 }}>Selamat datang di sistem manajemen turnamen sepak takraw.</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Total Tim', value: state.teams.length, icon: '🏅', color: 'var(--green-accent)' },
          { label: 'Total Grup', value: state.groups.length, icon: '📊', color: 'var(--gold)' },
          { label: 'Total Pertandingan', value: totalMatches, icon: '⚽', color: 'var(--green-bright)' },
          { label: 'Match Selesai', value: doneMatches, icon: '✅', color: '#52b788' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 36, fontFamily: 'var(--font-display)', color: s.color, letterSpacing: 1 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 4, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: 1 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Tournament Info */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 22, color: 'var(--white)' }}>INFO TURNAMEN</h2>
            <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 13 }} onClick={() => { setForm({ ...state.tournament }); setEditing(true) }}>Edit</button>
          </div>

          {editing ? (
            <div>
              <div className="form-group">
                <label>Nama Turnamen</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Lokasi</label>
                <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Contoh: GOR Senayan, Jakarta" />
              </div>
              <div className="form-group">
                <label>Tanggal Mulai</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Status Turnamen</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {statusFlow.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={save}>Simpan</button>
                <button className="btn btn-ghost" onClick={() => setEditing(false)}>Batal</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Nama', value: state.tournament.name },
                { label: 'Lokasi', value: state.tournament.location || '—' },
                { label: 'Tanggal', value: state.tournament.date ? new Date(state.tournament.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '—' },
                { label: 'Status', value: statusFlow.find(s => s.key === state.tournament.status)?.label },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--gray-600)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: 1 }}>{item.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 style={{ fontSize: 22, color: 'var(--white)', marginBottom: 20 }}>AKSI CEPAT</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: '+ Tambah Tim Peserta', page: 'teams', desc: 'Daftarkan tim ke turnamen' },
              { label: '⚙️ Atur Fase Grup', page: 'group', desc: 'Bagi tim ke dalam grup' },
              { label: '🏆 Kelola Knockout', page: 'knockout', desc: 'Input hasil fase gugur' },
              { label: '📄 Generate Laporan', page: 'reports', desc: 'Cetak PDF hasil pertandingan' },
            ].map((action, i) => (
              <button
                key={i}
                onClick={() => setPage(action.page)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 16px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(64,145,108,0.15)',
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  textAlign: 'left',
                  color: 'var(--white)',
                  fontFamily: 'var(--font-body)',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--gold)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(64,145,108,0.15)'}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{action.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>{action.desc}</div>
                </div>
                <span style={{ color: 'var(--gray-600)', fontSize: 18 }}>›</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Progress */}
      {totalMatches > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <h2 style={{ fontSize: 20, color: 'var(--white)' }}>PROGRES TURNAMEN</h2>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--gold)' }}>
              {doneMatches}/{totalMatches} match
            </span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 99, height: 10, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${(doneMatches / totalMatches) * 100}%`,
              background: 'linear-gradient(90deg, var(--green-mid), var(--gold))',
              borderRadius: 99,
              transition: 'width 0.5s',
            }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
            {Math.round((doneMatches / totalMatches) * 100)}% selesai
          </div>
        </div>
      )}
    </div>
  )
}
