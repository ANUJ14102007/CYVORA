import {Orbit} from 'lucide-react'
export function Logo({className}){return <span className={className}>CYVORA</span>}
export const LogoIcon=Orbit,VSCodium=Orbit,GooglePaLM=Orbit,MediaWiki=Orbit,Replit=Orbit,Gemini=Orbit,MagicUI=Orbit,DynamicIcon=Orbit
export function AnimatedGroup({className,children}){return <div className={'arrival '+(className||'')}>{children}</div>}
export const TextEffect=AnimatedGroup
export function InfiniteSlider({children}){return <div style={{overflow:'hidden'}}><div className="slide">{children}{children}</div></div>}
export function ProgressiveBlur({className}){return <div className={className} style={{backdropFilter:'blur(6px)'}}/>}
