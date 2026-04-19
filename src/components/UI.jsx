import React from 'react'
import { levelClass } from '../utils.js'

export function Badge({ level }) {
  const cls = levelClass(level)
  return <span className={`badge badge-${cls || 'muted'}`}>{level || '—'}</span>
}

export function Btn({ onClick, children, primary, type = 'button' }) {
  return (
    <button type={type} onClick={onClick} className={`btn${primary ? ' btn-primary' : ''}`}>
      {children}
    </button>
  )
}

export function Section({ num, title, action, children }) {
  return (
    <div className="section">
      <div className="section-header">
        <div className="section-title-group">
          {num && <span className="section-num">{num}</span>}
          <span className="section-title">{title}</span>
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

export function Placeholder({ children }) {
  return <div className="placeholder">{children}</div>
}

export function Spinner() {
  return <span className="spinner" />
}

export function MetricBox({ label, value, unit, colorClass }) {
  return (
    <div className="metric-box">
      <div className="metric-label">{label}</div>
      <div className={`metric-val${colorClass ? ' ' + colorClass : ''}`}>
        {value ?? '—'}
        {unit && <span className="unit"> {unit}</span>}
      </div>
    </div>
  )
}

export function DetailMetric({ label, value, unit, colorClass }) {
  return (
    <div className="detail-metric">
      <div className="dm-label">{label}</div>
      <div className={`dm-val${colorClass ? ' ' + colorClass : ''}`}>
        {value ?? '—'}
        {unit && <span className="unit"> {unit}</span>}
      </div>
    </div>
  )
}

export function MsgBar({ level, children }) {
  const cls = levelClass(level)
  return <div className={`msg-bar${cls ? ' ' + cls : ''}`}>{children}</div>
}

export function Field({ label, children }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      {children}
    </div>
  )
}
