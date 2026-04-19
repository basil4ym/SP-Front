import React, { useState, useEffect, useCallback } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { apiFetch } from './utils.js'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import AlertsPage from './pages/AlertsPage.jsx'

const DEFAULT_BASE = 'http://ec2-13-49-21-140.eu-north-1.compute.amazonaws.com:8080'
const AUTO_REFRESH  = 2

export default function App() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE)
  const [health,  setHealth]  = useState('idle')
  const [countdown, setCountdown] = useState(AUTO_REFRESH)
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('che-theme') === 'dark' } catch { return false }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    try { localStorage.setItem('che-theme', darkMode ? 'dark' : 'light') } catch {}
  }, [darkMode])

  const [envItems,   setEnvItems]   = useState([])
  const [co2Items,   setCo2Items]   = useState([])
  const [envDetails, setEnvDetails] = useState([])
  const [co2Details, setCo2Details] = useState([])

  const [selectedNodeId,   setSelectedNodeId]   = useState(null)
  const [selectedNodeType, setSelectedNodeType] = useState(null)
  const [envDetailData,    setEnvDetailData]    = useState(null)
  const [co2DetailData,    setCo2DetailData]    = useState(null)

  const [envAlerts, setEnvAlerts] = useState([])
  const [co2Alerts, setCo2Alerts] = useState([])

  const checkHealth = useCallback(async () => {
    try { await apiFetch(baseUrl, '/health', { method: 'GET' }); setHealth('online') }
    catch { setHealth('offline') }
  }, [baseUrl])

  const refreshNodes = useCallback(async () => {
    const [er, cr] = await Promise.allSettled([
      apiFetch(baseUrl, '/api/env/nodes',     { method: 'GET' }),
      apiFetch(baseUrl, '/api/che/co2/nodes', { method: 'GET' }),
    ])
    const ei = er.status === 'fulfilled' ? er.value.items || [] : []
    const ci = cr.status === 'fulfilled' ? cr.value.items || [] : []
    setEnvItems(ei); setCo2Items(ci)

    const [edr, cdr] = await Promise.all([
      Promise.allSettled(ei.map((n) => apiFetch(baseUrl, `/api/env/nodes/${encodeURIComponent(n.node_id)}/latest`,      { method: 'GET' }))),
      Promise.allSettled(ci.map((n) => apiFetch(baseUrl, `/api/che/co2/nodes/${encodeURIComponent(n.node_id)}/latest`, { method: 'GET' }))),
    ])
    const ned = edr.map((r) => r.status === 'fulfilled' ? r.value : null)
    const ncd = cdr.map((r) => r.status === 'fulfilled' ? r.value : null)
    setEnvDetails(ned); setCo2Details(ncd)

    setEnvDetailData((prev) => { if (!prev) return prev; const i = ei.findIndex((n) => n.node_id === prev.node_id); return i >= 0 && ned[i] ? ned[i] : prev })
    setCo2DetailData((prev) => { if (!prev) return prev; const i = ci.findIndex((n) => n.node_id === prev.node_id); return i >= 0 && ncd[i] ? ncd[i] : prev })
  }, [baseUrl])

  const refreshAlerts = useCallback(async () => {
    const [er, cr] = await Promise.allSettled([
      apiFetch(baseUrl, '/api/env/alerts?limit=1000',     { method: 'GET' }),
      apiFetch(baseUrl, '/api/che/co2/alerts?limit=1000', { method: 'GET' }),
    ])
    setEnvAlerts(er.status === 'fulfilled' ? er.value.items || [] : [])
    setCo2Alerts(cr.status === 'fulfilled' ? cr.value.items || [] : [])
  }, [baseUrl])

  const handleSelectEnv = useCallback(async (nodeId) => {
    setSelectedNodeId(nodeId); setSelectedNodeType('env')
    try { const d = await apiFetch(baseUrl, `/api/env/nodes/${encodeURIComponent(nodeId)}/latest`, { method: 'GET' }); setEnvDetailData(d) } catch {}
  }, [baseUrl])

  const handleSelectCo2 = useCallback(async (nodeId) => {
    setSelectedNodeId(nodeId); setSelectedNodeType('co2')
    try { const d = await apiFetch(baseUrl, `/api/che/co2/nodes/${encodeURIComponent(nodeId)}/latest`, { method: 'GET' }); setCo2DetailData(d) } catch {}
  }, [baseUrl])

  useEffect(() => {
    checkHealth(); refreshNodes(); refreshAlerts()
    const iv = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) { checkHealth(); refreshNodes(); refreshAlerts(); return AUTO_REFRESH }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [checkHealth, refreshNodes, refreshAlerts])

  // Count distinct non-good alert cases for sidebar badge
  const totalAlertCases = (() => {
    const keys = new Set()
    envAlerts.forEach((a) => {
      (a.fields || []).filter(f => f.level !== 'GOOD').forEach(f => keys.add(`env:${a.node_id}:${f.key}`))
      if (!(a.fields || []).length && (a.overall || a.level || '') !== 'GOOD') keys.add(`env:${a.node_id}:__overall`)
    })
    co2Alerts.forEach((a) => { if ((a.level || '').toUpperCase() !== 'GOOD') keys.add(`co2:${a.node_id}:${a.level}`) })
    return keys.size
  })()

  return (
    <BrowserRouter>
      <Layout
        baseUrl={baseUrl} onBaseUrlChange={setBaseUrl}
        health={health} countdown={countdown}
        alertCount={totalAlertCases}
        darkMode={darkMode} onToggleDark={() => setDarkMode(d => !d)}
      >
        <Routes>
          <Route path="/" element={
            <Dashboard
              baseUrl={baseUrl}
              envItems={envItems} co2Items={co2Items}
              envDetails={envDetails} co2Details={co2Details}
              selectedNodeId={selectedNodeId} selectedNodeType={selectedNodeType}
              envDetailData={envDetailData} co2DetailData={co2DetailData}
              onSelectEnv={handleSelectEnv} onSelectCo2={handleSelectCo2}
              onRefreshNodes={refreshNodes}
            />
          } />
          <Route path="/alerts" element={
            <AlertsPage
              envAlerts={envAlerts} co2Alerts={co2Alerts}
              onRefresh={refreshAlerts}
            />
          } />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
