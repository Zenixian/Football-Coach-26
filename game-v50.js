/* V50 — logical menu structure, stadium-only facilities and skip result modal */
(function () {
  let myClubTabV50 = 'overview';

  /* Retire the removed departments and all bonuses attached to them. */
  function retireFacilitiesV50() {
    FACILITIES.filter(f => f.cat !== 'stadium').forEach(f => { if (state?.facilities) state.facilities[f.id] = 0; });
  }
  retireFacilitiesV50();
  const stadiumRequirementV50 = f => f.req.filter(([id]) => FACILITIES.find(x => x.id === id)?.cat === 'stadium');
  fUnlocked = function (f) { return stadiumRequirementV50(f).every(([id, level]) => fLevel(id) >= level); };
  fReqText = function (f) { return stadiumRequirementV50(f).map(([id, level]) => `${FACILITIES.find(x => x.id === id).name} level ${level}`).join(' + '); };
  save();

  function compactMoneyV50(value) {
    const abs = Math.abs(value);
    const units = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    const unit = units.find(([limit]) => abs >= limit);
    if (!unit) return `€ ${Math.round(value)}`;
    const number = value / unit[0];
    return `€ ${number >= 100 ? Math.round(number) : number.toFixed(1).replace('.0', '')}${unit[1]}`;
  }

  /* Stadium is now the only facility category. */
  stadium = function () {
    const list = FACILITIES.filter(f => f.cat === 'stadium');
    return shell(`<section class="card full facilities-page stadium-only-v50">
      <div class="stadium-hero-v50"><div><span class="hero-label">JOUW THUISBASIS</span><h2>Stadium</h2><p>Bouw tribunes, verbeter de wedstrijddag en vergroot je publiek.</p></div><div class="level-badge">Stadionniveau ${stadiumTier()}</div></div>
      <div class="facility-grid">${list.map(f => {
        const lv = fLevel(f.id), tier = fTier(lv), open = fUnlocked(f), max = lv >= 50, cost = fCost(f);
        return `<article class="facility-card ${open ? '' : 'facility-locked'}" style="--tier:${tier.color}"><header><span>${f.icon}</span><div><h3>${f.name}</h3><small>${tier.name} tier · level ${lv}/50</small></div></header><p>${f.desc}</p><div class="facility-progress"><i style="width:${lv * 2}%"></i></div>${open ? '' : `<div class="facility-requirement">🔒 Vereist: ${fReqText(f)}</div>`}<footer><b>${max ? 'MAX' : fmt(cost)}</b><button class="primary facility-upgrade" data-id="${f.id}" ${open && !max ? '' : 'disabled'}>${max ? 'Voltooid' : 'Upgrade'}</button></footer></article>`;
      }).join('')}</div>
    </section>`, 'Stadium');
  };

  const transfersBaseV50 = transfers;
  transfers = function () {
    if (transferTab === 'fusion') {
      return shell(`<section class="card full transfer-fusion-v50"><div class="subnav"><button class="transfer-tab" data-tab="buy">Spelers kopen</button><button class="transfer-tab" data-tab="sell">Spelers verkopen</button><button class="transfer-tab active" data-tab="fusion">Kaartfusie</button></div>${window.FC49.fusionPanel()}</section>`, 'Transfers');
    }
    return transfersBaseV50()
      .replace('Mijn spelers</button>', 'Spelers verkopen</button><button class="transfer-tab" data-tab="fusion">Kaartfusie</button>');
  };

  const tacticsBaseV50 = tactics;
  tactics = function () {
    if (squadTab === 'leadership') return shell(`<section class="card full squad-extra-v50">${squadNavV50('leadership')}${window.FC49.leadershipPanel()}</section>`, 'Selectie & tactiek');
    if (squadTab === 'managers') return shell(`<section class="card full squad-extra-v50">${squadNavV50('managers')}${window.FC49.managerPanel()}</section>`, 'Selectie & tactiek');
    if (squadTab === 'fitness') return shell(`<section class="card full squad-extra-v50">${squadNavV50('fitness')}${window.FC49.fitnessPanel()}</section>`, 'Selectie & tactiek');
    return tacticsBaseV50().replace('Spelers & groei</button></div>', `Spelers & groei</button><button class="squad-tab" data-tab="leadership">Leiderschap</button><button class="squad-tab" data-tab="managers">Managers</button><button class="squad-tab" data-tab="fitness">Vorm & herstel</button></div>`);
  };
  function squadNavV50(active) {
    return `<div class="subnav squad-nav-v50"><button class="squad-tab" data-tab="tactics">Tactiek & opstelling</button><button class="squad-tab" data-tab="growth">Spelers & groei</button><button class="squad-tab ${active === 'leadership' ? 'active' : ''}" data-tab="leadership">Leiderschap</button><button class="squad-tab ${active === 'managers' ? 'active' : ''}" data-tab="managers">Managers</button><button class="squad-tab ${active === 'fitness' ? 'active' : ''}" data-tab="fitness">Vorm & herstel</button></div>`;
  }

  const myclubBaseV50 = myclub;
  myclub = function () {
    if (myClubTabV50 === 'awards') return shell(`<section class="card full myclub-awards-v50"><div class="subnav"><button class="myclub-v50" data-tab="overview">Cluboverzicht</button><button class="myclub-v50 active" data-tab="awards">Spelersprijzen</button></div>${window.FC49.awardsPanel()}</section>`, 'Mijn club');
    return myclubBaseV50().replace('<section class="card full">', '<section class="card full"><div class="subnav"><button class="myclub-v50 active" data-tab="overview">Cluboverzicht</button><button class="myclub-v50" data-tab="awards">Spelersprijzen</button></div>');
  };

  /* Daily Rewards is intentionally a small, focused page. */
  function dailyRewardsV50() {
    return shell(`<section class="card full daily-page-v50"><div class="daily-hero-v50"><span class="hero-label">DAGELIJKSE BELONINGEN</span><h2>Daily Rewards</h2><p>Log dagelijks in en bouw je zevendaagse reeks op.</p></div>${window.FC49.rewardPanel()}</section>`, 'Daily Rewards');
  }

  /* Compact top-wallet and no music button. */
  const shellBaseV50 = shell;
  shell = function (content, title) {
    let html = shellBaseV50(content, title);
    html = html.replace(/<button class="music-toggle-v46[\s\S]*?<\/button>/, '');
    html = html.replace(/<div class="money">[\s\S]*?<\/div>/, `<div class="money compact-money-v50" title="${fmt(state.me.cash)}">${compactMoneyV50(state.me.cash)}</div>`);
    return html;
  };

  function resultModalV50(result) {
    if (!result) return;
    document.querySelector('.skip-result-v50')?.remove();
    const home = result.home || state.me.name, away = result.away || 'Tegenstander', score = result.score || '–', outcome = result.result || 'Wedstrijd afgelopen';
    document.body.insertAdjacentHTML('beforeend', `<div class="skip-result-v50"><div class="skip-result-card-v50"><button class="close-result-v50" aria-label="Sluiten">×</button><span class="hero-label">DIRECT GESIMULEERD</span><h2>${outcome}</h2><div class="skip-score-v50"><div><i>${home === state.me.name ? state.me.short : home.slice(0,3).toUpperCase()}</i><b>${home}</b></div><strong>${score}</strong><div><i>${away === state.me.name ? state.me.short : away.slice(0,3).toUpperCase()}</i><b>${away}</b></div></div><button class="primary result-continue-v50">Verder</button></div></div>`);
    const close = () => document.querySelector('.skip-result-v50')?.remove();
    document.querySelector('.close-result-v50').onclick = close;
    document.querySelector('.result-continue-v50').onclick = close;
  }
  const skipBaseV50 = skipNextMatch;
  skipNextMatch = function () {
    const before = state.results?.[0];
    skipBaseV50();
    const result = state.results?.[0];
    resultModalV50(result && result !== before ? result : result || {
      home: state.me.name,
      away: 'Tegenstander',
      score: (state.lastResult || '').match(/(\d+–\d+)/)?.[1] || '–',
      result: 'Wedstrijd afgelopen'
    });
  };

  const newGameBaseV50 = newGame;
  newGame = function (data) {
    newGameBaseV50(data);
    retireFacilitiesV50();
    save();
    render();
  };

  NAV.splice(0, NAV.length,
    ['dashboard', '', 'Overzicht'], ['myclub', '', 'Mijn club'], ['league', '', 'Competitie'],
    ['squad', '', 'Selectie & tactiek'], ['transfers', '', 'Transfers'], ['clublife', '', 'Daily Rewards'],
    ['shop', '', 'Token Shop'], ['inventory', '', 'Inventaris'], ['contracts', '', 'Sponsors'],
    ['stadium', '', 'Stadium'], ['settings', '', 'Instellingen']
  );

  const bindBaseV50 = bind;
  bind = function () {
    bindBaseV50();
    document.querySelectorAll('.myclub-v50').forEach(b => b.onclick = () => { myClubTabV50 = b.dataset.tab; render(); });
    const topSkip = document.getElementById('skip-match'), overviewSkip = document.querySelector('.overview-skip');
    if (topSkip) topSkip.onclick = skipNextMatch;
    if (overviewSkip) overviewSkip.onclick = skipNextMatch;
  };

  render = function () {
    if (!state) return setup();
    if (page === 'department' || page === 'news') page = 'dashboard';
    const views = {dashboard, league, squad: tactics, myclub, transfers, clublife: dailyRewardsV50, shop, inventory: () => {
      page = 'inventory';
      return document.querySelector('.inventory-v46') ? '' : (() => {
        const old = page; page = 'clublife'; const html = dailyRewardsV50(); page = old;
        return html;
      })();
    }, contracts, stadium, settings};
    /* The v49 inventory page remains available through its previous render path. */
    if (page === 'inventory') {
      const packs = state.inventoryV46?.packs || {};
      const assets = {starter:'pack-starter',pro:'pack-pro',elite:'pack-elite',legend:'pack-legend'};
      document.getElementById('app').innerHTML = shell(`<section class="card full inventory-v46"><header><div><span class="hero-label">JOUW COLLECTIE</span><h2>Inventaris</h2><p>Bewaar packs en open ze wanneer jij wilt.</p></div></header><div class="inventory-grid-v46">${Object.keys(assets).map(id => `<article class="pack-${id} ${(packs[id]||0)?'':'empty'}"><img src="assets/art-v47/${assets[id]}.png" alt="${id} pack"><div><span>${packs[id]||0}×</span><h3>${id[0].toUpperCase()+id.slice(1)} Pack</h3><button class="primary open-pack-v46" data-pack="${id}" ${(packs[id]||0)?'':'disabled'}>${(packs[id]||0)?'Pack openen':'Geen packs'}</button></div></article>`).join('')}</div></section>`, 'Inventaris');
    } else document.getElementById('app').innerHTML = (views[page] || dashboard)();
    bind();
    if (typeof translateUI === 'function') translateUI();
  };

  Object.assign(EN, {
    'Daily Rewards':'Daily Rewards','Spelers verkopen':'Sell Players','Kaartfusie':'Card Fusion',
    'Spelersprijzen':'Player Awards','Stadium':'Stadium','DAGELIJKSE BELONINGEN':'DAILY REWARDS',
    'Log dagelijks in en bouw je zevendaagse reeks op.':'Log in daily and build your seven-day streak.',
    'JOUW THUISBASIS':'YOUR HOME GROUND','Bouw tribunes, verbeter de wedstrijddag en vergroot je publiek.':'Build stands, improve matchday and grow your crowd.',
    'DIRECT GESIMULEERD':'SIMULATED','Wedstrijd afgelopen':'Match Finished','Verder':'Continue',
    'Automatisch opgeslagen':'Autosaved'
  });
  render();
})();
