function earnedClubStars(){return Math.floor((state.trophies.league||0)/10)+Math.floor((state.trophies.cup||0)/10)}

let dashboardV27Base=dashboard;dashboard=function(){let html=dashboardV27Base(),status=`<div class="manager">Clublevel ${clubLevel()} · Stadion Tier ${stadiumTier()}</div></div>`,expanded=`<div class="manager">Clublevel ${clubLevel()} · Stadion Tier ${stadiumTier()}</div><div class="club-status-mini"><div><span>★</span><b>${earnedClubStars()}</b><small>Sterren</small></div><div><span>🏆</span><b>${trophyCount()}</b><small>Bekers</small></div><div><span>🌍</span><b>${europeanCupCount()}</b><small>Europa</small></div></div></div>`;return html.replace(status,expanded)}

Object.assign(EN,{'Sterren':'Stars','Bekers':'Trophies','Europa':'Europe'});
