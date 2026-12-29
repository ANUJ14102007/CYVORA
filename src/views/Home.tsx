import Preview from '../kit/Preview'
import {pinned} from '../kit/pin'
import StyleDeck from './StyleDeck'
import type {Workspace} from '../hooks/useWorkspace'
import { FeatureCards } from '../components/FeatureCards'
import type { ReactNode } from 'react'

export default function Home({ controls,w }: { controls: ReactNode;w:Workspace }) {
  const pin=pinned()
  return <>
    <section className="features-section" id="features">
      <div className="section-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR DEFENSIVE WORKSPACE</div>
          <h2>Built to <span className="gradient-text">protect</span>.</h2>
        </div>
        <p>Three focused workspaces to see, test, and defend.</p>
      </div>
      <FeatureCards />
      {pin&&<Preview home name={pin}/>}
      <StyleDeck w={w}/>
      <a href="#/gallery">Explore components, blocks and icons ↗</a>
    </section>
    <section className="studio-section" id="studio">
      <div className="studio-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> MAKE IT YOURS</div>
        <h2>Your universe.<br /><span className="gradient-text">Your rules.</span></h2>
        <p>Tune the scene to your setup, your mood, and the way you like to explore. Your graphics and theme settings update the hero visualization in real time.</p>
        <div className="studio-note"><span className="note-icon">✳</span> Built to scale from integrated graphics to high-end GPUs.</div>
      </div>
      {controls}
    </section>
  </>
}
