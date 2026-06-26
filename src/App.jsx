import React, { useState, createContext, useContext } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Teams from './pages/Teams.jsx'
import GroupStage from './pages/GroupStage.jsx'
import Knockout from './pages/Knockout.jsx'
import Reports from './pages/Reports.jsx'

export const AppContext = createContext(null)

const initialState = {
  tournament: {
    name: 'Turnamen Sepak Takraw 2025',
    location: '',
    date: '',
    status: 'setup', // setup | group | knockout | done
  },
  teams: [],
  groups: [],
  matches: [],
  knockoutMatches: [],
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [state, setState] = useState(initialState)
  const [toast, setToast] = useState(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const updateState = (key, value) => {
    setState(prev => ({ ...prev, [key]: value }))
  }

  const pages = {
    dashboard: <Dashboard />,
    teams: <Teams />,
    group: <GroupStage />,
    knockout: <Knockout />,
    reports: <Reports />,
  }

  return (
    <AppContext.Provider value={{ state, setState, updateState, showToast, setPage }}>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar currentPage={page} setPage={setPage} />
        <main style={{ flex: 1, padding: '32px', overflowY: 'auto', maxHeight: '100vh' }}>
          {pages[page]}
        </main>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
