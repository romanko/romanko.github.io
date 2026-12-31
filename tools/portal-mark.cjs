// World coordinates: z = time, the galactic plane is z=0.
// Orthographic rays travel toward the viewer. Positive depth is closer.
const dims={R:466,a:134,r:244,elevation:21,projectedHeight:324}
function model(az=0,el=dims.elevation){
 const {R,a,r}=dims,rad=Math.PI/180,H=dims.projectedHeight/Math.cos(dims.elevation*rad)
 const sin=Math.sin(el*rad),cos=Math.cos(el*rad),s=Math.sin(az*rad),c=Math.cos(az*rad)
 const k=r/H, A=cos*cos-k*k*sin*sin
 // Camera-space coordinates (u,v,d), with v increasing downwards.
 const proj=(x,y,z)=>[x*c+y*s,(x*s-y*c)*sin-z*cos,(x*s-y*c)*cos+z*sin]
 const cones=[]
 for(const x of [-a,a])for(const sign of [1,-1])
  cones.push({x,sign,colour:x<0?'#63caff':'#ffa34d',u:x*c,v:x*s*sin,d:x*s*cos})
 // Return the nearest finite surface, including the disk and both end caps.
 function hit(u,v,skip=-1){
  let depth=-Infinity,id=-1
  if(skip!==4 && u*u+(v/sin)**2<=R*R){depth=v*cos/sin;id=4}
  for(let i=0;i<4;i++){
   if(skip===i)continue
   const o=cones[i],x=u-o.u,y=v-o.v
   if(Math.abs(x)>r)continue
   const cap=(o.sign*H+y*cos)/sin
   if(x*x+(y*sin+cap*cos)**2<=r*r+1e-7 && cap+o.d>depth){depth=cap+o.d;id=i}
   // x² + (y sin + t cos)² = k² (t sin - y cos)²
   const B=y*sin*cos*(1+k*k),C=x*x+y*y*(sin*sin-k*k*cos*cos)
   const disc=B*B-A*C
   if(disc<0)continue
   const root=Math.sqrt(disc)
   for(const t of [(-B+root)/A,(-B-root)/A]){
    const z=(t*sin-y*cos)*o.sign
    if(z>=-1e-7 && z<=H+1e-7 && t+o.d>depth){depth=t+o.d;id=i}
   }
  }
  return {depth,id}
 }
 function paths(){
  const curves=[]
  // Keep coplanar overlaps distinct from occlusions.
  function trace(kind,id,fn,n,closed){
   const rows=[]
   for(let j=0;j<=n;j++){
    const p=fn(j/n),[u,v,d]=p
    const skip=kind==='rim'?-1:id
    const near=hit(u,v,skip)
    let state=near.depth>d+.0001?'hidden':'visible'
    if(kind==='rim'&&state==='visible'&&Math.abs(p[3]+cones[id].x)**2+p[4]**2<r*r-1e-6)state='shared'
    rows.push({u,v,d,state})
   }
   if(closed){
    const seam=rows.findIndex((p,j)=>j>0&&p.state!==rows[j-1].state)
    if(seam>0){rows.pop();rows.push(...rows.splice(0,seam));rows.push(rows[0])}
   }
   let part
   for(const p of rows){
    if(!part||p.state!==part.state){
     if(part)part.points.push(p)
     part={kind,id,state:p.state,points:[],color:id===4?'#d3e6f6':cones[id].colour}
     curves.push(part)
    }
    part.points.push(p)
   }
  }
  trace('disk',4,t=>proj(R*Math.cos(2*Math.PI*t),R*Math.sin(2*Math.PI*t),0),2400,true)
  cones.forEach(({x,sign},i)=>{
   // Tangent generators have normal perpendicular to the view vector.
   const radial=-sign*k*sin/cos
   for(const side of [-1,1]){
    const w=side*Math.sqrt(1-radial*radial)
    trace('edge',i,t=>proj(x+t*r*(c*w-s*radial),t*r*(s*w+c*radial),t*sign*H),700,false)
   }
   trace('rim',i,t=>{
    const X=x+r*Math.cos(2*Math.PI*t),Y=r*Math.sin(2*Math.PI*t)
    return [...proj(X,Y,sign*H),X,Y]
   },1800,true)
  })
  return curves
 }
 return {proj,hit,paths,cones,H}
}
function drawing(scene,mode='mark',thin=false){
 const curves=scene.paths(),round=n=>+n.toFixed(2),xy=p=>round(p.u)+' '+round(p.v)
 const dotList=[],solid=[],groups=[[],[]],stroke=thin?4:19
 for(const {state,kind,color,points} of curves){
  if(points.length<2)continue
  const dotted=state==='hidden'
  if(state==='hidden'&&mode==='surface')continue
  const lengths=[0]
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i].u-points[i-1].u,points[i].v-points[i-1].v))
  const len=lengths.at(-1)
  if(len<1)continue
  if(!dotted){
   solid.push(...points)
   const pts=points.filter((_,i)=>!i||i===points.length-1||kind!=='edge'&&i%14===0)
   groups[1].push('<path d="M'+pts.map(xy).join('L')+'" stroke="'+color+'" stroke-width="'+(kind==='disk'?stroke*.88:stroke)+'"/>')
  }else{
   const step=thin?15:49
   const n=Math.max(1,Math.round(len/step))
   for(let i=0;i<n;i++){
    const p=points[lengths.findIndex(t=>t>=(i+.5)*len/n)]
    dotList.push({p,color})
   }
  }
 }
 // Two trailing arms in the galactic plane, masked by the nearer cones.
 if(mode==='mark'){
  const arms=[]
  for(const side of [-1,1]){
   let path=''
   for(let j=0;j<=240;j++){
    const t=j/240,r=15+398*t**1.45,angle=1.95*Math.log(r/100)+.86
    const [u,v,d]=scene.proj(side*r*Math.cos(angle),side*r*Math.sin(angle),0)
    if(scene.hit(u,v,4).depth>d+.001){
     if(path)arms.push(path)
     path=''
    }else path+=(path?'L':'M')+xy({u,v})
   }
   if(path)arms.push(path)
  }
  const scale=Math.abs(scene.proj(0,0,1)[2])
  groups[0].unshift('<g transform="scale(1 '+scale+')"><defs><radialGradient id="core"><stop stop-color="#fff"/><stop offset=".28" stop-color="#cde8ff"/><stop offset="1" stop-color="#8ecaff" stop-opacity="0"/></radialGradient></defs><circle r="103" fill="url(#core)"/></g><path d="'+arms.join('')+'" stroke="#b0d8f5" stroke-opacity=".72" stroke-width="13"/>')
 }
 // The front arc between the two tangencies bounds the visible mantle.
 if(mode==='mark'){
  const r=dims.r,sin=scene.proj(0,0,1)[2],cos=-scene.proj(0,0,1)[1]
  const ry=r*sin,dy=scene.H*cos,offset=ry*ry/dy
  const dx=Math.sqrt(r*r-offset*offset/(sin*sin))
  const layers=[]
  for(const [i,o] of scene.cones.entries()){
   const sign=o.sign,base=-sign*dy,v=base+sign*offset
   const stops=[[0,.14],[.18,.22],[.34,.30],[.52,.21],[.8,.105],[1,.17]]
   const light=stops.map(([t,a])=>'<stop offset="'+t+'" stop-color="'+o.colour+'" stop-opacity="'+a+'"/>').join('')
   const gradient='<linearGradient id="shade'+i+'" gradientUnits="userSpaceOnUse" x1="-'+round(dx)+'" x2="'+round(dx)+'" gradientTransform="skewX('+(sign*13)+')">'+light+'</linearGradient>'
   const mantle='M0 0L'+round(-dx)+' '+round(v)+'A'+r+' '+round(ry)+' 0 '+(sign<0?1:0)+' 0 '+round(dx)+' '+round(v)+'Z'
   const cap=sign>0?'<ellipse cy="'+round(base)+'" rx="'+r+'" ry="'+round(ry)+'" fill="'+o.colour+'" fill-opacity=".12"/>':''
   layers.push('<g transform="translate('+xy(o)+')"><defs>'+gradient+'</defs><path d="'+mantle+'" fill="url(#shade'+i+')"/>'+cap+'</g>')
  }
  groups[0].unshift(...layers)
 }
 // Keep the dotted strokes separate even in the small header icon.
 const drawn=[]
 const mirror=!thin && scene.cones[0].d===0
 for(const {p,color} of dotList){
  if(mirror && (color===scene.cones[2].colour || (color==="#d3e6f6" && p.u>0)))continue
  if(mirror && Math.abs(p.u)<12)continue
  const near=(q,d)=>Math.hypot(q.u-p.u,q.v-p.v)<d
  if(!thin&&(solid.some(q=>near(q,19))||drawn.some(q=>near(q,27))))continue
  drawn.push(p)
  if(mirror){
   drawn.push({u:-p.u,v:p.v})
   const other=color===scene.cones[0].colour?scene.cones[2].colour:color
   groups[0].push('<circle cx="'+round(-p.u)+'" cy="'+round(p.v)+'" r="10.5" fill="'+other+'"/>')
  }
  groups[0].push('<circle cx="'+round(p.u)+'" cy="'+round(p.v)+'" r="'+(thin?3.2:10.5)+'" fill="'+color+'"/>')
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="4096" height="4096"><g fill="none" stroke-linecap="round" stroke-linejoin="round">'+groups.flat().join('\n')+'</g></svg>'
}
if(typeof module!=='undefined'){
 module.exports={dims,model,drawing}
 if(require.main===module)require('fs').writeFileSync('emblems/03-orbits.svg',drawing(model()))
}
