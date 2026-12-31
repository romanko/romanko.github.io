const root=new URL('.',document.currentScript.src);
const code=document.documentElement.lang;
const txt=(uk,en,ru)=>({uk,en,ru})[code];
const modal=document.querySelector('#explorer'),panel=document.querySelector('#panel');
const source='https://wwwmpa.mpa-garching.mpg.de/galform/millennium/';
const labels=[txt('Сонце','Sun','Солнце'),txt('Центр Галактики','Galactic center','Центр Галактики'),txt('Перший контакт','First contact','Первый контакт')];
const fmt=n=>n.toLocaleString(code,{maximumFractionDigits:2});

const hero=document.querySelector('.hero');
const opener=document.querySelector('.open-map');
const model=document.querySelector('#dtm');
let returnTarget=opener;
function collapse(restore=true){
 if(model.hidden)return;
 model.hidden=true;
 hero.classList.remove('expanded');
 opener.setAttribute('aria-expanded','false');
 model.querySelector('#model').replaceChildren();
 if(location.hash==='#dtm')history.replaceState(null,'',location.pathname+location.search);
 if(restore)returnTarget.focus({preventScroll:true});
}
model.querySelector('.close').onclick=()=>collapse();
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!model.hidden&&!modal.open)collapse();
});
function show(body){
 panel.innerHTML=body;
 modal.showModal();
 modal.scrollTop=0;
}
function choices(items,action,scope=panel){
 const group=scope.querySelector('.choices');
 for (const [i,title] of items.entries()){
  const b=document.createElement('button');b.className='choice';b.textContent=title;
  b.onclick=()=>action(i);group.append(b);
 }
}
function select(idx,scope=panel){
 scope.querySelectorAll('.choices .choice').forEach((b,i)=>b.setAttribute('aria-pressed',i===idx));
}
function diagram(event){
 if(!model.hidden)return;
 returnTarget=document.activeElement?.matches('.hot')?document.activeElement:opener;
 const panel=model.querySelector('#model');
 hero.classList.add('expanded');
 opener.setAttribute('aria-expanded','true');
 model.hidden=false;
 const img=baseImage;
 const title=txt('Коли зустрінуться дві цивілізації?','When will two civilizations meet?','Когда встретятся две цивилизации?');
 panel.innerHTML=`<div class="figure"><img src="${img}" alt=""><svg viewBox="0 0 1000 1000" aria-hidden="true"><g id="plane" fill="none" stroke-width="4"><ellipse cx="362" cy="559.8" stroke="#5bcaff"/><ellipse cx="539" cy="489" stroke="#ffa34b"/></g><circle id="spot" r="27" stroke-width="4" fill="none"/></svg></div><div class="info"><small>${code==='en'?'DTM':'ДТМ'} 1.3　·　30 kly</small><h2 id="model-title">${title}</h2><div class="choices"></div><button class="choice grid-switch" aria-pressed="true">${txt('Координатна сітка','Coordinate grid','Координатная сетка')}</button><div id="explain"></div><input aria-label="${txt('Час','Time','Время')} (kyr)" type="range" min="0" max="30" step="1"><div class="metric"></div><p class="note"></p><a href="https://romanko.github.io/teis/${code}/part-1.html#dtm-1-3">${txt('До книги','Read in TEIS','К книге')}</a></div>`;
 panel.querySelector(".figure img").alt=emblem.alt;
 const slider=panel.querySelector('input'),plane=panel.querySelector('#plane'),spot=panel.querySelector('#spot');
 function display(t){
  slider.value=t;plane.setAttribute('transform','translate(0 '+(-7.7*t)+')');
  for (const e of plane.children){e.setAttribute('rx',t*5.9*Math.SQRT2);e.setAttribute('ry',t*5.9*Math.SQRT2*.4)}
  const delta=Math.abs(30-2*t);
  panel.querySelector('.metric').textContent=t+' kyr · '+(t===15?'γ':(t<15?txt('проміжок','gap','промежуток'):txt('перекриття','overlap','перекрытие'))+' '+delta+' kly');
  panel.querySelector('.note').textContent=txt('Гранична модель. Обидва фронти стартують одночасно зі швидкістю світла. Нижні конуси показують минуле.','Limiting case. Both fronts start together at light speed. The lower cones show the past.','Предельная модель. Оба фронта стартуют одновременно со скоростью света. Нижние конусы показывают прошлое.');
 }
 const grid=panel.querySelector('.grid-switch'),map=panel.querySelector('.figure img');
 let active=event;
 function redraw(){
  map.src=img+(grid.getAttribute('aria-pressed')==='true'?'#event'+active:'#grid-off');
 }
 grid.onclick=()=>{
  grid.setAttribute('aria-pressed',grid.getAttribute('aria-pressed')!=='true');
  redraw();
 };
 function set(i){
  active=i;redraw();
  select(i,panel);spot.style.opacity=1;
  const [x,y,c]=[[362,559.8,'#68ceff'],[539,489,'#ffb353'],[450.5,408.9,'#fff']][i];
  spot.setAttribute('cx',x);spot.setAttribute('cy',y);spot.setAttribute('stroke',c);
  panel.querySelector('#explain').innerHTML='<p>'+[
    txt('α · Сонце, x = 0. Блакитний конус показує межу поширення першої цивілізації.','α · The Sun, x = 0. The blue cone marks the limit of the first civilization’s expansion.','α · Солнце, x = 0. Голубой конус показывает границу распространения первой цивилизации.'),
    txt('β · У цій моделі другу цивілізацію розміщено в центрі Галактики, за 30 kly від Сонця.','β · In this model the second civilization starts at the galactic center, 30 kly from the Sun.','β · В этой модели вторая цивилизация расположена в центре Галактики, в 30 kly от Солнца.'),
    txt('γ · Фронти зустрінуться посередині через 15 тисяч років. Ще 15 тисяч років сигнал ітиме до обох центрів.','γ · The fronts meet halfway after 15,000 years. The signal takes another 15,000 years to reach both centers.','γ · Фронты встретятся посередине через 15 тысяч лет. Ещё 15 тысяч лет сигнал будет идти к обоим центрам.')
   ][i]+'</p>';
  display(i===2?15:0)
 }
 choices(['α','β','γ'],set,panel);set(event);
 model.querySelector('.close').focus({preventScroll:true});
 if(model.getBoundingClientRect().top<0 || model.getBoundingClientRect().bottom>innerHeight)
  model.scrollIntoView({block:'start'});
 slider.oninput=()=>{spot.style.opacity=+slider.value===15?1:.25;display(+slider.value)};
}
const emblem=document.querySelector('.emblem'),baseImage=emblem.src;
const hint=document.querySelector('.hint');
function lightCones(){
 const lit=opener.matches(':hover,:focus-visible');
 emblem.src=lit?baseImage+'#illuminate':baseImage;
}
opener.onmouseenter=opener.onmouseleave=opener.onfocus=opener.onblur=lightCones;
document.querySelectorAll('.hot').forEach((b,i)=>{
 const name=b.getAttribute('aria-label')+' · '+labels[i];
 b.setAttribute('aria-label',name);b.onclick=()=>diagram(i);
 b.onmouseenter=b.onfocus=()=>{hint.textContent=name;emblem.src=baseImage+'#event'+i};
 b.onmouseleave=b.onblur=()=>{hint.textContent='';emblem.src=baseImage};
});
opener.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();diagram(2)}};
document.querySelector('.origin button').onclick=()=>{
 const stages=[
  ['005','18.3',0.21,txt('Рання структура','Early structure','Ранняя структура'),txt('Невеликі відмінності в густині визначають, де згодом виростуть скупчення.','Small density differences shape where clusters will eventually form.','Малые различия в плотности определяют, где со временем возникнут скопления.')],
  ['019','5.7',1,txt('Перші нитки','Early filaments','Первые нити'),txt('Гравітація підсилює неоднорідності. У зрізі проступають тонкі нитки.','Gravity amplifies the differences. Fine filaments appear in the slice.','Гравитация усиливает неоднородности. В срезе проступают тонкие нити.')],
  ['037','1.4',4.7,txt('Вузли й порожнини','Nodes and voids','Узлы и пустоты'),txt('У місцях перетину ниток зосереджується дедалі більше матерії. Між ними ростуть порожнини.','Matter accumulates at the intersections of filaments. Voids grow between them.','В местах пересечения нитей накапливается материя. Между ними растут пустоты.')],
  ['063','0',13.6,txt('Космічна павутина','The cosmic web','Космическая паутина'),txt('Цей зріз став основою тла сторінки. Кожна світлова точка позначає місцевий максимум яскравості на карті густини.','This slice forms the page background. Each point of light marks a local brightness peak in the density map.','Этот срез стал основой фона страницы. Каждая светящаяся точка отмечает локальный максимум яркости на карте плотности.')]
 ];
 show(`<div class="figure"><img class="slice" alt=""></div><div class="info"><small>ΛCDM · Millennium Simulation</small><h2 id="topic">${txt('Як виникла космічна павутина','How the cosmic web formed','Как возникла космическая паутина')}</h2><div class="choices"></div><input type="range" min="0" max="3" step="1" aria-label="${txt('Епоха','Epoch','Эпоха')}"><div class="metric"></div><p id="epoch"></p><p class="note">${txt('Один зріз темної матерії завтовшки 15 Mpc/h. У симуляції сьогодення відповідає 13,6 млрд років. Сучасна оцінка віку Всесвіту — близько 13,8 млрд. Спалах символізує початок розширення простору всюди.','One 15 Mpc/h slice of dark matter. The simulation places the present at 13.6 billion years. Today’s age estimate is about 13.8 billion years. The spark symbolizes the start of expansion everywhere.','Один срез тёмной материи толщиной 15 Mpc/h. В симуляции настоящему соответствует 13,6 млрд лет. Современная оценка возраста Вселенной — около 13,8 млрд. Вспышка символизирует начало расширения пространства повсюду.')}</p><a href="${source}">Springel et al. (2005)</a><a href="https://science.nasa.gov/universe/overview/">NASA</a></div>`);
 const range=panel.querySelector('input');
 function advance(i){
  const [id,z,time,title,text]=stages[i];select(i);range.value=i;
  const img=panel.querySelector('.slice');img.src=new URL('images/millennium/'+id+'.jpg',root);img.alt=title;
  panel.querySelector('.metric').textContent=title+' · z = '+fmt(+z);
  panel.querySelector('#epoch').textContent=text;
  range.setAttribute('aria-valuetext',fmt(time)+' Gyr')
 }
 choices(stages.map(x=>fmt(x[2])+' Gyr'),advance);
 range.oninput=()=>advance(+range.value);advance(0);
};
modal.querySelector('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
modal.onclose=()=>{if(modal.open)return;panel.replaceChildren();hint.textContent=''};

// Keep the cone centered on the origin, including mobile layouts.
const skyBox=document.querySelector('.sky');
new ResizeObserver(()=>{
 const {width,height}=skyBox.getBoundingClientRect();
 const angle=Math.atan(width*.46/height)*180/Math.PI;
 skyBox.style.setProperty('--arc',angle+'deg');
}).observe(skyBox);

// Open the same model from the book and related projects.
function openDiagramLink(){
 if(location.hash==='#dtm'&&!modal.open)diagram(2);
 else if(location.hash!=='#dtm')collapse(false);
}
window.addEventListener('hashchange',openDiagramLink);

openDiagramLink();

// Carry the model's time axis across the jump from kyr to Gyr.
const axis=document.querySelector('.time-axis');
const origin=document.querySelector('.origin button');
const marker=document.querySelector('.is-bang');
const note=document.querySelector('#is-note');
function traceTime(){
 if(!model.hidden)return;
 const box=axis.getBoundingClientRect(), map=emblem.getBoundingClientRect();
 const end=origin.getBoundingClientRect();
 const x=map.left-box.left+map.width*.062, y=map.top-box.top+map.height*.952;
 const ex=end.left-box.left+end.width/2, ey=end.top-box.top+end.height/2;
 const split=y+19;
 let path='M'+x+' '+(split+8);
 if(matchMedia('(max-width:530px)').matches){
  const nav=document.querySelector('nav').getBoundingClientRect();
  const gutter=nav.left-box.left+32, bottom=nav.bottom-box.top;
  path+=' L'+gutter+' '+(nav.top-box.top+6)+' V'+bottom;
 }
 axis.querySelector('.past').setAttribute('d', 'M'+x+' '+y+'v11 '+path+' L'+ex+' '+ey);
 axis.querySelector('.break').setAttribute('d','M'+(x-6)+' '+split+'l12 -6m-12 12l12 -6');
}
const layoutWatch=new ResizeObserver(traceTime);
[axis.parentElement,emblem,document.querySelector('nav')].forEach(el=>layoutWatch.observe(el));
function explainBang(open){
 note.hidden=!open;
 marker.setAttribute('aria-expanded',String(open));
}
marker.addEventListener('focus',()=>{if(marker.matches(':focus-visible'))explainBang(true)});
marker.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')explainBang(true)});
marker.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')explainBang(false)});
marker.addEventListener('click',e=>explainBang(e.pointerType==='mouse'||note.hidden));
marker.addEventListener('blur',()=>explainBang(false));
document.addEventListener('pointerdown',e=>{if(!marker.contains(e.target)&&!note.contains(e.target))explainBang(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')explainBang(false)});
