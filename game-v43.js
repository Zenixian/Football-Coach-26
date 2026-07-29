/* Football Coach — fixed club universe, club crests and balanced white squads */
const FIXED_CLUBS_V43=[
 ['Kingsbridge FC','KBF','#113b67','#e8b84a'],['Manchester Borough','MBR','#242424','#f2b928'],['London Athletic','LNA','#102d57','#d6aa4e'],['Westham Rovers','WHR','#741f27','#78b9dd'],['Yorkshire White Rose','YWR','#12533c','#f4f1df'],
 ['Brighton City','BRC','#075493','#f5bd3a'],['Liverpool United','LVU','#9e191d','#e7b943'],['Chelsea Park','CHP','#0c4a85','#e8edf2'],['Newcastle Knights','NCK','#17191e','#c7ced9'],['Birmingham Albion','BMA','#252a30','#c6c7c9'],
 ['Leicester Foxes','LCF','#dc4b21','#101b2f'],['Nottingham Oaks','NTO','#164d36','#d9dfe0'],['Oxford Royals','OXR','#121820','#d8a939'],['Portsmouth Navy','PMN','#12395e','#e8c25c'],['Plymouth Dragons','PLD','#075f45','#4dd1a2'],
 ['Derby Stallions','DBS','#151a22','#e2b342'],['Southampton Lighthouse','SML','#123b65','#e8e9df'],['Wolverhampton Moon','WVM','#182538','#c6ced8'],['Crewe Railway','CRW','#183452','#e5b43f']
];

function fixedTeamV43(i){
  let d=FIXED_CLUBS_V43[i-1]||FIXED_CLUBS_V43[(i-1)%FIXED_CLUBS_V43.length];
  return {id:'ai'+i,name:d[0],short:d[1],color:d[2],color2:d[3],logoIndex:i-1,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,form:[],strength:64+(i%7),cash:(5+(i%11))*1e6};
}
genTeam=fixedTeamV43;

function whiteRosterV43(teamId,boost=0){
  let positions=['G','G','V','V','V','V','V','V','V','M','M','M','M','M','M','A','A','A','A','A'];
  return positions.map(pos=>{let p=genPlayer(teamId,boost);p.pos=pos;p.tier='standard';p.rating=Math.min(100,p.rating);p.potential=Math.min(100,Math.max(p.rating+4,p.potential||p.rating+10));p.injuryWeeks=0;return p});
}
function correctLineupV43(teamId,formation='4-3-3'){
  let pool=state.players.filter(p=>p.teamId===teamId),used=new Set;
  return FORMATIONS[formation].map(slot=>{let p=pool.filter(x=>x.pos===slot.p&&!used.has(x.id)).sort((a,b)=>b.rating-a.rating)[0];if(!p)p=pool.filter(x=>!used.has(x.id)).sort((a,b)=>b.rating-a.rating)[0];if(p)used.add(p.id);return p?.id}).filter(Boolean);
}
function normalizeStartingSquadsV43(){
  let allTeams=[...state.teams,...(state.otherLeagueTeams||[])],shape=['G','G','V','V','V','V','V','V','M','M','M','M','M','M','A','A','A','A','A','A'];
  allTeams.forEach(t=>state.players.filter(p=>p.teamId===t.id).forEach((p,i)=>{p.tier='standard';p.pos=shape[i%shape.length];p.rating=Math.min(100,p.rating);p.potential=Math.min(100,p.potential||p.rating+10);p.injuryWeeks=0}));
}

/* A new career always uses the same clubs and starts every team on the white tier. */
newGame=function(d){
  let me={id:'me',name:d.name,manager:d.manager,short:d.short.toUpperCase(),city:d.city,color:d.c1,color2:d.c2,logo:d.logo||'★',pattern:d.pattern||'stripes',crest:d.crest||'crest-shield',p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,form:[],strength:68,cash:12e6},teams=[me,...Array.from({length:19},(_,i)=>fixedTeamV43(i+1))];
  let players=teams.flatMap(t=>whiteRosterV43(t.id,t.id==='me'?4:0));
  state={version:2,me,teams,players,week:1,season:1,stadium:{level:1,capacity:8500,facilities:1,shop:1,parking:0,hospitality:0,museum:0},history:['Je club is opgericht. Welkom, clubbaas!'],cup:{round:0,alive:true,results:[]},lastResult:null,trophies:{league:0,cup:0,super:0},formation:'4-3-3',lineup:[]};
  state.lineup=correctLineupV43('me');state.teams.forEach(t=>t.startingXI=correctLineupV43(t.id));
  migrate();migrateV3();migrateV4();state.results=[];
  state.players.forEach(p=>{p.injuryWeeks=0;p.tier='standard';p.rating=Math.min(100,p.rating);p.potential=Math.min(100,p.potential||p.rating+10)});
  state.bench=[];state.news.forEach(n=>{n.category??=(n.type==='transfer'?'player':'club');n.own??=n.text.includes(state.me.name)});
  migrateV6();migrateV7();migrateV8();migrateV9();migrateV10();migrateV14();migrateV15();migrateV16();migrateV20();migrateV21();migrateV22();migrateV23();migrateV31();migrateV32();
  state.sponsorContracts={};Object.keys(SPONSOR_SLOTS).forEach(slot=>state.sponsorContracts[slot]={active:null,offer:achievementOffer(slot,true)});state.sponsorContractSeason=state.season;state.contractAchievementV36=true;state.mediaArticles=[];while(state.mediaArticles.length<6)addMediaArticle();migrateV43();normalizeStartingSquadsV43();state.lineup=correctLineupV43('me');state.teams.forEach(t=>t.startingXI=correctLineupV43(t.id));page='dashboard';save();render();toast('Je carrière is gestart!');
};

function clubLogoV43(t,extra=''){
  if(!t||t.id==='me')return `<span class="club-logo-v43 custom ${extra}" style="--club-a:${t?.color||state.me.color};--club-b:${t?.color2||state.me.color2}">${t?.short||state.me.short}</span>`;
  let n=Math.max(0,t.logoIndex??Math.max(0,+String(t.id).replace(/\D/g,'')-1)),x=n%5,y=Math.floor(n/5);
  return `<span class="club-logo-v43 ${extra}" style="--logo-x:${x*25}%;--logo-y:${y*(100/3)}%;--club-a:${t.color};--club-b:${t.color2||t.color}"></span>`;
}

/* Existing saves keep their progress, but their opponent universe becomes permanent. */
function migrateV43(){
  if(!state)return;
  state.teams.filter(t=>t.id!=='me').forEach((t,i)=>{let d=FIXED_CLUBS_V43[i];if(!d)return;Object.assign(t,{name:d[0],short:d[1],color:d[2],color2:d[3],logoIndex:i})});
  state.otherLeagueTeams?.forEach((t,i)=>{t.name=LEAGUE_TWO_NAMES[i];t.short=t.name.split(' ').map(x=>x[0]).join('').slice(0,3).toUpperCase()});
  save();
}

clubDirectoryV32=function(teams){return `<div class="league-club-directory">${teams.map(t=>`<button class="league-club-open ${t.id==='me'?'my-club':''} ${selectedLeagueClubV32===t.id?'active':''}" data-club="${t.id}">${clubLogoV43(t,'directory-logo-v43')}<span><b>${t.name}</b><small>Squad ${teamSquadScore(t)} · ${state.players.filter(p=>p.teamId===t.id).length} spelers</small></span><em>Bekijk →</em></button>`).join('')}</div>`};

competitionTable=function(){let teams=sorted();return `<div class="standings-legend"><span class="intl"><i></i> Top 3 · International Cup</span><span class="relegation"><i></i> Laatste 3 · degradatie naar League Two</span></div><div class="table-wrap competition-standings competition-form-v42"><table><thead><tr><th>#</th><th>Club & vorm</th><th>Sterren</th><th>Squad</th><th>GS</th><th>W</th><th>G</th><th>V</th><th>DV</th><th>Pt</th></tr></thead><tbody>${teams.map((t,index)=>{let rank=index+1,zone=state.division===1?(rank<=3?'international-zone':rank>=18?'relegation-zone':''):(rank<=3?'promotion-zone':'');let destination=state.division===1?(rank<=3?'<span class="destination intl">International Cup</span>':rank>=18?'<span class="destination relegation">League Two ↓</span>':''):(rank<=3?'<span class="destination promotion">Promotie ↑</span>':'');return `<tr class="${t.id==='me'?'me ':''}${zone}"><td><span class="rank-number">${rank}</span></td><td><div class="team-cell team-form-cell-v42">${clubLogoV43(t,'table-logo-v43')}<div class="team-name-v42"><b>${t.name}</b>${destination}</div>${formStripV42(t.form,5)}</div></td><td><span class="club-stars">${t.id==='me'?stars():teamStars(t)}</span></td><td><span class="squad-pill">${teamSquadScore(t)}</span></td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`}).join('')}</tbody></table></div>`};

function decorateClubLogosV43(){
  document.querySelectorAll('.ov-team i,.opponent-insight>span,.match-crests .crest,.live-score .crest').forEach(el=>{let code=el.textContent.trim(),t=[...state.teams,...(state.otherLeagueTeams||[])].find(x=>x.short===code);if(!t||t.id==='me'||t.logoIndex==null)return;let n=t.logoIndex;el.textContent='';el.classList.add('club-logo-sprite-v43');el.style.setProperty('--logo-x',(n%5)*25+'%');el.style.setProperty('--logo-y',Math.floor(n/5)*(100/3)+'%')});
}
let bindV43Base=bind;bind=function(){bindV43Base();decorateClubLogosV43()};

migrateV43();render();
