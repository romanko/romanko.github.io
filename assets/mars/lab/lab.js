(() => {
  const cases = document.querySelectorAll('#cases button.case');
  for (const row of cases) {
    row.onclick = () => {
      cases.forEach(b=>b.setAttribute('aria-pressed',String(b===row)));
      document.querySelector('#cases output').textContent=row.dataset.info;
    };
  }
  if(cases.length) cases[0].click();
  const modes=document.querySelectorAll('#pump .mode');
  modes.forEach((button,n)=>button.onclick=()=>{
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelectorAll('#pump .signals').forEach((s,j)=>s.hidden=n!==j);
  });
})();

(() => {
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const map=$('#crater');
 if(!map)return;
 const rows=JSON.parse(map.dataset.points);
 const [km,mn,miss,force,mass,gap,overview,zoom,off,rim,ton,m]=JSON.parse(map.dataset.labels);
 const buttons=all('.variants button'), pairs=all('.pairs button'), bars=all('button.case');
 let mode=1,index=6,close=true;
 const fmt=(x,n=2)=>x.toFixed(n).replace('.',document.documentElement.lang==='en'?'.':',');
 function render(){
  const v=rows[index][mode], color=['#ffa45e','#78dcff','#87f2cd'][mode];
  const span=close?8:140, k=180/span,rad=40.685*k;
  const id=String(index+1).padStart(2,'0');
  const num=x=>Math.abs(x)<.005?'≈0':fmt(x);
  const disk=$('#disk');
  let grid='',points='',outside=0;
  for(let n=-4;n<=4;n++) {
    const z=n*45;
    grid+='<path d="M-180 '+z+'h360M'+z+' -180v360" stroke="#abcfea" opacity="'+(n===0?.48:.14)+'"/>';
  }
  const group=new Map();
  rows.forEach((row,i)=>{
    const [x,y]=row[mode];
    const key=[x.toFixed(2),y.toFixed(2)].join().replaceAll('-0.00','0.00');
    if(!group.has(key))group.set(key,[]);
    group.get(key).push(i);
  });
  for(const ids of group.values()){
   const [east,north]=rows[ids[0]][mode], x=east*k,y=-north*k;
   if(Math.max(Math.abs(x),Math.abs(y))>180){outside+=ids.length;continue}
   const active=ids.includes(index);
   const t='<g data-ids="'+ids.join(',')+'" transform="translate('+x+','+y+')" style="cursor:pointer"><title>'+ids.map(n=>n+1).join(', ')+'</title>'+
    (active?'<circle r="13" fill="none" stroke="white" stroke-width="1.6"/>':'')+
    '<circle r="'+(active?6:4)+'" fill="'+color+'" stroke="#061322"/>'+
    (active||ids.length>1?'<text x="'+(x>130?-19:18)+'" y="-7" text-anchor="'+(x>130?'end':'start')+'">'+(active?id:'')+(ids.length>1?' ×'+ids.length:'')+'</text>':'')+'</g>';
   points=active?points+t:t+points;
  }
  const inset='<g transform="translate(-128 125)"><rect x="-47" y="-47" width="94" height="94" rx="6" fill="#061524" stroke="#50718a"/><circle r="37" fill="url(#ice)" stroke="#b88566" stroke-width="4"/><circle r="34" fill="none" stroke="#d9efff"/><rect x="-6.69" y="-6.69" width="13.38" height="13.38" fill="#041827" stroke="#ffb66a"/></g>';
  const ring=close?(mode===0?"":inset):'<circle r="'+(rad+6)+'" fill="none" stroke="#c48c67" stroke-width="5" opacity=".55"/><circle r="'+rad+'" fill="url(#ice)" stroke="#bedef1"/><text text-anchor="middle" y="'+(-rad-15)+'">'+rim+'</text>';
  disk.innerHTML='<defs><radialGradient id="ice"><stop stop-color="#a3d8ef" stop-opacity=".44"/><stop offset=".87" stop-color="#5792ad" stop-opacity=".37"/><stop offset="1" stop-color="#92c0d9" stop-opacity=".6"/></radialGradient></defs><g transform="translate(210 210)">'+ring+grid+'<text y="-191" text-anchor="middle">N ↑</text><text x="185" y="5">E</text><path d="M-180 192v5h90v-5" fill="none" stroke="white"/><text x="-77" y="201">'+span/2+' '+km+'</text>'+points+'</g>';
  const toggle=(list,idx)=>list.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));
  toggle(buttons,mode);toggle(pairs,index);
  $('#zoom').textContent=close?overview:zoom;
  $('#reading').textContent='ABC'[mode]+' · '+id+'　'+miss+' '+num(v[2])+' '+km+'　'+force+' '+fmt(v[3],3)+' '+mn+(v[3]>7.5?' > '+fmt(7.5,1)+' '+mn:'')+'\nE '+num(v[0])+' '+km+'　N '+num(v[1])+' '+km+(mode===2?'\n'+mass+' '+fmt(v[4])+' '+ton+'　'+gap+' '+fmt(v[5],3)+' '+m:'')+(outside?'\n'+outside+' · '+off:'');
 }
 function select(i){
  index=i;
  if(mode===0&&Math.max(...rows[i][0].slice(0,2).map(Math.abs))>8)close=false;
  bars[i].click();
 }
 bars.forEach((b,i)=>b.addEventListener('click',()=>{index=i;if(mode===0)close=false;render()}));
 pairs.forEach((b,i)=>b.onclick=()=>select(i));
 buttons.forEach((b,i)=>b.onclick=()=>{mode=i;close=i!==0;render()});
 $('#zoom').onclick=()=>{close=!close;render()};
 $('#disk').onclick=e=>{
  const g=e.target.closest('[data-ids]');if(!g)return;
  const a=g.dataset.ids.split(',').map(Number);select(a[(a.indexOf(index)+1)%a.length]);
 };
 select(index);
 const topics=$('#topics'),load=$('#loadTopics');
 load.onclick=async()=>{
  load.disabled=true;
  try{
   const response=await fetch('https://api.github.com/repos/romanko/mars2027/issues?state=open&per_page=20',{credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error();
   const posts=(await response.json()).filter(p=>!p.pull_request&&Number.isInteger(p.number));
   topics.textContent=posts.length?'':topics.dataset.empty;
   for(const p of posts){
    const a=document.createElement('a');
    a.href='https://github.com/romanko/mars2027/issues/'+p.number;
    a.rel='noopener';a.target='_blank';a.textContent='#'+p.number+' · '+p.title+' ↗';
    topics.append(a);
   }
  }catch{topics.textContent=topics.dataset.error}
  finally{load.disabled=false}
 };
})();
