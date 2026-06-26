import React, { useState } from 'react'
import { useApp } from '../App.jsx'

export default function Knockout() {
  const { state, updateState, showToast } = useApp()
  const [showSetup, setShowSetup] = useState(false)
  const [selectedTeams, setSelectedTeams] = useState([])
  const [showMatchModal, setShowMatchModal] = useState(false)
  const [editMatch, setEditMatch] = useState(null)
  const [scoreForm, setScoreForm] = useState({ homeScore: '', awayScore: '', date: '', time: '' })

  const getTeamName = (id) => {
    if (!id) return 'TBD'
    return state.teams.find(t => t.id === id)?.name || 'TBD'
  }

  // Get top 2 from each group as suggestions
  const getSuggestedTeams = () => {
    const suggestions = []
    state.groups.forEach(group => {
      const groupTeams = state.teams.filter(t => group.teamIds.includes(t.id))
      const groupMatches = state.matches.filter(m => m.groupId === group.id)
      const table = {}
      groupTeams.forEach(t => table[t.id] = { team: t, Pts: 0, GD: 0 })
      groupMatches.filter(m => m.status === 'done').forEach(m => {
        const h = table[m.homeId], a = table[m.awayId]
        if (!h || !a) return
        if (m.homeScore > m.awayScore) { h.Pts += 3 }
        else if (m.homeScore < m.awayScore) { a.Pts += 3 }
        else { h.Pts++; a.Pts++ }
        h.GD += m.homeScore - m.awayScore
        a.GD += m.awayScore - m.homeScore
      })
      const sorted = Object.values(table).sort((a, b) => b.Pts - a.Pts || b.GD - a.GD)
      sorted.slice(0, 2).forEach((row, i) => suggestions.push({ team: row.team, label: `${group.name} Pos.${i + 1}` }))
    })
    return suggestions
  }

  const setupKnockout = () => {
    const n = selectedTeams.length
    if (n < 2) return showToast('Pilih minimal 2 tim!')
    const pow2 = [2, 4, 8, 16].find(p => p >= n) || 16
    const teamList = [...selectedTeams]
    // pad with byes
    while (teamList.length < pow2) teamList.push(null)

    const rounds = Math.log2(pow2)
    const roundNames = { 1: 'Final', 2: 'Semifinal', 3: 'Perempat Final', 4: 'Babak 16 Besar' }
    const matches = []
    let currentIds = teamList
    for (let r = rounds; r >= 1; r--) {
      const pairCount = currentIds.length / 2
      const roundMatches = []
      for (let i = 0; i < pairCount; i++) {
        roundMatches.push({
          id: `ko_${r}_${i}_${Date.now()}`,
          round: r,
          roundName: roundNames[r] || `Babak ${r}`,
          position: i,
          homeId: r === rounds ? currentIds[i * 2]?.id || null : null,
          awayId: r === rounds ? currentIds[i * 2 + 1]?.id || null : null,
          homeScore: 0, awayScore: 0, status: 'pending', date: '', time: '',
          winnerId: null,
          phase: 'knockout',
        })
      }
      matches.push(...roundMatches)
      currentIds = roundMatches
    }

    updateState('knockoutMatches', matches)
    updateState('tournament', { ...state.tournament, status: 'knockout' })
    setShowSetup(false)
    showToast('Bracket knockout berhasil dibuat!')
  }

  const openScore = (match) => {
    if (!match.homeId || !match.awayId) return showToast('Tunggu hasil babak sebelumnya!')
    setEditMatch(match)
    setScoreForm({ homeScore: match.homeScore || 0, awayScore: match.awayScore || 0, date: match.date || '', time: match.time || '' })
    setShowMatchModal(true)
  }

  const saveScore = () => {
    const hs = parseInt(scoreForm.homeScore) || 0
    const as = parseInt(scoreForm.awayScore) || 0
    if (hs === as) return showToast('Skor tidak boleh seri di fase knockout!')
    const winnerId = hs > as ? editMatch.homeId : editMatch.awayId

    let updated = state.knockoutMatches.map(m =>
      m.id === editMatch.id
        ? { ...m, homeScore: hs, awayScore: as, date: scoreForm.date, time: scoreForm.time, status: 'done', winnerId }
        : m
    )

    // Advance winner to next round
    const curRound = editMatch.round
    if (curRound > 1) {
      const nextRound = curRound - 1
      const nextPos = Math.floor(editMatch.position / 2)
      const isHome = editMatch.position % 2 === 0
      updated = updated.map(m => {
        if (m.round === nextRound && m.position === nextPos) {
          return isHome ? { ...m, homeId: winnerId } : { ...m, awayId: winnerId }
        }
        return m
      })
    }

    updateState('knockoutMatches', updated)
    setShowMatchModal(false)
    showToast('Skor knockout tersimpan!')

    // Check if tournament done
    const final = updated.find(m => m.round === 1)
    if (final?.status === 'done') {
      updateState('tournament', { ...state.tournament, status: 'done' })
      showToast('🏆 Turnamen selesai! Juara telah ditentukan.')
    }
  }

  const rounds = [...new Set(state.knockoutMatches.map(m => m.round))].sort((a, b) => b - a)
  const champion = state.knockoutMatches.find(m => m.round === 1 && m.status === 'done')?.winnerId

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <div className="tag-line" style={{ marginBottom: 8 }}>Eliminasi</div>
          <h1 style={{ fontSize: 48, color: 'var(--gold)' }}>FASE KNOCKOUT</h1>
        </div>
        {state.knockoutMatches.length === 0 && (
          <button className="btn btn-primary" onClick={() => { setSelectedTeams(getSuggestedTeams().map(s => s.team)); setShowSetup(true) }}>
            🏆 Setup Bracket
          </button>
        )}
        {state.knockoutMatches.length > 0 && (
          <button className="btn btn-ghost" onClick={() => { if (confirm('Reset bracket knockout?')) updateState('knockoutMatches', []) }}>Reset</button>
        )}
      </div>

      {champion && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(244,160,28,0.15), rgba(244,160,28,0.05))',
          border: '1px solid var(--gold)',
          borderRadius: 16, padding: '20px 28px', marginBottom: 28,
          display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <span style={{ fontSize: 36 }}>🏆</span>
          <div>
            <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--gold)', letterSpacing: 2, textTransform: 'uppercase' }}>Juara Turnamen</div>
            <div style={{ fontSize: 28, fontFamily: 'var(--font-display)', color: 'var(--gold)', letterSpacing: 1 }}>{getTeamName(champion)}</div>
          </div>
        </div>
      )}

      {state.knockoutMatches.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏆</div>
          <p>Bracket knockout belum dibuat.</p>
          <p style={{ fontSize: 13, marginTop: 8 }}>
            {state.teams.length < 2 ? 'Daftarkan tim terlebih dahulu.' : 'Klik "Setup Bracket" untuk memulai fase knockout.'}
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <div style={{ display: 'flex', gap: 24, minWidth: 'max-content', paddingBottom: 16 }}>
            {rounds.map(round => {
              const roundMatches = state.knockoutMatches.filter(m => m.round === round)
              const roundName = roundMatches[0]?.roundName || `Babak ${round}`
              return (
                <div key={round} style={{ width: 260 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green-accent)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12, textAlign: 'center' }}>
                    {roundName}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'space-around', minHeight: roundMatches.length === 1 ? 80 : 'auto' }}>
                    {roundMatches.map(match => (
                      <div
                        key={match.id}
                        style={{
                          background: 'var(--dark)',
                          border: `1px solid ${match.status === 'done' ? 'rgba(82,183,136,0.3)' : 'rgba(64,145,108,0.15)'}`,
                          borderRadius: 10, overflow: 'hidden',
                          cursor: match.homeId && match.awayId ? 'pointer' : 'default',
                        }}
                        onClick={() => openScore(match)}
                      >
                        {[
                          { id: match.homeId, score: match.homeScore, isWinner: match.winnerId === match.homeId },
                          { id: match.awayId, score: match.awayScore, isWinner: match.winnerId === match.awayId },
                        ].map((side, i) => (
                          <div key={i} style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '10px 14px',
                            background: side.isWinner ? 'rgba(244,160,28,0.08)' : 'transparent',
                            borderBottom: i === 0 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                          }}>
                            <span style={{
                              fontSize: 13, fontWeight: side.isWinner ? 700 : 400,
                              color: side.isWinner ? 'var(--gold)' : side.id ? 'var(--white)' : 'var(--gray-600)',
                            }}>
                              {side.isWinner && '🏆 '}{getTeamName(side.id)}
                            </span>
                            {match.status === 'done' && (
                              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: side.isWinner ? 'var(--gold)' : 'var(--gray-600)', fontSize: 15 }}>
                                {side.score}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Setup Modal */}
      {showSetup && (
        <div className="modal-overlay" onClick={() => setShowSetup(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <h2>SETUP BRACKET</h2>
            <p style={{ color: 'var(--gray-600)', marginBottom: 16, fontSize: 14 }}>Pilih tim yang lolos ke fase knockout:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20, maxHeight: 300, overflowY: 'auto' }}>
              {state.teams.map(team => {
                const isSelected = selectedTeams.some(t => t.id === team.id)
                const suggestion = getSuggestedTeams().find(s => s.team.id === team.id)
                return (
                  <div
                    key={team.id}
                    onClick={() => setSelectedTeams(prev =>
                      prev.some(t => t.id === team.id) ? prev.filter(t => t.id !== team.id) : [...prev, team]
                    )}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 16px', borderRadius: 8, cursor: 'pointer',
                      border: `1px solid ${isSelected ? 'var(--gold)' : 'rgba(64,145,108,0.2)'}`,
                      background: isSelected ? 'rgba(244,160,28,0.08)' : 'rgba(255,255,255,0.02)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 18, height: 18, borderRadius: 4,
                        border: `2px solid ${isSelected ? 'var(--gold)' : 'var(--gray-600)'}`,
                        background: isSelected ? 'var(--gold)' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 10, color: 'var(--dark)', fontWeight: 700,
                      }}>
                        {isSelected && '✓'}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: isSelected ? 600 : 400 }}>{team.name}</span>
                    </div>
                    {suggestion && <span style={{ fontSize: 11, color: 'var(--green-accent)', fontFamily: 'var(--font-mono)' }}>{suggestion.label}</span>}
                  </div>
                )
              })}
            </div>
            <p style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 16 }}>
              {selectedTeams.length} tim dipilih — bracket akan menggunakan format 2^n otomatis.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={setupKnockout}>Buat Bracket</button>
              <button className="btn btn-ghost" onClick={() => setShowSetup(false)}>Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* Score Modal */}
      {showMatchModal && editMatch && (
        <div className="modal-overlay" onClick={() => setShowMatchModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>INPUT SKOR {editMatch.roundName?.toUpperCase()}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{getTeamName(editMatch.homeId)}</div>
              <span style={{ color: 'var(--gray-600)' }}>VS</span>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 15, textAlign: 'right' }}>{getTeamName(editMatch.awayId)}</div>
            </div>
            <p style={{ fontSize: 12, color: 'var(--red-card)', marginBottom: 16 }}>⚠️ Tidak boleh seri. Pemenang akan otomatis maju ke babak berikutnya.</p>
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
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={saveScore}>Simpan & Lanjutkan</button>
              <button className="btn btn-ghost" onClick={() => setShowMatchModal(false)}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
