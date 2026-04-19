import React from 'react'
import { levelClass } from '../utils.js'
import { Badge, DetailMetric, MsgBar, Placeholder } from './UI.jsx'

function EnvDetail({ data }) {
  const overall = data?.conclusions?.overall || ''
  const schema = data?.schema || []
  const concs = data?.conclusions?.fields || []

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <div>
          <div className="detail-zone">{data.zone_label || data.node_id || '—'}</div>
          <div className="detail-meta">{data.node_id} · Last reading: {new Date(data.at_ms).toLocaleString()}</div>
        </div>
        <Badge level={overall} />
      </div>

      <div className="detail-grid">
        {schema.map((f) => {
          const fc = concs.find((c) => c.key === f.key)
          return (
            <DetailMetric
              key={f.key}
              label={f.label.toUpperCase()}
              value={fc?.value != null ? Number(fc.value).toFixed(2) : '—'}
              unit={f.unit}
              colorClass={levelClass(fc?.level || '')}
            />
          )
        })}
      </div>

      <div className="assessment-row">
        {schema.map((f) => {
          const fc = concs.find((c) => c.key === f.key)
          const cls = levelClass(fc?.level || '')
          return (
            <div key={f.key} className="assessment-box">
              <div className="assessment-label">{f.label.toUpperCase()} ASSESSMENT</div>
              <div className={`assessment-msg${cls ? ' ' + cls : ''}`}>{fc?.message || '—'}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Co2Detail({ data }) {
  const level = data?.conclusion?.level || ''
  const metrics = [
    { label: 'INDOOR CO₂',          val: data.inputs?.initialIndoorCO2ppm,       unit: 'ppm', dec: 2 },
    { label: 'OUTDOOR CO₂',         val: data.inputs?.outdoorCO2ppm,             unit: 'ppm', dec: 2 },
    { label: 'PREDICTED (ANALYTIC)',  val: data.outputs?.predictedCO2_analytic_ppm, unit: 'ppm', dec: 2 },
    { label: 'PREDICTED (RK4)',       val: data.outputs?.predictedCO2_rk4_ppm,    unit: 'ppm', dec: 2 },
    { label: 'ABS DIFFERENCE',       val: data.outputs?.absDifference,            unit: 'ppm', dec: 2 },
    { label: 'HORIZON',              val: data.inputs?.horizonMinutes,            unit: 'min', dec: 4 },
    { label: 'RK4 STEP',             val: data.inputs?.rkStepMinutes,            unit: 'min', dec: 4 },
  ]

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <div>
          <div className="detail-zone">{data.zone_label || data.node_id || '—'}</div>
          <div className="detail-meta">{data.node_id} · Report: {new Date(data.at_ms).toLocaleString()}</div>
        </div>
        <Badge level={level} />
      </div>
      <MsgBar level={level}>{data.conclusion?.message || '—'}</MsgBar>
      <div className="detail-grid">
        {metrics.map((m) => (
          <DetailMetric key={m.label} label={m.label} value={m.val != null ? Number(m.val).toFixed(m.dec) : '—'} unit={m.unit} />
        ))}
      </div>
    </div>
  )
}

export default function NodeDetail({ selectedNodeId, selectedNodeType, envDetailData, co2DetailData }) {
  if (!selectedNodeId) return <Placeholder>Click a sensor node above to see its details</Placeholder>
  if (selectedNodeType === 'env' && envDetailData) return <EnvDetail data={envDetailData} />
  if (selectedNodeType === 'co2' && co2DetailData) return <Co2Detail data={co2DetailData} />
  return <Placeholder>Loading…</Placeholder>
}
