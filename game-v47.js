/* V47 — card/list market and all-white starting squads */
(function(){
let marketViewV47=localStorage.getItem('fc-market-view-v47')||'cards';

function makeStartingSquadsWhiteV47(){
  let clubIds=new Set((state.teams||[]).map(t=>t.id));
  state.players.filter(p=>clubIds.has(p.teamId)).forEach(p=>{p.tier='standard';p.rating=Math.min(78,p.rating);p.potential=Math.min(110,Math.max(p.rating+4,p.potential||p.rating+10))});
  state.startingSquadsWhiteV47=true;save();
}

let newGameBaseV47=newGame;
newGame=function(d){newGameBaseV47(d);makeStartingSquadsWhiteV47();render()};

let transfersBaseV47=transfers;
transfers=function(){let html=transfersBaseV47();let toggle=`<div class="market-view-v47" role="group" aria-label="Transferweergave"><button class="market-view-button-v47 ${marketViewV47==='cards'?'active':''}" data-view="cards"><span>▦</span> Kaarten</button><button class="market-view-button-v47 ${marketViewV47==='list'?'active':''}" data-view="list"><span>☷</span> Lijst</button></div>`;html=html.replace('<div class="market-filter-groups">',toggle+'<div class="market-filter-groups">');if(marketViewV47==='list')html=html.replace('class="collectible-grid-v46"','class="collectible-grid-v46 list-v47"');return html};

let bindBaseV47=bind;
bind=function(){bindBaseV47();document.querySelectorAll('.market-view-button-v47').forEach(b=>b.onclick=()=>{marketViewV47=b.dataset.view;localStorage.setItem('fc-market-view-v47',marketViewV47);render()})};

if(state&&!state.startingSquadsWhiteV47&&state.season===1&&state.week===1&&!(state.results||[]).length)makeStartingSquadsWhiteV47();
render();
})();
