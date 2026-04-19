import React, { useState } from 'react'
import { getBase } from '../utils.js'
import { Btn, Field } from './UI.jsx'

/* Helper: combine a date string ("2025-01-15") + time string ("08:30") → ISO string or null */
function toISO(date, time) {
  if (!date) return null
  const t = time || '00:00'
  return new Date(`${date}T${t}:00`).toISOString()
}

export default function ExportForm({ baseUrl }) {
  const [format,    setFormat]    = useState('csv')
  const [level,     setLevel]     = useState('')
  const [nodeId,    setNodeId]    = useState('')
  const [startDate, setStartDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endDate,   setEndDate]   = useState('')
  const [endTime,   setEndTime]   = useState('')
  const [status,    setStatus]    = useState('Ready to export.')

  function clearInterval_() {
    setStartDate(''); setStartTime(''); setEndDate(''); setEndTime('')
  }

  const hasInterval = startDate || endDate

  async function handleExport() {
    const url = new URL(getBase(baseUrl) + '/api/che/co2/reports/export')
    url.searchParams.set('format', format)
    if (level)          url.searchParams.set('level',   level)
    if (nodeId.trim())  url.searchParams.set('nodeId',  nodeId.trim())

    const from = toISO(startDate, startTime)
    const to   = toISO(endDate,   endTime || '23:59')
    if (from) url.searchParams.set('from', from)
    if (to)   url.searchParams.set('to',   to)

    setStatus('Downloading…')
    try {
      const res = await fetch(url.toString())
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const blob = await res.blob()
      const filename = format === 'pdf' ? 'co2-report.pdf' : 'co2-report.csv'
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = filename
      a.click(); a.remove()
      setStatus(`✓ Downloaded as ${filename}`)
    } catch (e) { setStatus(`✗ Error: ${e.message}`) }
  }

  return (
    <div className="card card-pad">

      {/* ── Row 1: format / level / node ── */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', flexWrap: 'wrap' }}>
        <Field label="FORMAT">
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="csv">CSV</option>
            <option value="pdf">PDF</option>
          </select>
        </Field>
        <Field label="LEVEL FILTER">
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">All levels</option>
            <option value="GOOD">GOOD</option>
            <option value="WARNING">WARNING</option>
            <option value="DANGER">DANGER</option>
          </select>
        </Field>
        <Field label="NODE ID FILTER">
          <input placeholder="e.g. node-01" value={nodeId} onChange={(e) => setNodeId(e.target.value)} />
        </Field>
      </div>

      {/* ── Row 2: date/time interval ── */}
      <div style={{ marginTop: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--muted)', letterSpacing: '0.1em' }}>DATE &amp; TIME INTERVAL</span>
          {hasInterval && (
            <button
              onClick={clearInterval_}
              style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              ✕ clear
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '14px', alignItems: 'end' }}>
          <Field label="FROM DATE">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
          <Field label="FROM TIME">
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} disabled={!startDate} />
          </Field>
          <Field label="TO DATE">
            <input type="date" value={endDate} min={startDate || undefined} onChange={(e) => setEndDate(e.target.value)} />
          </Field>
          <Field label="TO TIME">
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} disabled={!endDate} />
          </Field>
          <Field label=" ">
            <Btn primary onClick={handleExport}>⬇ Download</Btn>
          </Field>
        </div>

        {hasInterval && (
          <div style={{ marginTop: '10px', fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--accent)', background: 'var(--accent-lt)', border: '1px solid', borderColor: 'var(--accent-dk)', padding: '6px 12px', borderRadius: 'var(--r-sm)', display: 'inline-block' }}>
            {startDate ? `From: ${startDate}${startTime ? ' ' + startTime : ' 00:00'}` : 'No start'}{' '}
            → {endDate ? `${endDate}${endTime ? ' ' + endTime : ' 23:59'}` : 'No end'}
          </div>
        )}
      </div>

      <div className="export-status">{status}</div>
    </div>
  )
}
