// Only the selected procedural layer is compiled into the background pass.
export const skies=[
 'glow+=.48*exp(-abs(q.y-.4*q.x)*4.)*hash(floor(q*92.));st*=1.6;',
 'vec2 f=abs(fract(q*.9+sin(q.yx+t*.15)*.32)-.5);glow+=.5*abs(f.x-f.y)+.3*pow(max(0.,1.-abs(f.x-f.y)),32.);',
 'float h=hash(vec2(floor(q.x*7.),2.));glow+=step(q.y,h*1.6-.3)*(.05+.56*step(.74,hash(floor(q*vec2(28.,37.))))*step(.4,fract(q.y*37.)));',
 'vec2 g=abs(fract(q*4.)-.5);glow+=.18*step(.47,max(g.x,g.y))+.58*pow(.5+.5*cos(32.*r-t),12.);',
 'glow+=.7*pow(.5+.5*sin(5.*a+9.*r-t+sin(q.y*8.)),4.)/(.6+r);st.x+=sin(t+q.y)*3.;',
 'float y=q.y-.9-.45*sin(q.x*2.+t*.47)-.18*cos(q.x*4.-t*.36);glow+=exp(-abs(y)*2.4)*(.75+.24*sin(q.x*62.+t));',
 'vec2 grid=abs(fract(q*4./(.36+abs(q.y)))-.5);glow+=.4*smoothstep(.44,.5,max(grid.x,grid.y));',
 'vec2 cell=fract(q*.9)-.5;cell.y+=.1*sin(t+floor(q.x));float facet=abs(cell.x)*1.8+abs(cell.y);glow+=step(facet,.31)*(.3+.6*step(0.,cell.x)-facet);',
 'float field=cos(a+sin(t*.4)*.2)/(.4+r);glow+=.61*pow(.5+.5*cos(64.*field+t),9.);',
 'vec2 m=abs(q);glow+=.56*pow(.5+.5*sin(max(m.x,m.y)*12.-t+sin(min(m.x,m.y)*5.)),8.);',
 'float wave=sin(q.x*5.+t)+cos(q.y*6.-t*.6)+sin((q.x+q.y)*6.+t);glow+=.56*exp(-abs(wave)*4.);st+=wave;',
 'float mist=cos(q.x*2.+sin(q.y+t*.23))+sin(q.y*2.+.7*cos(q.x*3.-t*.13));glow+=.55*exp(-abs(mist+.21*cos(q.y*12.))*2.);'
]

