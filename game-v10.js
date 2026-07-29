/* Football Coach 26 — vereenvoudigde Youth Academy */
function migrateV10(){if(deptTab==='training'||deptTab==='contracts')deptTab='academy';save()}

department=function(){let body=deptTab==='scouting'?scoutingPanel():academyPanel();return shell(`<section class="card full"><div class="subnav dept-tabs"><button class="dept-tab ${deptTab==='academy'?'active':''}" data-tab="academy">Youth Academy</button><button class="dept-tab ${deptTab==='scouting'?'active':''}" data-tab="scouting">Scouting</button></div>${body}</section>`,'Youth Academy')}

/* Gebruik opnieuw de ontwikkeling zonder trainingsfocus, rollen of intensiteit. */
develop=function(){developV9Base()}

/* Clubkosten zonder spelerscontracten en salarissen. */
weeklyCareerCosts=function(){let result=state.results[0];if(result){let win=result.result==='Winst';state.fans.mood=Math.max(20,Math.min(100,state.fans.mood+(win?3:-2)));state.fans.count=Math.max(1000,state.fans.count+rnd(win?50:-30,win?400:100));state.reputation=Math.max(1,Math.floor(trophyCount()*3+clubLevel()/3))}if(Math.random()<.1)careerEvent();simulateInternationalMatch()}

/* Seizoensovergang zonder contractafloop of transfervrij vertrek. */
processCareerSeason=function(oldSeason){if(state.season===oldSeason)return;let report=state.seasonReport||state.pendingSeasonReport||{rank:10,champion:false};state.international.qualified=report.rank<=4;if(state.division===1&&report.rank>=18){state.division=2;addNews(`${state.me.name} degradeert naar de Nova Championship.`,'club')}else if(state.division===2&&report.rank<=3){state.division=1;addNews(`${state.me.name} promoveert naar de Premier Nova League!`,'club')}state.objectives.forEach(o=>{o.done=o.type==='rank'?report.rank<=o.target:o.type==='cup'?state.trophies.cup>0:false;if(o.done){if(o.reward>1000)state.me.cash+=o.reward;else state.tokens+=o.reward}});state.objectives=[{text:'Eindig in de top 10',type:'rank',target:10,reward:1e6,done:false},{text:'Bereik de kwartfinale',type:'cup',target:2,reward:50,done:false},{text:'Laat 2 jeugdspelers spelen',type:'youth',target:2,reward:35,done:false}];for(let i=0;i<3;i++)generateYouth();save()}

NAV.splice(0,NAV.length,['dashboard','⌂','Overzicht'],['myclub','◆','Mijn club'],['league','▦','Competities'],['squad','♟','Selectie & tactiek'],['department','🌱','Youth Academy'],['transfers','⇄','Transfers'],['shop','◆','Token Shop'],['news','◉','Nieuws & Sponsors'],['stadium','⬡','Stadion upgrades'],['settings','⚙','Instellingen']);

Object.assign(EN,{'Youth Academy':'Youth Academy','Jeugdacademie':'Youth Academy'});
migrateV10();render();
