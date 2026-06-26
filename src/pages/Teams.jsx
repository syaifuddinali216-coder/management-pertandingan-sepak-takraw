import React, { useState } from 'react'
import { useApp } from '../App.jsx'

export default function Teams() {
  const { state, updateState, showToast } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editTeam, setEditTeam] = useState(null)
  const [form, setForm] = useState({ name: '', origin: '', coach: '', captain: '' })

  const openAdd = () => {
    setForm({ name: '', origin: '', coach: '', captain: '' })
    setEditTeam(null)
    setShowModal(true)
  }

  const openEdit = (team) => {
    setForm({ ...team })
    setEditTeam(team.id)
    setShowModal(true)
  }

  const save = () => {
    if (!form.name.trim()) return showToast('Nama tim wajib diisi!')
    if (editTeam) {
      updateState('teams', state.teams.map(t => t.id === editTeam ? { ...t, ...form } : t))
      showToast('Tim berhasil diupdate!')
    } else {
      const newTeam = { ...form, id: Date.now().toString(), createdAt: new Date().toISOString() }
      updateState('teams', [...state.teams, newTeam])
      showToast('Tim berhasil ditambahkan!')
    }
    setShowModal(false)
  }

  const remove = (id) => {
    if (!confirm('Hapus tim ini?')) return
    updateState('teams', state.teams.filter(t => t.id !== id))
    showToast('Tim dihapus.')
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <div className="tag-line" style={{ marginBottom: 8 }}>Manajemen</div>
          <h1 style={{ fontSize: 48, color: 'var(--gold)' }}>TIM PESERTA</h1>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Tambah Tim</button>
      </div>

      {state.teams.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏅</div>
          <p>Belum ada tim terdaftar.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>Klik tombol "Tambah Tim" untuk mulai mendaftarkan peserta.</p>
          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={openAdd}>+ Tambah Tim Pertama</button>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: 1 }}>
              {state.teams.length} Tim Terdaftar
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nama Tim</th>
                <th>Asal Daerah</th>
                <th>Pelatih</th>
                <th>Kapten</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {state.teams.map((team, i) => (
                <tr key={team.id}>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green-accent)', fontWeight: 700 }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{team.name}</td>
                  <td style={{ color: 'var(--gray-300)' }}>{team.origin || '—'}</td>
                  <td style={{ color: 'var(--gray-300)' }}>{team.coach || '—'}</td>
                  <td style={{ color: 'var(--gray-300)' }}>{team.captain || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost" style={{ padding: '5px 12px', fontSize: 12 }} onClick={() => openEdit(team)}>Edit</button>
                      <button className="btn btn-danger" style={{ padding: '5px 12px', fontSize: 12 }} onClick={() => remove(team.id)}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editTeam ? 'EDIT TIM' : 'TAMBAH TIM'}</h2>
            <div className="form-group">
              <label>Nama Tim *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Tim Garuda Jakarta" autoFocus />
            </div>
            <div className="form-group">
              <label>Asal Daerah</label>
              <input value={form.origin} onChange={e => setForm({ ...form, origin: e.target.value })} placeholder="Contoh: DKI Jakarta" />
            </div>
            <div className="form-group">
              <label>Nama Pelatih</label>
              <input value={form.coach} onChange={e => setForm({ ...form, coach: e.target.value })} placeholder="Contoh: Budi Santoso" />
            </div>
            <div className="form-group">
              <label>Nama Kapten</label>
              <input value={form.captain} onChange={e => setForm({ ...form, captain: e.target.value })} placeholder="Contoh: Ahmad Fauzi" />
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={save}>
                {editTeam ? 'Update Tim' : 'Tambah Tim'}
              </button>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
