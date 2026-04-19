import React, { useState } from 'react'
import { apiFetch, levelClass } from '../utils.js'
import { Btn, Spinner, MsgBar, Field } from './UI.jsx'

export default function PredictForm({ baseUrl }) {
  const [outdoor, setOutdoor] = useState('450')
  const [indoor, setIndoor] = useState('1200')
  const [horizon, setHorizon] = useState('10')
  const [step, setStep] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  async function handlePredict() {
    setLoading(true); setResult(null); setError(null)
    try {
      const body = { outdoorCO2ppm: Number(outdoor), initialIndoorCO2ppm: Number(indoor), horizonMinutes: Number(horizon) }
      if (step.trim()) body.rkStepMinutes = Number(step)
      const d = await apiFetch(baseUrl, '/api/che/co2/predict', { method: 'POST', body: JSON.stringify(body) })
      setResult(d)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="card card-pad">
      <div className="form-grid">
        <Field label="OUTDOOR CO₂ (ppm)">
          <input type="number" value={outdoor} onChange={(e) => setOutdoor(e.target.value)} />
        </Field>
        <Field label="INDOOR CO₂ (ppm)">
          <input type="number" value={indoor} onChange={(e) => setIndoor(e.target.value)} />
        </Field>
        <Field label="HORIZON (min)">
          <input type="number" value={horizon} onChange={(e) => setHorizon(e.target.value)} />
        </Field>
        <Field label="RK4 STEP (optional)">
          <input type="number" step="0.0001" placeholder="0.0001" value={step} onChange={(e) => setStep(e.target.value)} />
        </Field>
        <Field label=" ">
          <Btn primary onClick={handlePredict}>▶ Run Prediction</Btn>
        </Field>
      </div>

      {(loading || result || error) && (
        <div className="predict-result">
          {loading && <span><Spinner /> Computing…</span>}
          {error && <div style={{ color: 'var(--danger)', fontFamily: 'var(--mono)', fontSize: '12px' }}>Error: {error}</div>}
          {result && (
            <>
              <div className="predict-nums">
                {[
                  { label: 'ANALYTIC',     val: result.outputs?.predictedCO2_analytic_ppm },
                  { label: 'RK4',          val: result.outputs?.predictedCO2_rk4_ppm },
                  { label: 'ABS DIFF',     val: result.outputs?.absDifference, dec: 4 },
                  { label: 'STEADY STATE', val: result.model?.steadyStateCO2ppm },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="pnum-label">{m.label}</div>
                    <div className="pnum-val">{Number(m.val).toFixed(m.dec ?? 2)}<span className="pnum-unit"> ppm</span></div>
                  </div>
                ))}
              </div>
              <MsgBar level={result.conclusion?.level}>{result.conclusion?.message || '—'}</MsgBar>
            </>
          )}
        </div>
      )}
    </div>
  )
}
