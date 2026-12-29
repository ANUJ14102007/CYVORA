import {Component,type ReactNode} from 'react'
export default class Boundary extends Component<{children:ReactNode}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<div role="alert">View unavailable. <button onClick={()=>location.reload()}>Reload</button> <a href="#/home">Home</a></div>:this.props.children}
}
