import {ENVIRONMENTS,type SceneSettings} from '../types'
const tints=[[.28,.46,1],[.6,.76,1],[.98,.21,.7],[.24,.62,1],[.81,.32,.92],[.15,1,.66],[.2,.83,1],[.52,.65,1],[.24,1,.85],[.82,.47,1],[.12,.91,.85],[1,.36,.75]]
const colors=[[.14,.28,.65],[.52,.16,1],[0,.76,.94],[.6,.36,.92],[0,.48,.78],[.75,.21,.78],[.22,.75,1],[.52,.26,.87],[.32,.59,1],[.13,.9,.76],[1,.63,.19],...tints]
export function skyTint(world:SceneSettings['environment']){ return colors[ENVIRONMENTS.indexOf(world)] }
