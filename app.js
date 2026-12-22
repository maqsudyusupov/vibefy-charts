const $=s=>document.querySelector(s);
const D={ // [uz, en, ru]
chart:['Chartlar','Charts','Чарты'],world:['Qidiruv','Search','Поиск'],fav:['Sevimlilar','Favorites','Избранное'],stats:['Statistika','Stats','Статистика'],
topsongs:['Top qo‘shiqlar','Top songs','Топ песен'],topalbums:['Top albomlar','Top albums','Топ альбомов'],
us:['AQSH','USA','США'],gb:['Britaniya','UK','Британия'],ru:['Rossiya','Russia','Россия'],tr:['Turkiya','Turkey','Турция'],kr:['Koreya','Korea','Корея'],jp:['Yaponiya','Japan','Япония'],uz:['O‘zbekiston','Uzbekistan','Узбекистан'],
copy:['Nusxalash','Copy','Копировать'],copied:['Nusxalandi','Copied','Скопировано'],where:['Qaysi davlatlarda?','Which countries?','В каких странах?'],about:['Ijrochi haqida','About the artist','Об исполнителе'],lyrics:['Qo‘shiq matni','Lyrics','Текст песни'],more:['Boshqa qo‘shiqlari','More songs','Другие песни'],
save:['♡ Saqlash','♡ Save','♡ Сохранить'],saved:['♥ Saqlangan','♥ Saved','♥ Сохранено'],
wait:['Yuklanmoqda…','Loading…','Загрузка…'],none:['Hech narsa topilmadi.','Nothing found.','Ничего не найдено.'],fail:['Chart yuklanmadi. Sahifani yangilang.','Chart failed to load. Refresh the page.','Чарт не загрузился. Обновите страницу.'],
source:['Manba: Apple iTunes Store charti','Source: Apple iTunes Store chart','Источник: чарт Apple iTunes Store'],type:['Qo‘shiq yoki ijrochi','Song or artist','Песня или исполнитель'],all:['Barcha janrlar','All genres','Все жанры'],
rank:['Reyting','Rank','Место'],album:['Albom','Album','Альбом'],genre:['Janr','Genre','Жанр'],date:['Chiqqan sana','Released','Дата выхода'],price:['Narxi','Price','Цена'],
artists:['Eng ko‘p kirgan ijrochilar','Most charting artists','Артисты с наибольшим числом позиций'],genres:['Janrlar','Genres','Жанры'],noinfo:['Ma’lumot topilmadi.','No information found.','Информация не найдена.'],nolyr:['Matn topilmadi.','Lyrics not found.','Текст не найден.']};
const COUNTRIES=Object.fromEntries('us:AQSH,USA,США;gb:Britaniya,UK,Британия;uz:O‘zbekiston,Uzbekistan,Узбекистан;ru:Rossiya,Russia,Россия;kz:Qozog‘iston,Kazakhstan,Казахстан;tr:Turkiya,Turkey,Турция;de:Germaniya,Germany,Германия;fr:Fransiya,France,Франция;it:Italiya,Italy,Италия;es:Ispaniya,Spain,Испания;pl:Polsha,Poland,Польша;ua:Ukraina,Ukraine,Украина;ca:Kanada,Canada,Канада;mx:Meksika,Mexico,Мексика;br:Braziliya,Brazil,Бразилия;ar:Argentina,Argentina,Аргентина;kr:Koreya,Korea,Корея;jp:Yaponiya,Japan,Япония;in:Hindiston,India,Индия;id:Indoneziya,Indonesia,Индонезия;ae:BAA,UAE,ОАЭ;sa:Saudiya Arabistoni,Saudi Arabia,Саудовская Аравия;eg:Misr,Egypt,Египет;au:Avstraliya,Australia,Австралия;za:JAR,South Africa,ЮАР'.split(';').map(x=>{const[c,n]=x.split(':');D[c]=n.split(',');return[c,c]}));
D.global=['Dunyo xitlari','Global hits','Мировые хиты'];D.countries=['davlat','countries','стран'];D.open=['To‘liq tinglash','Full song on','Полностью в'];
D.dice=['🎲 Omadim','🎲 Surprise me','🎲 Удиви меня'];
const ghost=(n,cls='line')=>Array.from({length:n},()=>`<i class="g ${cls}"></i>`).join('');
const ghostList=()=>{$('#home').replaceChildren();$('#list').className='';$('#list').innerHTML=`<li class="skel">${ghost(1,'box')}<div>${ghost(2)}</div></li>`.repeat(8)};
D.now=['Hozir #1','#1 right now','Сейчас №1'];D.top=['Top 10','Top 10','Топ 10'];D.stars=['Chart yulduzlari','Chart stars','Звёзды чарта'];D.moods=['Janrni tanlang','Pick your vibe','Выбери вайб'];D.full=['To‘liq chart','Full chart','Весь чарт'];D.info=['Batafsil','Details','Подробнее'];D.play=['Tinglash (30s)','Play (30s)','Слушать (30с)'];
const mem=(k,v)=>{try{if(v===undefined)return localStorage['vc_'+k];localStorage['vc_'+k]=v}catch{}};
let lang=mem('lang')||'en';
const tr=k=>D[k][{uz:0,en:1,ru:2}[lang]];
let type='topsongs', country='us', all=[], req=0, open=0;
function chips(box,items,current,pick){
  for(const [k,name] of Object.entries(items)){
    const b=document.createElement('button');b.textContent=tr(k);b.dataset.t=k;if(k===current)b.className='on';
    b.onclick=()=>{[...box.children].forEach(x=>x.classList.toggle('on',x===b));pick(k);load()};box.append(b);
  }
}
chips($('#types'),{topsongs:1,topalbums:1,global:1},type,k=>{type=k;$('#countries').hidden=k==='global'});
for(const k in COUNTRIES){const o=new Option(tr(k),k);o.dataset.t=k;$('#countries').append(o)}
$('#countries').value=country;$('#countries').onchange=e=>{country=e.target.value;load()};

let music=false;
const toEntry=x=>({id:{attributes:{'im:id':x.id}},'im:name':{label:x.title},'im:artist':{label:x.artist},'im:image':[{label:x.art}],category:{attributes:{label:x.genre}},'im:releaseDate':{attributes:{label:x.date}},'im:collection':{'im:name':{label:x.album}},link:[{attributes:{type:'audio/x-m4a',href:x.preview}}]});
async function load(){
  const n=++req, key=`vc_${type}_${type==='global'?'all':country}`;
  $('#msg').textContent=tr('wait');ghostList();all=[];
  try{
    const snap=type==='topsongs'?window.CHARTS?.[country]:null;music=!!snap;
    const feed=snap?{entry:snap.map(toEntry)}:type==='global'?await globalFeed():(await(await fetch(`https://itunes.apple.com/${country}/rss/${type}/limit=100/json`)).json()).feed;
    if(n!==req)return;
    // o‘zgarish: oldingi kirishdagi o‘rin bilan solishtiriladi
    let prev={};try{prev=JSON.parse(localStorage[key])||{}}catch{}
    const today=new Date().toDateString(), old=prev.day===today?prev.old:prev.now;
    all=[].concat(feed.entry||[]).map((e,i)=>{
      const id=e.id.attributes['im:id'], was=old?.[id];
      return{id,rank:i+1,title:e['im:name'].label,artist:e['im:artist'].label,art:e['im:image'].at(-1).label.replace('170x170','600x600'),
        genre:e.category?.attributes.label,date:e['im:releaseDate']?.attributes?.label,album:e['im:collection']?.['im:name'].label,price:e['im:price']?.label,hits:e.hits,song:type!=='topalbums',preview:type!=='topalbums'?[].concat(e.link).find(l=>l.attributes.type?.startsWith('audio'))?.attributes.href:'',
        move:!old?'':!was?'yangi':was>i+1?'▲'+(was-i-1):was<i+1?'▼'+(i+1-was):'='};
    });
    try{localStorage[key]=JSON.stringify({day:today,old:old||null,now:Object.fromEntries(all.map(t=>[t.id,t.rank]))})}catch{}
    draw();
  }catch{if(n===req){$('#list').innerHTML='';$('#msg').textContent=tr('fail')}}
}
function draw(){
  $('#home').replaceChildren();
  $('#title').textContent=tr(view);if(view==='stats')return stats();
  const src=view==='fav'?favs:view==='world'?found:all, g=$('#genre').value;
  const q=view==='world'?'':$('#q').value.toLowerCase(), rows=src.filter(t=>(!g||t.genre===g)&&(t.title+' '+t.artist).toLowerCase().includes(q));
  shown=rows;genres(src);if(view==='chart'){const s=all.slice(0,10).map(t=>`🔥 #${t.rank} ${t.title} — ${t.artist}`).join('   ✦   ');$('#ticker div').textContent=s+'   ✦   '+s}
  $('#dice').dataset.t='dice';$('#dice').textContent=tr('dice');$('#list').className=view==='chart'&&!q&&!g?'chart':'';
  $('#msg').textContent=rows.length?(view==='chart'?(music?'Apple Music · most played':tr('source')):''):view==='world'&&!$('#q').value?tr('type'):tr('none');
  $('#list').replaceChildren(...rows.map(t=>{
    const li=document.createElement('li');li.style.setProperty('--i',Math.min(rows.indexOf(t),12));
    li.innerHTML='<button><span class="n"></span><img alt="" loading="lazy"><span class="m"><b></b><span></span></span></button>';
    li.querySelector('.n').textContent=view==='chart'?t.rank:'♪';li.querySelector('.n').append(Object.assign(document.createElement('small'),{textContent:view==='chart'?t.move:''}));
    li.querySelector('img').src=t.art;li.style.setProperty('--art',`url("${t.art}")`);li.querySelector('b').textContent=t.title;li.querySelector('.m span').textContent=t.artist+(view==='chart'&&t.hits?` · ${t.hits} ${tr('countries')}`:'');
    li.firstChild.onclick=()=>details(t);if(t.preview)li.append(playButton(t));return li;
  }));
  if($('#list').className==='chart'&&rows.length)home(rows);
}
const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
async function details(t){
  const n=++open, song=t.song; extras(t,n);links(t);
  $('#listen').replaceChildren(...(t.preview?[playButton(t)]:[]));
  $('#head').replaceChildren(Object.assign(el('img',''),{src:t.art,alt:''}),el('h2',t.title),el('span',t.artist));
  $('#facts').replaceChildren(...Object.entries({rank:t.rank&&'#'+t.rank,album:song&&t.album,genre:t.genre,date:t.date,price:t.price}).filter(x=>x[1]).flatMap(([k,v])=>[el('dt',tr(k)),el('dd',v)]));
  $('#about').innerHTML=ghost(4);if(song)$('#lyrics').innerHTML=ghost(8);else $('#lyrics').textContent='—';
  if(!$('#info').open)$('#info').showModal();$('#info').scrollTop=0;
  const artist=t.artist.split(/,| & | feat/i)[0].trim(), title=t.title.replace(/\s*[(\[].*?[)\]]/g,'').replace(/ - .*$/,'').trim();
  // ijrochi haqida: Wikipedia
  fetch(`https://${lang}.wikipedia.org/`+'api/rest_v1/page/summary/'+encodeURIComponent(artist)).then(r=>r.ok?r.json():null).catch(()=>null).then(w=>{
    if(n===open)$('#about').textContent=w?.type==='standard'?w.extract:tr('noinfo');
  });
  if(!song)return;
  let text;
  try{const d=await(await fetch('https://lrclib.net/api/search?'+new URLSearchParams({track_name:title,artist_name:artist}))).json();
    const x=d.find(x=>x.plainLyrics||x.syncedLyrics);text=x?.plainLyrics||x?.syncedLyrics?.replace(/\[.*?\]\s*/g,'')}catch{}
  if(!text)try{text=(await(await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`)).json()).lyrics}catch{}
  if(n===open)$('#lyrics').textContent=text||tr('nolyr');
}
$('#close').onclick=()=>$('#info').close();
let view='chart', found=[], shown=[], timer, favs=[];
try{favs=JSON.parse(localStorage.vc_fav)||[]}catch{}
const fromSearch=x=>({id:String(x.trackId),title:x.trackName,artist:x.artistName,art:(x.artworkUrl100||'').replace('100x100','600x600'),genre:x.primaryGenreName,date:x.releaseDate?.slice(0,10),album:x.collectionName,preview:x.previewUrl,song:true});
function jsonp(u){return new Promise((ok,no)=>{const cb='cb'+Date.now()+Math.random().toString(36).slice(2),s=document.createElement('script');
  window[cb]=d=>{s.remove();delete window[cb];ok(d)};s.onerror=()=>{s.remove();no()};s.src=u+'&callback='+cb;document.head.append(s)})}
const find=async term=>(await jsonp('https://itunes.apple.com/search?media=music&entity=song&limit=50&term='+encodeURIComponent(term))).results.map(fromSearch);
$('#q').oninput=()=>{
  if(view!=='world')return draw();
  clearTimeout(timer);if($('#q').value.trim()){ghostList();$('#msg').textContent=tr('wait')}timer=setTimeout(async()=>{const q=$('#q').value.trim();const r=q?await find(q).catch(()=>[]):[];if(q===$('#q').value.trim()){found=r;draw()}},500);
};
const icons={chart:'▥',world:'⌕',fav:'♥',stats:'◔'};
for(const k in icons){
  const b=el('button',icons[k]),sp=el('span',tr(k));sp.dataset.t=k;b.append(sp);if(k===view)b.className='on';
  b.onclick=()=>{view=k;[...$('#views').children].forEach(x=>x.classList.toggle('on',x===b));$('#genre').value='';$('#q').value='';
    $('#tools').hidden=k==='stats';$('#filters').hidden=k==='fav'||k==='world';draw();scrollTo(0,0)};
  $('#views').append(b);
}
function genres(src){
  const cur=$('#genre').value, names=[...new Set(src.map(t=>t.genre).filter(Boolean))].sort();
  $('#genre').replaceChildren(new Option(tr('all'),''),...names.map(x=>new Option(x,x)));$('#genre').value=names.includes(cur)?cur:'';
}
$('#genre').onchange=draw;
function stats(){
  $('#msg').textContent=tr('source');$('#list').className='';
  const block=(title,key)=>{
    const c={};all.forEach(t=>t[key]&&(c[t[key]]=(c[t[key]]||0)+1));
    const top=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,10);
    return[Object.assign(el('li',tr(title)),{className:'head'}),...top.map(([k,v])=>{const li=el('li',`${k}: ${v}`);li.className='stat';li.style.setProperty('--w',v/top[0][1]*100+'%');return li})];
  };
  $('#list').replaceChildren(...block('artists','artist'),...block('genres','genre'));
}
function extras(t,n){
  const mark=()=>$('#fav').textContent=tr(favs.some(x=>x.id===t.id)?'saved':'save');mark();
  $('#fav').onclick=()=>{favs=favs.some(x=>x.id===t.id)?favs.filter(x=>x.id!==t.id):[{...t,rank:0,move:''},...favs];try{localStorage.vc_fav=JSON.stringify(favs)}catch{}mark();if(view==='fav')draw()};
  $('#share').textContent=tr('copy');$('#share').onclick=()=>navigator.clipboard?.writeText(t.artist+' - '+t.title).then(()=>$('#share').textContent=tr('copied'));
  $('#places').textContent='';$('#where').hidden=!t.song;
  $('#where').onclick=async()=>{
    $('#places').innerHTML=ghost(2);
    const codes=Object.keys(COUNTRIES);
    const hits=await Promise.all(codes.map(async c=>{try{const e=(await(await fetch(`https://itunes.apple.com/${c}/rss/topsongs/limit=100/json`)).json()).feed.entry||[];const i=[].concat(e).findIndex(x=>x.id.attributes['im:id']===t.id);return i<0?'':`${tr(c)} #${i+1}`}catch{return''}}));
    if(n===open)$('#places').textContent=hits.filter(Boolean).join(', ')||tr('none');
  };
  $('#more').innerHTML=ghost(4);
  find(t.artist).then(r=>{if(n!==open)return;$('#more').replaceChildren(...r.filter(x=>x.id!==t.id&&x.artist===t.artist).slice(0,8).map(x=>{const li=document.createElement('li'),b=el('button',x.title);b.onclick=()=>details(x);li.append(b);return li}))}).catch(()=>$('#more').replaceChildren());
}
$('#csv').onclick=()=>{
  const text=[['#','Qo‘shiq','Ijrochi','Janr'],...shown.map((t,i)=>[t.rank||i+1,t.title,t.artist,t.genre||''])].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=el('a','');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv'}));a.download='vibefy-charts.csv';a.click();
};

function translate(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(x=>x.textContent=tr(x.dataset.t));
  $('#q').placeholder=tr('type');
}
for(const l of ['en','uz','ru']){
  const b=el('button',l.toUpperCase());if(l===lang)b.className='on';
  b.onclick=()=>{lang=l;mem('lang',l);[...$('#langs').children].forEach(x=>x.classList.toggle('on',x===b));translate();draw()};
  $('#langs').append(b);
}
let theme=mem('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const paint=()=>{document.documentElement.dataset.theme=theme;$('#theme').textContent=theme==='dark'?'☀️':'🌙'};
$('#theme').onclick=()=>{theme=theme==='dark'?'light':'dark';mem('theme',theme);paint()};
paint();translate();
load();

// ---------- 30 soniyalik parcha ----------
const player=new Audio();let playing='';
const sync=()=>{document.querySelectorAll('.pv').forEach(b=>b.classList.toggle('on',b.dataset.src===playing&&!player.paused));
$('#bplay').classList.toggle('on',!player.paused)};
player.onplay=player.onpause=sync;
// parcha tugasa, ro‘yxatdagi keyingisi boshlanadi
let current=null,queue=[];
function start(t){current=t;playing=t.preview;player.src=t.preview;player.play().catch(sync);$('#bar').hidden=false;$('#bimg').src=t.art;$('#bt').textContent=t.title;$('#ba').textContent=t.artist}
function next(){const i=queue.findIndex(x=>x.preview===playing),t=queue[i+1];if(t)start(t);else sync()}
player.onended=next;
player.ontimeupdate=()=>$('#prog').style.width=player.currentTime/player.duration*100+'%';
$('#bnext').onclick=next;
$('#bplay').onclick=()=>player.paused?player.play():player.pause();
$('#bx').onclick=()=>{player.pause();$('#bar').hidden=true};
$('#bimg').onclick=()=>details(current);
function playButton(t){
  const b=el('button',playing===t.preview&&!player.paused?'❚❚':'▶');b.className='pv';b.classList.toggle('on',playing===t.preview&&!player.paused);b.dataset.src=t.preview;b.setAttribute('aria-label','30s: '+t.title);
  b.onclick=()=>{if(playing===t.preview&&!player.paused)return player.pause();queue=shown.filter(x=>x.preview);start(t)};
  return b;
}

async function globalFeed(){
  const lists=await Promise.all(['us','gb','de','fr','br','jp','in','tr','mx','au'].map(async c=>{try{return[].concat((await(await fetch(`https://itunes.apple.com/${c}/rss/topsongs/limit=100/json`)).json()).feed.entry||[])}catch{return[]}}));
  const m={};
  lists.forEach(l=>l.forEach((e,i)=>{const x=m[e.id.attributes['im:id']]??={e,score:0,hits:0};x.score+=100-i;x.hits++}));
  const top=Object.values(m).sort((a,b)=>b.score-a.score).slice(0,100);
  if(!top.length)throw Error();
  return{entry:top.map(x=>({...x.e,hits:x.hits}))};
}
// to‘liq qo‘shiq rasmiy xizmatlarda
function links(t){
  const q=encodeURIComponent(t.artist+' '+t.title);
  $('#out').replaceChildren(el('span',tr('open')),...[['YouTube','https://www.youtube.com/results?search_query='],['Spotify','https://open.spotify.com/search/'],['Apple Music',`https://music.apple.com/search?term=`]].map(([name,u])=>Object.assign(el('a',name),{href:u+q,target:'_blank',rel:'noopener'})));
}
$('#dice').onclick=()=>{const t=shown[Math.random()*shown.length|0];if(!t)return;details(t);if(t.preview){queue=shown.filter(x=>x.preview);start(t)}};

// ---------- bosh sahifa bloklari ----------
const node=(cls,...kids)=>{const d=el('div','');d.className=cls;d.append(...kids);return d};
const pic=t=>Object.assign(el('img',''),{src:t.art,alt:t.title,loading:'lazy'});
function rail(title,cls,items){
  const track=node('track '+cls,...items), arrow=(txt,d)=>{const b=el('button',txt);b.className='arrow';b.setAttribute('aria-label',d<0?'Previous':'Next');b.onclick=()=>track.scrollBy({left:d*track.clientWidth*.8,behavior:'smooth'});return b};
  return node('rail',node('railhead',el('h3',title),arrow('‹',-1),arrow('›',1)),track);
}
function home(rows){
  const t=rows[0], info=el('button',tr('info'));info.className='ghostbtn';info.onclick=()=>details(t);
  const acts=node('acts',info);
  if(t.preview){const b=el('button',tr('play'));b.className='playbig';b.onclick=()=>{queue=shown.filter(x=>x.preview);start(t)};acts.prepend(b)}
  const hero=node('hero',node('herotext',el('span',tr('now')),el('h1',t.title),el('p',t.artist),acts),pic(t));
  hero.style.setProperty('--art',`url("${t.art}")`);
  const top=rows.slice(0,10).map((x,i)=>{
    const b=el('button','');b.className='open';b.append(pic(x),el('b',x.title),el('small',x.artist));b.onclick=()=>details(x);
    const num=el('span',i+1);num.className='big';const c=node('poster',num,b);if(x.preview)c.append(playButton(x));return c;
  });
  const count={};rows.forEach(x=>{const a=x.artist.split(/,| & | feat/i)[0].trim();(count[a]??={n:0,x}).n++});
  const stars=Object.entries(count).sort((a,b)=>b[1].n-a[1].n).slice(0,14).map(([name,v])=>{
    const b=el('button','');b.className='star';b.append(pic(v.x),el('b',name));b.onclick=()=>{$('#q').value=name;draw()};return b;
  });
  const moods=[...new Set(rows.map(x=>x.genre).filter(Boolean))].slice(0,8).map((g,i)=>{
    const b=el('button',g);b.className='mood';b.style.setProperty('--h',(265+i*47)%360);b.onclick=()=>{$('#genre').value=g;draw()};return b;
  });
  $('#home').replaceChildren(hero,rail(tr('top'),'posters',top),rail(tr('stars'),'stars',stars),rail(tr('moods'),'moods',moods),el('h3',tr('full')));
}
