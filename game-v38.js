let dashboardV38Base=dashboard;dashboard=function(){let html=dashboardV38Base(),identity=html.match(/<section class="card club-identity full">[\s\S]*?<\/section>/)?.[0],match=html.match(/<section class="card match-hero full">[\s\S]*?<\/section>/)?.[0];if(identity&&match)html=html.replace(identity,'__CLUB_IDENTITY_V38__').replace(match,identity).replace('__CLUB_IDENTITY_V38__',match);return html}

department=function(){if(deptTab==='talents')deptTab='scouting';let scouting=deptTab==='scouting',body=scouting?`${scoutsOnlyPanel()}${talentsPanel()}`:academyPanel();return shell(`<section class="card full youth-department-v38"><div class="subnav dept-tabs youth-flow-tabs youth-two-tabs"><button class="dept-tab ${scouting?'active':''}" data-tab="scouting"><b>1</b><span>Scouts & talenten</span><em>${state.scoutedYouth.length}/6</em></button><button class="dept-tab ${deptTab==='academy'?'active':''}" data-tab="academy"><b>2</b><span>Youth Academy</span><em>${state.academy.length}</em></button></div>${body}</section>`,'Youth Academy')}

Object.assign(EN,{'Scouts & talenten':'Scouts & Talents'});
render();
