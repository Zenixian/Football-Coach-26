/* Football Coach 26 — single league, collectible cards, packs and inventory */
(function(){
const TIER_META={standard:{label:'Wit',color:'#e7eef7',min:55,max:78},green:{label:'Groen',color:'#38d981',min:68,max:92},purple:{label:'Paars',color:'#a978ff',min:78,max:108},orange:{label:'Oranje',color:'#ffb43b',min:88,max:125},red:{label:'Rood',color:'#ff5964',min:98,max:145}};
const MARKET_QUOTAS={standard:20,green:10,purple:10,orange:5,red:5};
const PACKS={
  starter:{name:'Starter Pack',cost:45,accent:'#e7eef7',asset:'assets/art-v47/pack-starter.png',odds:{standard:72,green:23,purple:5}},
  pro:{name:'Pro Pack',cost:110,accent:'#38d981',asset:'assets/art-v47/pack-pro.png',odds:{standard:38,green:42,purple:17,orange:3}},
  elite:{name:'Elite Pack',cost:240,accent:'#a978ff',asset:'assets/art-v47/pack-elite.png',odds:{green:35,purple:43,orange:19,red:3}},
  legend:{name:'Legend Pack',cost:500,accent:'#ffb43b',asset:'assets/art-v47/pack-legend.png',odds:{purple:35,orange:48,red:17}}
};
let packResultsV46=[];

function hashV46(v){let n=0;for(const c of String(v||''))n=(n*31+c.charCodeAt(0))>>>0;return n}
function portraitPosV46(p){let cell=2+(hashV46(p?.id||p?.name)%10);return `${(cell%4)*33.333}% ${Math.floor(cell/4)*50}%`}
function statsV46(p){let h=hashV46(p.id),r=p.rating;return{pace:Math.max(25,Math.min(150,r+((h%19)-9))),shot:Math.max(20,Math.min(150,r+((h>>3)%23)-11)),pass:Math.max(20,Math.min(150,r+((h>>6)%21)-10)),dribble:Math.max(20,Math.min(150,r+((h>>9)%17)-8)),defense:Math.max(15,Math.min(150,r+((h>>12)%29)-14))}}
function collectibleCardV46(p,compact=false){let tier=p.tier||'standard',m=TIER_META[tier],s=statsV46(p),nation=typeof nationOf==='function'?nationOf(p):{flag:'⚽'};return `<article class="collect-card-v46 tier-${tier} ${compact?'compact':''}" style="--tier:${m.color};--portrait:${portraitPosV46(p)}"><div class="card-shine-v46"></div><header><strong>${p.rating}</strong><span>${p.pos}</span><i>${nation.flag}</i></header><div class="card-player-v46"></div><div class="card-name-v46">${p.name}</div><div class="card-stats-v46"><span><i>⚡</i><b>${s.pace}</b><small>SNL</small></span><span><i>◎</i><b>${s.shot}</b><small>SCH</small></span><span><i>◆</i><b>${s.pass}</b><small>PAS</small></span><span><i>♟</i><b>${s.dribble}</b><small>DRI</small></span><span><i>⬡</i><b>${s.defense}</b><small>DEF</small></span></div><footer>${m.label} speler</footer></article>`}

function preparePlayerV46(tier,pos,index){let p=genPlayer('market-v46',0),m=TIER_META[tier];p.tier=tier;p.pos=pos;p.rating=rnd(m.min,m.max);p.potential=Math.min(m.max,p.rating+rnd(3,15));p.listed=true;p.marketV46=true;p.marketIndex=index;p.goals=0;p.growth??=rnd(0,80);return p}
function syncMarketV46(){
  let market=state.players.filter(p=>p.marketV46&&p.teamId!=='me'&&p.listed),positions=['G','V','M','A'],changed=false;
  Object.entries(MARKET_QUOTAS).forEach(([tier,quota])=>{
    let have=market.filter(p=>p.tier===tier);
    while(have.length>quota){let p=have.pop();p.listed=false;p.marketV46=false;changed=true}
    for(let i=have.length;i<quota;i++){let globalIndex=Object.keys(MARKET_QUOTAS).slice(0,Object.keys(MARKET_QUOTAS).indexOf(tier)).reduce((n,k)=>n+MARKET_QUOTAS[k],0)+i,p=preparePlayerV46(tier,positions[globalIndex%4],globalIndex);state.players.push(p);have.push(p);changed=true}
  });
  state.players.filter(p=>p.teamId!=='me'&&!p.marketV46).forEach(p=>p.listed=false);
  if(changed)save();
}
function migrateV46(){if(!state)return;state.division=1;state.inventoryV46??={packs:{starter:0,pro:0,elite:0,legend:0}};state.inventoryV46.packs??={starter:0,pro:0,elite:0,legend:0};Object.keys(PACKS).forEach(k=>state.inventoryV46.packs[k]??=0);state.scoutedYouth=[];state.academy=[];state.players=state.players.filter(p=>p.teamId!=='academy'&&p.teamId!=='scout');if(state.sponsorContracts)Object.values(state.sponsorContracts).forEach(d=>{if(d.offer&&!contractUnlocked(d.offer.tier))d.offer=null});syncMarketV46();save()}

/* One competition only. */
leagueOverviewV32=function(){let teams=state.teams;return `<div class="single-league-v46"><div class="section-head"><div><span class="hero-label">DE ENIGE NATIONALE COMPETITIE</span><h2>Premier Nova League</h2><small class="season-chip">20 clubs · één kampioenschap · top 3 naar de International Cup</small></div><span class="tag">Seizoen ${state.season}</span></div>${competitionTableV44(teams,1)}<div class="directory-head"><h3>Clubselecties bekijken</h3><small>Klik op een club om alle spelers te bekijken</small></div>${clubDirectoryV32(teams)}${leagueClubDetailV32()}</div>`};

/* Remove youth/news and their weekly systems. */
runYouthWeek=function(){};
NAV.splice(0,NAV.length,['dashboard','⌂','Overzicht'],['myclub','◆','Mijn club'],['league','▦','Competitie'],['squad','♟','Selectie & tactiek'],['transfers','⇄','Transfers'],['shop','◆','Token Shop'],['inventory','▣','Inventory'],['contracts','€','Sponsors'],['stadium','⬡','Facilities'],['settings','⚙','Instellingen']);

/* Sponsor colours unlock only at the requested club levels. */
contractUnlocked=function(tier){let l=clubLevel(),need={white:5,green:15,purple:30,orange:60,red:100}[tier];return l>=need};
contractRequirement=function(tier){return `Bereik clublevel ${{white:5,green:15,purple:30,orange:60,red:100}[tier]}`};
let oldContractsV46=contracts;
contracts=function(){let html=oldContractsV46();return html.replace('Goede sponsorcontracten zijn zeldzaam. Ontgrendel hogere kleuren door prijzen te winnen en doelpunten te maken.','Sponsor tiers ontgrendelen uitsluitend via je clublevel: 5 wit, 15 groen, 30 paars, 60 oranje en 100 rood.').replace('COMMERCIAL REPUTATION','CLUBLEVEL SPONSORS')};

function rollTierV46(odds){let r=Math.random()*100,total=0;for(const [tier,chance] of Object.entries(odds)){total+=chance;if(r<=total)return tier}return Object.keys(odds).pop()}
function packPlayerV46(tier,i){let positions=['G','V','M','A'],p=preparePlayerV46(tier,positions[(hashV46(Date.now()+i)+i)%4],i);p.marketV46=false;p.listed=false;p.teamId='me';p.packPlayer=true;return p}
function packTileV46(id,p){return `<article class="pack-tile-v46 pack-${id}" style="--accent:${p.accent}"><div class="pack-art-v46"><img src="${p.asset}" alt="${p.name}"></div><span>3 SPELERS</span><h3>${p.name}</h3><p>${Object.entries(p.odds).map(([t,n])=>`${TIER_META[t].label} ${n}%`).join(' · ')}</p><button class="primary buy-pack-v46" data-pack="${id}">◆ ${p.cost}</button></article>`}
shop=function(){return shell(`<section class="card full packs-shop-v46"><header><div><span class="hero-label">PLAYER PACKS</span><h2>Token Shop</h2><p>Koop packs met tokens. Ze gaan ongeopend naar je Inventory.</p></div><div class="token-balance-v46"><small>JOUW TOKENS</small><b>◆ ${state.tokens.toLocaleString('nl-NL')}</b></div></header><div class="pack-grid-v46">${Object.entries(PACKS).map(([id,p])=>packTileV46(id,p)).join('')}</div></section>`,'Token Shop')};
function inventory(){let total=Object.values(state.inventoryV46.packs).reduce((a,b)=>a+b,0);return shell(`<section class="card full inventory-v46"><header><div><span class="hero-label">JOUW COLLECTIE</span><h2>Inventory</h2><p>Bewaar packs zolang je wilt en open ze wanneer jij er klaar voor bent.</p></div><div class="inventory-total-v46"><b>${total}</b><small>ongeopende packs</small></div></header><div class="inventory-grid-v46">${Object.entries(PACKS).map(([id,p])=>{let count=state.inventoryV46.packs[id]||0;return `<article style="--accent:${p.accent}" class="pack-${id} ${count?'':'empty'}"><img src="${p.asset}" alt="${p.name}"><div><span>${count}×</span><h3>${p.name}</h3><button class="primary open-pack-v46" data-pack="${id}" ${count?'':'disabled'}>${count?'Pack openen':'Geen packs'}</button></div></article>`}).join('')}</div></section>`,'Inventory')}

function packModalV46(packId,players){let p=PACKS[packId];return `<div class="pack-opening-v46 stage-sealed pack-${packId}"><div class="pack-burst-v46"></div><button class="close-pack-v46" aria-label="Sluiten">×</button><div class="opening-pack-v46" style="--accent:${p.accent}"><img src="${p.asset}" alt="${p.name}"><span>${p.name}</span></div><div class="pack-results-v46">${players.map(x=>collectibleCardV46(x)).join('')}</div><h2 class="opening-title-v46">${p.name}</h2><p class="opening-hint-v46">Het pack wordt geopend…</p></div>`}
function openPackV46(id){if(!(state.inventoryV46.packs[id]>0))return;state.inventoryV46.packs[id]--;packResultsV46=Array.from({length:3},(_,i)=>packPlayerV46(rollTierV46(PACKS[id].odds),i));state.players.push(...packResultsV46);save();document.body.insertAdjacentHTML('beforeend',packModalV46(id,packResultsV46));let modal=document.querySelector('.pack-opening-v46');requestAnimationFrame(()=>modal.classList.add('stage-burst'));setTimeout(()=>modal?.classList.add('stage-reveal'),1050);setTimeout(()=>modal?.classList.add('stage-done'),2100);modal.querySelector('.close-pack-v46').onclick=()=>{modal.remove();render()};if(typeof successSound==='function')successSound()}

/* Fixed 50-player market and collectible card presentation. */
function transferCardV46(p,action){let value=playerValue(p),tier=TIER_META[p.tier||'standard'];return `<div class="transfer-collectible-v46" style="--tier:${tier.color}">${collectibleCardV46(p,true)}<div class="transfer-card-info-v46"><span>${tier.label} · ${p.age} jaar</span><b>${fmt(value)}</b>${action==='buy'?`<button class="primary buy" data-id="${p.id}">Koop speler</button>`:`<button class="danger sell" data-id="${p.id}">Verkoop speler</button>`}</div></div>`}
transfers=function(){syncMarketV46();let source=transferTab==='buy'?state.players.filter(p=>p.marketV46&&p.teamId!=='me'&&p.listed):state.players.filter(p=>p.teamId==='me');if(transferPosition!=='ALL')source=source.filter(p=>p.pos===transferPosition);if(transferTier!=='ALL')source=source.filter(p=>(p.tier||'standard')===transferTier);source.sort((a,b)=>b.rating-a.rating);return shell(`<section class="card full transfer-market-v46"><header class="market-hero"><div><span class="hero-label">VASTE SELECTIE · 50 SPELERS</span><h2>Transfermarkt</h2><p>20 wit · 10 groen · 10 paars · 5 oranje · 5 rood. De posities zijn eerlijk verdeeld.</p></div><div class="market-budget"><small>CLUBKAS</small><b>${fmt(state.me.cash)}</b><span>${transferTab==='buy'?'50 spelers totaal':source.length+' eigen spelers'}</span></div></header><div class="market-toolbar"><div class="subnav"><button class="transfer-tab ${transferTab==='buy'?'active':''}" data-tab="buy">Spelers kopen</button><button class="transfer-tab ${transferTab==='sell'?'active':''}" data-tab="sell">Mijn spelers</button></div><div class="market-filter-groups"><div class="position-filters">${['ALL','G','V','M','A'].map(x=>`<button class="position-filter ${transferPosition===x?'active':''}" data-pos="${x}">${x==='ALL'?'Alle posities':x}</button>`).join('')}</div><div class="tier-filters">${['ALL','standard','green','purple','orange','red'].map(x=>`<button class="tier-filter ${transferTier===x?'active':''}" style="--tier:${x==='ALL'?'#fff':TIER_META[x].color}" data-tier="${x}">${x==='ALL'?'Alle':TIER_META[x].label}</button>`).join('')}</div></div></div><div class="collectible-grid-v46">${source.map(p=>transferCardV46(p,transferTab)).join('')}</div></section>`,'Transfers')};

/* Club level and music controls next to the money. */
let shellBaseV46=shell;
shell=function(content,title){let html=shellBaseV46(content,title),pill=`<div class="club-level-top-v46"><small>CLUBLEVEL</small><b>${clubLevel()}</b></div><button class="music-toggle-v46 ${state.audio?.music?'on':''}" title="Muziek aan/uit">${state.audio?.music?'♫':'♪'}</button>`;return html.replace('<div class="top-actions">','<div class="top-actions">'+pill)};
let musicNodesV46=[],musicStepV46=0,musicTimerV46=null;
stopMusic=function(){if(musicTimerV46){clearInterval(musicTimerV46);musicTimerV46=null}musicNodesV46.forEach(n=>{try{n.stop()}catch(e){}});musicNodesV46=[]};
startMusic=function(){if(!state?.audio?.music||musicTimerV46)return;let c=audioContext(),chords=[[196,247,294],[174,220,262],[147,196,247],[165,208,247]];let play=()=>{let chord=chords[musicStepV46++%chords.length];chord.forEach((f,i)=>{let o=c.createOscillator(),g=c.createGain();o.type=i?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(i?.012:.02,c.currentTime+.3);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+3.7);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+3.8);musicNodesV46.push(o)})};play();musicTimerV46=setInterval(play,4000)};

let bindBaseV46=bind;
bind=function(){bindBaseV46();document.querySelectorAll('[data-page="department"],[data-page="news"]').forEach(e=>e.remove());document.querySelectorAll('.buy-pack-v46').forEach(b=>b.onclick=()=>{let id=b.dataset.pack,p=PACKS[id];if(state.tokens<p.cost)return toast('Niet genoeg tokens');state.tokens-=p.cost;state.inventoryV46.packs[id]++;save();render();toast(`${p.name} staat in je Inventory`)});document.querySelectorAll('.open-pack-v46').forEach(b=>b.onclick=()=>openPackV46(b.dataset.pack));let music=document.querySelector('.music-toggle-v46');if(music)music.onclick=()=>{state.audio??={music:true,sound:true};state.audio.music=!state.audio.music;save();state.audio.music?startMusic():stopMusic();render()};document.addEventListener('pointerdown',()=>{if(state.audio?.music)startMusic()},{once:true})};

let renderBaseV46=render;
render=function(){if(!state)return setup();state.division=1;state.inventoryV46??={packs:{starter:0,pro:0,elite:0,legend:0}};state.inventoryV46.packs??={starter:0,pro:0,elite:0,legend:0};Object.keys(PACKS).forEach(k=>state.inventoryV46.packs[k]??=0);if(page==='department'||page==='news')page='dashboard';let views={dashboard,league,squad:tactics,myclub,transfers,shop,inventory,contracts,stadium,settings};$('#app').innerHTML=views[page]();bind();if(typeof translateUI==='function')translateUI()};

/* Reapply the rules to old and new saves. */
migrateV46();render();
})();
