import React, { useState } from 'react'
import { useApp } from '../App.jsx'

export default function Reports() {
  const { state, showToast } = useApp()
  const [generating, setGenerating] = useState(false)

  const getTeamName = (id) => state.teams.find(t => t.id === id)?.name || '—'

  const calcStandings = (teamIds, matches) => {
    const table = {}
    teamIds.forEach(id => {
      const team = state.teams.find(t => t.id === id)
      if (team) table[id] = { name: team.name, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, Pts: 0 }
    })
    matches.filter(m => m.status === 'done').forEach(m => {
      const h = table[m.homeId], a = table[m.awayId]
      if (!h || !a) return
      h.P++; a.P++; h.GF += m.homeScore; h.GA += m.awayScore; a.GF += m.awayScore; a.GA += m.homeScore
      if (m.homeScore > m.awayScore) { h.W++; h.Pts += 3; a.L++ }
      else if (m.homeScore < m.awayScore) { a.W++; a.Pts += 3; h.L++ }
      else { h.D++; a.D++; h.Pts++; a.Pts++ }
    })
    return Object.values(table).sort((a, b) => b.Pts - a.Pts)
  }

  const champion = state.knockoutMatches.find(m => m.round === 1 && m.status === 'done')?.winnerId
  const runnerUp = state.knockoutMatches.find(m => m.round === 1 && m.status === 'done')
  const runnerUpId = runnerUp ? (runnerUp.winnerId === runnerUp.homeId ? runnerUp.awayId : runnerUp.homeId) : null

  const generatePDF = async () => {
    setGenerating(true)
    showToast('Membuat PDF...')
    try {
      const { jsPDF } = await import('jspdf')
      const autoTable = (await import('jspdf-autotable')).default

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const W = doc.internal.pageSize.getWidth()
      let y = 20

      // Header
      doc.setFillColor(26, 71, 42)
      doc.rect(0, 0, W, 45, 'F')
      doc.setTextColor(244, 160, 28)
      doc.setFontSize(22)
      doc.setFont('helvetica', 'bold')
      doc.text('LAPORAN AKHIR PERTANDINGAN', W / 2, 18, { align: 'center' })
      doc.setFontSize(14)
      doc.setTextColor(255, 255, 255)
      doc.text('SEPAK TAKRAW', W / 2, 27, { align: 'center' })
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.text(state.tournament.name, W / 2, 35, { align: 'center' })
      if (state.tournament.location) doc.text(`📍 ${state.tournament.location}`, W / 2, 41, { align: 'center' })

      y = 55
      doc.setTextColor(30, 30, 30)

      // Info box
      doc.setFillColor(245, 247, 245)
      doc.roundedRect(14, y, W - 28, 22, 3, 3, 'F')
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(80, 80, 80)
      const tanggal = state.tournament.date ? new Date(state.tournament.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
      doc.text(`Tanggal: ${tanggal}`, 20, y + 8)
      doc.text(`Total Tim: ${state.teams.length}`, 20, y + 15)
      doc.text(`Total Match: ${state.matches.length + state.knockoutMatches.length}`, 80, y + 8)
      doc.text(`Dicetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 80, y + 15)
      if (champion) {
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(26, 71, 42)
        doc.text(`🏆 Juara: ${getTeamName(champion)}`, 145, y + 8)
        if (runnerUpId) doc.text(`🥈 Runner-up: ${getTeamName(runnerUpId)}`, 145, y + 15)
      }
      y += 30

      // Daftar Tim
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.setTextColor(26, 71, 42)
      doc.text('DAFTAR TIM PESERTA', 14, y)
      y += 6

      autoTable(doc, {
        startY: y,
        head: [['No', 'Nama Tim', 'Asal Daerah', 'Pelatih', 'Kapten']],
        body: state.teams.map((t, i) => [i + 1, t.name, t.origin || '—', t.coach || '—', t.captain || '—']),
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [26, 71, 42], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [248, 250, 248] },
        margin: { left: 14, right: 14 },
      })
      y = doc.lastAutoTable.finalY + 10

      // Fase Grup
      if (state.groups.length > 0) {
        if (y > 230) { doc.addPage(); y = 20 }
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(12)
        doc.setTextColor(26, 71, 42)
        doc.text('HASIL FASE GRUP', 14, y)
        y += 6

        state.groups.forEach(group => {
          if (y > 240) { doc.addPage(); y = 20 }
          doc.setFont('helvetica', 'bold')
          doc.setFontSize(10)
          doc.setTextColor(50, 50, 50)
          doc.text(group.name, 14, y)
          y += 4

          const groupMatches = state.matches.filter(m => m.groupId === group.id)
          const standings = calcStandings(group.teamIds, groupMatches)

          autoTable(doc, {
            startY: y,
            head: [['#', 'Tim', 'P', 'M', 'S', 'K', 'GF', 'GA', 'Poin']],
            body: standings.map((row, i) => [i + 1, row.name, row.P, row.W, row.D, row.L, row.GF, row.GA, row.Pts]),
            styles: { fontSize: 9, cellPadding: 3 },
            headStyles: { fillColor: [45, 106, 79], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [248, 250, 248] },
            margin: { left: 14, right: 14 },
            columnStyles: { 0: { cellWidth: 10 }, 2: { cellWidth: 12 }, 3: { cellWidth: 12 }, 4: { cellWidth: 12 }, 5: { cellWidth: 12 }, 6: { cellWidth: 12 }, 7: { cellWidth: 12 }, 8: { cellWidth: 15, fontStyle: 'bold' } },
          })
          y = doc.lastAutoTable.finalY + 4

          // Group match results
          const doneMatches = groupMatches.filter(m => m.status === 'done')
          if (doneMatches.length > 0) {
            autoTable(doc, {
              startY: y,
              head: [['Tim Tuan Rumah', 'Skor', 'Tim Tamu', 'Tanggal']],
              body: doneMatches.map(m => [
                getTeamName(m.homeId),
                `${m.homeScore} - ${m.awayScore}`,
                getTeamName(m.awayId),
                m.date ? new Date(m.date).toLocaleDateString('id-ID') : '—',
              ]),
              styles: { fontSize: 8, cellPadding: 3 },
              headStyles: { fillColor: [100, 140, 110], textColor: 255 },
              margin: { left: 14, right: 14 },
            })
            y = doc.lastAutoTable.finalY + 8
          }
        })
      }

      // Fase Knockout
      if (state.knockoutMatches.length > 0) {
        if (y > 220) { doc.addPage(); y = 20 }
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(12)
        doc.setTextColor(26, 71, 42)
        doc.text('HASIL FASE KNOCKOUT', 14, y)
        y += 6

        const rounds = [...new Set(state.knockoutMatches.map(m => m.round))].sort((a, b) => b - a)
        rounds.forEach(round => {
          const roundMatches = state.knockoutMatches.filter(m => m.round === round && m.status === 'done')
          if (roundMatches.length === 0) return
          const roundName = roundMatches[0]?.roundName || `Babak ${round}`

          doc.setFont('helvetica', 'bold')
          doc.setFontSize(10)
          doc.setTextColor(50, 50, 50)
          doc.text(roundName, 14, y)
          y += 4

          autoTable(doc, {
            startY: y,
            head: [['Tim', 'Skor', 'Tim', 'Pemenang', 'Tanggal']],
            body: roundMatches.map(m => [
              getTeamName(m.homeId),
              `${m.homeScore} - ${m.awayScore}`,
              getTeamName(m.awayId),
              getTeamName(m.winnerId),
              m.date ? new Date(m.date).toLocaleDateString('id-ID') : '—',
            ]),
            styles: { fontSize: 9, cellPadding: 3 },
            headStyles: { fillColor: [45, 106, 79], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [248, 250, 248] },
            margin: { left: 14, right: 14 },
          })
          y = doc.lastAutoTable.finalY + 8
        })
      }

      // Champion section
      if (champion) {
        if (y > 230) { doc.addPage(); y = 20 }
        doc.setFillColor(244, 160, 28)
        doc.rect(14, y, W - 28, 30, 'F')
        doc.setTextColor(26, 42, 26)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(14)
        doc.text('🏆 JUARA TURNAMEN', W / 2, y + 12, { align: 'center' })
        doc.setFontSize(18)
        doc.text(getTeamName(champion), W / 2, y + 24, { align: 'center' })
        if (runnerUpId) {
          y += 34
          doc.setFontSize(10)
          doc.setTextColor(80, 80, 80)
          doc.setFont('helvetica', 'normal')
          doc.text(`🥈 Runner-up: ${getTeamName(runnerUpId)}`, W / 2, y, { align: 'center' })
        }
      }

      // Footer
      const pageCount = doc.internal.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(150, 150, 150)
        doc.setFont('helvetica', 'normal')
        doc.text(`Halaman ${i} dari ${pageCount}`, W / 2, 290, { align: 'center' })
        doc.text('Sistem Manajemen Turnamen Sepak Takraw', 14, 290)
      }

      const filename = `Laporan_${state.tournament.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`
      doc.save(filename)
      showToast(`✅ PDF berhasil diunduh: ${filename}`)
    } catch (err) {
      console.error(err)
      showToast('Gagal membuat PDF. Coba lagi.')
    }
    setGenerating(false)
  }

  const doneGroupMatches = state.matches.filter(m => m.status === 'done').length
  const doneKoMatches = state.knockoutMatches.filter(m => m.status === 'done').length

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <div className="tag-line" style={{ marginBottom: 8 }}>Generate</div>
        <h1 style={{ fontSize: 48, color: 'var(--gold)' }}>LAPORAN PDF</h1>
        <p style={{ color: 'var(--gray-600)', fontSize: 14, marginTop: 8 }}>Generate laporan lengkap pertandingan dalam format PDF.</p>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Tim Terdaftar', value: state.teams.length, icon: '🏅', ok: state.teams.length >= 2 },
          { label: 'Match Grup Selesai', value: `${doneGroupMatches}/${state.matches.length}`, icon: '📊', ok: doneGroupMatches > 0 },
          { label: 'Match Knockout', value: `${doneKoMatches}/${state.knockoutMatches.length}`, icon: '🏆', ok: doneKoMatches >= 0 },
        ].map((s, i) => (
          <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ fontSize: 28 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', color: s.ok ? 'var(--green-accent)' : 'var(--gray-600)' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--gray-600)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: 1 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--white)' }}>ISI LAPORAN</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Info Turnamen', desc: 'Nama, lokasi, tanggal, status', icon: '📋', active: true },
            { label: 'Daftar Tim Peserta', desc: `${state.teams.length} tim dengan info pelatih dan kapten`, icon: '🏅', active: state.teams.length > 0 },
            { label: 'Klasemen Fase Grup', desc: `${state.groups.length} grup, ${doneGroupMatches} hasil pertandingan`, icon: '📊', active: state.groups.length > 0 },
            { label: 'Hasil Fase Knockout', desc: `${doneKoMatches} pertandingan knockout selesai`, icon: '🏆', active: state.knockoutMatches.length > 0 },
            { label: 'Juara & Runner-up', desc: champion ? `🏆 ${getTeamName(champion)}` : 'Belum ada juara', icon: '🥇', active: !!champion },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '12px 16px', borderRadius: 8,
              background: item.active ? 'rgba(82,183,136,0.06)' : 'rgba(255,255,255,0.02)',
              border: `1px solid ${item.active ? 'rgba(82,183,136,0.2)' : 'rgba(255,255,255,0.05)'}`,
            }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: item.active ? 'var(--white)' : 'var(--gray-600)' }}>{item.label}</div>
                <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 2 }}>{item.desc}</div>
              </div>
              <span style={{ fontSize: 12, color: item.active ? 'var(--green-accent)' : 'var(--gray-600)', fontFamily: 'var(--font-mono)' }}>
                {item.active ? '✓ Ada' : '— Kosong'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <button
        className="btn btn-primary"
        style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: 16, letterSpacing: 1 }}
        onClick={generatePDF}
        disabled={generating || state.teams.length === 0}
      >
        {generating ? '⏳ Membuat PDF...' : '📄 Download Laporan PDF'}
      </button>

      {state.teams.length === 0 && (
        <p style={{ textAlign: 'center', color: 'var(--gray-600)', fontSize: 13, marginTop: 12 }}>
          Tambahkan tim terlebih dahulu sebelum generate laporan.
        </p>
      )}
    </div>
  )
}
