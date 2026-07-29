/* Football Coach — complete two-division identity and reliability repair */
function assignLogoV44(t,sheet,cell){t.logoSheet=sheet;t.logoCell=cell}
function migrateV44(){
  if(!state)return;
  state.teams.filter(t=>t.id!=='me').forEach((t,i)=>assignLogoV44(t,i<10?1:2,i<10?i:i-10));
  state.otherLeagueTeams?.forEach((t,i)=>assignLogoV44(t,i<10?3:4,i<10?i:i-10));
  save();
}
let newGameV44Base=newGame;
newGame=function(d){newGameV44Base(d);migrateV44();render()};

clubLogoV43=function(t,extra=''){
  if(!t||t.id==='me')return `<span class="club-logo-v43 custom ${extra}" style="--club-a:${t?.color||state.me.color};--club-b:${t?.color2||state.me.color2}">${t?.short||state.me.short}</span>`;
  let sheet=t.logoSheet||1,cell=Math.max(0,t.logoCell??0),x=(cell%5)*25,y=Math.floor(cell/5)*100;
  return `<span class="club-logo-v43 european-club-logo-v44 ${extra}" style="--logo-url:url('assets/club-logos/european-crests-${sheet}.png');--logo-x:${x}%;--logo-y:${y}%;--club-a:${t.color};--club-b:${t.color2||t.color}"></span>`;
};

function teamsSortedV44(teams){return [...teams].sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.name.localeCompare(b.name))}
function competitionTableV44(teams,division){
  let ordered=teamsSortedV44(teams);
  return `<div class="standings-legend"><span class="intl"><i></i> ${division===1?'Top 3 · International Cup':'Top 3 · promotie'}</span><span class="relegation"><i></i> ${division===1?'Laatste 3 · degradatie naar League Two':'Volledige League Two-stand'}</span></div><div class="table-wrap competition-standings competition-form-v42"><table><thead><tr><th>#</th><th>Club & vorm</th><th>Sterren</th><th>Squad</th><th>GS</th><th>W</th><th>G</th><th>V</th><th>DV</th><th>Pt</th></tr></thead><tbody>${ordered.map((t,index)=>{let rank=index+1,zone=division===1?(rank<=3?'international-zone':rank>=18?'relegation-zone':''):(rank<=3?'promotion-zone':'');let destination=division===1?(rank<=3?'<span class="destination intl">International Cup</span>':rank>=18?'<span class="destination relegation">League Two ↓</span>':''):(rank<=3?'<span class="destination promotion">Promotie ↑</span>':'');return `<tr class="${t.id==='me'?'me ':''}${zone}"><td><span class="rank-number">${rank}</span></td><td><div class="team-cell team-form-cell-v42">${clubLogoV43(t,'table-logo-v43')}<div class="team-name-v42"><b>${t.name}</b>${destination}</div>${formStripV42(t.form,5)}</div></td><td><span class="club-stars">${t.id==='me'?stars():teamStars(t)}</span></td><td><span class="squad-pill">${teamSquadScore(t)}</span></td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`}).join('')}</tbody></table></div>`;
}
competitionTable=function(){return competitionTableV44(state.teams,state.division)};

leagueOverviewV32=function(){
  let activeView=state.division===1?'premier':'two',teams=divisionTeamsV32(leagueViewV32),viewDivision=leagueViewV32==='premier'?1:2,isActive=leagueViewV32===activeView;
  return `<div class="division-switch"><button class="division-view ${leagueViewV32==='premier'?'active':''}" data-division="premier"><span>1</span><div><b>Premier Nova League</b><small>${state.division===1?'Jouw huidige competitie':'Bekijk competitie'}</small></div></button><button class="division-view ${leagueViewV32==='two'?'active':''}" data-division="two"><span>2</span><div><b>League Two</b><small>${state.division===2?'Jouw huidige competitie':'Bekijk competitie'}</small></div></button></div><div class="section-head"><div><h2>${divisionNameV32(leagueViewV32)}</h2><small class="season-chip">${viewDivision===1?'Top 3 naar de International Cup · Laatste 3 degraderen naar League Two':'Top 3 promoveren naar de Premier Nova League'}</small></div><span class="tag">20 clubs ${isActive?'· jouw divisie':''}</span></div>${competitionTableV44(teams,viewDivision)}<div class="directory-head"><h3>Clubselecties bekijken</h3><small>Klik op een club om alle spelers te bekijken</small></div>${clubDirectoryV32(teams)}${leagueClubDetailV32()}`;
};

/* One simulation path for every skip button, including cups and live matches. */
let skipBusyV44=false;
function reliableSkipV44(){
  if(skipBusyV44)return;
  skipBusyV44=true;
  try{
    if(liveMatch){skipLiveMatchV40();return}
    startLiveMatch();
    if(liveMatch)skipLiveMatchV40();
  }finally{setTimeout(()=>skipBusyV44=false,120)}
}
skipNextMatch=reliableSkipV44;

function decorateClubLogosV44(){
  document.querySelectorAll('.ov-team i,.opponent-insight>span,.match-crests .crest,.live-score .crest,.league-detail-id>i').forEach(el=>{
    let code=el.textContent.trim(),t=[...state.teams,...(state.otherLeagueTeams||[])].find(x=>x.short===code);
    if(!t||t.id==='me'||!t.logoSheet)return;
    let cell=t.logoCell||0;el.textContent='';el.classList.add('club-logo-sprite-v43','european-club-logo-v44');el.style.setProperty('--logo-url',`url('assets/club-logos/european-crests-${t.logoSheet}.png')`);el.style.setProperty('--logo-x',(cell%5)*25+'%');el.style.setProperty('--logo-y',Math.floor(cell/5)*100+'%');
  });
}

let bindV44Base=bind;
bind=function(){
  bindV44Base();
  document.querySelectorAll('.comp-v9').forEach(b=>b.onclick=()=>{competitionV9Tab=b.dataset.tab;selectedLeagueClubV32=null;render()});
  document.querySelectorAll('.division-view').forEach(b=>b.onclick=()=>{leagueViewV32=b.dataset.division;selectedLeagueClubV32=null;render()});
  let topSkip=$('#skip-match'),overviewSkip=$('.overview-skip');if(topSkip){topSkip.disabled=false;topSkip.onclick=reliableSkipV44}if(overviewSkip){overviewSkip.disabled=false;overviewSkip.onclick=reliableSkipV44}
  decorateClubLogosV44();
};
let bindLiveV44Base=bindLive;bindLive=function(){bindLiveV44Base();let liveSkip=$('.live-skip-v40');if(liveSkip){liveSkip.disabled=false;liveSkip.onclick=reliableSkipV44}decorateClubLogosV44()};

migrateV44();render();
