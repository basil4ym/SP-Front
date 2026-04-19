import React from 'react'
import { Section, Btn } from '../components/UI.jsx'
import NodeGrid from '../components/NodeGrid.jsx'
import NodeDetail from '../components/NodeDetail.jsx'
import PredictForm from '../components/PredictForm.jsx'
import ExportForm from '../components/ExportForm.jsx'

export default function Dashboard({
  baseUrl,
  envItems, co2Items, envDetails, co2Details,
  selectedNodeId, selectedNodeType, envDetailData, co2DetailData,
  onSelectEnv, onSelectCo2, onRefreshNodes,
}) {
  return (
    <>
      <Section num="01" title="Sensor Nodes" action={<Btn onClick={onRefreshNodes}>↻ Refresh</Btn>}>
        <NodeGrid
          envItems={envItems} co2Items={co2Items}
          envDetails={envDetails} co2Details={co2Details}
          selectedNodeId={selectedNodeId} selectedNodeType={selectedNodeType}
          onSelectEnv={onSelectEnv} onSelectCo2={onSelectCo2}
        />
      </Section>

      <Section num="02" title="Node Detail">
        <NodeDetail
          selectedNodeId={selectedNodeId} selectedNodeType={selectedNodeType}
          envDetailData={envDetailData} co2DetailData={co2DetailData}
        />
      </Section>

      <Section num="03" title="Manual CO₂ Prediction">
        <PredictForm baseUrl={baseUrl} />
      </Section>

      <Section num="04" title="Export CO₂ Report">
        <ExportForm baseUrl={baseUrl} />
      </Section>
    </>
  )
}
