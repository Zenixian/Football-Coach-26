/* Football Coach 26 — Board Objectives verwijderd */
clubOverview=function(){let base=clubOverviewV9Base(),f=state.fans;return `${base}<div class="fan-board"><div><span>👥</span><b>${f.count.toLocaleString('nl-NL')}</b><small>Supporters</small></div><div><span>😊</span><b>${f.mood}%</b><small>Tevredenheid</small></div><div><span>🎟️</span><b>${f.seasonTickets.toLocaleString('nl-NL')}</b><small>Seizoenkaarten</small></div><div><span>🌍</span><b>${state.reputation}</b><small>Reputatie</small></div><div><span>🏟️</span><b>${fmt(f.ticket)}</b><small>Ticketprijs</small></div></div>`}

processCareerSeason=function(oldSeason){if(state.season===oldSeason)return;let report=state.seasonReport||state.pendingSeasonReport||{rank:10,champion:false};state.international.qualified=report.rank<=4;if(state.division===1&&report.rank>=18){state.division=2;addNews(`${state.me.name} degradeert naar de Nova Championship.`,'club')}else if(state.division===2&&report.rank<=3){state.division=1;addNews(`${state.me.name} promoveert naar de Premier Nova League!`,'club')}for(let i=0;i<3;i++)generateYouth();save()}

if(state){
  state.objectives=[];
  save();
}
render();
