import {clsx} from 'clsx'
import {twMerge} from 'tailwind-merge'
export const cn=(...args)=>twMerge(clsx(args))
export function useTheme(){return {theme:'dark',resolvedTheme:'dark',setTheme:()=>document.documentElement.classList.toggle('dark')}}
export function ThemeToggle(){return <button onClick={useTheme().setTheme}>◐</button>}
export const Geist=()=>({className:''}),Geist_Mono=Geist
export default function Element({src,alt,fill,priority,unoptimized,loader,quality,placeholder,blurDataURL,href,children,style,...props}){
 if(src)return <img {...props} src={src} alt={alt||''} style={{...(fill?{position:'absolute',inset:0,width:'100%',height:'100%'}:{}),...style}}/>
 if(href)return <a {...props} style={style} href="#preview">{children}</a>
 return <div {...props} style={style}>{children}</div>
}
