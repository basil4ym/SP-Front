import React from 'react'
import { levelClass, co2ColorClass, timeAgo } from '../utils.js'
import { Badge, MetricBox, Placeholder } from './UI.jsx'

function EnvCard({ item, detail, selected, onClick }) {
  const overall = detail?.conclusions?.overall || ''
  const cls = levelClass(overall)
  const schema = detail?.schema || []
  const concs = detail?.conclusions?.fields || []

  return (
    <div className={`node-card${cls ? ' ' + cls : ''}${selected ? ' selected' : ''}`} onClick={onClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
        <div>
          <div className="node-type-chip chip-env">ENV SENSOR</div>
          <div className="node-id">{item.node_id}</div>
          <div className="node-zone">{item.zone_label || '—'}</div>
        </div>
        <Badge level={overall} />
      </div>
      <div className="metric-grid">
        {schema.map((f) => {
          const fc = concs.find((c) => c.key === f.key)
          return (
            <MetricBox
              key={f.key}
              label={f.label.toUpperCase()}
              value={fc?.value != null ? Number(fc.value).toFixed(1) : '—'}
              unit={f.unit}
              colorClass={levelClass(fc?.level || '')}
            />
          )
        })}
      </div>
      <div className="node-last">Last seen {timeAgo(item.last_seen_ms)}</div>
    </div>
  )
}

function Co2Card({ item, detail, selected, onClick }) {
  const level = detail?.conclusion?.level || ''
  const cls = levelClass(level)
  const indoor = detail?.inputs?.initialIndoorCO2ppm
  const predicted = detail?.outputs?.predictedCO2_analytic_ppm

  return (
    <div className={`node-card${cls ? ' ' + cls : ''}${selected ? ' selected' : ''}`} onClick={onClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
        <div>
          <div className="node-type-chip chip-co2">CO₂ SENSOR</div>
          <div className="node-id">{item.node_id}</div>
          <div className="node-zone">{item.zone_label || '—'}</div>
        </div>
        <Badge level={level} />
      </div>
      <div className="metric-grid">
        <MetricBox label="CURRENT" value={indoor != null ? Math.round(indoor) : '—'} unit="ppm" colorClass={co2ColorClass(indoor)} />
        <MetricBox label="PREDICTED" value={predicted != null ? Math.round(predicted) : '—'} unit="ppm" colorClass={co2ColorClass(predicted)} />
      </div>
      <div className="node-last">Last seen {timeAgo(item.last_seen_ms)}</div>
    </div>
  )
}

export default function NodeGrid({ envItems, co2Items, envDetails, co2Details, selectedNodeId, selectedNodeType, onSelectEnv, onSelectCo2 }) {
  if (!envItems.length && !co2Items.length) {
    return <Placeholder>No sensor nodes found — waiting for data</Placeholder>
  }
  return (
    <div className="nodes-grid">
      {envItems.map((item, i) => (
        <EnvCard key={`env-${item.node_id}`} item={item} detail={envDetails[i]} selected={selectedNodeType === 'env' && selectedNodeId === item.node_id} onClick={() => onSelectEnv(item.node_id)} />
      ))}
      {co2Items.map((item, i) => (
        <Co2Card key={`co2-${item.node_id}`} item={item} detail={co2Details[i]} selected={selectedNodeType === 'co2' && selectedNodeId === item.node_id} onClick={() => onSelectCo2(item.node_id)} />
      ))}
    </div>
  )
}
