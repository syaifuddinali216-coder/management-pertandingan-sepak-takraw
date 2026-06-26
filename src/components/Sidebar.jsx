import React from 'react'
import { useApp } from '../App.jsx'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '⚡' },
  { id: 'teams', label: 'Tim Peserta', icon: '🏅' },
  { id: 'group', label: 'Fase Grup', icon: '📊' },
  { id: 'knockout', label: 'Fase Knockout', icon: '🏆' },
  { id: 'reports', label: 'Laporan PDF', icon: '📄' },
]

export default function Sidebar({ currentPage, setPage }) {
  const { state } = useApp()

  return (
    <aside style={{
      width: 240,
      background: 'var(--dark)',
      borderRight: '1px solid rgba(64,145,108,0.2)',
      display: 'flex',
      flexDirection: 'column',
      padding: '0',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(64,145,108,0.15)' }}>
        <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--green-accent)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6 }}>
          Tournament Manager
        </div>
        <div style={{ fontSize: 28, fontFamily: 'var(--font-display)', color: 'var(--gold)', letterSpacing: 1, lineHeight: 1 }}>
          SEPAK<br/>TAKRAW
        </div>
      </div>

      {/* Tournament info */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(64,145,108,0.1)' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--white)', marginBottom: 4, lineHeight: 1.3 }}>
          {state.tournament.name}
        </div>
        <span className={`badge ${
          state.tournament.status === 'done' ? 'badge-gold' :
          state.tournament.status === 'knockout' ? 'badge-green' :
          state.tournament.status === 'group' ? 'badge-green' :
          'badge-gray'
        }`}>
          {state.tournament.status === 'setup' ? 'Persiapan' :
           state.tournament.status === 'group' ? 'Fase Grup' :
           state.tournament.status === 'knockout' ? 'Knockout' :
           'Selesai'}
        </span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              width: '100%',
              padding: '11px 14px',
              borderRadius: 8,
              border: 'none',
              background: currentPage === item.id ? 'rgba(244,160,28,0.12)' : 'transparent',
              color: currentPage === item.id ? 'var(--gold)' : 'var(--gray-300)',
              fontSize: 14,
              fontWeight: currentPage === item.id ? 600 : 400,
              cursor: 'pointer',
              textAlign: 'left',
              marginBottom: 2,
              transition: 'all 0.15s',
              fontFamily: 'var(--font-body)',
              borderLeft: currentPage === item.id ? '3px solid var(--gold)' : '3px solid transparent',
            }}
          >
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(64,145,108,0.1)', fontSize: 11, color: 'var(--gray-600)', fontFamily: 'var(--font-mono)' }}>
        v1.0.0 · Admin Panel
      </div>
    </aside>
  )
}
