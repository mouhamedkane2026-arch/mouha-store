'use strict';
const T = {
  fr:{home:'Accueil',favs:'Favoris',settings:'Paramètres',language:'Langue',clearfav:'Effacer mes favoris',done:'C’est fait.',about:'À propos',publisher:'Éditeur',creator:'Créateur',help:'Aide à l’installation',admin:'Admin',search:'Rechercher un jeu…',popular:'Jeux populaires',latest:'Derniers ajouts',reco:'Recommandés',cats:'Catégories',all:'Tous',none:'Aucun jeu pour le moment.',nofav:'Aucun favori.',download:'TÉLÉCHARGER',files:'Fichiers nécessaires',install:'Installation',version:'Version',size:'Taille',platform:'Plateforme',shots:"Captures d'écran",addfav:'Ajouter aux favoris',delfav:'Retirer des favoris',setup:"La boutique n'est pas encore connectée à la base de données.",err:'Connexion impossible. Réessayez.'},
  wo:{home:'Dalal',favs:'Yi ma neex',settings:'Paramètres',language:'Làkk',clearfav:'Far yi ma neex',done:'Def nañu ko.',about:'Ci mbirum appli bi',publisher:'Éditeur',creator:'Ki ko defar',help:'Ndimbal ngir installer',admin:'Admin',search:'Seetal po…',popular:'Po yi gën a siiw',latest:'Po yu bees',reco:'Yi nu lay digal',cats:'Xeeti po',all:'Yépp',none:'Amul benn po ba leegi.',nofav:'Amul dara fi.',download:'YEBAL',files:'Fichier yi la soxla',install:'Naka ngay def ngir installer',version:'Version',size:'Dayo',platform:'Appareil',shots:'Nataal yi',addfav:'Yokk ci yi ma neex',delfav:'Dindi ci yi ma neex',setup:'Boutique bi jokkoogul ak base de données bi.',err:'Jokkoo bi antul. Jéemaatal.'}
};
const PLAT={android:'Android',ppsspp:'PPSSPP',ios:'iOS'};
const HELP={
  APK:"Ouvrez le fichier APK, puis autorisez l'installation depuis votre navigateur si Android le demande.",
  OBB:"Extrayez l'archive si nécessaire, puis placez le dossier dans Android/obb/. Ouvrez le jeu après.",
  DATA:"Extrayez l'archive, puis placez le dossier dans Android/data/. Sur Android 11 et plus, il peut falloir un gestionnaire de fichiers compatible.",
  ISO:"Installez PPSSPP, puis ouvrez dans PPSSPP le dossier qui contient le fichier ISO ou CSO.",
  STORE:"Le lien ouvre l'App Store ou TestFlight. Suivez les instructions d'Apple."
};
const app=document.getElementById('app');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let lang=store.get('lang','fr'), session=store.get('session',null), games=[], cats=[], filter={q:'',cat:''};
const t=k=>T[lang][k];
const ready=()=>CONFIG.url.startsWith('https://');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https:\/\/[^\s'"()\\]+$/i.test(u||'')?u:'';
const bg=u=>safe(u)?`style="background-image:url('${esc(u)}')"`:'';
function toast(m){const e=document.getElementById('toast');e.textContent=m;e.style.display='block';clearTimeout(toast.i);toast.i=setTimeout(()=>e.style.display='none',4000)}

async function api(path,{method='GET',body,headers={},raw}={}){
  if(session && Date.now()>session.exp && !path.startsWith('/auth')) await refresh();
  const h={apikey:CONFIG.key,...headers};
  if(session && !path.startsWith('/auth')) h.Authorization='Bearer '+session.token;
  if(body && !raw){h['Content-Type']='application/json';body=JSON.stringify(body)}
  const r=await fetch(CONFIG.url.replace(/\/$/,'')+path,{method,headers:h,body});
  const txt=await r.text(); const data=txt?JSON.parse(txt):null;
  if(!r.ok) throw new Error(data?.message||data?.msg||data?.error_description||('Erreur '+r.status));
  return data;
}
function keep(d){session={token:d.access_token,refresh:d.refresh_token,exp:Date.now()+(d.expires_in-60)*1000};store.set('session',session)}
function logout(){session=null;store.set('session',null)}
async function refresh(){
  try{keep(await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh}}))}catch{logout()}
}
async function load(){
  if(!ready()){games=[];cats=[];return}
  [games,cats]=await Promise.all([api('/rest/v1/games?select=*&order=created_at.desc'),api('/rest/v1/categories?select=*&order=name')]);
}
const published=()=>games.filter(g=>g.published);
const catName=id=>cats.find(c=>c.id===id)?.name||'';
const card=g=>`<a class="card" href="#/jeu/${esc(g.id)}"><div class="img" ${bg(g.cover_url)}></div><div class="t">${esc(g.title)}<small>${esc(PLAT[g.platform])} · ${esc(g.size)}</small></div></a>`;
const grid=(l,msg)=>l.length?`<div class="grid">${l.map(card).join('')}</div>`:`<div class="empty">${esc(msg||t('none'))}</div>`;

function home(){
  const all=published(), pop=all.filter(g=>g.popular);
  app.innerHTML=`${ready()?'':`<div class="box">${esc(t('setup'))}</div>`}
  <input id="q" type="search" placeholder="${esc(t('search'))}" value="${esc(filter.q)}">
  <h2>${t('cats')}</h2><div class="chips"><button data-c="">${t('all')}</button>${cats.map(c=>`<button data-c="${c.id}">${esc(c.name)}</button>`).join('')}</div>
  <div id="list"></div>`;
  const draw=()=>{
    app.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===filter.cat));
    const list=document.getElementById('list');
    if(filter.q||filter.cat){
      list.innerHTML='<h2></h2>'+grid(all.filter(g=>g.title.toLowerCase().includes(filter.q.toLowerCase())&&(!filter.cat||String(g.category_id)===filter.cat)));return;
    }
    if(!all.length){list.innerHTML=`<h2>${t('latest')}</h2>${grid([])}`;return}
    list.innerHTML=(pop.length?`<h2>${t('popular')}</h2><div class="banner">${pop.map(g=>`<a href="#/jeu/${esc(g.id)}" ${bg(g.screenshots?.[0]||g.cover_url)}>${esc(g.title)}</a>`).join('')}</div>`:'')+
      `<h2>${t('latest')}</h2>${grid(all.slice(0,8))}`+
      (all.some(g=>g.recommended)?`<h2>${t('reco')}</h2>${grid(all.filter(g=>g.recommended))}`:'')+
      `<h2>${t('all')}</h2>${grid(all)}`;
  };
  document.getElementById('q').oninput=e=>{filter.q=e.target.value;draw()};
  app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{filter.cat=b.dataset.c;draw()});
  draw();
}

function detail(id){
  const g=games.find(x=>x.id===id);
  if(!g){app.innerHTML=`<div class="empty">${t('none')}</div>`;return}
  const favs=store.get('favs',[]), fav=favs.includes(id), files=g.files||[];
  const kinds=[...new Set(files.map(f=>f.kind))];
  app.innerHTML=`${safe(g.cover_url)?`<img class="cover" src="${esc(g.cover_url)}" alt="">`:''}
  <h1>${esc(g.title)}</h1>
  <button class="btn2" id="fav">${fav?t('delfav'):t('addfav')}</button>
  <div class="box">${t('version')} : ${esc(g.version)}<br>${t('size')} : ${esc(g.size)}<br>${t('platform')} : ${esc(PLAT[g.platform])} ${esc(g.compat)}<br>${esc(catName(g.category_id))}${g.is_mod?' · MOD':''}</div>
  <p class="desc">${esc(lang==='wo'&&g.description_wo?g.description_wo:g.description_fr)}</p>
  ${g.screenshots?.length?`<h2>${t('shots')}</h2><div class="shots">${g.screenshots.filter(safe).map(u=>`<img src="${esc(u)}" alt="">`).join('')}</div>`:''}
  <h2>${t('files')}</h2>
  ${files.map((f,i)=>`<div class="box"><b>${i+1}. ${esc(f.kind)}</b> ${esc(f.name)} ${esc(f.size)}<br>${safe(f.url)?`<a class="btn wide" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${t('download')} ${esc(f.kind)}</a>`:''}</div>`).join('')}
  <h2>${t('install')}</h2><ol>${kinds.map(k=>`<li><b>${esc(k)}</b> : ${esc(HELP[k]||'')}</li>`).join('')}</ol>
  ${g.install_notes?`<p class="desc">${esc(g.install_notes)}</p>`:''}`;
  document.getElementById('fav').onclick=()=>{store.set('favs',fav?favs.filter(x=>x!==id):[...favs,id]);detail(id)};
}

function favorites(){const f=store.get('favs',[]);app.innerHTML=`<h1>${t('favs')}</h1>${grid(published().filter(g=>f.includes(g.id)),t('nofav'))}`}

function settings(){
  app.innerHTML=`<h1>${t('settings')}</h1>
  <div class="box"><b>Administration</b><br>Ajouter, modifier ou supprimer des jeux.<br><a class="btn wide" href="#/admin">Gérer les jeux</a></div>
  <div class="box"><label>${t('language')}<select id="sl"><option value="fr">Français</option><option value="wo">Wolof</option></select></label></div>
  <div class="box"><button class="btn2 wide" id="cf">${t('clearfav')}</button></div>
  <h2>${t('help')}</h2>${Object.entries(HELP).map(([k,v])=>`<div class="box"><b>${k}</b><br>${esc(v)}</div>`).join('')}
  <h2>${t('about')}</h2><div class="box"><b>MOUHA GAMING STORE</b><br>${t('publisher')} : MOUHA GAMING PROD<br>${t('creator')} : MOUHAMED KANE</div>`;
  const s=document.getElementById('sl'); s.value=lang;
  s.onchange=()=>{lang=s.value;store.set('lang',lang);route()};
  document.getElementById('cf').onclick=()=>{store.set('favs',[]);toast(t('done'))};
}

/* ---------- Administration (en français) ---------- */
async function admin(){
  if(!ready()){app.innerHTML=`<div class="box">${t('setup')}</div>`;return}
  if(!session){
    app.innerHTML=`<h1>Connexion administrateur</h1><form id="f"><input name="email" type="email" placeholder="E-mail" required><input name="password" type="password" placeholder="Mot de passe" required><button class="wide">Se connecter</button></form>`;
    document.getElementById('f').onsubmit=async e=>{e.preventDefault();try{keep(await api('/auth/v1/token?grant_type=password',{method:'POST',body:Object.fromEntries(new FormData(e.target))}));await load();admin()}catch(x){toast(x.message)}};
    return;
  }
  let ok=false; try{ok=await api('/rest/v1/rpc/is_admin',{method:'POST',body:{}})}catch(x){toast(x.message)}
  if(!ok){logout();app.innerHTML=`<div class="box">Ce compte n'est pas administrateur.</div>`;return}
  app.innerHTML=`<h1>Ma boutique</h1><div class="row"><a class="btn" href="#/edit/new">+ Ajouter un jeu</a><button class="btn2" id="out">Déconnexion</button></div>
  <h2>Jeux (${games.length})</h2>${games.length?games.map(g=>`<div class="box"><b>${esc(g.title)}</b> · ${g.published?'Publié':'Brouillon'}<div class="row"><a class="btn" href="#/edit/${g.id}">Modifier</a><button class="btn2" data-pub="${g.id}">${g.published?'Retirer':'Publier'}</button><button class="btn2" data-del="${g.id}">Supprimer</button></div></div>`).join(''):'<div class="empty">Aucun jeu.</div>'}
  <h2>Catégories</h2>${cats.map(c=>`<div class="box row"><span style="flex:1">${esc(c.name)}</span><button class="btn2" data-ren="${c.id}">Renommer</button><button class="btn2" data-dc="${c.id}">Supprimer</button></div>`).join('')}
  <form id="nc" class="row"><input name="name" placeholder="Nouvelle catégorie" required><button>Ajouter</button></form>`;
  const run=async fn=>{try{await fn();await load();admin()}catch(x){toast(x.message)}};
  const on=(a,fn)=>app.querySelectorAll(`[data-${a}]`).forEach(b=>b.onclick=()=>fn(b.dataset[a]));
  document.getElementById('out').onclick=()=>{logout();load().then(admin)};
  on('pub',id=>run(()=>api('/rest/v1/games?id=eq.'+id,{method:'PATCH',body:{published:!games.find(g=>g.id===id).published}})));
  on('del',id=>confirm('Supprimer définitivement ce jeu ?')&&run(()=>api('/rest/v1/games?id=eq.'+id,{method:'DELETE'})));
  on('ren',id=>{const n=prompt('Nouveau nom',catName(Number(id)));if(n?.trim())run(()=>api('/rest/v1/categories?id=eq.'+id,{method:'PATCH',body:{name:n.trim()}}))});
  on('dc',id=>confirm('Supprimer cette catégorie ?')&&run(()=>api('/rest/v1/categories?id=eq.'+id,{method:'DELETE'})));
  document.getElementById('nc').onsubmit=e=>{e.preventDefault();run(()=>api('/rest/v1/categories',{method:'POST',body:{name:e.target.name.value.trim()}}))};
}

async function upload(file){
  if(file.size>2*1024*1024) throw new Error('Image trop lourde (2 Mo maximum)');
  const name=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+(file.type.split('/')[1]||'jpg');
  await api('/storage/v1/object/images/'+name,{method:'POST',body:file,raw:true,headers:{'Content-Type':file.type}});
  return CONFIG.url.replace(/\/$/,'')+'/storage/v1/object/public/images/'+name;
}

function edit(id){
  if(!session){location.hash='#/admin';return}
  const g=games.find(x=>x.id===id)||{platform:'android',files:[],screenshots:[]};
  const inp=(n,l)=>`<label>${l}<input name="${n}" value="${esc(g[n])}"></label>`;
  const area=(n,l)=>`<label>${l}<textarea name="${n}" rows="4">${esc(g[n])}</textarea></label>`;
  const box=(n,l)=>`<p><label><input type="checkbox" name="${n}" ${g[n]?'checked':''}>${l}</label></p>`;
  app.innerHTML=`<h1>${id==='new'?'Ajouter un jeu':'Modifier le jeu'}</h1><form id="f">
  ${inp('title','Nom du jeu')}
  <label>Catégorie<select name="category_id"><option value="">—</option>${cats.map(c=>`<option value="${c.id}" ${c.id===g.category_id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
  <label>Plateforme<select name="platform">${Object.entries(PLAT).map(([k,v])=>`<option value="${k}" ${k===g.platform?'selected':''}>${v}</option>`).join('')}</select></label>
  ${inp('version','Version')}${inp('size','Taille totale (ex. 1,2 Go)')}${inp('compat','Compatibilité (ex. Android 8 et plus)')}
  ${area('description_fr','Description en français')}${area('description_wo','Description en wolof (facultatif)')}
  <label>Affiche<input type="file" id="cover" accept="image/*"></label>
  <label>Captures d'écran (4 maximum ; remplacent les anciennes)<input type="file" id="shots" accept="image/*" multiple></label>
  <h2>Fichiers</h2><div id="files"></div><button type="button" class="btn2" id="addf">+ Ajouter un fichier</button>
  ${area('install_notes',"Instructions en plus (facultatif)")}
  ${box('is_mod','Jeu MOD')}${box('popular','Populaire (bannière)')}${box('recommended','Recommandé')}
  ${box('rights',"J'ai le droit de distribuer ce jeu")}${box('published','Publier')}
  <button class="wide" id="save">Enregistrer</button></form>`;
  const addFile=(f={})=>{
    const d=document.createElement('div');d.className='box file';
    d.innerHTML=`<select class="k">${Object.keys(HELP).map(k=>`<option ${k===f.kind?'selected':''}>${k}</option>`).join('')}</select><input class="n" placeholder="Nom du fichier" value="${esc(f.name)}"><input class="u" type="url" placeholder="Lien https (MediaFire, App Store…)" value="${esc(f.url)}"><input class="s" placeholder="Taille" value="${esc(f.size)}"><button type="button" class="btn2">Enlever</button>`;
    d.querySelector('button').onclick=()=>d.remove();document.getElementById('files').appendChild(d);
  };
  (g.files?.length?g.files:[{}]).forEach(addFile);
  document.getElementById('addf').onclick=()=>addFile();
  document.getElementById('f').onsubmit=async e=>{
    e.preventDefault();
    const d=new FormData(e.target), v=n=>(d.get(n)||'').trim();
    const row={};
    ['title','version','size','compat','description_fr','description_wo','install_notes'].forEach(n=>row[n]=v(n));
    ['is_mod','popular','recommended','rights','published'].forEach(n=>row[n]=d.has(n));
    row.platform=v('platform');row.category_id=v('category_id')?Number(v('category_id')):null;
    row.files=[...app.querySelectorAll('.file')].map(x=>({kind:x.querySelector('.k').value,name:x.querySelector('.n').value.trim(),url:x.querySelector('.u').value.trim(),size:x.querySelector('.s').value.trim()})).filter(f=>f.url);
    if(!row.title) return toast('Écrivez le nom du jeu.');
    if(row.files.some(f=>!safe(f.url))) return toast('Chaque lien doit commencer par https://');
    if(row.published && !row.rights) return toast('Cochez le droit de distribution avant de publier.');
    if(row.published && !row.files.length) return toast('Ajoutez au moins un fichier avant de publier.');
    const btn=document.getElementById('save');btn.disabled=true;
    try{
      const c=document.getElementById('cover').files[0]; if(c) row.cover_url=await upload(c);
      const s=[...document.getElementById('shots').files].slice(0,4);
      if(s.length){row.screenshots=[];for(const x of s)row.screenshots.push(await upload(x))}
      await api('/rest/v1/games'+(id==='new'?'':'?id=eq.'+id),{method:id==='new'?'POST':'PATCH',body:row});
      await load();toast('Enregistré.');location.hash='#/admin';
    }catch(x){toast(x.message);btn.disabled=false}
  };
}

function route(){
  const [,page,id]=location.hash.split('/');
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  document.getElementById('lang').textContent=lang==='fr'?'Wolof':'Français';
  document.documentElement.lang=lang;
  ({jeu:()=>detail(id),favoris:favorites,parametres:settings,admin,edit:()=>edit(id)}[page]||home)();
  scrollTo(0,0);
}
document.getElementById('lang').onclick=()=>{lang=lang==='fr'?'wo':'fr';store.set('lang',lang);route()};
addEventListener('hashchange',route);
load().catch(()=>toast(t('err'))).then(route);
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
