/* Football Coach 26 — tierprijzen vermenigvuldigen iedere stap ×5 */
const TIER_PRICE_MULTIPLIERS={standard:1,green:5,blue:25,purple:125,orange:625,red:3125};
function tierPriceMultiplier(p){return TIER_PRICE_MULTIPLIERS[p.tier||'standard']||1}
let playerValueV22Base=playerValue;
playerValue=function(p,future=false){let base=playerValueV22Base(p,future),value=base*tierPriceMultiplier(p);return Math.max(10000,Math.round(value/10000)*10000)}

let makeProspectV22Base=makeProspect;makeProspect=function(){let p=makeProspectV22Base();p.youthFee=Math.max(50000,Math.round(playerValue(p)*.18/10000)*10000);p.value=playerValue(p);return p}

function migrateV22(){if(!state)return;state.players.forEach(p=>p.value=playerValue(p));state.scoutedYouth.forEach(id=>{let p=state.players.find(x=>x.id===id);if(p)p.youthFee=Math.max(50000,Math.round(playerValue(p)*.18/10000)*10000)});save()}

let transfersV22Base=transfers;transfers=function(){let html=transfersV22Base();let legend=`<div class="tier-price-legend"><span style="--tier:#91a2bd"><i></i>×1</span><span style="--tier:#38d981"><i></i>×5</span><span style="--tier:#35a7ff"><i></i>×25</span><span style="--tier:#a978ff"><i></i>×125</span><span style="--tier:#ffb43b"><i></i>×625</span><span style="--tier:#ff5964"><i></i>×3.125</span></div>`;return html.replace('<div class="notice">','<div class="notice tier-price-notice"><div><b>Tierprijs: iedere kleurstap is 5× duurder</b><br>De vermenigvuldiger geldt voor kopen, verkopen en jeugdcontracten.</div>'+legend)}
Object.assign(EN,{'Tierprijs: iedere kleurstap is 5× duurder':'Tier price: every color step is 5× more expensive','De vermenigvuldiger geldt voor kopen, verkopen en jeugdcontracten.':'The multiplier applies to buying, selling and youth contracts.'});
migrateV22();render();
