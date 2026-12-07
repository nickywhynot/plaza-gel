"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
let returnFocus=null;
function openDialog(dialog){returnFocus=document.activeElement;dialog.showModal();document.body.classList.add('dialog-open')}
$$('dialog').forEach(dialog=>{dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');returnFocus?.focus({preventScroll:true})});dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()})});
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
$('#menu-open').addEventListener('click',()=>openDialog($('#menu-dialog')));
$$('a',$('#menu-dialog')).forEach(a=>a.addEventListener('click',()=>$('#menu-dialog').close()));
const isRoom=document.body.dataset.page==='room';
function headerState(){$('#site-header').classList.toggle('solid',isRoom||window.scrollY>45)}
window.addEventListener('scroll',headerState,{passive:true});headerState();
function specs(r){return `<span><svg aria-hidden="true"><use href="#area"/></svg>${r.area}</span><span><svg aria-hidden="true"><use href="#bed"/></svg>${r.rooms}</span><span><svg aria-hidden="true"><use href="#people"/></svg>${r.guests}</span>`}
function roomCard(key,compact=false){const r=ROOM_DATA[key];return `<article class="room-card"><a class="room-card-image" href="room.html?room=${key}" aria-label="Подробнее: ${r.name}"><img src="assets/${r.image}.webp" alt="${r.name}: реальная фотография номера PLAZAGEL" width="1200" height="795" loading="lazy"><span>${r.view}</span></a><div class="room-card-title"><h3><a href="room.html?room=${key}">${r.name}</a></h3><a class="underlined-link" href="room.html?room=${key}">Подробнее</a></div><div class="room-card-specs">${specs(r)}</div>${compact?'':`<p>${r.lead}</p><a class="room-request-link" href="index.html?room=${key}#request">Выбрать даты для этого номера</a>`}</article>`}
let galleryPhotos=[];
if(isRoom){
 const key=new URLSearchParams(location.search).get('room'),selected=ROOM_DATA[key]?key:'standard',r=ROOM_DATA[selected];
 document.title=`${r.name} — PLAZAGEL, Геленджик`;
 $('#room-breadcrumb').textContent=r.name;$('#room-name').textContent=r.name;$('#room-lead').textContent=r.lead;$('#room-description').textContent=r.description;
 $('#room-hero-image').src=`assets/${r.image}.webp`;$('#room-hero-image').alt=`${r.name} в PLAZAGEL`;$('#room-hero-photo').dataset.photo=r.image;
 $('#room-specifications').innerHTML=specs(r);$('#room-source').href=r.source;
 $$('.room-request, .header-book, #menu-dialog a[href="index.html#request"]').forEach(a=>a.href=`index.html?room=${selected}#request`);
 $('#room-features').replaceChildren(...r.features.map(f=>{const li=document.createElement('li');li.textContent=f;return li}));
 $('#room-gallery').innerHTML=r.photos.map((id,i)=>`<button class="gallery-open" data-photo="${id}" aria-label="Открыть фотографию ${i+1}: ${r.name}"><img src="assets/${id}.webp" alt="${r.name}, фотография ${i+1}" width="1200" height="795" loading="lazy"><span><svg aria-hidden="true"><use href="#expand"/></svg></span></button>`).join('');
 $('#other-rooms').innerHTML=Object.keys(ROOM_DATA).filter(k=>k!==selected).map(k=>roomCard(k,true)).join('');
 galleryPhotos=r.photos.map((id,i)=>({id,label:`${r.name}: фотография ${i+1} из ${r.photos.length}`}));
}else{
 // Same-page navigation preserves the visitor's partially completed trip form.
 $$('a[href^="index.html#"]').forEach(a=>a.setAttribute('href',a.getAttribute('href').replace('index.html','')));
 $('#rooms-grid').innerHTML=Object.keys(ROOM_DATA).map(k=>roomCard(k)).join('');
 const covers=[{id:'facade',alt:'Светлый фасад отеля PLAZAGEL в окружении деревьев'},{id:'entrance',alt:'Вход и фасад PLAZAGEL со стороны улицы'},{id:'facade-angle',alt:'Балконы и архитектура отеля PLAZAGEL'}];let coverIndex=0;
 function changeCover(step){coverIndex=(coverIndex+step+covers.length)%covers.length;$('#cover-image').src=`assets/${covers[coverIndex].id}.webp`;$('#cover-image').alt=covers[coverIndex].alt;$('#cover-count').textContent=`${coverIndex+1} / ${covers.length}`}
 $('#cover-prev').addEventListener('click',()=>changeCover(-1));$('#cover-next').addEventListener('click',()=>changeCover(1));
 const arrival=$('#arrival'),departure=$('#departure'),guests=$('#guests'),room=$('#room-choice');
 const formatInput=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const parseDate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
 const today=new Date();today.setHours(12,0,0,0);const first=new Date(today);first.setDate(first.getDate()+1);const last=new Date(first);last.setDate(last.getDate()+4);
 arrival.min=formatInput(today);arrival.value=formatInput(first);departure.value=formatInput(last);
 const requestedRoom=new URLSearchParams(location.search).get('room');if(ROOM_DATA[requestedRoom])room.value=requestedRoom;
 const nights=()=>Math.round((parseDate(departure.value)-parseDate(arrival.value))/86400000);
 const nightWord=n=>n%10===1&&n%100!==11?'ночь':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'ночи':'ночей';
 function updateTrip(){if(arrival.value){const min=parseDate(arrival.value);min.setDate(min.getDate()+1);departure.min=formatInput(min)}const n=nights();$('#trip-summary').textContent=n>0?`${n} ${nightWord(n)}, ${guests.value.toLowerCase()}. Стоимость подтвердит отель.`:'Укажите даты поездки';$('#request-error').hidden=true}
 arrival.addEventListener('change',()=>{if(arrival.value&&(!departure.value||departure.value<=arrival.value)){const d=parseDate(arrival.value);d.setDate(d.getDate()+1);departure.value=formatInput(d)}updateTrip()});[departure,guests,room].forEach(el=>el.addEventListener('change',updateTrip));updateTrip();
 function selectRoom(key){room.value=key;updateTrip();const d=$('dialog[open]');if(d){returnFocus=room;d.close()}$('#request').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});room.focus({preventScroll:true})}
 $('#compare-content').innerHTML=Object.entries(ROOM_DATA).map(([key,r])=>`<section class="comparison-room"><h3>${r.name}</h3><dl><div><dt>Площадь</dt><dd>${r.area}</dd></div><div><dt>Комнаты</dt><dd>${r.rooms}</dd></div><div><dt>Размещение</dt><dd>${r.guests}</dd></div><div><dt>Особенность</dt><dd>${r.view}</dd></div></dl><button class="button outline" data-compare-room="${key}">Выбрать категорию</button></section>`).join('');
 $('#compare-open').addEventListener('click',()=>openDialog($('#compare-dialog')));$$('[data-compare-room]').forEach(b=>b.addEventListener('click',()=>selectRoom(b.dataset.compareRoom)));
 $('#request-form').addEventListener('submit',e=>{e.preventDefault();const n=nights();if(!arrival.value||!departure.value||arrival.value<formatInput(today)||n<1){$('#request-error').hidden=false;$('#request-error').textContent='Выберите заезд не раньше сегодняшнего дня и выезд позже заезда.';return}
  const dateFormat=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'});const from=dateFormat.format(parseDate(arrival.value)),to=dateFormat.format(parseDate(departure.value)),category=ROOM_DATA[room.value]?.name||'Нужна помощь с выбором';
  const values=[['Заезд',from],['Выезд',to],['Продолжительность',`${n} ${nightWord(n)}`],['Гости',guests.value],['Номер',category]];
  $('#request-review').replaceChildren(...values.map(([k,v])=>{const item=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;item.append(dt,dd);return item}));
  const body=`Здравствуйте!

Подскажите, пожалуйста, наличие и стоимость проживания в PLAZAGEL.

Заезд: ${from}
Выезд: ${to}
Продолжительность: ${n} ${nightWord(n)}
Гости: ${guests.value}
Категория: ${category}

Прошу уточнить условия тарифа, питание и порядок бронирования.
Спасибо!`;
  $('#request-email').href=`mailto:plaza-gel@mail.ru?subject=${encodeURIComponent('Запрос на проживание в PLAZAGEL')}&body=${encodeURIComponent(body)}`;openDialog($('#request-dialog'))
 });
 galleryPhotos=['facade-angle','suite','cafe-detail','mountains','bay','facade'].map(id=>({id,label:PHOTO_LABELS[id]}));
}
let photoIndex=0;
function renderPhoto(){const p=galleryPhotos[photoIndex];$('#full-photo').src=`assets/${p.id}.webp`;$('#full-photo').alt=p.label;$('#photo-caption').textContent=p.label}
$$('.gallery-open').forEach(b=>b.addEventListener('click',()=>{photoIndex=Math.max(0,galleryPhotos.findIndex(p=>p.id===b.dataset.photo));renderPhoto();openDialog($('#photo-dialog'))}));
function movePhoto(step){photoIndex=(photoIndex+step+galleryPhotos.length)%galleryPhotos.length;renderPhoto()}
$('.photo-prev').addEventListener('click',()=>movePhoto(-1));$('.photo-next').addEventListener('click',()=>movePhoto(1));$('#photo-dialog').addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();movePhoto(1)}if(e.key==='ArrowLeft'){e.preventDefault();movePhoto(-1)}});
