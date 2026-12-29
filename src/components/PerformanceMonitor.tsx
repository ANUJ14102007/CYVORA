import {modeProfiles} from '../utils/preferences'
import { Activity, Gauge, MonitorDot } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import type { GraphicsMode } from '../types'
import {
  getPerformanceMetrics,
  subscribePerformanceMetrics,
} from '../utils/performanceStore'
import { FuturisticButton } from './FuturisticButton'

interface PerformanceMonitorProps {
  inline?: boolean
  open: boolean
  mode: GraphicsMode
  active: boolean
  onToggle: () => void
}

function measured(value: number | string | undefined, unit = '') {
  return value === undefined ? 'Unavailable' : `${typeof value==='number'?+value.toFixed(2):value}${unit}`
}

const subscribeWhenClosed = () => () => undefined

export function PerformanceMonitor({ inline, open, mode, active, onToggle }: PerformanceMonitorProps) {
  const metrics = useSyncExternalStore(
    open ? subscribePerformanceMetrics : subscribeWhenClosed,
    getPerformanceMetrics,
    getPerformanceMetrics,
  )

  return (
    <div className="performance-monitor">
      {!inline && <FuturisticButton
        className="performance-trigger"
        aria-label="Performance monitor" title="Performance monitor"
        variant="icon"
        icon={<Activity size={14} />}
        aria-expanded={open}
        aria-controls="performance-details"
        onClick={onToggle}
      >
        Performance
      </FuturisticButton>}
      {open && (
        <section className={inline ? "inline-monitor" : "performance-popover"} id={inline ? "live-monitor" : "performance-details"} aria-label="Live performance details">
          <div className="performance-popover-head">
            <div>
              <span className="panel-kicker"><span className="live-pulse" /> LIVE TELEMETRY</span>
              <h3>Render monitor</h3>
            </div>
            <span className="monitor-mode">{mode}</span>
          </div>
          <div data-entry="resolution" className="performance-stats">
            <Metric icon={<Gauge size={13} />} label="Current FPS" value={active ? measured(metrics?.fps) : 'Paused'} />
            <Metric icon={<Activity size={13} />} label="Average FPS" value={active ? measured(metrics?.averageFps) : 'Paused'} />
            <Metric label="Minimum FPS" value={active ? measured(metrics?.minimumFps) : 'Paused'} />
            <Metric label="Frame time" value={active ? measured(metrics?.frameTimeMs, ' ms') : 'Paused'} />
            <Metric label="95th percentile" value={active ? measured(metrics?.frameTimeP95Ms, ' ms') : 'Paused'} />
            <Metric icon={<MonitorDot size={13} />} label="Render resolution" value={measured(metrics ? `${metrics.renderWidth} × ${metrics.renderHeight}` : undefined)} />
            <Metric label="Browser DPR" value={measured(metrics?.deviceRatio)} />
            <Metric label="WebGL pixel ratio" value={measured(metrics?.pixelRatio)} />
            <Metric label="Points drawn" value={measured(metrics?.activeParticles)} />
            <Metric label="Draw calls" value={measured(metrics?.drawCalls)} />
            <Metric label="Triangles" value={measured(metrics?.triangles)} />
            <Metric label="Geometries" value={measured(metrics?.geometries)} />
            <Metric label="Textures" value={measured(metrics?.textures)} />
            <Metric label="Maximum FPS" value={measured(metrics?.maximumFps)}/>
            <Metric label="1% low FPS" value={measured(metrics?.lowFps)}/>
            <Metric label="99th percentile" value={measured(metrics?.p99,' ms')}/>
            <Metric label="Submission time" value={measured(metrics?.cpuMs,' ms')}/>
            <Metric label="GPU execution" value={measured(metrics?.gpuMs,' ms')}/>
            {inline&&<Metric label="Long tasks since resume" value={measured(metrics?.longTasks)}/>}
            <Metric label="Spikes" value={measured(metrics?.spikes)}/>
            <Metric label="Est. missed slots" value={measured(metrics?.missed)}/>
            <Metric label="Programs" value={measured(metrics?.programs)}/>
          </div>
          {metrics&&<>
           <Chart label="Frame interval · ms" values={metrics.frameTimeHistory}/>
           {inline&&<>
            <Chart label="Rendered FPS" values={metrics.fpsHistory}/>
            {metrics.gpuSupported&&<Chart label="GPU samples · ms" values={metrics.gpuHistory}/>}
            {active&&<div className="row">{[['FPS',metrics.fps,modeProfiles[mode].targetFps],['Frame ms',metrics.frameTimeMs,1000/modeProfiles[mode].targetFps]] .map(([label,value,max])=>
             <div key={label} style={{textAlign:'center'}}><svg width="76" height="76" viewBox="0 0 76 76">
              <circle cx="38" cy="38" r="32" fill="none" stroke="#8899bb30" strokeWidth="5"/>
              <circle cx="38" cy="38" r="32" fill="none" stroke="var(--theme-secondary)" strokeWidth="5" pathLength="100" strokeDasharray="100" strokeDashoffset={100-Math.min(100,100*Number(value)/Number(max))} transform="rotate(-90 38 38)" style={{transition:'stroke-dashoffset var(--motion-card)'}}/>
              <text x="38" y="43" textAnchor="middle" fill="currentColor">{measured(value)}</text></svg><br/>{label}</div>)}</div>}
            <p>Gauges compare against {modeProfiles[mode].targetFps} FPS. Latest {metrics.frames} intervals. Min/max are instantaneous. The slowest 1% mean interval gives the low FPS. Spikes exceed two budgets. Misses estimate skipped target slots by rounding intervals.</p>
            <p>CPU-side submission measures elapsed time from scene updates through render submission, including waits. GPU time samples asynchronous WebGL queries when available.</p>
            <details style={{overflowWrap:'anywhere'}}><summary>Hardware and WebGL</summary>
             {Object.entries(metrics.hardware).map(([k,v])=><p key={k}>{k} · {v}</p>)}
             <p>GPU timer · {metrics.gpuSupported?'Supported':'Unavailable'}</p>
             <p>System GPU utilization, GPU memory and temperature</p><p>Unavailable — native monitoring required</p>
            </details>
           </>}
          </>}
          {!active&&<p>Paused · last available samples</p>}
        </section>
      )}
    </div>
  )
}

function Metric({ icon, label, value }: { icon?: ReactNode; label: string; value: string }) {
  return (
    <div className="performance-metric">
      <span>{icon}{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Chart({label,values}:{label:string;values:number[]}){
 const max=Math.max(.01,...values)
 return <div className="performance-chart"><div className="performance-chart-label">{label} · peak {values.length?measured(max):'—'}</div>
 {values.length>1?<svg viewBox="0 0 180 42" role="img" aria-label={label}><polyline points={values.map((v,i)=>180*i/(values.length-1)+','+(39-36*v/max)).join(' ')}/></svg>:<small>Waiting for samples</small>}
 </div>
}
