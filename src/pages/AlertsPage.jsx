import React, { useState, useMemo } from 'react'
import { levelClass } from '../utils.js'
import { Badge, Btn, Placeholder } from '../components/UI.jsx'

/* ── Build cases from raw alert arrays ── */
function buildCases(envAlerts, co2Alerts) {
  const map = new Map()

  // ENV alerts — group by node_id + field key
  envAlerts.forEach((alert) => {
    const fields = alert.fields || []
    if (!fields.length) {
      // whole-node alert with no field breakdown
      const key = `env:${alert.node_id}:__overall`
      if (!map.has(key)) map.set(key, {
        id: key, type: 'ENV', nodeId: alert.node_id,
        zone: alert.zone_label || alert.node_id,
        metric: 'Overall', unit: '', events: [],
      })
      const overall = alert.overall || alert.level || ''
      map.get(key).events.push({
        level: overall, value: null, unit: '', message: alert.message || '', at_ms: alert.at_ms,
      })
    } else {
      fields.forEach((f) => {
        if (f.level === 'GOOD') return
        const key = `env:${alert.node_id}:${f.key}`
        if (!map.has(key)) map.set(key, {
          id: key, type: 'ENV', nodeId: alert.node_id,
          zone: alert.zone_label || alert.node_id,
          metric: f.label, unit: f.unit, events: [],
        })
        map.get(key).events.push({
          level: f.level, value: f.value, unit: f.unit, message: f.message || '', at_ms: alert.at_ms,
        })
      })
    }
  })

  // CO2 alerts — group by node_id + level tier
  co2Alerts.forEach((alert) => {
    const level = alert.level || ''
    const key = `co2:${alert.node_id}:${level}`
    if (!map.has(key)) map.set(key, {
      id: key, type: 'CO₂', nodeId: alert.node_id,
      zone: alert.zone_label || alert.node_id,
      metric: 'CO₂ Level', unit: 'ppm', events: [],
    })
    map.get(key).events.push({
      level, value: alert.predictedCO2ppm, unit: 'ppm', message: alert.message || '', at_ms: alert.at_ms,
    })
  })

  return [...map.values()].map((c) => {
    const sorted = c.events.sort((a, b) => (b.at_ms || 0) - (a.at_ms || 0))
    const levels = sorted.map((e) => e.level.toUpperCase())
    const worstLevel = levels.includes('DANGER') ? 'DANGER' : levels.includes('WARNING') ? 'WARNING' : 'GOOD'
    return { ...c, events: sorted, worstLevel, latestAt: sorted[0]?.at_ms || 0 }
  }).sort((a, b) => {
    const sev = { DANGER: 0, WARNING: 1, GOOD: 2 }
    if (sev[a.worstLevel] !== sev[b.worstLevel]) return sev[a.worstLevel] - sev[b.worstLevel]
    return b.latestAt - a.latestAt
  })
}

function formatDate(ms) {
  if (!ms) return '—'
  return new Date(ms).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
}

function CaseRow({ c }) {
  const [open, setOpen] = useState(false)
  const cls = levelClass(c.worstLevel)

  return (
    <div className={`case-card${open ? ' open' : ''}`}>
      <div className="case-header" onClick={() => setOpen((v) => !v)}>
        <div className={`case-stripe ${cls}`} />
        <div className="case-body">
          <div className="case-title">{c.zone} — {c.metric}</div>
          <div className="case-sub">
            <span style={{ marginRight: 8 }}>{c.type} · {c.nodeId}</span>
            <Badge level={c.worstLevel} />
          </div>
        </div>
        <div className="case-right">
          <span className="case-count">{c.events.length} event{c.events.length !== 1 ? 's' : ''}</span>
          <span className="case-time">Latest: {formatDate(c.latestAt)}</span>
        </div>
        <div className="case-chevron">▼</div>
      </div>

      {open && (
        <div className="case-table">
          <div className="case-table-head">
            <span>MESSAGE</span>
            <span>VALUE</span>
            <span>LEVEL</span>
            <span>TIME</span>
          </div>
          {c.events.map((ev, i) => {
            const vc = levelClass(ev.level)
            return (
              <div key={i} className="case-table-row">
                <span className="ev-msg">{ev.message || '—'}</span>
                <span className={`ev-val ${vc}`}>
                  {ev.value != null ? Number(ev.value).toFixed(ev.unit === 'ppm' ? 0 : 1) : '—'}
                  {ev.unit && <span style={{ color: 'var(--muted)', marginLeft: 3 }}>{ev.unit}</span>}
                </span>
                <Badge level={ev.level} />
                <span className="ev-time">{formatDate(ev.at_ms)}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function AlertsPage({ envAlerts, co2Alerts, onRefresh }) {
  const [filterLevel, setFilterLevel] = useState('ALL')
  const [filterType, setFilterType] = useState('ALL')

  const cases = useMemo(() => buildCases(envAlerts, co2Alerts), [envAlerts, co2Alerts])

  const totalDanger  = cases.filter((c) => c.worstLevel === 'DANGER').length
  const totalWarning = cases.filter((c) => c.worstLevel === 'WARNING').length
  const totalEvents  = cases.reduce((s, c) => s + c.events.length, 0)

  const filtered = cases.filter((c) => {
    if (filterLevel !== 'ALL' && c.worstLevel !== filterLevel) return false
    if (filterType  !== 'ALL' && c.type !== filterType) return false
    return true
  })

  const levelCounts = { ALL: cases.length, DANGER: totalDanger, WARNING: totalWarning, GOOD: cases.filter(c => c.worstLevel === 'GOOD').length }
  const typeCounts  = { ALL: cases.length, ENV: cases.filter(c => c.type === 'ENV').length, 'CO₂': cases.filter(c => c.type === 'CO₂').length }

  return (
    <>
      {/* Stats row */}
      <div className="alert-stats-row">
        {[
          { label: 'TOTAL CASES',   val: cases.length,  cls: '' },
          { label: 'DANGER CASES',  val: totalDanger,   cls: totalDanger  > 0 ? 'danger' : '' },
          { label: 'WARNING CASES', val: totalWarning,  cls: totalWarning > 0 ? 'warn'   : '' },
          { label: 'TOTAL EVENTS',  val: totalEvents,   cls: '' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className={`stat-val${s.cls ? ' ' + s.cls : ''}`}>{s.val}</div>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '14px' }}>
          <Btn onClick={onRefresh}>↻ Refresh</Btn>
        </div>
      </div>

      {!cases.length ? (
        <Placeholder>No alert cases — all sensors are clear</Placeholder>
      ) : (
        <div className="alerts-layout">
          {/* Filter panel */}
          <div className="filter-panel">
            <div className="filter-title">Filters</div>

            <div className="filter-group">
              <span className="filter-group-label">SEVERITY</span>
              {['ALL', 'DANGER', 'WARNING', 'GOOD'].map((lvl) => {
                const dotColor = lvl === 'DANGER' ? 'var(--danger)' : lvl === 'WARNING' ? 'var(--warn)' : lvl === 'GOOD' ? 'var(--good)' : 'var(--muted)'
                return (
                  <div key={lvl} className={`filter-option${filterLevel === lvl ? ' active' : ''}`} onClick={() => setFilterLevel(lvl)}>
                    <span className="filter-dot" style={{ background: dotColor }} />
                    {lvl === 'ALL' ? 'All severities' : lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                    <span className="filter-count">{levelCounts[lvl] ?? 0}</span>
                  </div>
                )
              })}
            </div>

            <div className="filter-group">
              <span className="filter-group-label">SENSOR TYPE</span>
              {['ALL', 'ENV', 'CO₂'].map((t) => (
                <div key={t} className={`filter-option${filterType === t ? ' active' : ''}`} onClick={() => setFilterType(t)}>
                  {t === 'ALL' ? 'All types' : t}
                  <span className="filter-count">{typeCounts[t] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Case list */}
          <div>
            {!filtered.length ? (
              <Placeholder>No cases match the selected filters</Placeholder>
            ) : (
              <div className="case-list">
                {filtered.map((c) => <CaseRow key={c.id} c={c} />)}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
