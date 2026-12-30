import {defineConfig} from 'vite'
import {resolve} from 'node:path'
const root=resolve('showroom')
const alias=Object.fromEntries(['next-themes','next/font/google','next/link','next/image','next/dynamic','@/lib/utils','@/components/theme-toggle','@/components/container'].map(k=>[k,root+'/'+(k==='next/dynamic'?'dynamic.jsx':'adapters.jsx')]))
export default defineConfig({root,base:'/play/',publicDir:false,resolve:{alias:{...alias,'@':root}},build:{outDir:resolve('dist/play'),assetsDir:'',emptyOutDir:true},oxc:{jsx:{runtime:'automatic'}}})
