import {writeFileSync} from 'node:fs'
for(let i=0;i<8;i++){
 const hue=(210+53*i)%360
 writeFileSync('dist/play/scene'+i+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="700" viewBox="0 0 800 700"><defs><linearGradient id="g" x2=".5" y2="1"><stop stop-color="hsl(${hue},65%,18%)"/><stop offset="1" stop-color="hsl(${hue+45},95%,76%)"/></linearGradient></defs><rect width="800" height="700" fill="url(#g)"/><circle fill="#fff" opacity=".75" cx="${180+i*60}" cy="255" r="113"/>${[1,2,3,4].map(n=>`<path fill="hsl(${hue+n*9},52%,${34-n*6}%)" d="M0 ${295+n*60} Q${i*90} ${110+n*80} 400 ${356+n*52} T800 ${245+n*72} V700H0Z"/>`).join('')}</svg>`)
}
