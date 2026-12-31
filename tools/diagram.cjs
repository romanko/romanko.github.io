const fs=require('fs'),blue='#5bcaff',gold='#ffa34b',white='#e0efff',pale='#afc9e2'
const pic=fs.readFileSync('images/eso1339g.jpg').toString('base64')
const svg=(body,defs='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 1000 1000"><defs>${defs}</defs>${body}</svg>`
const line=(d,c,w=1,o=1,ext='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${ext}/>`
const ring=(x,y,r,h,c,w=1,o=1,f='none')=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`
const label=(x,y,t,c=white,size=23)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size+2}" fill="${c}" stroke="#081322" stroke-width="3" paint-order="stroke">${t}</text>`
const rad=(id,c)=>`<radialGradient id="${id}"><stop stop-color="#fff"/><stop offset=".12" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
let def=rad('b',blue)+rad('a',gold)+rad('w',white)+`<radialGradient id="fade"><stop stop-color="white"/><stop offset=".60" stop-color="#c8c8c8"/><stop offset=".92" stop-color="#454545"/><stop offset="1" stop-color="black"/></radialGradient><mask id="disk"><circle r="420" fill="url(#fade)"/></mask>
<g id="gal"><g transform="scale(1 .4)"><image x="-420" y="-420" width="840" height="840" mask="url(#disk)" href="data:image/jpeg;base64,${pic}"/></g>`
def+=ring(0,0,420,168,pale,1.55,.55)
def+='</g>'
const star=(x,y,g,c)=>ring(x,y,g==='w'?17:34,g==='w'?17:34,'none',0,1,'url(#'+g+')')+ring(x,y,4.6,4.6,c,2,1,'white')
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
// Named SVG view used on hover and keyboard focus in the portal.
s+='<style>#illuminate:target ~ .light{filter:brightness(1.2) saturate(1.09)}#illuminate:target ~ .light :is(ellipse,.rim){stroke-width:3.4}</style><g id="illuminate"/>'
for (const [i,[k,c,g,name]] of places.entries()){
 const [x,y]=pos(k,0)
 s+=`<g class="light light${i}">`
 for(const sign of [-1,1]){
  const h=y-sign*T,q=R*Math.sqrt(1-(H/T)**2),z=h+sign*H*H/T
  // The near disk veils the cone wall but leaves its end section visible.
  const id='depth'+i+(sign>0?'Top':'Bottom')
  def+=`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect width="1000" height="1000" fill="white"/>`+
    ring(X,sign>0?Y-T:Y,420,168,'none',0,.58,'black')+
    ring(x,h,R,H,'none',0,1,'white')+'</mask>'
  s+=`<g mask="url(#${id})"><path d="M${x} ${y}L${x-q} ${z}A${R} ${H} 0 1 ${sign===1?1:0} ${x+q} ${z}Z" fill="url(#cone${i})" stroke="none" opacity="${sign===1?.85:.66}"/>`
  s+=line(`M${x-q} ${z}L${x} ${y}L${x+q} ${z}`,c,1.7,.8)
  if(sign>0) s+=ring(x,h,R,H,c,2,.85)
  else {
   // The two tangencies separate the visible rim from the hidden rear arc.
   const rim = 'M'+(x-q)+' '+z+' A'+R+' '+H
   s+=line(rim+' 0 1 0 '+(x+q)+' '+z,c,2,.85,'class="rim"')
   s+=line(rim+' 0 0 1 '+(x+q)+' '+z,c,2,.64,'class="rim rear" stroke-dasharray="7 10" stroke-linecap="round"')
  }
  s+='</g>'
 }
 s+='</g>'
}
const axis=62,base=933
// Constant time runs parallel to x. Each shared guide is drawn only once.
s+='<style>#grid-off:target,.highlight:not(:target){display:none}</style><g id="grid-off">'
const guide=(d,opacity)=>line(d,white,1.9,opacity,'stroke-dasharray="8 7"')
for(const [t,k] of [[30,30],[15,15],[0,30],[-30,30]]){
 const [x,y]=pos(k,t)
 s+=guide(`M${axis} ${y+(x-axis)*.4}L${x} ${y}`,t===15?.52:.74)
}
for(const k of [0,15,30]){
 const [x,y]=pos(k,k===15?15:30)
 s+=guide(`M${x} ${base+k*dy}V${y}`,k===15?.52:.74)
}
s+='</g>'
for(const t of [-30,0,30]){
 for(let [k,c,g,name] of places){
  let [a,b]=pos(k,t)
  s+=label(a+(k?31:-31),b-11,name+(t===30?'′':t===-30?'″':''),c,29)
  s+=t?ring(a,b,4,4,c,2,1,c):star(a,b,g,c)
 }
}
let [gx,gy]=pos(15,15)
s+='<g class="contact">'+star(gx,gy,'w',white)+label(gx+24,gy-16,'γ',white,28)+'</g>'
s+=line('M62 952V115m-7 14 7 -14 7 14M242 981L872 729m-17 -1 17 1 -11 12',pale,2)+label(66,84,'t, kyr')+label(921,734,'x, kly')
for(let v of [-30,-15,0,15,30]){
 const [x,y]=pos(v===15?15:0,v),height=y+(x-axis)*.4
 s+=line(`M55 ${height}h14`,white,2)+label(27,height+7,String(v).replace('-','−'),white,24)
}
for(let k of [0,15,30]){
 const [x,y]=pos(k,0),h=base+k*dy
 s+=line(`M${x} ${h-7}v14`,white,2)+label(x+5,h+36,''+k,white,24)
}
for(const [i,[k,t,c]] of [[0,0,blue],[30,0,gold],[15,15,'#b6f5ff']].entries()){
 const [x,y]=pos(k,t),h=base+k*dy,v=y+(x-axis)*.4
 s+=`<g class="highlight" id="event${i}">`+
   line(`M${axis} ${v}L${x} ${y}V${h}`,c,4,1,'stroke-dasharray="10 5"')+
   ring(x,y,15,15,c,3)+ring(axis,v,5,5,c,2,1,c)+ring(x,h,5,5,c,2,1,c)+
   label(27,v+7,''+t,c,24)+label(x+5,h+36,''+k,c,24)+'</g>'
}
fs.writeFileSync('emblems/01-interactive.svg' ,svg(s,def))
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
