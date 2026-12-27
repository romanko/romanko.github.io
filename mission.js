const box=document.querySelector('dialog');
const [prev,next,closeButton]=box.querySelectorAll('button');
const picture=box.querySelector('img');
let group=[],index=0;
function display(n){
 index=(n+group.length)%group.length;
 const link=group[index];
 picture.src=picture.parentElement.href=link.href;
 picture.alt=link.textContent.trim();
 box.querySelector('output').textContent=picture.alt+' · '+(index+1)+' / '+group.length;
}
const links=[...document.querySelectorAll('.art,.plates a')];
links.forEach(link=>link.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 group=links.filter(item=>!!item.closest('.models')===!!link.closest('.models'));
 display(group.indexOf(link));
 box.showModal();
}));
prev.onclick=()=>display(index-1);
next.onclick=()=>display(index+1);
closeButton.onclick=()=>box.close();
box.onkeydown=e=>{
 if(e.key==='ArrowLeft')prev.click();
 if(e.key==='ArrowRight')next.click();
};
box.onclick=e=>{if(e.target===box)box.close()};
let startX;
picture.ontouchstart=e=>{startX=e.touches[0].clientX};
picture.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-startX;
 if(Math.abs(dx)>55)display(index-Math.sign(dx));
};
