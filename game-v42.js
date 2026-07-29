/* Football Coach — stadium style, view modes and visual form */
let transferViewV42=localStorage.getItem('fc-transfer-view')||'cards';

function formStripV42(form,count=5){
  let values=(form||[]).slice(-count),empty=Math.max(0,count-values.length);
  return `<div class="form-strip-v42" aria-label="Recente vorm">${Array.from({length:empty},()=>'<i class="empty">–</i>').join('')}${values.map(v=>`<i class="${v.toLowerCase()}">${state.language==='en'?v:(v==='D'?'G':v==='L'?'V':'W')}</i>`).join('')}</div>`;
}

/* Houd de bekende transferkaarten, maar bied ook een compacte scoutlijst. */
let transfersV42Base=transfers;
transfers=function(){
  let html=transfersV42Base();
  let controls=`<div class="transfer-view-switch" role="group" aria-label="Weergave"><button class="transfer-view-v42 ${transferViewV42==='cards'?'active':''}" data-view="cards" title="Kaartenweergave"><span>▦</span> Kaarten</button><button class="transfer-view-v42 ${transferViewV42==='list'?'active':''}" data-view="list" title="Lijstweergave"><span>☷</span> Lijst</button></div>`;
  html=html.replace('<div class="market-filter-groups">',controls+'<div class="market-filter-groups">');
  if(transferViewV42==='list')html=html.replace('class="market-player-grid"','class="market-player-grid list-view-v42"');
  return html;
};

/* De vorm staat direct naast iedere clubnaam. */
competitionTable=function(){
  let teams=sorted();
  return `<div class="standings-legend"><span class="intl"><i></i> Top 3 · International Cup</span><span class="relegation"><i></i> Laatste 3 · degradatie naar League Two</span></div><div class="table-wrap competition-standings competition-form-v42"><table><thead><tr><th>#</th><th>Club & vorm</th><th>Sterren</th><th>Squad</th><th>GS</th><th>W</th><th>G</th><th>V</th><th>DV</th><th>Pt</th></tr></thead><tbody>${teams.map((t,index)=>{let rank=index+1,zone=state.division===1?(rank<=3?'international-zone':rank>=18?'relegation-zone':''):(rank<=3?'promotion-zone':'');let destination=state.division===1?(rank<=3?'<span class="destination intl">International Cup</span>':rank>=18?'<span class="destination relegation">League Two ↓</span>':''):(rank<=3?'<span class="destination promotion">Promotie ↑</span>':'');return `<tr class="${t.id==='me'?'me ':''}${zone}"><td><span class="rank-number">${rank}</span></td><td><div class="team-cell team-form-cell-v42"><i style="background:${t.color}"></i><div class="team-name-v42"><b>${t.name}</b>${destination}</div>${formStripV42(t.form,5)}</div></td><td><span class="club-stars">${t.id==='me'?stars():teamStars(t)}</span></td><td><span class="squad-pill">${teamSquadScore(t)}</span></td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`}).join('')}</tbody></table></div>`;
};

/* Toon dezelfde resultaattaal ook boven de laatste wedstrijden op Overzicht. */
let dashboardV42Base=dashboard;
dashboard=function(){
  let html=dashboardV42Base(),recent=matchHistory().slice(0,3),form=recent.map(r=>r.result==='Winst'?'W':r.result==='Gelijk'?'D':'L');
  let summary=`<div class="recent-form-summary-v42"><span>Laatste reeks</span>${formStripV42(form,3)}</div>`;
  html=html.replace('<button class="secondary" data-page="league">Bekijk competitie</button>',summary+'<button class="secondary" data-page="league">Bekijk competitie</button>');
  html=html.replace('<span class="tag">Meest recent bovenaan</span>',summary+'<span class="tag">Meest recent bovenaan</span>');
  return html;
};

/* Het menu blijft gelijk; alleen het overbodige plantje verdwijnt. */
let youthNavV42=NAV.find(n=>n[0]==='department');
if(youthNavV42)youthNavV42[1]='';

/* Procedurele, rustige stadionambiance in plaats van een melodielus. */
let stadiumAmbienceV42=null,stadiumCheerTimerV42=null;
stopMusic=function(){
  if(fcMusicTimer){clearInterval(fcMusicTimer);fcMusicTimer=null}
  if(stadiumCheerTimerV42){clearInterval(stadiumCheerTimerV42);stadiumCheerTimerV42=null}
  if(stadiumAmbienceV42){try{stadiumAmbienceV42.stop()}catch(e){}stadiumAmbienceV42=null}
};
startMusic=function(){
  if(!state.audio.music||stadiumAmbienceV42)return;
  let c=audioContext(),seconds=5,buffer=c.createBuffer(1,c.sampleRate*seconds,c.sampleRate),data=buffer.getChannelData(0),smooth=0;
  for(let i=0;i<data.length;i++){smooth=smooth*.985+(Math.random()*2-1)*.015;data[i]=smooth}
  let source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
  source.buffer=buffer;source.loop=true;filter.type='bandpass';filter.frequency.value=720;filter.Q.value=.45;gain.gain.value=.045;
  source.connect(filter);filter.connect(gain);gain.connect(c.destination);source.start();stadiumAmbienceV42=source;
  stadiumCheerTimerV42=setInterval(()=>{if(!state.audio.music)return;let o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=82+Math.random()*20;g.gain.setValueAtTime(.001,c.currentTime);g.gain.linearRampToValueAtTime(.009,c.currentTime+1.4);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+4);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+4.1)},9000);
};

/* Een kortere, warmere UI-click en een iets rijkere bevestiging. */
clickSound=function(){if(!state?.audio?.sound)return;let c=audioContext(),o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(410,c.currentTime);o.frequency.exponentialRampToValueAtTime(255,c.currentTime+.045);g.gain.setValueAtTime(.018,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.065);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.07)};
successSound=function(){if(!state.audio.sound)return;let c=audioContext();[420,560,720].forEach((f,i)=>{let o=c.createOscillator(),g=c.createGain(),d=i*.055;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.014,c.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d+.13);o.connect(g);g.connect(c.destination);o.start(c.currentTime+d);o.stop(c.currentTime+d+.14)})};

let settingsV42Base=settings;
settings=function(){return settingsV42Base().replace('Achtergrondmuziek','Stadionambiance').replace('Een zacht, langzaam achtergronddeuntje.','Rustig publiek, stadionruimte en subtiele wedstrijdspanning.')};

let bindV42Base=bind;
bind=function(){
  bindV42Base();
  document.querySelectorAll('.transfer-view-v42').forEach(b=>b.onclick=()=>{transferViewV42=b.dataset.view;localStorage.setItem('fc-transfer-view',transferViewV42);render()});
};

Object.assign(EN,{'Kaarten':'Cards','Lijst':'List','Club & vorm':'Club & form','Laatste reeks':'Latest run','Stadionambiance':'Stadium Ambience','Rustig publiek, stadionruimte en subtiele wedstrijdspanning.':'Calm crowd noise, stadium space and subtle match tension.'});
if(state?.audio?.music){stopMusic();startMusic()}
render();
