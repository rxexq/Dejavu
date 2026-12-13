{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s*\((anime)\)\s*$/,'').trim();
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const safeImg=u=>typeof u==='string'&&/^https:\/\/(image\.tmdb\.org|s4\.anilist\.co|covers\.openlibrary\.org)\//.test(u)?u:'';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const ICON={
 film:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/></svg>',
 serie:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M9 2l3 4 3-4"/></svg>',
 manga:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6c-2-2-5-2.5-9-2v15c4-.5 7 0 9 2 2-2 5-2.5 9-2V4c-4-.5-7 0-9 2z"/><path d="M12 6v15"/></svg>',
 livre:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M19 19v2H6"/></svg>',
 anime:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8"/><path d="M12 8.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/></svg>',
 webtoon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M9 6h6v4H9zM9 13h6v4H9z"/></svg>',
 spectacle:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 4h18v3a4 4 0 0 1-4 4"/><path d="M3 4v3a4 4 0 0 0 4 4"/><path d="M7 11v9M17 11v9M3 20h18"/><circle cx="12" cy="15" r="2"/></svg>'};
const TNAME={film:'Film',serie:'Série',livre:'Livre',manga:'Manga',anime:'Animé',webtoon:'Webtoon',spectacle:'Spectacle'};
const NEEDKEY=t=>t==='film'||t==='serie';
const SORTES=['Théâtre','Concert','Humour','Comédie musicale','Danse','Opéra','Cirque','Autre'];
const READ=t=>t==='livre'||t==='manga'||t==='webtoon';
const statsFor=t=>t==='film'?['fait','avoir','interesse','abandon']:t==='spectacle'?['fait','avoir','interesse']:['fait','encours','avoir','interesse','abandon'];
/* statuts sans progression : rien vu ou lu pour l'instant */
const NOPROG=s=>s==='avoir'||s==='interesse';
const sLabel=(s,t)=>({fait:READ(t)?'Lu':(t==='serie'?'Vue':'Vu'),encours:'En cours',avoir:READ(t)?'À lire':'À voir',interesse:'Intéressant',abandon:'Abandonné'})[s]||'';
const fmtDate=d=>{if(!d)return'';const[y,m,j]=d.split('-').map(Number);if(!y)return'';return new Date(y,(m||1)-1,j||1).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})};
const emoOf=c=>c.emoji||EMO[c.type+'|'+c.titre]||EMO[c.titre]||'';
const key=(t,ti)=>t+'|'+norm(ti);
/* une même œuvre écrite autrement (Spy×Family / Spy x Family, ponctuation, « (anime) ») garde la même clé */
const loose=s=>norm(s).replace(/×/g,'x').replace(/&/g,'et').replace(/[^a-z0-9]+/g,'');
const wtype=(t,ti)=>t==='serie'&&/\(anime\)\s*$/i.test(ti||'')?'anime':t;
const wkey=(t,ti)=>wtype(t,ti)+'|'+loose(ti);
const xid=e=>e&&e.src&&e.id!=null?e.src+':'+(e.kind||'')+':'+e.id:'';

/* ---------- stockage ---------- */
/* profils : MLO garde les clés d'origine (aucune migration), PPI a les siennes */
const PROFILS=['MLO','PPI'];
let profil=ls.get('dv-profil','MLO');if(!PROFILS.includes(profil))profil='MLO';
const pkp=(p,k)=>p==='MLO'?k:k+'-'+p;
const pk=k=>pkp(profil,k);
const IKEY=()=>pk('dejavu-items');
/* types d'œuvres gérés (clé dv-types ; l'ancien réglage des suggestions dv-scat n'est plus utilisé, pour ne rien cacher par surprise) : chaque profil peut en décocher (ex. pas de webtoons) ; ils disparaissent alors de toute l'appli
   pour ce profil (onglets, compteurs, ajout, suggestions, nouveautés, stats, à deux). Les titres restent enregistrés. Réglage synchronisé. */
const SCATS=[['film','Films'],['serie','Séries'],['livre','Livres'],['manga','Mangas'],['anime','Animés'],['webtoon','Webtoons'],['spectacle','Spectacles']];
const catsOk=c=>c&&typeof c==='object'&&Array.isArray(c.off)?{off:c.off.filter(t=>SCATS.some(x=>x[0]===t)),t:+c.t||0}:null;
let scat=catsOk(ls.get(pk('dv-types'),null))||{off:[],t:0};
const catOff=t=>scat.off.includes(t);
const tOn=i=>!catOff(i.type);
const firstOn=()=>(SCATS.find(x=>!catOff(x[0]))||['film'])[0];
let items=ls.get(IKEY(),[]);if(!Array.isArray(items))items=[];
/* synchro : chaque titre modifié reçoit l'heure de sa modification (sy), chaque titre supprimé laisse une trace (dv-del) */
const sig=it=>{const{sy,...r}=it;return JSON.stringify(r)};
let snap=new Map();
function takeSnap(){snap=new Map(items.map(x=>[x.id,sig(x)]))}
takeSnap();
function stamp(auto){
  const now=Date.now(),seen=new Set();let ch=false;
  items=items.map(it=>{seen.add(it.id);const s=sig(it);if(snap.get(it.id)===s)return it;snap.set(it.id,s);ch=true;return auto?it:{...it,sy:now}});
  const dl=ls.get(pk('dv-del'),{});let dch=false;
  for(const id of [...snap.keys()])if(!seen.has(id)){dl[id]=now;snap.delete(id);dch=true}
  if(dch)ls.set(pk('dv-del'),dl);
  return ch||dch;
}
/* auto : changement fait par le site lui-même (affiches), qui ne doit pas l'emporter sur une modification faite à la main */
function persist(auto){const ch=stamp(auto);if(!ls.set(IKEY(),items))toast('Impossible d\'enregistrer : la mémoire du navigateur est pleine.');ls.set('dv-lastsave',Date.now());if(ch)syncSoon()}
function put(it){const i=items.findIndex(x=>x.id===it.id);if(i>=0)items[i]=it;else items.push(it);persist();render()}
function del(id){items=items.filter(x=>x.id!==id);persist();render()}
function clean(o){const r={};for(const[k,v]of Object.entries(o))if(v!==''&&v!=null)r[k]=v;return r}

/* ---------- sources d'images ---------- */
const CFG=window.DV_CONFIG||{};
const tmdbKey=()=>ls.get('dv-tmdb','')||CFG.tmdbKey||'';
const TIMG='https://image.tmdb.org/t/p/w342';
async function tmdb(path,params={}){
  const k=tmdbKey();if(!k)throw new Error('nokey');
  const u=new URL('https://api.themoviedb.org/3'+path);u.searchParams.set('api_key',k);u.searchParams.set('language','fr-FR');
  for(const[a,b]of Object.entries(params))u.searchParams.set(a,b);
  const r=await fetch(u);if(!r.ok)throw new Error('tmdb '+r.status);return r.json();
}
const AFIELDS='id title{romaji english} coverImage{large} averageScore volumes chapters countryOfOrigin status startDate{year} staff(perPage:2,sort:RELEVANCE){nodes{name{full}}}';
async function anilist(query,variables){
  const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query,variables})});
  if(!r.ok)throw new Error('anilist '+r.status);return (await r.json()).data;
}
/* note du public sur 10 : TMDB l'est déjà, AniList est sur 100 ; rien si trop peu de votes */
const tmVote=m=>m&&m.vote_count>=5&&m.vote_average?Math.round(m.vote_average*10)/10:null;
const aniVote=m=>m&&m.averageScore?m.averageScore/10:null;
/* animé japonais sur TMDB (genre Animation + japonais) : on le laisse à l'onglet Animés (AniList) */
const tmAnime=m=>(m.genre_ids||[]).includes(16)&&(m.original_language==='ja'||(m.origin_country||[]).includes('JP'));
const fromTmdb=(m,kind)=>({vote:tmVote(m),type:kind==='tv'?'serie':'film',titre:kind==='tv'?m.name:m.title,annee:String((kind==='tv'?m.first_air_date:m.release_date)||'').slice(0,4),poster:m.poster_path?TIMG+m.poster_path:'',ext:{src:'tmdb',kind,id:m.id},...(Array.isArray(m.genre_ids)?{gid:m.genre_ids}:{})});
const ANFIELDS='id title{romaji english} coverImage{large} averageScore episodes status startDate{year} studios(isMain:true){nodes{name}}';
const fromAniA=m=>({vote:aniVote(m),type:'anime',titre:m.title.english||m.title.romaji,annee:m.startDate&&m.startDate.year?String(m.startDate.year):'',auteur:(m.studios&&m.studios.nodes||[]).map(n=>n.name).slice(0,2).join(', '),poster:m.coverImage&&m.coverImage.large||'',episodes:m.episodes||null,ext:{src:'anilist',id:m.id}});
const fromAni=m=>({vote:aniVote(m),type:'manga',titre:m.title.english||m.title.romaji,titre2:m.title.romaji||'',annee:m.startDate&&m.startDate.year?String(m.startDate.year):'',auteur:(m.staff&&m.staff.nodes||[]).map(n=>n.name.full).join(', '),poster:m.coverImage&&m.coverImage.large||'',tomes:m.status==='FINISHED'&&m.volumes?m.volumes:null,ext:{src:'anilist',id:m.id}});
/* webtoons : AniList les range avec les mangas, souvent venus de Corée (manhwa) ou de Chine (manhua) */
const fromAniW=m=>({...fromAni(m),type:'webtoon',tomes:null,chapitres:m.chapters||null});
const fromAniAny=m=>m.countryOfOrigin&&m.countryOfOrigin!=='JP'?fromAniW(m):fromAni(m);
async function search(type,q){
  if(type==='film'){const d=await tmdb('/search/movie',{query:q,include_adult:'false'});return d.results.slice(0,8).map(m=>fromTmdb(m,'movie'))}
  if(type==='serie'){const d=await tmdb('/search/tv',{query:q,include_adult:'false'});return d.results.slice(0,8).map(m=>fromTmdb(m,'tv'))}
  if(type==='spectacle')return [];
  if(type==='anime'){const d=await anilist(`query($s:String){Page(perPage:8){media(search:$s,type:ANIME,sort:SEARCH_MATCH){${ANFIELDS}}}}`,{s:q});return d.Page.media.map(fromAniA)}
  if(type==='webtoon'){const d=await anilist(`query($s:String){Page(perPage:8){media(search:$s,type:MANGA,sort:SEARCH_MATCH){${AFIELDS}}}}`,{s:q});
    const l=d.Page.media,w=m=>m.countryOfOrigin==='JP'?1:0;return l.map((m,i)=>[m,i]).sort((a,b)=>w(a[0])-w(b[0])||a[1]-b[1]).map(x=>fromAniW(x[0]))}
  if(type==='manga'){const d=await anilist(`query($s:String){Page(perPage:8){media(search:$s,type:MANGA,sort:SEARCH_MATCH){${AFIELDS}}}}`,{s:q});return d.Page.media.map(fromAni)}
  const u=new URL('https://openlibrary.org/search.json');u.searchParams.set('q',q);u.searchParams.set('limit','8');u.searchParams.set('fields','key,title,author_name,first_publish_year,cover_i');
  const r=await fetch(u);if(!r.ok)throw new Error('ol');const d=await r.json();
  return d.docs.map(b=>({type:'livre',titre:b.title,auteur:(b.author_name||[])[0]||'',annee:b.first_publish_year?String(b.first_publish_year):'',poster:b.cover_i?`https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`:'',ext:{src:'ol',id:b.key}}));
}
async function details(r){
  try{
    if(r.ext&&r.ext.src==='tmdb'&&r.ext.kind==='tv'){const d=await tmdb('/tv/'+r.ext.id);return {auteur:(d.created_by||[]).map(x=>x.name).join(', '),nbSaisons:d.number_of_seasons||null}}
    if(r.ext&&r.ext.src==='tmdb'){const d=await tmdb('/movie/'+r.ext.id+'/credits');return {auteur:(d.crew||[]).filter(x=>x.job==='Director').map(x=>x.name).slice(0,2).join(', ')}}
  }catch(e){}
  return {};
}
let pcache=ls.get('dv-pc',{});
async function best(type,titre,annee){
  const k=key(type,titre)+'|'+(annee||'');if(k in pcache)return pcache[k];
  let res=null;
  try{const q=titre.replace(/\s*\(anime\)\s*$/i,'');const l=await search(type==='serie'&&/\(anime\)/i.test(titre)?'serie':type,q);
    res=(annee&&l.find(x=>x.annee===String(annee)))||l.find(x=>x.poster)||l[0]||null;
    if(res)res={poster:res.poster,ext:res.ext,vote:res.vote||null,tomes:res.tomes||null,episodes:res.episodes||null,chapitres:res.chapitres||null,...(res.gid?{gid:res.gid}:{})};
  }catch(e){if(String(e.message)==='nokey')return null;return null}
  pcache[k]=res;ls.set('dv-pc',pcache);return res;
}

try{localStorage.removeItem('dv-wp')}catch(e){}
/* ---------- synopsis : chargé seulement quand on l'ouvre ---------- */
/* TMDB en français (sinon anglais), AniList (souvent en anglais), Open Library (livres) */
let sync=ls.get('dv-syn2',{});if(!sync||typeof sync!=='object')sync={};
try{localStorage.removeItem('dv-syn')}catch(e){}
const synOk=ext=>!!(ext&&ext.id!=null&&(ext.src==='tmdb'||ext.src==='anilist'||(ext.src==='ol'&&/^\/works\/OL\d+W$/.test(String(ext.id)))));
const plain=h=>{const d=document.createElement('div');d.innerHTML=String(h||'').replace(/<br\s*\/?>/gi,'\n');return (d.textContent||'').replace(/\n{3,}/g,'\n\n').trim()};
/* traduction automatique anglais → français, sans clé : traducteur intégré au navigateur s'il existe, sinon Google, sinon MyMemory */
function chunks(t,max){const out=[];let cur='';for(const p of t.replace(/([.!?…])\s+/g,'$1\u0001').split(/\u0001|\n+/)){if(!p)continue;if((cur+' '+p).length>max&&cur){out.push(cur);cur=''}
  if(p.length>max){for(let k=0;k<p.length;k+=max)out.push(p.slice(k,k+max))}else cur=cur?cur+' '+p:p}if(cur)out.push(cur);return out}
async function toFr(t){
  const paras=t.split(/\n+/).filter(Boolean);
  /* le traducteur intégré peut ne jamais répondre : 4 s maximum */
  const lim=(pr,ms)=>Promise.race([pr,new Promise((_,no)=>setTimeout(()=>no(new Error('lent')),ms))]);
  try{if(self.Translator&&(await lim(Translator.availability({sourceLanguage:'en',targetLanguage:'fr'}),2000))==='available'){const tr=await lim(Translator.create({sourceLanguage:'en',targetLanguage:'fr'}),4000);const o=[];for(const p of paras)o.push(await lim(tr.translate(p),4000));const t2=o.join('\n').trim();if(t2)return t2}}catch(e){}
  try{const o=[];for(const p of paras){const part=[];for(const c of chunks(p,1500)){const u=new URL('https://translate.googleapis.com/translate_a/single');u.search=new URLSearchParams({client:'gtx',sl:'en',tl:'fr',dt:'t',q:c});
      const r=await fetch(u);if(!r.ok)throw 0;const d=await r.json();part.push(d[0].map(x=>x[0]).join(''))}o.push(part.join(' '))}
    const t2=o.join('\n').trim();if(t2)return t2}catch(e){}
  const o=[];for(const p of paras){const part=[];for(const c of chunks(p,450)){const u=new URL('https://api.mymemory.translated.net/get');u.search=new URLSearchParams({q:c,langpair:'en|fr'});
    const r=await fetch(u);if(!r.ok)throw new Error('tr');const d=await r.json();const x=d&&d.responseData&&d.responseData.translatedText;
    if(d.responseStatus!=200||!x||/MYMEMORY WARNING/i.test(x))throw new Error('tr');part.push(plain(x))}o.push(part.join(' '))}
  return o.join('\n').trim();
}
/* animés : TMDB a presque toujours le résumé en français ; on retrouve l'animé par son titre et son année */
async function animeFrTmdb(m){
  if(!tmdbKey()||!m)return '';
  const movie=m.format==='MOVIE',titles=[m.title&&m.title.english,m.title&&m.title.romaji].filter(Boolean),y=m.startDate&&m.startDate.year;
  for(const q of titles){for(const withY of y?[true,false]:[false]){
    const d=await tmdb(movie?'/search/movie':'/search/tv',{query:q,...(withY?{[movie?'year':'first_air_date_year']:String(y)}:{})});
    const r=(d.results||[]).find(x=>(x.genre_ids||[]).includes(16)&&x.original_language==='ja'&&x.overview);if(r)return r.overview;}}
  return '';
}
const trTried=new Set();
async function synopsis(ext){
  const k=xid(ext);let c=sync[k];
  if(!c){
    let t='',en=false;
    if(ext.src==='tmdb'){const path=`/${ext.kind==='tv'?'tv':'movie'}/${ext.id}`;t=(await tmdb(path)).overview||'';if(!t){t=(await tmdb(path,{language:'en-US'})).overview||'';en=!!t}}
    else if(ext.src==='anilist'){const d=await anilist('query($id:Int){Media(id:$id){type format title{english romaji} startDate{year} description(asHtml:false)}}',{id:ext.id});const m=d.Media;
      if(m&&m.type==='ANIME'){try{t=await animeFrTmdb(m)}catch(e){}}
      if(!t){t=plain(m&&m.description).replace(/\(Source:[^)]*\)\s*$/i,'').replace(/\n*Note:[\s\S]*$/i,'').trim();en=!!t}}
    else{const r=await fetch('https://openlibrary.org'+ext.id+'.json');if(!r.ok)throw new Error('ol');const d=await r.json();t=String(typeof d.description==='object'?d.description&&d.description.value||'':d.description||'').replace(/\r/g,'').split(/\n-{3,}|\n\(\[source\]/)[0].trim();en=!!t}
    c={t,en};
  }
  /* texte étranger : on tente la traduction (une fois par visite si elle échoue) */
  if(c.en&&c.t&&!trTried.has(k)){trTried.add(k);try{const fr=await toFr(c.t);if(fr&&fr!==c.t)c={t:fr,tr:1}}catch(e){}}
  sync[k]=c;const ks=Object.keys(sync);if(ks.length>200)delete sync[ks[0]];ls.set('dv-syn2',sync);return c;
}
function synBox(ext){return synOk(ext)?`<details class="syn" data-k="${esc(xid(ext))}"><summary>Synopsis</summary><div class="synt"></div></details>`:''}
/* ext des boîtes ouvertes, retrouvé par sa clé */
const synExt=new Map();
function setSyn(el,ext){synExt.set(xid(ext),ext);el.innerHTML=synBox(ext)}
document.addEventListener('toggle',async e=>{
  const d=e.target;if(!d.matches||!d.matches('details.syn')||!d.open)return;
  const box=d.querySelector('.synt');if(box.dataset.done)return;const ext=synExt.get(d.dataset.k);if(!ext)return;
  box.textContent='Chargement…';
  try{const r=await synopsis(ext);box.dataset.done=1;
    box.innerHTML=r.t?`${r.en?'<small class="hint">Traduction indisponible pour le moment, voici le résumé en anglais.</small>':''}<p>${esc(r.t).replace(/\n+/g,'</p><p>')}</p>${r.tr?'<small class="hint">Traduit automatiquement de l\'anglais.</small>':''}`:'<small class="hint">Pas de synopsis disponible.</small>'}
  catch(e){box.innerHTML=`<small class="hint">${String(e.message)==='nokey'?'Ajoute ta clé TMDB dans les réglages pour lire les synopsis des films et séries.':'Synopsis indisponible pour le moment. Vérifie ta connexion.'}</small>`}
},true);

/* ---------- liste ---------- */
let fType='tout',fStat='tous',q='',tri='recent',fGenre='',fNote='';
/* genres : ceux trouvés sur TMDB / AniList, ou le genre choisi pour un spectacle */
const genresOf=i=>i.type==='spectacle'?(i.sorte?[i.sorte]:[]):(i.inf&&Array.isArray(i.inf.g)?i.inf.g:[]);
const noteOk=i=>!fNote||(fNote==='0'?!i.note:(i.note||0)>=+fNote);
const added=i=>i.cree||i.maj||0;
function view(){
  const nq=norm(q);
  let v=items.filter(i=>i.statut!=='ignore'&&tOn(i)&&(fType==='tout'||i.type===fType)&&(fStat==='tous'||i.statut===fStat)&&(!fGenre||genresOf(i).includes(fGenre))&&noteOk(i)&&(!nq||norm(i.titre).includes(nq)||norm(i.auteur).includes(nq)||norm(i.lieu).includes(nq)||norm(i.commentaire).includes(nq)));
  const az=(a,b)=>norm(a.titre).localeCompare(norm(b.titre),'fr');
  if(tri==='titre')v.sort(az);
  else if(tri==='note')v.sort((a,b)=>(b.note||0)-(a.note||0)||az(a,b));
  else if(tri==='notebas')v.sort((a,b)=>(a.note?0:1)-(b.note?0:1)||(a.note||0)-(b.note||0)||az(a,b));
  else if(tri==='ajout')v.sort((a,b)=>added(b)-added(a)||az(a,b));
  else if(tri==='annee')v.sort((a,b)=>String(b.annee||'').localeCompare(String(a.annee||''))||az(a,b));
  else v.sort((a,b)=>(a.statut==='encours'?0:1)-(b.statut==='encours'?0:1)||(b.date||'').localeCompare(a.date||'')||(b.maj||0)-(a.maj||0));
  return v;
}
let shown=60;
/* onglets, formulaire d'ajout et ajout en lot : seulement les types cochés pour ce profil */
function paintTypes(){
  if(fType!=='tout'&&catOff(fType)){fType='tout';fGenre=''}
  document.querySelectorAll('.tabs button').forEach(b=>{b.hidden=b.dataset.t!=='tout'&&catOff(b.dataset.t);b.setAttribute('aria-pressed',b.dataset.t===fType)});
  for(const sel of ['#ftype','#btype'])$(sel).querySelectorAll('button').forEach(b=>{b.hidden=catOff(b.dataset.v)});
}
function render(){
  paintNew();
  const c=t=>items.filter(i=>i.type===t&&i.statut==='fait').length;
  $('#stats').innerHTML=`<span class="stat stgo">Mes stats ›</span>`+SCATS.filter(([t])=>!catOff(t)).map(([t,n])=>`<span class="stat"><b>${c(t)}</b>${n.toLowerCase()}</span>`).join('');
  paintTypes();
  paintGenres();
  const v=view();
  if(!items.filter(i=>i.statut!=='ignore'&&tOn(i)).length){$('#list').innerHTML=`<div class="empty"><b>Ta liste est vide</b>Touche « Suggestions » dans le menu : je te propose des titres, tu dis si tu les as vus et tu les notes. Ou ajoute un titre avec « Ajouter ».</div>`;return}
  if(!v.length){$('#list').innerHTML=`<div class="empty"><b>Rien ici</b>Aucun titre ne correspond à ta recherche ou à tes filtres.${fGenre||fNote?'<br><button type="button" class="lnk" id="nofilt">Enlever le genre et la note</button>':''}</div>`;return}
  $('#list').innerHTML=v.slice(0,shown).map(i=>{
    const meta=(i.type==='spectacle'?[i.sorte||TNAME.spectacle,i.auteur,i.lieu]:[TNAME[i.type],i.auteur,i.annee]).filter(Boolean).map(esc).join(' · ');
    const st=`<span class="pill ${esc(i.statut)}">${esc(sLabel(i.statut,i.type))}</span>`;
    const stars=i.note?`<span class="stars" aria-label="${+i.note} sur 5">${'★'.repeat(i.note)}${'☆'.repeat(5-i.note)}</span>`:'';
    const d=i.date?`<span>${esc(fmtDate(i.date))}</span>`:'';
    const ep=i.type==='serie'&&i.statut==='encours'?`<div class="ep"><span>Saison ${esc(i.saison||1)}${i.nbSaisons?'/'+esc(i.nbSaisons):''} · Épisode ${esc(i.episode||0)}</span><button data-ep="${esc(i.id)}">+1 épisode</button><button data-sa="${esc(i.id)}">Saison suivante</button></div>`:'';
    const tm=i.type==='manga'&&!NOPROG(i.statut)&&(i.tome||i.statut==='encours')?`<div class="ep"><span>Tome ${esc(i.tome||0)}${i.tomes?` / ${esc(i.tomes)}`:''}</span>${i.statut!=='encours'?'':`<button data-tm="${esc(i.id)}">+1 tome</button>`}</div>`:'';
    const ch=i.type==='webtoon'&&!NOPROG(i.statut)&&(i.chapitre||i.statut==='encours')?`<div class="ep"><span>Chapitre ${esc(i.chapitre||0)}${i.chapitres?` / ${esc(i.chapitres)}`:''}</span>${i.statut!=='encours'?'':`<button data-ch="${esc(i.id)}">+1 chapitre</button>`}</div>`:'';
    const atot=i.episodes||(i.ext&&anc[i.ext.id]&&anc[i.ext.id].ep)||0;
    const ae=i.type==='anime'&&i.statut==='encours'?`<div class="ep"><span>Épisode ${esc(i.episode||0)}${atot?' / '+esc(atot):''}</span><button data-ae="${esc(i.id)}">+1 épisode</button></div>`:'';
    const img=safeImg(i.poster);const em=emoOf(i);
    return `<article class="tk"><div class="stub ${esc(i.type)}">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:em?`<span class="em">${esc(em)}</span>`:ICON[i.type]||ICON.film}</div><div><button class="body" data-id="${esc(i.id)}"><p class="t">${esc(i.titre)}</p><div class="m">${meta}${st}${stars}${d}</div>${i.commentaire?`<div class="cm">${esc(i.commentaire)}</div>`:''}</button>${ep||tm||ae||ch?`<div style="padding:0 14px 12px 18px">${ep}${tm}${ae}${ch}</div>`:''}</div></article>`;
  }).join('')+(v.length>shown?`<button class="iab" id="more">Afficher la suite (${v.length-shown})</button>`:'');
}

/* menu des genres : ceux présents dans l'onglet choisi, les plus fréquents d'abord */
function paintGenres(){
  const cnt=new Map();for(const i of items)if(i.statut!=='ignore'&&tOn(i)&&(fType==='tout'||i.type===fType))for(const g of genresOf(i))cnt.set(g,(cnt.get(g)||0)+1);
  if(fGenre&&!cnt.has(fGenre))cnt.set(fGenre,0);
  const l=[...cnt].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
  const h='<option value="">Tous les genres</option>'+l.map(([g,n])=>`<option value="${esc(g)}"${g===fGenre?' selected':''}>${esc(g)} (${n})</option>`).join('');
  const el=$('#genre');if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}
  el.disabled=!l.length;
}

/* compléter les affiches manquantes en arrière-plan */
let filling=false;
async function fillPosters(){
  if(filling)return;filling=true;
  for(const it of [...items]){
    if(it.poster||it.pTried||it.statut==='ignore'||it.type==='spectacle')continue;
    if(NEEDKEY(it.type)&&!tmdbKey())continue;
    const r=await best(it.type,it.titre,it.annee);
    const cur=items.find(x=>x.id===it.id);if(!cur)continue;
    const upd={...cur,pTried:1};if(r&&r.poster){upd.poster=r.poster;upd.ext=r.ext;if(cur.type==='manga'&&!cur.tomes&&r.tomes)upd.tomes=r.tomes;if(cur.type==='anime'&&!cur.episodes&&r.episodes)upd.episodes=r.episodes;if(cur.type==='webtoon'&&!cur.chapitres&&r.chapitres)upd.chapitres=r.chapitres}
    const i=items.findIndex(x=>x.id===it.id);items[i]=upd;persist(true);render();
    await new Promise(r=>setTimeout(r,350));
  }
  filling=false;checkNew(false);fillInfo();
}
/* genres, durée et nombre d'épisodes (pour le tri, les filtres et les stats), une fois par titre */
const GFR={'Adventure':'Aventure','Comedy':'Comédie','Drama':'Drame','Fantasy':'Fantastique','Horror':'Horreur','Mahou Shoujo':'Magical girl','Music':'Musique','Mystery':'Mystère','Psychological':'Psychologique','Sci-Fi':'Science-fiction','Science-Fiction':'Science-fiction','Slice of Life':'Tranche de vie','Sports':'Sport','Supernatural':'Surnaturel','Kids':'Enfants','Familial':'Famille','Action & Adventure':'Action & Aventure','War & Politics':'Guerre & Politique','Sci-Fi & Fantasy':'Science-fiction & Fantastique'};
const frG=l=>[...new Set((l||[]).flatMap(g=>String(GFR[g]||g).split(/\s*&\s*/)).map(g=>GFR[g]||g).filter(g=>g&&g!=='Hentai'))];
const infOk=i=>(i.ext&&(i.ext.src==='tmdb'||i.ext.src==='anilist')&&!i.inf&&!i.iTried&&i.statut!=='ignore');
let infBusy=false;
async function fillInfo(){
  if(infBusy)return;infBusy=true;
  const setInf=(id,inf)=>{const i=items.findIndex(x=>x.id===id);if(i<0)return;items[i]={...items[i],iTried:1,...(inf?{inf}:{})}};
  try{
    /* AniList : par paquets de 50 */
    const al=items.filter(i=>infOk(i)&&i.ext.src==='anilist');
    for(let k=0;k<al.length;k+=50){const part=al.slice(k,k+50),ids=[...new Set(part.map(i=>i.ext.id))];
      try{const d=await anilist(`query($ids:[Int]){Page(perPage:50){media(id_in:$ids){id genres duration episodes}}}`,{ids});
        const by=new Map(d.Page.media.map(m=>[m.id,m]));
        for(const it of part){const m=by.get(it.ext.id);setInf(it.id,m?clean({g:frG(m.genres),d:m.duration||null,n:m.episodes||null}):null)}
        persist(true);render();
      }catch(e){break}
      await new Promise(r=>setTimeout(r,800));
    }
    /* TMDB : un titre à la fois */
    if(tmdbKey())for(const it of items.filter(i=>infOk(i)&&i.ext.src==='tmdb')){
      try{const tv=it.ext.kind==='tv',d=await tmdb((tv?'/tv/':'/movie/')+it.ext.id);
        setInf(it.id,clean(tv?{g:frG((d.genres||[]).map(x=>x.name)),d:(d.episode_run_time||[])[0]||null,n:d.number_of_episodes||null,s:(d.seasons||[]).filter(x=>x.season_number>0).map(x=>x.episode_count||0)}
          :{g:frG((d.genres||[]).map(x=>x.name)),d:d.runtime||null}));
        persist(true);render();
      }catch(e){if(String(e.message)!=='tmdb 404')break;setInf(it.id,null);persist(true)}
      await new Promise(r=>setTimeout(r,250));
    }
  }finally{infBusy=false}
}

/* ---------- toast ---------- */
let tt=null,undoFn=null;
function toast(msg,undo){$('#tmsg').textContent=msg;undoFn=undo||null;$('#tundo').classList.toggle('hide',!undo);$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),undo?6000:2600)}
$('#tundo').addEventListener('click',()=>{$('#toast').classList.remove('on');if(undoFn)undoFn()});
function seg(el,opts,cur,cb){el.innerHTML=opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${v===cur}">${l}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)}}
function close(){document.querySelectorAll('.ov').forEach(o=>o.classList.remove('on'))}
document.querySelectorAll('.ov').forEach(o=>o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-close]'))close()}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});

/* ---------- formulaire ---------- */
let cur=null,ed=null,pick=null;
function setRate(n){cur.note=n;$('#frate').innerHTML=[1,2,3,4,5].map(k=>`<button type="button" data-k="${k}" class="${k<=n?'on':''}" aria-label="${k} étoile${k>1?'s':''}">★</button>`).join('')}
$('#frate').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setRate(+b.dataset.k===cur.note?0:+b.dataset.k)});
function paintForm(){
  const t=cur.type;
  $('#ftype').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===t));
  $('#lauteur').textContent=t==='manga'?'Mangaka':t==='livre'||t==='webtoon'?'Auteur·ice':t==='anime'?'Studio':t==='spectacle'?'Artiste, troupe':(t==='serie'?'Créateur·ice':'Réalisateur·ice');
  const sp=t==='spectacle';$('#lan').classList.toggle('hide',sp);$('#llieu').classList.toggle('hide',!sp);$('#fsortew').classList.toggle('hide',!sp);
  $('#ftit').placeholder=sp?'Nom du spectacle':'Tape un titre, je le cherche';
  if(sp)seg($('#fsorte'),SORTES.map(x=>[x,x]),cur.sorte||'',v=>{cur.sorte=v});
  $('#fani').classList.toggle('hide',!(t==='anime'&&!NOPROG(cur.statut)));
  if(!statsFor(t).includes(cur.statut))cur.statut='fait';
  seg($('#fstat'),statsFor(t).map(s=>[s,sLabel(s,t)]),cur.statut,v=>{cur.statut=v;if(v==='fait'&&!$('#fdate').value)$('#fdate').value=today();paintForm()});
  $('#fep').classList.toggle('hide',!(t==='serie'&&!NOPROG(cur.statut)));
  $('#ftome').classList.toggle('hide',t!=='manga'||cur.statut==='interesse');
  $('#fchap').classList.toggle('hide',t!=='webtoon'||cur.statut==='interesse');
  $('#fint').classList.toggle('hide',cur.statut!=='interesse');
  $('#ldate').textContent=cur.statut==='encours'?'Commencé le':cur.statut==='interesse'?'Noté le':sp&&cur.statut==='avoir'?'Date du spectacle':(READ(t)?'Lu le':'Vu le');
  dupCheck();
}
function dupCheck(){const n=norm($('#ftit').value);const d=n&&items.find(i=>i.id!==cur.id&&i.type===cur.type&&norm(i.titre)===n&&i.statut!=='ignore');$('#dup').textContent=d?'Ce titre est déjà dans ta liste.':''}
let st=null,sq=0;
$('#ftit').addEventListener('input',()=>{
  dupCheck();pick=null;clearTimeout(st);const v=$('#ftit').value.trim();
  if(ed||v.length<2||cur.type==='spectacle'){$('#fres').innerHTML='';return}
  st=setTimeout(async()=>{
    const my=++sq;
    if(NEEDKEY(cur.type)&&!tmdbKey()){$('#fres').innerHTML='<p class="hint">Ajoute ta clé TMDB dans les réglages pour chercher les films et séries.</p>';return}
    try{const l=await search(cur.type,v);if(my!==sq)return;window._res=l;
      $('#fres').innerHTML=l.map((r,ix)=>{const img=safeImg(r.poster);return `<button type="button" data-ix="${ix}"><span class="th">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:ICON[r.type]}</span><span><b>${esc(r.titre)}</b><small>${esc([r.annee,r.auteur].filter(Boolean).join(' · '))}</small></span></button>`}).join('')||'<p class="hint">Aucun résultat, tu peux l\'ajouter tel quel.</p>';
    }catch(e){if(my===sq)$('#fres').innerHTML='<p class="hint">Recherche indisponible pour le moment, tu peux l\'ajouter tel quel.</p>'}
  },350);
});
$('#fres').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const r=(window._res||[])[+b.dataset.ix];if(!r)return;
  pick=r;setSyn($('#fsyn'),r.ext);$('#ftit').value=r.titre;$('#fan').value=r.annee||'';if(r.auteur)$('#faut').value=r.auteur;if(r.tomes)$('#ftot').value=r.tomes;if(r.chapitres)$('#fcht').value=r.chapitres;if(r.episodes)$('#faet').value=r.episodes;
  $('#fres').innerHTML='';dupCheck();
  const d=await details(r);if(pick!==r)return;Object.assign(pick,d);if(d.auteur&&!$('#faut').value)$('#faut').value=d.auteur;
});
$('#ftype').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cur.type=b.dataset.v;pick=null;$('#fres').innerHTML='';setSyn($('#fsyn'),null);paintForm();$('#ftit').dispatchEvent(new Event('input'))}});
function openForm(it){
  ed=it||null;pick=null;
  cur=it?{...it}:{type:fType==='tout'?(catOff('film')?firstOn():'film'):fType,statut:'fait',note:0};
  $('#ftitle').textContent=it?'Modifier':'Ajouter';
  $('#ftit').value=cur.titre||'';$('#faut').value=cur.auteur||'';$('#fan').value=cur.annee||'';
  $('#fsa').value=cur.saison||'';$('#fepi').value=cur.episode??'';$('#fto').value=cur.tome??'';$('#ftot').value=cur.tomes||'';$('#fae').value=cur.type==='anime'?(cur.episode??''):'';$('#faet').value=cur.episodes||'';$('#fch').value=cur.chapitre??'';$('#fcht').value=cur.chapitres||'';$('#flieu').value=cur.lieu||'';
  $('#fdate').value=it?(cur.date||''):today();$('#fcm').value=cur.commentaire||'';$('#fres').innerHTML='';
  $('#ferr').textContent='';$('#fdel').classList.toggle('hide',!it);setSyn($('#fsyn'),cur.ext);
  setRate(cur.note||0);paintForm();
  $('#ov').classList.add('on');setTimeout(()=>{if(!it)$('#ftit').focus()},60);
}
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const titre=$('#ftit').value.trim();
  if(!titre){$('#ferr').textContent='Il faut au moins un titre.';$('#ftit').focus();return}
  const t=cur.type,serie=t==='serie'&&!NOPROG(cur.statut),ani=t==='anime'&&!NOPROG(cur.statut),sp=t==='spectacle';
  const base=ed?{...ed}:{id:uid(),cree:Date.now()};
  const data=clean({...base,type:t,titre,auteur:$('#faut').value.trim(),annee:sp?(($('#fdate').value||'').slice(0,4)):$('#fan').value.trim(),statut:cur.statut,note:cur.note||0,date:$('#fdate').value,
    saison:serie&&$('#fsa').value?Math.max(1,parseInt($('#fsa').value)||1):null,episode:serie&&$('#fepi').value!==''?Math.max(0,parseInt($('#fepi').value)||0):ani&&$('#fae').value!==''?Math.max(0,parseInt($('#fae').value)||0):null,
    episodes:t==='anime'&&$('#faet').value?Math.max(1,parseInt($('#faet').value)||1):null,lieu:sp?$('#flieu').value.trim():null,sorte:sp?cur.sorte||null:null,
    tome:t==='manga'&&cur.statut!=='interesse'&&$('#fto').value!==''?Math.max(0,parseInt($('#fto').value)||0):null,tomes:t==='manga'&&$('#ftot').value?Math.max(1,parseInt($('#ftot').value)||1):null,
    chapitre:t==='webtoon'&&cur.statut!=='interesse'&&$('#fch').value!==''?Math.max(0,parseInt($('#fch').value)||0):null,chapitres:t==='webtoon'&&$('#fcht').value?Math.max(1,parseInt($('#fcht').value)||1):null,
    commentaire:$('#fcm').value.trim(),maj:Date.now()});
  if(pick){if(xid(pick.ext)!==xid(data.ext)){delete data.inf;delete data.iTried}data.poster=pick.poster||data.poster;data.ext=pick.ext;if(pick.nbSaisons)data.nbSaisons=pick.nbSaisons}
  if(!sp){delete data.lieu;delete data.sorte}if(t!=='anime')delete data.episodes;
  else if(ed&&(ed.titre!==titre||ed.type!==t)){delete data.poster;delete data.ext;delete data.pTried;delete data.inf;delete data.iTried}
  if(serie&&cur.statut==='encours'){data.saison=data.saison||1;data.episode=data.episode??0}
  if(ani&&cur.statut==='encours'){delete data.saison;data.episode=data.episode??0}
  put(data);close();toast(ed?'Modifié.':'Ajouté à ta liste.');if(ls.get(pk('dv-nvvu'),'')==='')ls.set(pk('dv-nvvu'),today());
checkNew(false,true);
fillPosters();
});
$('#fdel').addEventListener('click',()=>{if(!ed)return;const keep={...ed};del(ed.id);close();toast('« '+keep.titre+' » supprimé.',()=>put(keep))});

$('#list').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='more'){shown+=60;render();return}
  if(b.id==='nofilt'){fGenre='';fNote='';$('#fnote').value='';render();return}
  const id=b.dataset.id||b.dataset.ep||b.dataset.sa||b.dataset.tm||b.dataset.ae||b.dataset.ch;const it=items.find(i=>i.id===id);if(!it)return;
  if(b.dataset.id){openForm(it);return}
  if(b.dataset.tm){const nt=(it.tome||0)+1,fin=it.tomes&&nt>=it.tomes;put({...it,tome:nt,...(fin?{statut:'fait',date:today()}:{}),maj:Date.now()});toast(fin?`Tome ${nt} lu, terminé !`:`Tome ${nt} lu.`);return}
  if(b.dataset.ae){aniPlus(it);return}
  if(b.dataset.ch){const n=(it.chapitre||0)+1,fin=it.chapitres&&n>=it.chapitres;put({...it,chapitre:n,...(fin?{statut:'fait',date:today()}:{}),maj:Date.now()});toast(fin?`Chapitre ${n} lu, terminé !`:`${it.titre} : chapitre ${n} lu.`);return}
  if(b.dataset.ep){put({...it,episode:(it.episode||0)+1,maj:Date.now()});toast(`Épisode ${(it.episode||0)+1} vu.`);return}
  put({...it,saison:(it.saison||1)+1,episode:0,maj:Date.now()});toast(`Saison ${(it.saison||1)+1} commencée.`);
});

function aniPlus(it){const n=(it.episode||0)+1,tot=it.episodes||(it.ext&&anc[it.ext.id]&&anc[it.ext.id].fin&&anc[it.ext.id].ep)||0,fin=tot&&n>=tot;
  put({...it,episode:n,...(fin?{statut:'fait',date:today()}:{}),maj:Date.now()});toast(fin?`${it.titre} : épisode ${n} vu, terminé !`:`${it.titre} : épisode ${n} vu.`)}

/* ---------- ajout en lot ---------- */
let bT='film',bS='fait';
function paintBulk(){$('#btype').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===bT));if(!statsFor(bT).includes(bS))bS='fait';seg($('#bstat'),statsFor(bT).map(s=>[s,sLabel(s,bT)]),bS,v=>{bS=v});$('#bwt').classList.toggle('hide',bT!=='webtoon')}
$('#btype').addEventListener('click',e=>{const b=e.target.closest('button');if(b){bT=b.dataset.v;paintBulk()}});
$('#bulk').addEventListener('click',()=>{bT=fType==='tout'?(catOff('film')?firstOn():'film'):fType;paintBulk();$('#berr').textContent='';$('#ovb').classList.add('on');setTimeout(()=>$('#btxt').focus(),60)});
$('#bform').addEventListener('submit',e=>{
  e.preventDefault();
  const lines=$('#btxt').value.split('\n').map(l=>l.trim()).filter(Boolean);
  if(!lines.length){$('#berr').textContent='Écris au moins un titre.';return}
  const have=new Set(items.filter(i=>i.type===bT).map(i=>norm(i.titre)));let n=0,skip=0;
  for(const l0 of lines){
    /* webtoons : « Titre - 120 » = j'en suis au chapitre 120 */
    const c=bT==='webtoon'&&l0.match(/^(.*?)\s+[-–—:]\s*(?:ch(?:ap(?:itre)?)?\.?\s*)?(\d{1,5})\s*$/i);const l=c?c[1]:l0;
    const m=l.match(/^(.*?)\s*\((\d{4})\)\s*$/);const titre=(m?m[1]:l).trim();
    if(!titre||have.has(norm(titre))){skip++;continue}
    items.push(clean({id:uid(),type:bT,titre,annee:m?m[2]:'',statut:bS,note:0,chapitre:c&&!NOPROG(bS)?parseInt(c[2]):null,cree:Date.now(),maj:Date.now()}));have.add(norm(titre));n++}
  persist();render();$('#btxt').value='';close();
  toast(`${n} titre${n>1?'s':''} ajouté${n>1?'s':''}${skip?`, ${skip} déjà présent${skip>1?'s':''}`:''}. Je cherche les affiches.`);if(ls.get(pk('dv-nvvu'),'')==='')ls.set(pk('dv-nvvu'),today());
checkNew(false,true);
fillPosters();
});

/* ---------- suggestions ---------- */
let sType='tout',sStep='ask',sCur=null,sTmp={},sLast=null;
let extra=ls.get('dv-extra',[]);if(!Array.isArray(extra))extra=[];
/* anciennes idées de séries venues de TMDB : on ne sait pas si ce sont des animés, on les retire (elles reviendront triées) */
if(!ls.get('dv-extra-v2',0)){extra=extra.filter(x=>!(x.type==='serie'&&x.ext&&x.ext.src==='tmdb'));ls.set('dv-extra',extra);ls.set('dv-extra-v2',1)}
let skipped=new Set(ls.get(pk('dv-skip'),[]));
const saveSkip=()=>{ls.set(pk('dv-skip'),[...skipped]);syncSoon()};
function paintCats(){
  if(sType!=='tout'&&catOff(sType))sType='tout';
  $('#stype').querySelectorAll('button').forEach(b=>{b.hidden=b.dataset.v!=='tout'&&catOff(b.dataset.v);b.setAttribute('aria-pressed',b.dataset.v===sType)});
  const box=l=>l.map(([t,n])=>`<label class="${catOff(t)?'off':''}"><input type="checkbox" value="${t}"${catOff(t)?'':' checked'}>${n}</label>`).join('');
  $('#gcats').innerHTML=box(SCATS);
  const k=scat.off.length;$('#gcatt').textContent=`Types d'œuvres de ${profil}`+(k?` (${SCATS.length-k} sur ${SCATS.length})`:'');
  paintSGenre();
}
const catChange=e=>{
  const c=e.target;if(!c||c.type!=='checkbox')return;
  const off=new Set(scat.off);if(c.checked)off.delete(c.value);else off.add(c.value);
  if(off.size>=SCATS.length){c.checked=true;toast('Garde au moins un type d\'œuvre.');return}
  scat={off:SCATS.map(x=>x[0]).filter(t=>off.has(t)),t:Date.now()};ls.set(pk('dv-types'),scat);syncSoon();
  paintCats();render();sStep='ask';sRender();
};
$('#gcats').addEventListener('change',catChange);
/* genre de film dans les suggestions (genres TMDB) : choisi par profil, sur cet appareil */
const MGEN=[[28,'Action'],[12,'Aventure'],[16,'Animation'],[35,'Comédie'],[80,'Crime'],[99,'Documentaire'],[18,'Drame'],[10751,'Familial'],[14,'Fantastique'],[10752,'Guerre'],[36,'Histoire'],[27,'Horreur'],[10402,'Musique'],[9648,'Mystère'],[10749,'Romance'],[878,'Science-fiction'],[53,'Thriller'],[37,'Western']];
/* genres de séries TMDB (sans talk-shows, infos, télé-réalité, feuilletons, jeunesse) */
const TGEN=[[10759,'Action et aventure'],[16,'Animation'],[35,'Comédie'],[80,'Crime'],[99,'Documentaire'],[18,'Drame'],[10751,'Familial'],[9648,'Mystère'],[10765,'Science-fiction et fantastique'],[10768,'Guerre et politique'],[37,'Western']];
const GENS={film:MGEN,serie:TGEN};
/* genre choisi pour les films et pour les séries, par profil */
let sGenres={film:0,serie:0};
const sgLoad=()=>{const o=ls.get(pk('dv-sgenre2'),null),old=+ls.get(pk('dv-sgenre'),0);const r={film:0,serie:0};
  for(const t of ['film','serie']){const g=+((o&&o[t])||(t==='film'&&!o?old:0));r[t]=GENS[t].some(x=>x[0]===g)?g:0}sGenres=r};sgLoad();
const curG=()=>GENS[sType]?sGenres[sType]||0:0;
function paintSGenre(){
  const L=GENS[sType];$('#sgw').classList.toggle('hide',!L);if(!L)return;
  $('#sgwl').textContent=sType==='film'?'Genre de film':'Genre de série';
  const el=$('#sgenre'),h='<option value="0">Tous les genres</option>'+L.map(([i,n])=>`<option value="${i}">${n}</option>`).join('');
  if(el.dataset.t!==sType){el.innerHTML=h;el.dataset.t=sType}
  el.value=String(curG());
}
$('#sgenre').addEventListener('change',()=>{if(!GENS[sType])return;sGenres={...sGenres,[sType]:+$('#sgenre').value||0};ls.set(pk('dv-sgenre2'),sGenres);sStep='ask';sRender();
  if(curG()&&pool().length<3&&tmdbKey()&&!$('#smore').disabled)$('#smore').click()});
const seed=SUGG.map((a,i)=>({type:wtype(a[0],a[1]),titre:a[1].replace(/\s*\(anime\)\s*$/i,''),annee:a[2],auteur:a[3],tomes:(a[0]==='manga'&&typeof TOMES_FR!=='undefined'&&TOMES_FR[a[1]]||[])[0]||a[4]||null,tfr:a[0]==='manga'&&typeof TOMES_FR!=='undefined'&&TOMES_FR[a[1]]?{n:TOMES_FR[a[1]][0],ec:!!TOMES_FR[a[1]][1]}:null,r:((i*2654435761)>>>0)%1000})).sort((a,b)=>a.r-b.r);
/* tout ce qui est déjà répondu (liste + titres passés), par titre et par identifiant TMDB/AniList */
function taken(){
  const t=new Set();
  for(const i of items){t.add(wkey(i.type,i.titre));if(i.type==='serie')t.add(wkey('anime',i.titre));const e=xid(i.ext);if(e)t.add(e)}
  for(const k of skipped){const j=k.indexOf('|');if(j<0){t.add(k);continue}const ty=k.slice(0,j),ti=k.slice(j+1);t.add(wkey(ty,ti));if(ty==='serie')t.add(wkey('anime',ti))}
  return t;
}
const extOf=c=>c.ext||(pcache[key(c.type,c.titre)+'|'+(c.annee||'')]||{}).ext;
function pool(){
  const t=taken(),seen=new Set();
  return [...extra,...seed].filter(x=>{const k=wkey(x.type,x.titre),e=xid(extOf(x));
    if(t.has(k)||seen.has(k)||(e&&(t.has(e)||seen.has(e))))return false;
    seen.add(k);if(e)seen.add(e);return sType==='tout'?!catOff(x.type):x.type===sType&&(!curG()||(x.gid||(pcache[key(x.type,x.titre)+'|'+(x.annee||'')]||{}).gid||[]).includes(curG()))});
}
/* note publique : sur la suggestion, sinon trouvée avec l'affiche, sinon demandée à part (une fois par titre) */
let vcache=ls.get('dv-vc',{});
const voteFor=c=>{if(c.vote)return c.vote;const pc=pcache[key(c.type,c.titre)+'|'+(c.annee||'')];if(pc&&pc.vote)return pc.vote;const e=xid(extOf(c));return e&&vcache[e]||null};
const vtried=new Set();
function fetchVote(c){
  const ex=extOf(c),e=xid(ex);if(!e||voteFor(c)||e in vcache||vtried.has(e))return;
  if(c.type==='serie'||c.type==='anime'||c.type==='manga')return; /* la note vient avec les épisodes / tomes (fetchInfo) */
  if(ex.src==='tmdb'&&!tmdbKey())return;if(ex.src!=='tmdb'&&ex.src!=='anilist')return;
  vtried.add(e);
  (ex.src==='tmdb'?tmdb(`/${ex.kind==='tv'?'tv':'movie'}/${ex.id}`).then(tmVote):anilist('query($id:Int){Media(id:$id){averageScore}}',{id:ex.id}).then(d=>aniVote(d&&d.Media)))
    .then(v=>{vcache[e]=v;ls.set('dv-vc',vcache);if(v&&sCur===c&&sStep==='ask')sRender()}).catch(()=>{});
}
/* tomes, saisons et épisodes parus : demandés à TMDB (séries) ou AniList (animés, mangas), gardés une semaine */
let icache=ls.get('dv-ic',{});if(!icache||typeof icache!=='object')icache={};
const infoFor=c=>{const e=xid(extOf(c));return e&&icache[e]||null};
const itried=new Set();
function fetchInfo(c){
  const ex=extOf(c),e=xid(ex);if(!e||itried.has(e))return;const o=icache[e];if(o&&Date.now()-o.t<7*864e5)return;
  const tv=ex.src==='tmdb'&&ex.kind==='tv';if(tv&&!tmdbKey())return;if(!tv&&!(ex.src==='anilist'&&(c.type==='anime'||c.type==='manga')))return;
  itried.add(e);
  (tv?tmdb('/tv/'+ex.id).then(d=>{if(!(e in vcache)){vcache[e]=tmVote(d);ls.set('dv-vc',vcache)}
      return {sa:d.number_of_seasons||0,ep:d.number_of_episodes||0,fin:d.status==='Ended'||d.status==='Canceled'}})
    :anilist('query($id:Int){Media(id:$id){episodes volumes status averageScore nextAiringEpisode{episode}}}',{id:ex.id}).then(d=>{const m=d&&d.Media;if(!m)return null;if(!(e in vcache)){vcache[e]=aniVote(m);ls.set('dv-vc',vcache)}const fin=m.status==='FINISHED'||m.status==='CANCELLED';
      return c.type==='anime'?{ep:m.nextAiringEpisode?m.nextAiringEpisode.episode-1:(m.episodes||0),fin:fin||(!m.nextAiringEpisode&&m.status!=='RELEASING'&&m.status!=='NOT_YET_RELEASED'&&!!m.episodes),bientot:m.status==='NOT_YET_RELEASED'}:{vol:m.volumes||0,fin}}))
    .then(r=>{if(!r)return;icache[e]={...r,t:Date.now()};ls.set('dv-ic',icache);if(sCur===c&&sStep==='ask')sRender()}).catch(()=>{itried.delete(e)});
}
/* chiffre français d'un manga : par son titre ou un autre nom connu (accents, ponctuation et majuscules ignorés) */
const nkey=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
let frIdx=null;
function frOf(c){
  if(c.tfr)return c.tfr;if(c.type!=='manga'||typeof TOMES_FR==='undefined')return null;
  if(!frIdx){frIdx={};for(const k in TOMES_FR)frIdx[nkey(k)]=k;if(typeof TOMES_FR_ALIAS!=='undefined')for(const a in TOMES_FR_ALIAS)if(TOMES_FR[TOMES_FR_ALIAS[a]])frIdx[nkey(a)]=TOMES_FR_ALIAS[a]}
  const k=frIdx[nkey(c.titre)]||frIdx[nkey(c.titre2)];const v=k&&TOMES_FR[k];return v?{n:v[0],ec:!!v[1]}:null;
}
const nb=n=>Number(n).toLocaleString('fr-FR');
/* ligne « parus » de la suggestion : tomes en France pour les mangas, saisons et épisodes pour les séries et animés */
function paru(c){
  const t=c.type,i=infoFor(c);
  if(t==='manga'){
    const fr=frOf(c);if(fr)return `${nb(fr.n)} tome${fr.n>1?'s':''} parus en France${fr.ec?' · série en cours':' · série terminée'}`;
    if(!i&&c.tomes)return `${nb(c.tomes)} tomes`;
    if(i&&i.vol)return `${nb(i.vol)} tome${i.vol>1?'s':''} au Japon${i.fin?' · série terminée':''} (pas de chiffre pour la France)`;
    if(i)return i.fin?'Série terminée':'Série en cours au Japon';
    return '';
  }
  if(t==='serie'){if(!i)return '';if(!i.ep)return '';return `${i.sa} saison${i.sa>1?'s':''} · ${nb(i.ep)} épisode${i.ep>1?'s':''} parus${i.fin?' · série terminée':' · en cours'}`}
  if(t==='anime'){if(!i)return c.episodes?`${nb(c.episodes)} épisodes`:'';if(i.bientot)return 'Pas encore diffusé';if(!i.ep)return '';return `${nb(i.ep)} épisode${i.ep>1?'s':''} parus${i.fin?' · terminé':' · en cours'}`}
  return '';
}
const posterFor=c=>c.poster||(pcache[key(c.type,c.titre)+'|'+(c.annee||'')]||{}).poster||'';
/* une seule tentative par titre et par visite : si la recherche échoue (réseau, trop de demandes), on ne relance pas en boucle */
const ptried=new Set();
function prefetch(p){p.slice(0,4).forEach(c=>{const k=key(c.type,c.titre)+'|'+(c.annee||'');if(posterFor(c)||k in pcache||ptried.has(k)||(NEEDKEY(c.type)&&!tmdbKey()))return;
  ptried.add(k);best(c.type,c.titre,c.annee).then(r=>{if(r&&(r.poster||r.vote||r.ext)&&sCur===c&&sStep==='ask')sRender()})})}
function sRender(){
  const p=pool();if(sStep==='ask')sCur=p[0]||null;
  const n=items.filter(i=>i.statut!=='ignore').length;
  $('#sfoot').textContent=`${n} titre${n>1?'s':''} dans ta liste · ${p.length} suggestion${p.length>1?'s':''} restante${p.length>1?'s':''}`;
  const undo=sLast?`<button type="button" class="lnk" id="sundo">Annuler ma dernière réponse (${esc(sLast.titre)})</button>`:'';
  if(!sCur){$('#scard').innerHTML=`<div class="empty"><b>${curG()?`Plus ${sType==='film'?'de film':'de série'} de ce genre à proposer`:'Plus rien à proposer ici'}</b>${curG()&&!tmdbKey()?`Ajoute ta clé TMDB dans les réglages pour trouver des ${sType==='film'?'films':'séries'} par genre.<br>`:''}Touche « Plus de suggestions » juste en dessous.${skipped.size?`<br><button type="button" class="lnk" id="sreset">Revoir les ${skipped.size} titres passés</button>`:''}</div>${undo}`;return}
  prefetch(p);fetchVote(sCur);fetchInfo(sCur);
  const c=sCur,t=c.type,meta=[c.auteur,c.annee,t==='manga'?'':c.tomes?c.tomes+' tomes':''].filter(Boolean).map(esc).join(' · '),pr=paru(c);
  let qq='';
  if(sStep==='ask'){
    qq=`<p class="sq">Tu ${READ(t)?"l'as lu":"l'as vu"} ?</p><div class="sacts">
      <button type="button" class="btn" data-a="fait">${READ(t)?'Oui, lu':'Oui, vu'}${t==='serie'||t==='manga'||t==='anime'||t==='webtoon'?' en entier':''}</button>
      ${t!=='film'?`<button type="button" class="btn alt" data-a="encours">${t==='serie'?'Je la regarde en ce moment':t==='anime'?'Je le regarde en ce moment':'Je suis en train de le lire'}</button>`:''}
      <div class="two"><button type="button" class="btn alt" data-a="avoir">${READ(t)?'À lire':'À voir'}</button><button type="button" class="btn alt" data-a="ignore">Pas pour moi</button></div>
      <button type="button" class="btn alt" data-a="interesse">Ça m'intéresse, mais je ne ${READ(t)?'le lirai':'le verrai'} pas</button>
      ${statsFor(t).includes('abandon')?`<button type="button" class="btn alt" data-a="abandon">J'ai abandonné en cours de route</button>`:''}
      <button type="button" class="lnk" data-a="skip">Je ne connais pas, passer</button></div>`;
  }else if(sStep==='prog'){
    qq=(t==='webtoon'?`<p class="sq">Tu en es à quel chapitre ?</p><div class="sin"><label>Dernier chapitre lu<input id="sch" type="number" min="1" inputmode="numeric" value="1"></label></div>`
      :t==='manga'?`<p class="sq">Tu en es à quel tome ?</p><div class="sin"><label>Dernier tome lu<input id="sto" type="number" min="1" inputmode="numeric" value="1"></label><label>Tomes parus<input id="stot" type="number" min="1" inputmode="numeric" value="${esc((frOf(c)||{}).n||c.tomes||(infoFor(c)||{}).vol||'')}"></label></div>`
      :t==='anime'?`<p class="sq">Tu en es où ?</p><div class="sin"><label>Épisode<input id="sepi" type="number" min="0" inputmode="numeric" value="1"></label></div>`
      :`<p class="sq">Tu en es où ?</p><div class="sin"><label>Saison<input id="ssa" type="number" min="1" inputmode="numeric" value="1"></label><label>Épisode<input id="sepi" type="number" min="0" inputmode="numeric" value="1"></label></div>`)
      +`<div class="sacts" style="margin-top:10px"><button type="button" class="btn" data-a="progok">Continuer</button></div>`;
  }else{
    qq=`<p class="sq">Ta note ?</p><div class="big">${[1,2,3,4,5].map(k=>`<button type="button" data-n="${k}" aria-label="${k} sur 5">★</button>`).join('')}</div><button type="button" class="lnk" data-n="0">Sans note</button>`;
  }
  let h=0;for(const ch of c.titre)h=(h*31+ch.charCodeAt(0))>>>0;const hu=h%360;const emo=emoOf(c);const img=safeImg(posterFor(c));
  const post=`<div class="post${img?' has':''}" aria-hidden="true" style="background:linear-gradient(160deg,hsl(${hu} 70% 50%),hsl(${(hu+50)%360} 65% 28%))">${img?`<img src="${esc(img)}" alt="">`:''}${ICON[t]}${emo?`<span class="em">${esc(emo)}</span>`:''}<b>${esc(c.titre)}</b><i>${esc(c.annee||'')}</i></div>`;
  const vo=voteFor(c),vs=(extOf(c)||{}).src;
  const vhtml=vo&&(vs==='tmdb'||vs==='anilist')?`<div class="svote" title="Note moyenne du public sur ${vs==='tmdb'?'TMDB':'AniList'}">★ ${esc(vo.toFixed(1).replace('.',','))}<small>/10 · ${vs==='tmdb'?'TMDB':'AniList'}</small></div>`:'';
  $('#scard').innerHTML=`<div class="scard"><div class="shead ${esc(t)}">${ICON[t]}${esc(TNAME[t])}</div><div class="sbody">${post}<p class="stit">${esc(c.titre)}</p><div class="smeta">${meta}</div>${pr?`<div class="sparu">${esc(pr)}</div>`:''}${vhtml}<div id="ssyn"></div>${qq}</div></div>${undo}`;
  setSyn($('#ssyn'),extOf(c));
}
function sSave(statut,note){
  const c=sCur,pc=pcache[key(c.type,c.titre)+'|'+(c.annee||'')]||{};
  const data=clean({id:uid(),type:c.type,titre:c.titre,auteur:c.auteur||'',annee:c.annee||'',statut,note:note||0,poster:posterFor(c),ext:c.ext||pc.ext,cree:Date.now(),maj:Date.now(),...sTmp});
  const fr=frOf(c),tomes=(fr&&fr.n)||c.tomes||pc.tomes;
  if(c.type==='manga'&&tomes&&data.tomes==null)data.tomes=tomes;
  if(c.type==='manga'&&statut==='fait'&&data.tomes&&data.tome==null)data.tome=data.tomes;
  const chs=c.chapitres||pc.chapitres;if(c.type==='webtoon'&&chs&&data.chapitres==null)data.chapitres=chs;
  if(c.type==='webtoon'&&statut==='fait'&&data.chapitres&&data.chapitre==null)data.chapitre=data.chapitres;
  const inf=infoFor(c)||{};if(c.type==='manga'&&!data.tomes&&inf.fin&&inf.vol)data.tomes=inf.vol;
  const eps=c.episodes||pc.episodes||(inf.fin&&inf.ep);if(c.type==='anime'&&eps&&data.episodes==null)data.episodes=eps;
  if(c.type==='serie'&&inf.sa&&data.nbSaisons==null)data.nbSaisons=inf.sa;
  sStep='ask';sTmp={};put(data);sLast={id:data.id,titre:c.titre};sRender();
}
$('#scard').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='sundo'){del(sLast.id);sLast=null;toast('Réponse annulée.');sStep='ask';sRender();return}
  if(b.id==='sreset'){skipped.clear();saveSkip();sRender();return}
  if(sStep==='saving')return;
  const a=b.dataset.a;
  if(a==='skip'){skipped.add(key(sCur.type,sCur.titre));const e=xid(extOf(sCur));if(e)skipped.add(e);saveSkip();sRender();return}
  if(a==='avoir'||a==='ignore'||a==='interesse'||a==='abandon'){sSave(a,0);return}
  if(a==='fait'){sTmp={};sStep='rate';sCur.st='fait';sRender();return}
  if(a==='encours'){sTmp={};sCur.st='encours';sStep='prog';sRender();return}
  if(a==='progok'){
    if(sCur.type==='webtoon')sTmp={chapitre:Math.max(0,parseInt($('#sch').value)||0)};
    else if(sCur.type==='manga'){const v=parseInt($('#sto').value),tt=parseInt($('#stot').value);sTmp={tome:Math.max(0,v||0)};if(tt>0)sTmp.tomes=tt}
    else if(sCur.type==='anime')sTmp={episode:Math.max(0,parseInt($('#sepi').value)||0)};
    else sTmp={saison:Math.max(1,parseInt($('#ssa').value)||1),episode:Math.max(0,parseInt($('#sepi').value)||0)};
    sStep='rate';sRender();return}
  if(b.dataset.n!=null){sStep='saving';b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.n<=+b.dataset.n));setTimeout(()=>sSave(sCur.st,+b.dataset.n),180)}
});
$('#stype').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sType=b.dataset.v;$('#stype').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));paintSGenre();sStep='ask';sRender()});
paintCats();
$('#sopen').addEventListener('click',()=>{sStep='ask';paintCats();sRender();$('#ovs').classList.add('on')});

/* plus de suggestions : recommandations à partir de ce que tu as aimé, sinon les classiques */
let page=ls.get('dv-page',{film:0,serie:0,manga:0});
$('#smore').addEventListener('click',async()=>{
  const btn=$('#smore');btn.disabled=true;btn.textContent='Je cherche des idées…';$('#serr').textContent='';
  const want=t=>sType==='tout'?!catOff(t):sType===t;const found=[];const gOn=curG(),gk_=sType==='serie'?'tv':'movie';
  const liked=items.filter(i=>(i.note>=4||i.statut==='interesse')&&i.ext&&(i.ext.src==='tmdb'||i.ext.src==='anilist')&&want(i.type)).sort(()=>Math.random()-.5).slice(0,5);
  try{
    for(const it of liked){
      if(it.ext.src==='tmdb'&&tmdbKey()){const k=it.ext.kind==='tv'?'tv':'movie';const d=await tmdb(`/${k}/${it.ext.id}/recommendations`);found.push(...d.results.slice(0,10).filter(m=>(k!=='tv'||!tmAnime(m))&&(!gOn||(m.genre_ids||[]).includes(gOn))).map(m=>fromTmdb(m,k)))}
      if(it.ext.src==='anilist'){const d=await anilist(`query($id:Int){Media(id:$id){recommendations(perPage:10,sort:RATING_DESC){nodes{mediaRecommendation{${AFIELDS} type}}}}}`,{id:it.ext.id});
        const an=it.type==='anime';found.push(...d.Media.recommendations.nodes.map(n=>n.mediaRecommendation).filter(m=>m&&m.type===(an?'ANIME':'MANGA')).map(an?fromAniA:fromAniAny).filter(x=>want(x.type)))}
    }
    if(gOn&&!tmdbKey())throw new Error('nokey');
    if(gOn&&found.length<10){const gk=(gk_==='tv'?'t':'g')+gOn;page[gk]=(page[gk]||0)+1;
      const d=await tmdb('/discover/'+gk_,{with_genres:String(gOn),sort_by:'vote_average.desc','vote_count.gte':gk_==='tv'?'200':'500',include_adult:'false',...(gk_==='tv'?{without_genres:'10767,10763,10764,10766'}:{}),page:page[gk]});
      found.push(...d.results.filter(m=>gk_!=='tv'||!tmAnime(m)).map(m=>fromTmdb(m,gk_)));ls.set('dv-page',page)}
    else if(found.length<10){
      if(want('film')&&tmdbKey()){page.film++;const d=await tmdb('/movie/top_rated',{page:page.film,region:'FR'});found.push(...d.results.map(m=>fromTmdb(m,'movie')))}
      if(want('serie')&&tmdbKey()){page.serie++;const d=await tmdb('/tv/top_rated',{page:page.serie});found.push(...d.results.filter(m=>!tmAnime(m)).map(m=>fromTmdb(m,'tv')))}
      if(want('anime')){page.anime=(page.anime||0)+1;const d=await anilist(`query($p:Int){Page(page:$p,perPage:25){media(type:ANIME,sort:POPULARITY_DESC){${ANFIELDS}}}}`,{p:page.anime});found.push(...d.Page.media.map(fromAniA))}
      if(want('manga')){page.manga++;const d=await anilist(`query($p:Int){Page(page:$p,perPage:25){media(type:MANGA,countryOfOrigin:JP,sort:POPULARITY_DESC){${AFIELDS}}}}`,{p:page.manga});found.push(...d.Page.media.map(fromAni))}
      if(want('webtoon')){page.webtoon=(page.webtoon||0)+1;const d=await anilist(`query($p:Int){Page(page:$p,perPage:25){media(type:MANGA,countryOfOrigin:KR,sort:POPULARITY_DESC){${AFIELDS}}}}`,{p:page.webtoon});found.push(...d.Page.media.map(fromAniW))}
      ls.set('dv-page',page);
    }
    /* on ne garde que les idées vraiment nouvelles : ni déjà proposées, ni déjà dans ta liste, ni passées */
    const ks=taken();for(const x of extra){ks.add(wkey(x.type,x.titre));const e=xid(x.ext);if(e)ks.add(e)}
    const add=found.filter(x=>{if(!x.titre)return false;const k=wkey(x.type,x.titre),e=xid(x.ext);if(ks.has(k)||(e&&ks.has(e)))return false;ks.add(k);if(e)ks.add(e);return true});
    extra=[...add.sort(()=>Math.random()-.5),...extra].slice(0,600);ls.set('dv-extra',extra);
    sStep='ask';sRender();
    $('#serr').textContent=add.length?'':(want('livre')&&sType==='livre'?'Pas de nouvelles idées de livres pour le moment.':'Pas de nouvelles idées trouvées, réessaie.');
    if(add.length)toast(`${add.length} nouvelles idées.`);
  }catch(e){$('#serr').textContent=String(e.message)==='nokey'?'Ajoute ta clé TMDB dans les réglages pour les films et séries.':'Impossible de chercher des idées pour le moment. Vérifie ta connexion.'}
  btn.disabled=false;btn.textContent='Plus de suggestions selon mes goûts';
});

/* ---------- nouveautés : nouveaux épisodes et prochaines sorties ---------- */
/* séries suivies = en cours ou vues, trouvées sur TMDB ; mangas = en cours ou lus, trouvés sur AniList */
const dayOf=ts=>{if(!ts)return'';const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const tvOf=i=>i.type==='serie'&&tOn(i)&&(i.statut==='encours'||i.statut==='fait')&&i.ext&&i.ext.src==='tmdb'&&i.ext.kind==='tv'&&i.ext.id;
const mgOf=i=>(i.type==='manga'||i.type==='webtoon')&&tOn(i)&&(i.statut==='encours'||i.statut==='fait')&&i.ext&&i.ext.src==='anilist'&&i.ext.id;
const anOf=i=>i.type==='anime'&&tOn(i)&&(i.statut==='encours'||i.statut==='fait')&&i.ext&&i.ext.src==='anilist'&&i.ext.id;
const FRESH=6*3600e3;
let tvc=ls.get('dv-tv',{}),mgc=ls.get('dv-mg',{}),anc=ls.get('dv-an',{});
if(!tvc||typeof tvc!=='object')tvc={};if(!mgc||typeof mgc!=='object')mgc={};if(!anc||typeof anc!=='object')anc={};
/* animés (AniList) : épisodes sortis, prochaines diffusions au Japon */
async function aniInfo(ids){
  const d=await anilist(`query($ids:[Int]){m:Page(perPage:50){media(id_in:$ids,type:ANIME){id episodes status nextAiringEpisode{episode airingAt} airingSchedule(notYetAired:true,perPage:25){nodes{episode airingAt}}}}
    s:Page(perPage:50){airingSchedules(mediaId_in:$ids,notYetAired:false,sort:TIME_DESC){mediaId episode airingAt}}}`,{ids});
  const lastD={};for(const a of d.s.airingSchedules)if(!lastD[a.mediaId])lastD[a.mediaId]={e:a.episode,d:dayOf(a.airingAt*1000)};
  for(const m of d.m.media){
    const nx=m.nextAiringEpisode,fin=m.status==='FINISHED';
    const n=nx?nx.episode-1:(fin?m.episodes||0:0);const L=lastD[m.id];
    anc[m.id]={t:Date.now(),ep:m.episodes||0,fin,last:n>0?{e:n,d:L&&L.e===n?L.d:''}:null,
      up:((m.airingSchedule&&m.airingSchedule.nodes)||[]).map(a=>({e:a.episode,d:dayOf(a.airingAt*1000)}))};
  }
  ls.set('dv-an',anc);
}
async function tvInfo(id,force){
  const c=tvc[id];if(c&&!force&&Date.now()-c.t<FRESH)return c;
  const d=await tmdb('/tv/'+id);
  const ep=e=>e&&e.season_number>0?{s:e.season_number,e:e.episode_number,d:e.air_date||''}:null;
  const r={t:Date.now(),last:ep(d.last_episode_to_air),next:ep(d.next_episode_to_air),seasons:(d.seasons||[]).filter(x=>x.season_number>0).map(x=>[x.season_number,x.episode_count||0]),up:[]};
  if(r.next){try{const sd=await tmdb(`/tv/${id}/season/${r.next.s}`);r.up=(sd.episodes||[]).filter(e=>e.air_date&&e.air_date>=today()).map(e=>({s:e.season_number,e:e.episode_number,d:e.air_date}))}catch(e){}}
  if(!r.up.length&&r.next&&r.next.d)r.up=[r.next];
  tvc[id]=r;ls.set('dv-tv',tvc);return r;
}
/* nombre d'épisodes sortis après celui où j'en suis */
function behind(it,c){
  const L=c.last;if(!L)return 0;
  const sa=it.saison||1,ep=it.episode||0;
  if(L.s<sa||(L.s===sa&&L.e<=ep))return 0;
  if(L.s===sa)return L.e-ep;
  const cnt=s=>(c.seasons.find(x=>x[0]===s)||[0,0])[1];
  let n=Math.max(0,cnt(sa)-ep);for(let s=sa+1;s<L.s;s++)n+=cnt(s);
  return n+L.e;
}
function computeNew(){
  const rows=[],up=[],lv=ls.get(pk('dv-nvvu'),'');let suivis=0;
  for(const it of items){
    if(tvOf(it)){suivis++;const c=tvc[it.ext.id];if(!c)continue;
      if(it.statut==='encours'){const n=behind(it,c);if(n>0)rows.push({it,c,n,d:c.last.d,fresh:!!lv&&c.last.d>lv})}
      else if(c.last&&c.last.d){const seen=[it.date||dayOf(it.maj||it.cree),it.nvOk||''].sort().pop();if(seen&&c.last.d>seen)rows.push({it,c,n:-1,d:c.last.d,fresh:!!lv&&c.last.d>lv})}
      const all=(c.up||[]).filter(e=>e.d>=today());if(all.length)up.push({it,all});
    }else if(anOf(it)){suivis++;const c=anc[it.ext.id];if(!c)continue;
      if(it.statut==='encours'&&c.last){const n=c.last.e-(it.episode||0);if(n>0)rows.push({it,a:c,n,d:c.last.d,fresh:!!lv&&!!c.last.d&&c.last.d>lv})}
      const all=(c.up||[]).filter(e=>e.d>=today());if(all.length)up.push({it,all});
    }else if(mgOf(it)){suivis++;const m=mgc[it.ext.id];if(!m)continue;
      /* mangas : nouveau tome ; webtoons : nouveaux chapitres ; les deux : série terminée pendant ta lecture */
      if(it.type==='manga'&&m.v&&m.v>Math.max(it.tomes||0,it.tome||0))rows.push({it,m,n:-2,d:m.vd||'',fresh:!!lv&&!!m.vd&&m.vd>lv});
      else if(it.type==='webtoon'&&m.c&&m.c>Math.max(it.chapitres||0,it.chapitre||0))rows.push({it,m,n:-3,d:m.cd||'',fresh:!!lv&&!!m.cd&&m.cd>lv});
      else if(it.statut==='encours'&&m.st==='FINISHED'&&m.fd&&!it.finOk)rows.push({it,m,n:-4,d:m.fd,fresh:!!lv&&m.fd>lv});
    }
  }
  up.sort((a,b)=>a.all[0].d.localeCompare(b.all[0].d));
  rows.sort((a,b)=>(b.fresh-a.fresh)||(b.d||'').localeCompare(a.d||''));
  return {rows,up,suivis};
}
let nv={rows:[],up:[],suivis:0},nvBusy=false;
function paintNew(){
  nv=computeNew();
  const b=$('#nbadge');b.textContent=nv.rows.length;b.classList.toggle('hide',!nv.rows.length);
  $('#nopen').setAttribute('aria-label','Nouveautés'+(nv.rows.length?', '+nv.rows.length+' à voir':''));
  if($('#ovn').classList.contains('on'))paintNewList();
}
async function checkNew(force,announce){
  if(nvBusy)return;nvBusy=true;$('#nerr').textContent='';
  const ids=[...new Set(items.filter(tvOf).map(i=>i.ext.id))];let fail=0;
  if(ids.length&&tmdbKey())for(const id of ids){try{await tvInfo(id,force)}catch(e){fail++}}
  const mids=[...new Set(items.filter(mgOf).map(i=>i.ext.id))].filter(id=>force||!mgc[id]||Date.now()-mgc[id].t>FRESH);
  for(let k=0;k<mids.length;k+=50){try{const d=await anilist(`query($ids:[Int]){Page(perPage:50){media(id_in:$ids,type:MANGA){id volumes chapters status}}}`,{ids:mids.slice(k,k+50)});
    /* on note le jour où un nouveau tome / chapitre / la fin apparaît, pour le signaler comme « Nouveau » */
    for(const m of d.Page.media){const o=mgc[m.id]||{},v=m.volumes||0,c=m.chapters||0,st=m.status||'';
      mgc[m.id]={t:Date.now(),v,c,st,vd:o.t&&v>(o.v||0)?today():o.vd||'',cd:o.t&&c>(o.c||0)?today():o.cd||'',fd:st==='FINISHED'&&o.t&&o.st&&o.st!=='FINISHED'?today():o.fd||''}}
    ls.set('dv-mg',mgc)}catch(e){fail++}}
  const aids=[...new Set(items.filter(anOf).map(i=>i.ext.id))].filter(id=>force||!anc[id]||Date.now()-anc[id].t>FRESH);
  for(let k=0;k<aids.length;k+=50){try{await aniInfo(aids.slice(k,k+50))}catch(e){fail++}}
  nvBusy=false;paintNew();
  if(fail&&force)$('#nerr').textContent='Je n\'ai pas pu tout vérifier. Vérifie ta connexion et réessaie.';
  if(announce){const f=nv.rows.filter(r=>r.fresh);
    if(f.length===1){const r=f[0];toast(r.n===-2?`Nouveau tome : ${r.it.titre}, tome ${r.m.v}`:r.n===-3?`Nouveaux chapitres : ${r.it.titre}`:r.n===-4?`${r.it.titre} est terminé.`:`Nouvel épisode : ${r.it.titre} ${sxe((r.c||r.a).last)}`)}
    else if(f.length>1)toast(`${f.length} titres ont du nouveau. Ouvre « Nouveautés ».`)}
}
const relDay=d=>{const[y,m,j]=d.split('-').map(Number);const n=Math.round((new Date(y,m-1,j)-new Date(new Date().toDateString()))/864e5);return n===0?'aujourd\'hui':n===1?'demain':n>1&&n<7?'dans '+n+' jours':''};
const sxe=e=>e.s?`S${e.s}E${e.e}`:`épisode ${e.e}`;
function nvThumb(it){const img=safeImg(it.poster);return `<span class="th">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:ICON[it.type]}</span>`}
function paintNewList(){
  const {rows,up,suivis}=nv;let h='';
  $('#nsub').textContent=suivis?`Je surveille ${suivis} titre${suivis>1?'s':''} : les séries, animés, mangas et webtoons que tu as en cours ou déjà finis.`:'Mets une série, un animé, un manga ou un webtoon « En cours » ou « Vu / Lu » et je te dirai quand il y a du nouveau.';
  if(!tmdbKey())h+='<p class="hint">Ajoute ta clé TMDB dans les réglages pour suivre les sorties des séries.</p>';
  h+='<div class="nsec">À voir</div>';
  h+=rows.length?rows.map(r=>{const it=r.it,id=esc(it.id);let txt,act;
    if(r.a){txt=`${r.n} épisode${r.n>1?'s':''} à voir · dernier sorti : épisode ${r.a.last.e}${r.a.last.d?', '+fmtDate(r.a.last.d):''} (au Japon)`;act=`<button data-nae="${id}">+1 épisode</button>`}
    else if(r.n>0){txt=`${r.n} épisode${r.n>1?'s':''} à voir · dernier sorti : ${sxe(r.c.last)}, ${fmtDate(r.c.last.d)}`;act=`<button data-nep="${id}">+1 épisode</button>`}
    else if(r.n===-1){txt=`Nouveaux épisodes depuis que tu l'as vue · ${sxe(r.c.last)}, ${fmtDate(r.c.last.d)}`;act=`<button data-nre="${id}">Reprendre</button>`}
    else if(r.n===-2){txt=`Tome ${r.m.v} paru (selon AniList, sortie japonaise)`;act=`<button data-nok="${id}">Noté</button>`}
    else if(r.n===-3){const k=r.m.c-Math.max(it.chapitres||0,it.chapitre||0);txt=`${k} nouveau${k>1?'x':''} chapitre${k>1?'s':''}, jusqu'au chapitre ${r.m.c} (selon AniList)`;act=`<button data-nok="${id}">Noté</button>`}
    else{txt=`La série est terminée${r.m.v?` : ${r.m.v} tome${r.m.v>1?'s':''} au total`:r.m.c?` : ${r.m.c} chapitres au total`:''}`;act=`<button data-nfin="${id}">Noté</button>`}
    return `<div class="nv">${nvThumb(it)}<div><b>${esc(it.titre)}</b><small>${r.fresh?'<span class="new">Nouveau · </span>':''}${esc(txt)}</small></div>${act}</div>`}).join(''):'<p class="hint">Rien de nouveau pour le moment.</p>';
  if(up.length){h+='<div class="nsec">Prochaines sorties</div>'+up.map(({it,all})=>{const e=all[0],rd=relDay(e.d);
    return `<div class="nv">${nvThumb(it)}<div><b>${esc(it.titre)}</b><small>${esc(sxe(e))} · ${esc(fmtDate(e.d))}${it.type==='anime'?' (au Japon)':''}${rd?' · '+esc(rd):''}${all.length>1?` · puis ${all.length-1} autre${all.length>2?'s':''}`:''}</small></div><span></span></div>`}).join('')}
  $('#nlist').innerHTML=h;$('#nics').classList.toggle('hide',!up.length);
}
$('#nopen').addEventListener('click',()=>{paintNewList();$('#ovn').classList.add('on');ls.set(pk('dv-nvvu'),today());checkNew(false)});
$('#nrefresh').addEventListener('click',async()=>{const b=$('#nrefresh');b.disabled=true;b.textContent='Je vérifie…';await checkNew(true);b.disabled=false;b.textContent='Vérifier maintenant'});
$('#nlist').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const it=items.find(i=>i.id===(b.dataset.nep||b.dataset.nre||b.dataset.nok||b.dataset.nae||b.dataset.nfin));if(!it)return;
  if(b.dataset.nfin){const m=mgc[it.ext.id]||{};put({...it,finOk:1,...(it.type==='manga'&&m.v?{tomes:m.v}:{}),...(it.type==='webtoon'&&m.c?{chapitres:m.c}:{}),maj:Date.now()});return}
  if(b.dataset.nae){aniPlus(it);return}
  if(b.dataset.nep){const c=tvc[it.ext.id],sa=it.saison||1,cnt=(c&&c.seasons.find(x=>x[0]===sa)||[0,0])[1];
    const nx=cnt&&(it.episode||0)>=cnt?{saison:sa+1,episode:1}:{episode:(it.episode||0)+1};put({...it,...nx,maj:Date.now()});toast(`${it.titre} : S${nx.saison||sa}E${nx.episode} vu.`);return}
  if(b.dataset.nre){const c=tvc[it.ext.id];put({...it,statut:'encours',saison:c.last.s,episode:0,maj:Date.now()});toast(`${it.titre} est en cours, saison ${c.last.s}. Corrige l'épisode si besoin.`);return}
  const m=mgc[it.ext.id];if(m)put({...it,...(it.type==='webtoon'?{chapitres:m.c}:{tomes:m.v}),...(it.statut==='fait'?{statut:'encours'}:{}),maj:Date.now()});
});
/* fichier agenda (.ics) : un événement par épisode à venir, avec un rappel à 9 h */
$('#nical').addEventListener('click',()=>{
  const ie=s=>String(s).replace(/[\;,]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
  const fold=l=>{const o=[];let s=l;while(s.length>70){o.push(s.slice(0,70));s=' '+s.slice(70)}o.push(s);return o.join('\r\n')};
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Deja vu//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Déjà vu · sorties'];let n=0;
  for(const {it,all} of nv.up)for(const e of all){
    const[y,m,j]=e.d.split('-').map(Number);const d2=new Date(y,m-1,j+1);
    const end=d2.getFullYear()+String(d2.getMonth()+1).padStart(2,'0')+String(d2.getDate()).padStart(2,'0');
    const t=`${it.titre} · ${sxe(e)}`;
    L.push('BEGIN:VEVENT',(it.type==='anime'?`UID:dejavu-an${it.ext.id}-e${e.e}@dejavu`:`UID:dejavu-tv${it.ext.id}-s${e.s}e${e.e}@dejavu`),`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${e.d.replace(/-/g,'')}`,`DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${ie(t+' sort aujourd\'hui')}`,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${ie('Nouvel épisode : '+t)}`,'TRIGGER:PT9H','END:VALARM','END:VEVENT');n++}
  L.push('END:VCALENDAR');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar'}));a.download='dejavu-sorties.ics';document.body.appendChild(a);a.click();a.remove();
  toast(`${n} sortie${n>1?'s':''} dans le fichier agenda. Ouvre-le pour les ajouter.`);
});

/* ---------- à deux : liste commune MLO + PPI ---------- */
const OTHER=p=>p==='MLO'?'PPI':'MLO';
const WANT=s=>s==='avoir'||s==='interesse';
const LOVED=i=>i.statut==='fait'&&(i.note||0)>=4;
const SOIREE=t=>t==='film'||t==='serie'||t==='anime'||t==='spectacle';
let dType='soiree',dPicked='';
function pairs(){
  const A=listOf('MLO').filter(i=>i.statut!=='ignore'),B=listOf('PPI').filter(i=>i.statut!=='ignore');
  const idx=new Map();for(const i of B){idx.set(wkey(i.type,i.titre),i);const e=xid(i.ext);if(e)idx.set(e,i)}
  const find=i=>idx.get(xid(i.ext))||idx.get(wkey(i.type,i.titre));
  const both=[],loveWant=[],together=[],discover=[],seenB=new Set();
  for(const a of A){const b=find(a);
    if(b){seenB.add(b.id);
      if(WANT(a.statut)&&WANT(b.statut))both.push({a,b});
      else if(LOVED(a)&&WANT(b.statut))loveWant.push({fan:'MLO',it:a,o:b,to:'PPI'});
      else if(LOVED(b)&&WANT(a.statut))loveWant.push({fan:'PPI',it:b,o:a,to:'MLO'});
      else if(a.statut==='encours'&&b.statut==='encours'&&(a.type==='serie'||a.type==='anime'))together.push({a,b});
    }else if(LOVED(a))discover.push({fan:'MLO',it:a,to:'PPI'});
  }
  for(const b of B)if(!seenB.has(b.id)&&LOVED(b)&&!A.some(a=>a.type===b.type&&wkey(a.type,a.titre)===wkey(b.type,b.titre)))discover.push({fan:'PPI',it:b,to:'MLO'});
  const okT=i=>tOn(i)&&(dType==='tout'||(dType==='soiree'?SOIREE(i.type):dType==='lire'?READ(i.type):i.type===dType));
  return {both:both.filter(x=>okT(x.a)),loveWant:loveWant.filter(x=>okT(x.it)).sort((x,y)=>(y.it.note||0)-(x.it.note||0)),
    together:together.filter(x=>okT(x.a)),discover:discover.filter(x=>okT(x.it)&&x.it.type!=='spectacle').sort((x,y)=>(y.it.note||0)-(x.it.note||0)||added(y.it)-added(x.it)),
    nA:A.length,nB:B.length};
}
const stars=n=>n?'★'.repeat(n):'';
const progTxt=i=>i.type==='serie'?`S${i.saison||1}E${i.episode||0}`:`épisode ${i.episode||0}`;
function dRow(it,line,extra){
  return `<div class="dv${dPicked===it.id?' pick':''}" data-row="${esc(it.id)}"><div class="nv">${nvThumb(it)}<div><b>${esc(it.titre)}</b><small>${line}</small></div>${extra||'<span></span>'}</div></div>`;
}
let dCache={};
function paintDuo(){
  const dOpts=[['soiree','À regarder'],['film','Films'],['serie','Séries'],['anime','Animés'],['lire','À lire'],['tout','Tout']].filter(([v])=>v==='tout'||(v==='soiree'?SCATS.some(([t])=>SOIREE(t)&&!catOff(t)):v==='lire'?SCATS.some(([t])=>READ(t)&&!catOff(t)):!catOff(v)));
  if(!dOpts.some(x=>x[0]===dType))dType=dOpts[0][0];
  seg($('#dtype'),dOpts,dType,v=>{dType=v;dPicked='';paintDuo()});
  const P=pairs();dCache={};let h='';
  const reg=it=>{dCache[it.id]=it;return it};
  if(!P.nA||!P.nB){$('#dlist').innerHTML=`<div class="empty"><b>Il manque une liste</b>${!P.nB?'La liste de PPI est vide sur cet appareil.':'La liste de MLO est vide sur cet appareil.'} Remplis les deux, ou active la synchro dans ⚙️ pour récupérer l'autre liste.</div>`;$('#dpick').classList.add('hide');return}
  const W=x=>READ(x.type)?'lire':'voir';
  h+=`<div class="nsec">On veut tous les deux ${dType==='lire'?'le lire':'le voir'} (${P.both.length})</div>`;
  h+=P.both.length?P.both.map(({a,b})=>dRow(reg(a),esc([TNAME[a.type],a.annee].filter(Boolean).join(' · '))+(a.statut==='interesse'||b.statut==='interesse'?` · <span class="hint">${a.statut==='interesse'?'MLO':'PPI'}${a.statut==='interesse'&&b.statut==='interesse'?' et PPI':''} : juste intéressé${a.statut==='interesse'&&b.statut==='interesse'?'s':''}</span>`:''))).join(''):`<p class="hint">Aucun titre en commun dans « À ${dType==='lire'?'lire':'voir'} » pour l'instant.</p>`;
  if(P.together.length)h+=`<div class="nsec">Vous êtes dessus tous les deux</div>`+P.together.map(({a,b})=>dRow(reg(a),`MLO : ${esc(progTxt(a))} · PPI : ${esc(progTxt(b))}`)).join('');
  if(P.loveWant.length)h+=`<div class="nsec">L'un a adoré, l'autre veut le ${dType==='lire'?'lire':'voir'}</div>`+P.loveWant.map(x=>dRow(reg(x.it),`${esc(x.fan)} a adoré <span class="stars">${stars(x.it.note)}</span> · ${esc(x.to)} veut le ${W(x.it)}`)).join('');
  if(P.discover.length)h+=`<div class="nsec">À faire découvrir</div><p class="hint">Les coups de cœur de l'un que l'autre n'a pas dans sa liste.</p>`+P.discover.slice(0,12).map(x=>dRow(reg(x.it),`${esc(x.fan)} a adoré <span class="stars">${stars(x.it.note)}</span> · pas dans la liste de ${esc(x.to)}`,`<button type="button" data-dadd="${esc(x.it.id)}" data-to="${esc(x.to)}">+ À ${W(x.it)} pour ${esc(x.to)}</button>`)).join('');
  $('#dlist').innerHTML=h;
  $('#dpick').classList.toggle('hide',!(P.both.length+P.loveWant.length));
}
/* ajoute un titre dans la liste de l'autre profil (ou la sienne) avec le statut « à voir / à lire » */
function addTo(p,src){
  const it=clean({id:uid(),type:src.type,titre:src.titre,auteur:src.auteur||'',annee:src.annee||'',statut:'avoir',note:0,poster:src.poster,ext:src.ext,inf:src.inf,iTried:src.inf?1:null,tomes:src.tomes,chapitres:src.chapitres,episodes:src.episodes,nbSaisons:src.nbSaisons,cree:Date.now(),maj:Date.now()});
  if(p===profil){put(it);return true}
  const l=listOf(p);if(l.some(x=>x.statut!=='ignore'&&wkey(x.type,x.titre)===wkey(it.type,it.titre)))return true;
  if(!ls.set(pkp(p,'dejavu-items'),[...l,{...it,sy:Date.now()}]))return false;syncSoon();return true;
}
$('#dlist').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.dadd){const it=dCache[b.dataset.dadd];if(!it)return;if(addTo(b.dataset.to,it)){toast(`« ${it.titre} » ajouté à la liste de ${b.dataset.to}.`);paintDuo()}else toast('Impossible d\'enregistrer : la mémoire du navigateur est pleine.')}
});
$('#dpick').addEventListener('click',()=>{
  const P=pairs(),pool=[...P.both.map(x=>x.a),...P.loveWant.map(x=>x.it)].filter(i=>i.id!==dPicked);
  if(!pool.length)return;const it=pool[Math.floor(Math.random()*pool.length)];dPicked=it.id;paintDuo();
  const row=document.querySelector(`[data-row="${CSS.escape(it.id)}"]`);if(row){row.scrollIntoView({behavior:'smooth',block:'center'})}
  toast(`Ce soir : ${it.titre}`);
});
$('#dopen').addEventListener('click',()=>{dPicked='';paintDuo();$('#ovd').classList.add('on')});

/* ---------- calendrier de la semaine : épisodes d'animés, nouvelles séries, films au cinéma ---------- */
let wkOff=0,wkType='tout';const wkCache={};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function weekStart(off){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+7*off);return d}
const JOURS=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
/* déjà dans ma liste ? (même fiche TMDB / AniList ou même titre) */
function inList(x){const e=xid(x.ext);return items.find(i=>i.statut!=='ignore'&&((e&&xid(i.ext)===e)||wkey(i.type,i.titre)===wkey(x.type,x.titre)))}
async function weekData(off){
  const a=weekStart(off),b=new Date(a);b.setDate(b.getDate()+7);const from=ymd(a),to=ymd(new Date(b-1));
  const k=from;if(wkCache[k])return wkCache[k];
  const r={ani:[],serie:[],film:[],errs:0,nokey:!tmdbKey()};
  /* animés : tous les épisodes diffusés au Japon cette semaine, les plus suivis */
  try{for(let p=1;p<=4;p++){const d=await anilist(`query($a:Int,$b:Int,$p:Int){Page(page:$p,perPage:50){pageInfo{hasNextPage} airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME){episode airingAt media{${ANFIELDS} popularity isAdult}}}}`,{a:Math.floor(a/1000)-1,b:Math.floor(b/1000),p});
    for(const s of d.Page.airingSchedules){const m=s.media;if(!m||m.isAdult)continue;const x=fromAniA(m);r.ani.push({...x,day:dayOf(s.airingAt*1000),ep:s.episode,pop:m.popularity||0})}
    if(!d.Page.pageInfo.hasNextPage)break}}catch(e){r.errs++}
  if(tmdbKey()){
    /* nouvelles séries (premier épisode cette semaine) : françaises ou anglophones, ou disponibles en streaming en France ;
       titre lisible (alphabet latin) et résumé en français, sans les animés japonais ni talk-shows / infos / télé-réalité */
    try{const base={'first_air_date.gte':from,'first_air_date.lte':to,sort_by:'popularity.desc',include_null_first_air_dates:'false',without_genres:'10767,10763,10764'};
      const [d1,d2]=await Promise.all([tmdb('/discover/tv',{...base,with_original_language:'fr|en'}),
        tmdb('/discover/tv',{...base,watch_region:'FR',with_watch_monetization_types:'flatrate|free|ads'}).catch(()=>({results:[]}))]);
      const seen=new Set(),latin=t=>/^[\p{Script=Latin}\p{N}\p{P}\p{S}\s]+$/u.test(t||'');
      r.serie=[...d2.results,...d1.results].filter(m=>!seen.has(m.id)&&seen.add(m.id)&&!tmAnime(m)&&m.poster_path&&latin(m.name)&&m.overview&&(m.popularity||0)>=2)
        .sort((x,y)=>(y.popularity||0)-(x.popularity||0)).slice(0,20).map(m=>({...fromTmdb(m,'tv'),day:m.first_air_date,pop:m.popularity||0}))}catch(e){r.errs++}
    /* films qui sortent en France cette semaine (cinéma) */
    try{const d=await tmdb('/discover/movie',{region:'FR','release_date.gte':from,'release_date.lte':to,with_release_type:'2|3',sort_by:'popularity.desc'});
      r.film=d.results.filter(m=>m.poster_path).slice(0,20).map(m=>({...fromTmdb(m,'movie'),pop:m.popularity||0}))}catch(e){r.errs++}
  }
  if(!r.errs)wkCache[k]=r;return r;
}
function wkRow(x,line){
  const have=inList(x),img=safeImg(x.poster),key=esc(JSON.stringify({type:x.type,titre:x.titre,annee:x.annee,poster:x.poster,ext:x.ext,episodes:x.episodes,auteur:x.auteur}));
  return `<div class="nv">${`<span class="th">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:ICON[x.type]}</span>`}<div><b>${esc(x.titre)}</b><small>${line}</small></div>${have?`<span class="wkin">${esc(sLabel(have.statut,have.type))}</span>`:`<button type="button" data-wadd="${key}">+ À voir</button>`}</div>`;
}
async function paintWeek(){
  const a=weekStart(wkOff),e=new Date(a);e.setDate(e.getDate()+6);
  $('#wklbl').textContent=(wkOff===0?'Cette semaine · ':wkOff===1?'Semaine prochaine · ':wkOff===-1?'Semaine dernière · ':'')+a.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' – '+e.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
  const wOpts=[['tout','Tout'],['anime','Animés'],['serie','Séries'],['film','Films']].filter(([v])=>v==='tout'||!catOff(v));if(!wOpts.some(x=>x[0]===wkType))wkType='tout';
  seg($('#wktype'),wOpts,wkType,v=>{wkType=v;paintWeek()});
  const my=wkOff;$('#wklist').innerHTML='<p class="hint">Je cherche les sorties…</p>';$('#wkerr').textContent='';
  const r=await weekData(my);if(my!==wkOff)return;
  const want=t=>!catOff(t)&&(wkType==='tout'||wkType===t);let h='';
  /* mes séries suivies : épisodes connus cette semaine */
  const days=Array.from({length:7},(_,k)=>{const d=new Date(a);d.setDate(d.getDate()+k);return ymd(d)});
  const mine=[];if(want('serie'))for(const it of items)if(tvOf(it)){const c=tvc[it.ext.id];if(!c)continue;const eps=[...(c.up||[]),...(c.last?[c.last]:[])];const seen=new Set();
    for(const ep of eps)if(days.includes(ep.d)&&!seen.has(ep.s+'x'+ep.e)){seen.add(ep.s+'x'+ep.e);mine.push({it,ep})}}
  /* animés : ceux de ma liste toujours, les autres s'ils sont assez populaires (jusqu'à 8 par jour) */
  const aniBy={};if(want('anime'))for(const x of r.ani){const m=inList(x);(aniBy[x.day]=aniBy[x.day]||[]).push({x,m})}
  const serBy={};if(want('serie'))for(const x of r.serie)(serBy[x.day]=serBy[x.day]||[]).push(x);
  for(let k=0;k<7;k++){const d=days[k];let rows='';
    for(const {it,ep} of mine.filter(y=>y.ep.d===d))rows+=`<div class="nv">${nvThumb(it)}<div><b>${esc(it.titre)}</b><small><span class="new">Tu suis · </span>${esc(sxe(ep))}</small></div><span class="wkin">${esc(sLabel(it.statut,it.type))}</span></div>`;
    const an=(aniBy[d]||[]).sort((p,q)=>(q.m?1:0)-(p.m?1:0)||q.x.pop-p.x.pop);const anShow=an.filter((y,i)=>y.m||i<8);
    rows+=anShow.map(({x,m})=>wkRow(x,`${m?'<span class="new">Tu suis · </span>':''}Animé · épisode ${esc(x.ep)}${x.episodes?' / '+esc(x.episodes):''}`)).join('');
    if(an.length>anShow.length)rows+=`<p class="hint wkmore">+ ${an.length-anShow.length} autre${an.length-anShow.length>1?'s':''} animé${an.length-anShow.length>1?'s':''} moins connu${an.length-anShow.length>1?'s':''}</p>`;
    rows+=(serBy[d]||[]).slice(0,6).map(x=>wkRow(x,'Nouvelle série · premier épisode')).join('');
    const lbl=JOURS[k]+' '+new Date(a.getFullYear(),a.getMonth(),a.getDate()+k).getDate();
    h+=`<div class="wkday${d===today()?' tod':''}"><div class="nsec">${esc(lbl)}${d===today()?' · aujourd\'hui':''}</div>${rows||'<p class="hint">Rien de prévu.</p>'}</div>`;
  }
  if(want('film')){h+=`<div class="nsec">Au cinéma cette semaine</div>`+(r.film.length?r.film.map(x=>wkRow(x,'Film · sortie au cinéma en France')).join(''):'<p class="hint">Aucune sortie trouvée.</p>')}
  if(r.nokey&&wkType!=='anime')h='<p class="hint">Ajoute ta clé TMDB dans les réglages pour voir aussi les nouvelles séries et les films.</p>'+h;
  $('#wklist').innerHTML=h+'<p class="hint" style="margin-top:12px">Animés : heure de diffusion au Japon, convertie à ton heure (AniList). Séries et films : TMDB.</p>';
  if(r.errs)$('#wkerr').textContent='Une partie du calendrier n\'a pas pu être chargée. Vérifie ta connexion et réessaie.';
}
$('#nview').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#nview').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));const cal=b.dataset.v==='cal';
  $('#ncal').classList.toggle('hide',!cal);$('#nfollow').classList.toggle('hide',cal);if(cal)paintWeek()});
$('#wkprev').addEventListener('click',()=>{wkOff--;paintWeek()});
$('#wknext').addEventListener('click',()=>{wkOff++;paintWeek()});
$('#wklist').addEventListener('click',e=>{const b=e.target.closest('button[data-wadd]');if(!b)return;let x;try{x=JSON.parse(b.dataset.wadd)}catch(err){return}
  if(!TNAME[x.type])return;if(x.poster&&!safeImg(x.poster))delete x.poster;addTo(profil,x);toast(`« ${x.titre} » ajouté à ta liste (à voir).`);paintWeek()});

/* ---------- synchro entre appareils (Gist GitHub secret) ---------- */
const GH='https://api.github.com',SF=p=>'dejavu-'+p+'.json',RF='dejavu-reglages.json';
const stok=()=>ls.get('dv-sync-tok','');
let syncing=false,again=false,sT=0,sLastRun=0;
class SyncErr extends Error{constructor(c){super(c);this.code=c}}
async function gh(path,opt={}){
  let r;try{r=await fetch(GH+path,{...opt,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+stok(),...(opt.body?{'Content-Type':'application/json'}:{})}})}catch(e){throw new SyncErr('reseau')}
  if(r.status===401)throw new SyncErr('cle');
  if(r.status===403||r.status===404)throw new SyncErr('h'+r.status);
  if(!r.ok)throw new SyncErr('http');
  return r.json();
}
async function fileText(f){if(!f)return'';if(!f.truncated)return f.content||'';const r=await fetch(f.raw_url,{cache:'no-store'});if(!r.ok)throw new SyncErr('http');return r.text()}
const pj=t=>{try{return JSON.parse(t)}catch(e){return null}};
async function findGist(){
  for(let page=1;page<=10;page++){
    const l=await gh('/gists?per_page=100&page='+page);
    const g=l.find(x=>x.files&&x.files[RF]);if(g)return g.id;
    if(l.length<100)return'';
  }
  return'';
}
/* garde la version la plus récente ; à égalité, la plus complète */
function better(a,b){const d=(a.sy||0)-(b.sy||0)||(a.maj||a.cree||0)-(b.maj||b.cree||0)||sig(a).length-sig(b).length||(sig(a)>sig(b)?1:sig(a)<sig(b)?-1:0);return d>=0?a:b}
const sameYear=(a,b)=>!a.annee||!b.annee||String(a.annee)===String(b.annee);
function mergeItems(loc,rem,dl){
  const out=new Map(),byKey=new Map();
  const ok=it=>it&&typeof it==='object'&&it.id&&TNAME[it.type]&&typeof it.titre==='string';
  for(const it of loc){if(!ok(it))continue;const o=out.get(it.id);out.set(it.id,o?better(it,o):it);if(it.statut!=='ignore')byKey.set(wkey(it.type,it.titre),it.id)}
  for(const x of rem){if(!ok(x))continue;const it=x.poster&&!safeImg(x.poster)?{...x,poster:undefined}:x;
    const o=out.get(it.id);if(o){out.set(it.id,better(it,o));continue}
    /* même œuvre ajoutée séparément sur deux appareils : on n'en garde qu'une */
    const k=wkey(it.type,it.titre),kid=byKey.get(k),ko=kid&&out.get(kid);
    if(ko&&it.statut!=='ignore'&&ko.statut!=='ignore'&&sameYear(it,ko)){if(better(it,ko)===it){out.delete(kid);out.set(it.id,it);byKey.set(k,it.id)}continue}
    out.set(it.id,it);
  }
  return [...out.values()].filter(it=>!(dl[it.id]&&dl[it.id]>=(it.sy||0)));
}
function mergeDel(a,b){const r={...a},lim=Date.now()-400*864e5;for(const[k,v]of Object.entries(b||{}))if(typeof v==='number'&&v>(r[k]||0))r[k]=v;for(const k in r)if(r[k]<lim)delete r[k];return r}
function setSync(msg){ls.set('dv-sync-msg',msg);const e=$('#gsync');if(e)paintSync()}
function syncSoon(){if(!stok())return;clearTimeout(sT);sT=setTimeout(()=>syncNow(),2500)}
async function syncNow(manual){
  if(!stok())return;
  if(syncing){again=true;return}
  syncing=true;clearTimeout(sT);sLastRun=Date.now();if(manual)setSync('Synchronisation en cours…');
  try{
    let gid=ls.get('dv-sync-gist',''),g=null;
    if(gid){try{g=await gh('/gists/'+gid)}catch(e){if(e.code!=='h404')throw e;gid=''}}
    if(!g){gid=await findGist();if(gid)g=await gh('/gists/'+gid)}
    const rf=g&&g.files||{},texts={};
    for(const f of [...PROFILS.map(SF),RF])texts[f]=await fileText(rf[f]);
    const files={};let fresh=false;
    for(const p of PROFILS){
      const r=pj(texts[SF(p)])||{};
      const cur=p===profil;
      const loc=cur?items:(a=>Array.isArray(a)?a:[])(ls.get(pkp(p,'dejavu-items'),[]));
      const dl=mergeDel(ls.get(pkp(p,'dv-del'),{}),r.del);
      const merged=mergeItems(loc,Array.isArray(r.items)?r.items:[],dl);
      const sk=[...new Set([...ls.get(pkp(p,'dv-skip'),[]),...(Array.isArray(r.skip)?r.skip:[])])];
      const locSig=JSON.stringify(loc.map(sig).sort()),newSig=JSON.stringify(merged.map(sig).sort());
      ls.set(pkp(p,'dv-del'),dl);ls.set(pkp(p,'dv-skip'),sk);
      if(newSig!==locSig||merged.length!==loc.length){
        if(!ls.set(pkp(p,'dejavu-items'),merged))throw new SyncErr('plein');
        if(cur){items=merged;takeSnap();render();fresh=true}
      }else if(cur)takeSnap();
      if(cur){skipped=new Set(sk)}
      const lc=catsOk(ls.get(pkp(p,'dv-types'),null)),rc=catsOk(r.types);
      const cats=lc&&rc?(rc.t>lc.t?rc:lc):lc||rc;
      if(cats){ls.set(pkp(p,'dv-types'),cats);if(cur&&JSON.stringify(cats)!==JSON.stringify(scat)){scat=cats;paintCats();render();if($('#ovs').classList.contains('on')&&sStep==='ask')sRender()}}
      const body=JSON.stringify({app:'dejavu',version:1,profil:p,items:merged,del:dl,skip:sk,...(cats?{types:cats}:{})});
      const remSig=JSON.stringify((Array.isArray(r.items)?r.items:[]).map(sig).sort());
      if(remSig!==newSig||JSON.stringify(r.del||{})!==JSON.stringify(dl)||JSON.stringify(r.skip||[])!==JSON.stringify(sk)||JSON.stringify(rc)!==JSON.stringify(cats))files[SF(p)]={content:body};
    }
    /* clé TMDB partagée : la plus récente gagne */
    const rr=pj(texts[RF])||{},lt=ls.get('dv-tmdb-t',0),lk=ls.get('dv-tmdb','');
    if(rr.tmdb&&((rr.t||0)>lt||!lk)&&rr.tmdb!==lk){ls.set('dv-tmdb',rr.tmdb);ls.set('dv-tmdb-t',rr.t||0);fresh=true}
    else if((lk||lt)&&(lk!==(rr.tmdb||'')))files[RF]={content:JSON.stringify({app:'dejavu',tmdb:lk,t:lt})};
    if(!g){
      if(!files[RF])files[RF]={content:JSON.stringify({app:'dejavu',tmdb:lk,t:lt})};
      const c=await gh('/gists',{method:'POST',body:JSON.stringify({description:'Déjà vu : synchro de la liste (ne pas supprimer)',public:false,files})});
      gid=c.id;
    }else if(Object.keys(files).length)await gh('/gists/'+gid,{method:'PATCH',body:JSON.stringify({files})});
    ls.set('dv-sync-gist',gid);ls.set('dv-sync-at',Date.now());setSync('');
    if(fresh){fillPosters();checkNew(false)}
  }catch(e){
    const c=e&&e.code;
    setSync(c==='cle'?'La clé GitHub n\'est plus valable (expirée ou supprimée). Crée une nouvelle clé et colle-la ici.':c==='h403'||c==='h404'?'GitHub refuse l\'accès : vérifie que la clé a bien la case « gist » cochée.':c==='plein'?'La mémoire du navigateur est pleine : impossible de recevoir la liste.':'Pas de connexion pour l\'instant. Nouvel essai automatique plus tard.');
    if(manual&&c==='cle')toast('Clé GitHub refusée.');
  }finally{
    syncing=false;
    if(again){again=false;syncSoon()}
  }
}
function paintSync(){
  const on=!!stok(),at=ls.get('dv-sync-at',0),msg=ls.get('dv-sync-msg','');
  $('#gsoff').classList.toggle('hide',on);$('#gson').classList.toggle('hide',!on);
  $('#gsync').textContent=on?(msg||(at?'Activée. Les deux listes (MLO et PPI) sont à jour sur cet appareil depuis '+new Date(at).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'.':'Activée.')):'Pour retrouver les mêmes listes (MLO et PPI) sur l\'ordi et le téléphone. Il faut une clé GitHub gratuite : à créer une seule fois, puis à mettre sur chaque appareil.';
  $('#gsync').classList.toggle('warn',on&&!!msg);
}
async function connectSync(t){
  t=String(t||'').trim();if(!t){$('#gtokmsg').textContent='Colle d\'abord la clé.';return}
  ls.set('dv-sync-tok',t);ls.set('dv-sync-at',0);localStorage.removeItem('dv-sync-gist');$('#gtokmsg').textContent='Connexion…';
  await syncNow(true);
  const msg=ls.get('dv-sync-msg','');
  if(!ls.get('dv-sync-at',0)){if(/clé|refuse/.test(msg)){localStorage.removeItem('dv-sync-tok')}$('#gtokmsg').textContent=msg||'La connexion n\'a pas marché.';paintSync();return}
  $('#gtokmsg').textContent='';$('#gtok').value='';paintSync();toast('Synchro activée. Ta liste est enregistrée en ligne.');
}
$('#gtokok').addEventListener('click',()=>connectSync($('#gtok').value));
$('#gsyncnow').addEventListener('click',async()=>{await syncNow(true);paintSync();if(!ls.get('dv-sync-msg',''))toast('Listes à jour.')});
$('#gsyncoff').addEventListener('click',()=>{['dv-sync-tok','dv-sync-gist','dv-sync-at','dv-sync-msg'].forEach(k=>localStorage.removeItem(k));paintSync();toast('Synchro arrêtée sur cet appareil. La liste reste ici.')});
$('#gsynclink').addEventListener('click',async()=>{
  const u=location.origin+location.pathname+'#cle='+encodeURIComponent(stok());
  if(navigator.share){try{await navigator.share({title:'Déjà vu',text:'Lien de connexion Déjà vu (garde-le pour toi)',url:u});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(u);toast('Lien copié. Envoie-le-toi (mail, message) et ouvre-le sur l\'autre appareil.')}catch(e){prompt('Copie ce lien et ouvre-le sur l\'autre appareil :',u)}
});
document.addEventListener('visibilitychange',()=>{if(!stok())return;if(document.visibilityState==='visible'){if(Date.now()-sLastRun>20000)syncNow()}else if(sT)syncNow()});
window.addEventListener('online',()=>syncNow());

/* ---------- stats : temps passé, lectures, genres, bilan de l'année ---------- */
/* durées par défaut quand TMDB / AniList ne la donnent pas : on le signale par « environ » */
const DUR={film:110,serie:45,anime:24};
const vu=i=>i.statut==='fait'||i.statut==='encours'||i.statut==='abandon';
function epsSeen(i){
  /* séries : épisodes vus d'après la saison et l'épisode, ou toute la série si vue */
  const inf=i.inf||{},s=Array.isArray(inf.s)?inf.s:null;
  if(i.type==='anime')return i.statut==='fait'?(i.episodes||inf.n||i.episode||0):(i.episode||0);
  if(i.statut==='fait')return inf.n||(s?s.reduce((a,b)=>a+b,0):0);
  const sa=i.saison||1;let n=i.episode||0;for(let k=1;k<sa;k++)n+=s&&s[k-1]!=null?s[k-1]:10;return n;
}
function minutesOf(i){
  if(!vu(i))return {m:0,est:false};
  if(i.type==='film')return i.statut==='fait'?{m:(i.inf&&i.inf.d)||DUR.film,est:!(i.inf&&i.inf.d)}:{m:0,est:false};
  if(i.type!=='serie'&&i.type!=='anime')return {m:0,est:false};
  let n=epsSeen(i),est=!(i.inf&&i.inf.d);
  if(!n&&i.statut==='fait'){n=i.type==='anime'?12:(i.nbSaisons||1)*10;est=true}
  return {m:n*((i.inf&&i.inf.d)||DUR[i.type]),est};
}
const tomesOf=i=>i.type!=='manga'||!vu(i)?0:(i.statut==='fait'?(i.tome||i.tomes||0):(i.tome||0));
const chapsOf=i=>i.type!=='webtoon'||!vu(i)?0:(i.statut==='fait'?(i.chapitre||i.chapitres||0):(i.chapitre||0));
const fmtDur=m=>{const h=Math.round(m/60);if(h<1)return m+' min';if(h<48)return h+' h';const j=Math.floor(h/24),r=h%24;return j+' jour'+(j>1?'s':'')+(r?' '+r+' h':'')};
const nf=n=>Number(n).toLocaleString('fr-FR');
let stYear='';
function statsYears(){return [...new Set(items.filter(i=>vu(i)&&tOn(i)&&i.date).map(i=>i.date.slice(0,4)))].filter(y=>/^\d{4}$/.test(y)).sort().reverse()}
function paintStats(){
  const ys=statsYears(),cy=String(new Date().getFullYear());
  if(stYear&&!ys.includes(stYear))stYear='';
  seg($('#styear'),[['','Depuis le début'],...ys.slice(0,6).map(y=>[y,y===cy?'Cette année':y])],stYear,v=>{stYear=v;paintStats()});
  const L=items.filter(i=>vu(i)&&tOn(i)&&(!stYear||(i.date||'').startsWith(stYear)));
  let mins=0,est=false;for(const i of L){const r=minutesOf(i);mins+=r.m;if(r.m&&r.est)est=true}
  const cnt=t=>L.filter(i=>i.type===t&&i.statut==='fait').length;
  const tomes=L.reduce((a,i)=>a+tomesOf(i),0),chaps=L.reduce((a,i)=>a+chapsOf(i),0);
  const eps=L.filter(i=>i.type==='serie'||i.type==='anime').reduce((a,i)=>a+epsSeen(i),0);
  const tile=(n,l,s)=>`<div class="stile"><b>${n}</b><span>${l}</span>${s?`<small>${s}</small>`:''}</div>`;
  let h='';
  if(!L.length){$('#stbody').innerHTML=`<div class="empty"><b>Pas encore de stats</b>${stYear?'Rien de vu ou lu avec une date en '+esc(stYear)+'.':'Marque des titres comme vus ou lus et je fais les comptes.'}</div>`;return}
  h+=`<div class="shero"><span>${stYear?(stYear===cy?'Cette année':'En '+esc(stYear))+', tu as passé':'Tu as passé'}</span><b>${est?'environ ':''}${esc(fmtDur(mins))}</b><span>devant des films, séries et animés${eps?` · ${nf(eps)} épisode${eps>1?'s':''}`:''}</span></div>`;
  h+='<div class="stiles">'+[
    tile(cnt('film'),'film'+(cnt('film')>1?'s':'')+' vu'+(cnt('film')>1?'s':'')),
    tile(cnt('serie'),'série'+(cnt('serie')>1?'s':'')+' finie'+(cnt('serie')>1?'s':'')),
    tile(cnt('anime'),'animé'+(cnt('anime')>1?'s':'')+' fini'+(cnt('anime')>1?'s':'')),
    tile(cnt('livre'),'livre'+(cnt('livre')>1?'s':'')+' lu'+(cnt('livre')>1?'s':'')),
    tile(nf(tomes),'tome'+(tomes>1?'s':'')+' de manga',cnt('manga')?cnt('manga')+' série'+(cnt('manga')>1?'s':'')+' terminée'+(cnt('manga')>1?'s':''):''),
    tile(nf(chaps),'chapitre'+(chaps>1?'s':'')+' de webtoon'),
    tile(cnt('spectacle'),'spectacle'+(cnt('spectacle')>1?'s':''))].join('')+'</div>';
  /* genres préférés : plus le titre est bien noté, plus il compte */
  const G=new Map();
  for(const i of L)for(const g of genresOf(i)){const o=G.get(g)||{n:0,s:0,k:0,sc:0};o.n++;if(i.note){o.s+=i.note;o.k++}o.sc+=i.note?i.note-2:1;G.set(g,o)}
  const top=[...G].filter(([,o])=>o.sc>0).sort((a,b)=>b[1].sc-a[1].sc||b[1].n-a[1].n).slice(0,6);
  if(top.length){const mx=top[0][1].sc;
    h+='<div class="nsec">Mes genres préférés</div><p class="hint">Calculé avec tes notes : un titre noté 5 étoiles compte plus qu\'un titre noté 2.</p><div class="bars">'+top.map(([g,o])=>`<div class="brow" title="${esc(g)} : ${o.n} titre${o.n>1?'s':''}${o.k?', moyenne '+(o.s/o.k).toFixed(1).replace('.',',')+' étoiles':''}"><span class="bl">${esc(g)}</span><span class="bt"><i style="width:${Math.max(4,Math.round(o.sc/mx*100))}%"></i></span><span class="bv">${o.n} titre${o.n>1?'s':''}${o.k?' · ★ '+(o.s/o.k).toFixed(1).replace('.',','):''}</span></div>`).join('')+'</div>';}
  else h+='<div class="nsec">Mes genres préférés</div><p class="hint">Les genres arrivent petit à petit depuis TMDB et AniList. Reviens un peu plus tard.</p>';
  /* bilan de l'année : mois par mois, coups de cœur */
  if(stYear){
    const M=Array(12).fill(0);for(const i of L)if(i.statut==='fait'){const m=+(i.date||'').slice(5,7);if(m>=1&&m<=12)M[m-1]++}
    const mx=Math.max(1,...M),MN=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
    const best=M.indexOf(Math.max(...M));
    h+=`<div class="nsec">Mois par mois</div>${M.some(Boolean)?`<p class="hint">Titres terminés chaque mois. Ton mois le plus chargé : ${['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][best]} (${M[best]}).</p>`:''}<div class="months">${M.map((n,k)=>`<div class="mo" title="${MN[k]} : ${n} titre${n>1?'s':''}"><span class="mv">${n||''}</span><i style="height:${n?Math.max(6,Math.round(n/mx*100)):0}%"></i><span class="ml">${['jan','fév','mar','avr','mai','jun','jul','aoû','sep','oct','nov','déc'][k]}</span></div>`).join('')}</div>`;
  }
  const fav=L.filter(i=>i.note===5).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,8);
  if(fav.length)h+=`<div class="nsec">Mes coups de cœur${stYear?' de '+(stYear===cy?'l\'année':esc(stYear)):''}</div>`+fav.map(i=>`<div class="nv">${nvThumb(i)}<div><b>${esc(i.titre)}</b><small>${esc([TNAME[i.type],i.date?fmtDate(i.date):''].filter(Boolean).join(' · '))}</small></div><span class="stars">★★★★★</span></div>`).join('');
  if(est)h+='<p class="hint" style="margin-top:14px">« Environ » : quand je ne connais pas la durée exacte, je compte 1 h 50 par film, 45 min par épisode de série et 24 min par épisode d\'animé.</p>';
  $('#stbody').innerHTML=h;
}
$('#stats').addEventListener('click',()=>{const ys=statsYears(),cy=String(new Date().getFullYear());stYear=ys.includes(cy)?cy:'';paintStats();$('#ovst').classList.add('on')});

/* ---------- réglages ---------- */
function paintSettings(){
  $('#gtm').textContent=tmdbKey()?'La clé est en place : les affiches des films et séries s\'affichent.':'Sans clé TMDB, les films et séries n\'ont pas d\'affiche. Colle ici ta clé « API Key ».';
  $('#gkey').value=ls.get('dv-tmdb','');
  const l=ls.get(pk('dv-lastexp'),0);$('#gsave').textContent=(stok()?'Les listes sont enregistrées sur cet appareil et en ligne (synchro activée). Tu peux quand même télécharger une sauvegarde.':'Les listes sont enregistrées dans ce navigateur, sur cet appareil. '+(l?'Dernière sauvegarde téléchargée le '+new Date(l).toLocaleDateString('fr-FR')+'.':'Télécharge une sauvegarde de temps en temps pour ne rien perdre.'))+' Le fichier contient les listes de MLO et de PPI.';
}
async function paintStore(){
  const w=[];
  if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))
    w.push(navigator.standalone?'Tu utilises l\'icône de l\'écran d\'accueil : ouvre toujours Déjà vu depuis cette icône. Dans Safari, c\'est une autre liste, séparée.':'Tu es dans Safari : la liste de l\'icône de l\'écran d\'accueil est une autre liste, séparée. Choisis l\'un ou l\'autre et garde-le. Safari peut aussi effacer la liste si tu n\'ouvres pas le site pendant 7 jours : l\'icône de l\'écran d\'accueil évite ça.');
  try{if(navigator.storage&&navigator.storage.persisted&&!(await navigator.storage.persisted())&&!w.length)w.push('Ce navigateur peut effacer la liste s\'il manque de place. Télécharge une sauvegarde de temps en temps.')}catch(e){}
  $('#gwarn').textContent=w.join(' ');
}
$('#gear').addEventListener('click',()=>{paintSettings();paintCats();paintSync();$('#gtokmsg').textContent='';paintStore();$('#gmsg').textContent='';$('#ovg').classList.add('on')});
$('#gkeyok').addEventListener('click',()=>{const v=$('#gkey').value.trim();ls.set('dv-tmdb',v);ls.set('dv-tmdb-t',Date.now());syncSoon();pcache=Object.fromEntries(Object.entries(pcache).filter(([,v])=>v));ls.set('dv-pc',pcache);items=items.map(i=>({...i,pTried:undefined}));persist(true);paintSettings();toast(v?'Clé enregistrée.':'Clé retirée.');fillPosters()});
/* sauvegarde : un seul fichier avec les deux listes (MLO et PPI) ; la clé GitHub n'y est jamais */
const listOf=p=>p===profil?items:(a=>Array.isArray(a)?a:[])(ls.get(pkp(p,'dejavu-items'),[]));
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#gexp').addEventListener('click',()=>{
  const profils={},skip={};for(const p of PROFILS){profils[p]=listOf(p);skip[p]=ls.get(pkp(p,'dv-skip'),[])}
  download('dejavu-sauvegarde-'+today()+'.json',JSON.stringify({app:'dejavu',version:2,exporte:new Date().toISOString(),profils,skip,tmdb:ls.get('dv-tmdb','')||undefined},null,1),'application/json');
  const now=Date.now();for(const p of PROFILS)ls.set(pkp(p,'dv-lastexp'),now);paintSettings();paintBackupNudge();
  toast('Sauvegarde téléchargée (listes de MLO et PPI).');
});
/* tableau pour Excel / Numbers : la liste du profil affiché */
$('#gcsv').addEventListener('click',()=>{
  const c=v=>{const t=String(v??'');return /[;"\n\r]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};
  const H=['Type','Titre','Auteur','Année','Statut','Ma note','Date','Saison','Épisode','Tome','Chapitre','Genres','Lieu','Commentaire','Ajouté le'];
  const rows=items.filter(i=>i.statut!=='ignore').sort((a,b)=>a.type.localeCompare(b.type)||norm(a.titre).localeCompare(norm(b.titre),'fr')).map(i=>[TNAME[i.type],i.titre,i.auteur,i.annee,sLabel(i.statut,i.type),i.note||'',i.date,i.saison,i.episode,i.tome,i.chapitre,genresOf(i).join(', '),i.lieu,i.commentaire,i.cree?dayOf(i.cree):'']);
  download('dejavu-'+profil+'-'+today()+'.csv','﻿'+[H,...rows].map(r=>r.map(c).join(';')).join('\r\n'),'text/csv');
  toast('Tableau téléchargé ('+rows.length+' titres).');
});
/* fusionne une liste sauvegardée dans une liste existante : même identifiant ou même titre = mis à jour */
function restoreInto(list,arr){
  const okT=new Set(Object.keys(TNAME)),now=Date.now();let n=0;list=[...list];
  for(const x of arr){if(!x||!okT.has(x.type)||typeof x.titre!=='string')continue;const it={...x,id:String(x.id||uid())};
    if(it.poster&&!safeImg(it.poster))delete it.poster;const i=list.findIndex(y=>y.id===it.id||(y.type===it.type&&norm(y.titre)===norm(it.titre)));
    /* l'heure de modification sert à la synchro : seulement si le titre change vraiment */
    if(i>=0){const m={...list[i],...it,id:list[i].id};list[i]=sig(m)===sig(list[i])?list[i]:{...m,sy:now}}else list.push({...it,sy:now});n++}
  return [list,n];
}
$('#gimp').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());const msg=[];
    if(d&&d.profils&&typeof d.profils==='object'){
      for(const p of PROFILS){const arr=d.profils[p];if(!Array.isArray(arr))continue;
        const[l,n]=restoreInto(listOf(p),arr);
        if(p===profil){items=l;persist()}else{if(!ls.set(pkp(p,'dejavu-items'),l))throw 0;syncSoon()}
        const sk=d.skip&&Array.isArray(d.skip[p])?d.skip[p]:[];if(sk.length){const m=[...new Set([...ls.get(pkp(p,'dv-skip'),[]),...sk])];ls.set(pkp(p,'dv-skip'),m);if(p===profil)skipped=new Set(m)}
        msg.push(`${n} titre${n>1?'s':''} pour ${p}`)}
      if(d.tmdb&&!tmdbKey()){ls.set('dv-tmdb',d.tmdb);ls.set('dv-tmdb-t',Date.now());paintSettings()}
      if(!msg.length)throw 0;
    }else{
      const arr=Array.isArray(d)?d:d.items;if(!Array.isArray(arr))throw 0;
      const[l,n]=restoreInto(items,arr);items=l;persist();msg.push(`${n} titre${n>1?'s':''} dans la liste de ${profil}`);
    }
    render();$('#gmsg').textContent='Restauré : '+msg.join(', ')+'.';fillPosters();
  }catch(err){$('#gmsg').textContent='Ce fichier n\'est pas une sauvegarde Déjà vu.'}
  e.target.value='';
});
/* petit rappel dans la liste quand il n'y a ni synchro ni sauvegarde récente */
function paintBackupNudge(){
  const l=ls.get(pk('dv-lastexp'),0),n=items.filter(i=>i.statut!=='ignore').length,hush=ls.get('dv-nudge-off',0);
  const show=!stok()&&n>=15&&Date.now()-l>30*864e5&&Date.now()-hush>14*864e5;
  $('#note').innerHTML=show?`<div class="nudge"><span>${l?'Ta dernière sauvegarde date du '+esc(new Date(l).toLocaleDateString('fr-FR'))+'.':'Tu n\'as jamais sauvegardé ta liste.'} Un fichier de secours évite de tout perdre.</span><button type="button" id="nudgego">Sauvegarder</button><button type="button" class="lnk" id="nudgeno" aria-label="Plus tard">Plus tard</button></div>`:'';
}
$('#note').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='nudgego')$('#gexp').click();else if(b.id==='nudgeno'){ls.set('dv-nudge-off',Date.now());paintBackupNudge()}});

/* ---------- filtres ---------- */
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fType=b.dataset.t;shown=60;document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
document.querySelector('.chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fStat=b.dataset.s;shown=60;document.querySelectorAll('.chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
$('#q').addEventListener('input',e=>{q=e.target.value;shown=60;render()});
$('#tri').addEventListener('change',e=>{tri=e.target.value;shown=60;render()});
$('#genre').addEventListener('change',e=>{fGenre=e.target.value;shown=60;render()});
$('#fnote').addEventListener('change',e=>{fNote=e.target.value;shown=60;render()});
$('#add').addEventListener('click',()=>openForm(null));
$('#mtop').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('storage',e=>{if(e.key===IKEY()){items=ls.get(IKEY(),[]);if(!Array.isArray(items))items=[];takeSnap();render()}});

/* ---------- changement de profil ---------- */
function paintProfil(){$('#profil').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===profil));document.title='Déjà vu · '+profil;document.documentElement.dataset.p=profil;const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=profil==='PPI'?'#ff8dc0':'#111111'}
$('#profil').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.p===profil||!PROFILS.includes(b.dataset.p))return;
  profil=b.dataset.p;ls.set('dv-profil',profil);
  items=ls.get(IKEY(),[]);if(!Array.isArray(items))items=[];takeSnap();
  skipped=new Set(ls.get(pk('dv-skip'),[]));sLast=null;sStep='ask';
  sgLoad();scat=catsOk(ls.get(pk('dv-types'),null))||{off:[],t:0};paintCats();
  q='';$('#q').value='';fGenre='';shown=60;paintProfil();render();paintBackupNudge();fillPosters();checkNew(false);toast('Liste de '+profil+'.')});
paintProfil();

render();paintBackupNudge();
if(profil==='MLO'&&ls.get('dejavu-items',null)===null){fetch('depart.json').then(r=>r.ok?r.json():null).then(d=>{if(!d||!Array.isArray(d.items)||profil!=='MLO'||items.length)return;items=d.items.filter(x=>x&&x.titre&&TNAME[x.type]);takeSnap();persist();render();fillPosters()}).catch(()=>{})}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if(ls.get(pk('dv-nvvu'),'')==='')ls.set(pk('dv-nvvu'),today());
checkNew(false,true);
fillPosters();
/* lien de connexion envoyé depuis un autre appareil */
function linkCle(){const m=location.hash.match(/^#cle=([^&]+)/);if(!m)return false;history.replaceState(null,'',location.pathname+location.search);connectSync(decodeURIComponent(m[1])).then(()=>{paintSettings();paintStore();paintSync();$('#ovg').classList.add('on')});return true}
window.addEventListener('hashchange',linkCle);
if(!linkCle()&&stok())syncNow();
}
