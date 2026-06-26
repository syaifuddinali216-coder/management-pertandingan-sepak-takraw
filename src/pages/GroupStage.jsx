import React, { useState, useEffect } from 'react'
import { useApp } from '../App.jsx'

function calcStandings(teams, matches) {
  const table = {}
  teams.forEach(t => {
    table[t.id] = { team: t, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, Pts: 0 }
  })
  matches.filter(m => m.status === 'done').forEach(m => {
    const h = table[m.homeId], a = table[m.awayId]
    if (!h || !a) return
    const hs = parseInt(m.homeScore), as = parseInt(m.awayScore)
    h.P++; a.P++
    h.GF += hs; h.GA += as
    a.GF += as; a.GA += hs
    if (hs > as) { h.W++; h.Pts += 3; a.L++ }
    else if (hs < as) { a.W++; a.Pts += 3; h.L++ }
    else { h.D++; a.D++; h.Pts++; a.Pts++ }
  })
  return Object.values(table).sort((a, b) => b.Pts - a.Pts || (b.GF - b.GA) - (a.GF - a.GA))
}

export default function GroupStage() {
  const { state, updateState, showToast } = useApp()
  const [showSetup, setShowSetup] = useState(false)
  const [numGroups, setNumGroups] = useState(2)
  const [showMatchModal, setShowMatchModal] = useState(false)
  const [editMatch, setEditMatch] = useState(null)
  const [scoreForm, setScoreForm] = useState({ homeScore: '', awayScore: '', date: '', time: '' })

  const setupGroups = () => {
    if (state.teams.length < 2) return showToast('Minimal 2 tim diperlukan!')
    const shuffled = [...state.teams].sort(() => Math.random() - 0.5)
    const groups = Array.from({ length: numGroups }, (_, i) => ({
      id: `group_${i}`,
      name: `Grup ${String.fromCharCode(65 + i)}`,
      teamIds: [],
    }))
    shuffled.forEach((team, i) => groups[i % numGroups].teamIds.push(team.id))

    // Generate round-robin matches per group
    const matches = []
    groups.forEach(group => {
      const tids = group.teamIds
      for (let i = 0; i < tids.length; i++) {
        for (let j = i + 1; j < tids.length; j++) {
          matches.push({
            id: `m_${Date.now()}_${Math.random()}`,
            groupId: group.id,
            homeId: tids[i],
            awayId: tids[j],
            homeScore: 0,
            awayScore: 0,
            status: 'pending',
            date: '',
            time: '',
            phase: 'group',
          })
        }
      }
    })

    updateState('groups', groups)
    updateState('matches', matches)
    updateState('tournament', { ...state.tournament, status: 'group' })
    setShowSetup(false)
    showToast(`${numGroups} grup berhasil dibuat!`)
  }

  const openScore = (match) => {
    setEditMatch(match)
    setScoreForm({ homeScore: match.homeScore, awayScore: match.awayScore, date: match.date || '', time: match.time || '' })
    setShowMatchModal(true)
  }

  const saveScore = () => {
    const updated = state.matches.map(m =>
      m.id === editMatch.id
        ? { ...m, homeScore: parseInt(scoreForm.homeScore) || 0, awayScore: parseInt(scoreForm.awayScore) || 0, date: scoreForm.date, time: scoreForm.time, status: 'done' }
        : m
    )
    updateState('matches', updated)
    setShowMatchModal(false)
    showToast('Skor berhasil disimpan!')
  }

  const getTeamName = (id) => state.teams.find(t => t.id === id)?.name || 'Unknown'

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <div className="tag-line" style={{ marginBottom: 8 }}>Kompetisi</div>
          <h1 style={{ fontSize: 48, color: 'var(--gold)' }}>FASE GRUP</h1>
        </div>
        {state.groups.length === 0 && (
          <button className="btn btn-primary" onClick={() => setShowSetup(true)}>⚙️ Setup Grup</button>
        )}
        {state.groups.length > 0 && (
          <button className="btn btn-ghost" onClick={() => { if (confirm('Reset semua grup dan hasil?')) { updateState('groups', []); updateState('matches', []) } }}>
            Reset Grup
          </button>
        )}
      </div>

      {state.groups.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
          <p>Belum ada grup dibuat.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>
            {state.teams.length < 2 ? 'Daftarkan minimal 2 tim terlebih dahulu.' : 'Klik "Setup Grup" untuk membagi tim ke dalam grup.'}
          </p>
          {state.teams.length >= 2 && (
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => setShowSetup(true)}>⚙️ Setup Grup Sekarang</button>
          )}
        </div>
      ) : (
        <div>
          {state.groups.map(group => {
            const groupTeams = state.teams.filter(t => group.teamIds.includes(t.id))
            const groupMatches = state.matches.filter(m => m.groupId === group.id)
            const standings = calcStandings(groupTeams, groupMatches)

            return (
              <div key={group.id} style={{ marginBottom: 32 }}>
                <h2 style={{ fontSize: 28, color: 'var(--green-accent)', marginBottom: 16 }}>{group.name}</h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  {/* Standings */}
                  <div className="card">
                    <div className="tag-line" style={{ marginBottom: 14, fontSize: 10 }}>Klasemen</div>
                    <table>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Tim</th>
                          <th>P</th>
                          <th>M</th>
                          <th>S</th>
                          <th>K</th>
                          <th>Pts</th>
                        </tr>
                      </thead>
                      <tbody>
                        {standings.map((row, i) => (
                          <tr key={row.team.id}>
                            <td>
                              <span style={{
                                display: 'inline-block', width: 22, height: 22, lineHeight: '22px', textAlign: 'center',
                                borderRadius: 4, fontSize: 11, fontWeight: 700,
                                background: i < 2 ? 'rgba(244,160,28,0.15)' : 'transparent',
                                color: i < 2 ? 'var(--gold)' : 'var(--gray-600)',
                              }}>{i + 1}</span>
                            </td>
                            <td style={{ fontWeight: i < 2 ? 600 : 400 }}>{row.team.name}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{row.P}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--green-accent)' }}>{row.W}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--gray-600)' }}>{row.D}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--red-card)' }}>{row.L}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--gold)' }}>{row.Pts}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Matches */}
                  <div className="card">
                    <div className="tag-line" style={{ marginBottom: 14, fontSize: 10 }}>Jadwal & Hasil</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {groupMatches.map(match => (
                        <div key={match.id} style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          background: 'rgba(255,255,255,0.03)',
                          borderRadius: 8,
                          border: `1px solid ${match.status === 'done' ? 'rgba(82,183,136,0.2)' : 'rgba(255,255,255,0.06)'}`,
                        }}>
                          <div style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{getTeamName(match.homeId)}</div>
                          <div style={{ padding: '4px 14px', textAlign: 'center', minWidth: 80 }}>
                            {match.status === 'done'
                              ? <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--gold)', fontSize: 16 }}>{match.homeScore} — {match.awayScore}</span>
                              : <span style={{ color: 'var(--gray-600)', fontSize: 12 }}>vs</span>
                            }
                          </div>
                          <div style={{ flex: 1, fontSize: 13, fontWeight: 500, textAlign: 'right' }}>{getTeamName(match.awayId)}</div>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '4px 10px', fontSize: 11, marginLeft: 12 }}
                            onClick={() => openScore(match)}
                          >
                            {match.status === 'done' ? 'Edit' : 'Input'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Setup Modal */}
      {showSetup && (
        <div className="modal-overlay" onClick={() => setShowSetup(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>SETUP GRUP</h2>
            <p style={{ color: 'var(--gray-600)', marginBottom: 20, fontSize: 14 }}>
              {state.teams.length} tim akan dibagi secara acak ke dalam grup.
            </p>
            <div className="form-group">
              <label>Jumlah Grup</label>
              <select value={numGroups} onChange={e => setNumGroups(parseInt(e.target.value))}>
                {[2, 3, 4, 6, 8].filter(n => n <= state.teams.length).map(n => (
                  <option key={n} value={n}>{n} Grup</option>
                ))}
              </select>
            </div>
            <p style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 20 }}>
              Rata-rata: ~{Math.ceil(state.teams.length / numGroups)} tim per grup
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={setupGroups}>Buat Grup</button>
              <button className="btn btn-ghost" onClick={() => setShowSetup(false)}>Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* Score Input Modal */}
      {showMatchModal && editMatch && (
        <div className="modal-overlay" onClick={() => setShowMatchModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>INPUT SKOR</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{getTeamName(editMatch.homeId)}</div>
              <span style={{ color: 'var(--gray-600)' }}>VS</span>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 15, textAlign: 'right' }}>{getTeamName(editMatch.awayId)}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>{getTeamName(editMatch.homeId)}</label>
                <input type="number" min="0" value={scoreForm.homeScore} onChange={e => setScoreForm({ ...scoreForm, homeScore: e.target.value })} style={{ fontSize: 24, textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700 }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>{getTeamName(editMatch.awayId)}</label>
                <input type="number" min="0" value={scoreForm.awayScore} onChange={e => setScoreForm({ ...scoreForm, awayScore: e.target.value })} style={{ fontSize: 24, textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700 }} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Tanggal</label>
                <input type="date" value={scoreForm.date} onChange={e => setScoreForm({ ...scoreForm, date: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Waktu</label>
                <input type="time" value={scoreForm.time} onChange={e => setScoreForm({ ...scoreForm, time: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={saveScore}>Simpan Skor</button>
              <button className="btn btn-ghost" onClick={() => setShowMatchModal(false)}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
