async function peaks(img) {
await img.decode();
let c=document.createElement('canvas'),W=c.width=2048,H=c.height=1536,ctx=c.getContext('2d');ctx.drawImage(img,0,0,W,H);
const v=ctx.getImageData(0,0,W,H).data;
let peaks=[];
for(let y=0;y<H;y+=14)for(let x=0;x<W;x+=14){
 let best=0,u,w;
 for(let a=y;a<Math.min(y+14,H);a++)for(let b=x;b<Math.min(x+14,W);b++){
 let i=4*(a*W+b),d=(v[i]*.55+v[i+1]*.45);
 if(d>best){best=d;u=b;w=a}}
 if(Math.round(best)>=194)peaks.push([u,w,Math.round(best)])
}
return peaks.sort((a,b)=>b[2]-a[2])
}
