const fs=require('fs'),blue='#5bcaff',gold='#ffa34b',white='#e0efff',pale='#afc9e2'
const pic=fs.readFileSync('images/eso1339g.jpg').toString('base64')
const svg=(body,defs='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 1000 1000"><defs>${defs}</defs>${body}</svg>`
const line=(d,c,w=1,o=1,ext='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${ext}/>`
const ring=(x,y,r,h,c,w=1,o=1,f='none')=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`
const label=(x,y,t,c=white,size=23)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size+2}" fill="${c}" stroke="#081322" stroke-width="3" paint-order="stroke">${t}</text>`
const rad=(id,c)=>`<radialGradient id="${id}"><stop stop-color="#fff"/><stop offset=".12" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
let def=rad('b',blue)+rad('a',gold)+rad('w',white)+`<radialGradient id="fade"><stop stop-color="white"/><stop offset=".60" stop-color="#c8c8c8"/><stop offset=".92" stop-color="#454545"/><stop offset="1" stop-color="black"/></radialGradient><mask id="disk"><circle r="420" fill="url(#fade)"/></mask>
<g id="gal"><g transform="scale(1 .4)"><image x="-420" y="-420" width="840" height="840" mask="url(#disk)" href="data:image/jpeg;base64,${pic}"/></g>`
for(let r of [105,210,315,420])def+=ring(0,0,r,r*.4,pale,r===420?1.55:1,r===420?.65:.31)
for(let i=0;i<12;i++){let a=i*Math.PI/6;def+=line(`M0 0L${420*Math.cos(a)} ${168*Math.sin(a)}`,pale,.9,.31,'stroke-dasharray="4 5"')}
def+='</g>'
const star=(x,y,g,c)=>ring(x,y,34,34,'none',0,1,'url(#'+g+')')+ring(x,y,4.6,4.6,c,2,1,'white')
// Parallel projection. x = 0 at the Sun, 30 kly at the Galactic centre.
// 1 kyr at c = 1 kly. One disk unit is foreshortened by 0.4 in depth.
const X=539,Y=489,dx=5.9,dy=-2.36,dt=7.7,F=.4,T=30*dt,R=30*Math.hypot(dx,dy/F),H=F*R
const pos=(x,t)=>[X+(x-30)*dx,Y+(x-30)*dy-t*dt]
const places=[[0,blue,'b','α'],[30,gold,'a','β']]
let s=''
for (let [i,[k,c,g]] of places.entries())def+=`<linearGradient id="cone${i}">${[[0,.8],[.16,.41],[.48,.16],[.86,.4],[1,.78]].map(([offset,o])=>`<stop offset="${offset}" stop-color="${c}" stop-opacity="${o}"/>`).join('')}</linearGradient>`
for(const t of [-30,0,30]){
 s+=`<use href="#gal" transform="translate(${X} ${Y-t*dt})"/>`
}
for (const [i,[k,c,g,name]] of places.entries()){
 const [x,y]=pos(k,0)
 s+=`<g class="light light${i}">`
 for(const sign of [-1,1]){
  const h=y-sign*T,q=R*Math.sqrt(1-(H/T)**2),z=h+sign*H*H/T
  s+=`<path d="M${x} ${y}L${x-q} ${z}A${R} ${H} 0 0 ${sign===1?1:0} ${x+q} ${z}Z" fill="url(#cone${i})" stroke="${c}" stroke-width="1.7" opacity="${sign===1?.85:.66}"/>`
  s+=ring(x,h,R,H,c,2.1,.9,i?'#ff98362e':'#40b6ff36')
 }
 s+='</g>'
}
for(const t of [-30,0,30]){
 let [x,y]=pos(0,t)
 s+=line(`M${x-63} ${y+25.2}l504 -201.6`,white,1.3,.72)
 for(let [k,c,g,name] of places){
  let [a,b]=pos(k,t)
  s+=label(a+(k?31:-31),b-11,name+(t===30?'′':t===-30?'″':''),c,29)
  s+=t?ring(a,b,4,4,c,2,1,c):star(a,b,g,c)
 }
}
let [gx,gy]=pos(15,15)
s+='<g class="contact">'+star(gx,gy,'w',white)+label(gx+24,gy-16,'γ',white,28)+'</g>'
const axis=62,base=933
s+=line('M62 952V115m-7 14 7 -14 7 14M242 981L872 729m-17 -1 17 1 -11 12',pale,2)+label(66,84,'t, kyr')+label(921,734,'x, kly')
for(let v of [-30,-15,0,15,30]){
 const [x,y]=pos(v===15?15:0,v),height=y+(x-axis)*.4
 s+=line(`M55 ${height}h14`,white,2)+label(27,height+7,String(v).replace('-','−'),white,21)
 s+=line(`M62 ${height}L${x} ${y}`,pale,1.2,.65,'stroke-dasharray="5 5"')
}
for(let k of [0,15,30]){
 const [x,y]=pos(k,0),h=base+k*dy
 s+=line(`M${x} ${h-7}v14`,white,2)+label(x+5,h+33,''+k,white,24)+line(`M${x} ${h-8}V${y}`,pale,1.2,.67,'stroke-dasharray="6 5"')
}
fs.writeFileSync('emblems/01-projection.svg',svg(s,def))
const points=require('./peaks.json'),bins=Array.from({length:6},()=>[]),used=new Set()
for(let [x,y,v] of points){
 if(v<194)break
 let id=Math.floor(x/20)+105*Math.floor(y/20)
 if(used.has(id))continue
 used.add(id)
 bins[Math.min(5,Math.floor((v-194)/11))].push('M'+x+' '+y+'h.01')
}
let field='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 1536" fill="none" stroke-linecap="round">'
bins.forEach((pts,i)=>{field+=`<path d="${pts.join('')}" stroke="${i===5?'#ffe4bc':'#cce5ff'}" stroke-width="${1.15+i*.43}" opacity="${.39+i*.105}"/>`})
fs.writeFileSync('images/millennium/nodes.svg',field+'</svg>')
console.log(used.size,R,H,pos(0,0),pos(30,0),pos(15,15))
