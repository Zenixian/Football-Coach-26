/* Tier system zonder blauwe stap */
function migrateAwayBlueTier(){if(!state)return;
  state.players.forEach(p=>{if(p.tier==='blue')p.tier='purple'});
  (state.youthScouts||[]).forEach(s=>{if(s.tier==='blue')s.tier='purple'});
  (state.scoutOffers||[]).forEach(s=>{if(s.tier==='blue')s.tier='purple'});
  if(transferTier==='blue')transferTier='ALL';
}

migrateAwayBlueTier();
delete PLAYER_TIERS.blue;
let blueScoutIndex=SCOUT_TIERS.findIndex(t=>t.id==='blue');if(blueScoutIndex>=0)SCOUT_TIERS.splice(blueScoutIndex,1);
FACILITY_TIERS.splice(0,FACILITY_TIERS.length,
  {name:'Basis',min:0,color:'#91a2bd'},
  {name:'Groen',min:10,color:'#38d981'},
  {name:'Paars',min:20,color:'#a978ff'},
  {name:'Oranje-geel',min:35,color:'#ffb43b'},
  {name:'Rood',min:50,color:'#ff5964'}
);

Object.assign(TIER_PRICE_MULTIPLIERS,{standard:1,green:5,purple:25,orange:125,red:250});
delete TIER_PRICE_MULTIPLIERS.blue;

function randomScoutTier(){let r=Math.random();return r>.97?'red':r>.89?'orange':r>.68?'purple':r>.32?'green':'standard'}

Object.assign(SCOUT_PLAYER_WEIGHTS,{
  standard:[78,18,3.8,.18,.02],
  green:[64,27,8.4,.55,.05],
  purple:[45,31,21.5,2.3,.2],
  orange:[35,29,30,5.6,.4],
  red:[28,26,35,10,.8]
});
delete SCOUT_PLAYER_WEIGHTS.blue;
SCOUT_PLAYER_TIER_IDS.splice(0,SCOUT_PLAYER_TIER_IDS.length,'standard','green','purple','orange','red');

scoutOddsMarkup=function(tier){let w=SCOUT_PLAYER_WEIGHTS[tier]||SCOUT_PLAYER_WEIGHTS.standard,colors=['#91a2bd','#38d981','#a978ff','#ffb43b','#ff5964'];return `<div class="scout-odds scout-odds-only">${w.map((chance,i)=>`<span style="--c:${colors[i]}"><i></i>${chance}%</span>`).join('')}</div>`}

let transfersV29Base=transfers;transfers=function(){let html=transfersV29Base();html=html.replace(/<button[^>]*data-tier="blue"[^>]*>[\s\S]*?<\/button>/,'');let legend=`<div class="tier-price-legend"><span style="--tier:#91a2bd"><i></i>×1</span><span style="--tier:#38d981"><i></i>×5</span><span style="--tier:#a978ff"><i></i>×25</span><span style="--tier:#ffb43b"><i></i>×125</span><span style="--tier:#ff5964"><i></i>×250</span></div>`;html=html.replace(/<div class="tier-price-legend">[\s\S]*?<\/div>/,legend).replace('Tierprijs: iedere kleurstap is 5× duurder','Tierprijzen per kleur').replace('Tier price: every color step is 5× more expensive','Prices by colour');return html}

if(state){
  state.players.forEach(p=>{p.rating=Math.min(playerTier(p).max,p.rating);p.potential=Math.min(playerTier(p).max,p.potential||playerTier(p).max);p.value=playerValue(p)});
  (state.scoutedYouth||[]).forEach(id=>{let p=state.players.find(x=>x.id===id);if(p)p.youthFee=Math.max(50000,Math.round(playerValue(p)*.18/10000)*10000)});
  save();
}

Object.assign(EN,{'Tierprijzen per kleur':'Prices by colour'});
