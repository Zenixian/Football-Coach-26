/* V54 — full interface repair, long-term systems, responsive market and complete audio layer */
(function () {
  let marketPageV54 = 1;
  let marketSortV54 = localStorage.getItem('fc-market-sort-v54') || 'rating';
  const marketPageSizeV54 = 8;
  const MENU_ICONS_V54 = {
    dashboard: 'assets/art-v53/overview.png',
    myclub: 'assets/art-v54/trophy-cabinet.png',
    league: 'assets/art-v53/competition.png',
    omega: 'assets/art-v54/omega-cup.png',
    squad: 'assets/art-v53/squad.png',
    transfers: 'assets/art-v53/transfers.png',
    clublife: 'assets/art-v53/daily-rewards.png',
    shop: 'assets/art-v53/token-shop.png',
    inventory: 'assets/art-v53/inventory.png',
    contracts: 'assets/art-v53/sponsors.png',
    stadium: 'assets/art-v53/stadium.png',
    settings: 'assets/art-v53/settings.png'
  };

  function finiteV54(value, fallback = 0, minimum = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(minimum, number) : fallback;
  }

  function repairLegacyStateV54() {
    if (!state || typeof state !== 'object') return;
    state.me ??= {};
    state.trophies ??= {};
    state.players = Array.isArray(state.players) ? state.players : [];
    state.teams = Array.isArray(state.teams) ? state.teams : [];
    state.results = Array.isArray(state.results) ? state.results : [];
    state.lineup = Array.isArray(state.lineup) ? state.lineup : [];
    state.bench = Array.isArray(state.bench) ? state.bench : [];
    state.inventoryV46 ??= {packs: {}};
    state.inventoryV46.packs ??= {};
    state.stadium ??= {};
    state.facilities ??= {};

    state.me.cash = finiteV54(state.me.cash);
    state.tokens = finiteV54(state.tokens);
    state.week = finiteV54(state.week, 1, 1);
    state.season = finiteV54(state.season, 1, 1);
    state.stadium.capacity = finiteV54(state.stadium.capacity, 1000, 1000);
    state.trophies.league = finiteV54(state.trophies.league);
    state.trophies.cup = finiteV54(state.trophies.cup);
    state.trophies.super = finiteV54(state.trophies.super ?? state.trophies.international);

    const tierAliases = {white:'standard', standard:'standard', green:'green', purple:'purple', orange:'orange', red:'red'};
    const positionAliases = {GK:'G', K:'G', G:'G', DEF:'V', D:'V', V:'V', MID:'M', M:'M', FWD:'A', ST:'A', A:'A'};
    state.players.forEach(player => {
      if (!player || typeof player !== 'object') return;
      player.tier = tierAliases[String(player.tier || 'standard').toLowerCase()] || 'standard';
      player.pos = positionAliases[String(player.pos || 'M').toUpperCase()] || 'M';
      player.rating = finiteV54(player.rating, 40, 1);
    });
    const ownIds = new Set(state.players.filter(player => player?.teamId === 'me').map(player => player.id));
    state.lineup = [...new Set(state.lineup)].filter(id => ownIds.has(id)).slice(0, 11);
    state.bench = [...new Set(state.bench)].filter(id => ownIds.has(id) && !state.lineup.includes(id)).slice(0, 4);
    state.language = 'en';
  }

  function ensureV54() {
    if (!state) return;
    repairLegacyStateV54();
    state.transferHistoryV54 ??= [];
    state.dynamicMarketV54 ??= {cycle: 1, expiresWeek: state.week + 5, ids: []};
    state.dynamicMarketV54.ids = Array.isArray(state.dynamicMarketV54.ids) ? state.dynamicMarketV54.ids : [];
    state.dynamicMarketV54.cycle = finiteV54(state.dynamicMarketV54.cycle, 1, 1);
    state.dynamicMarketV54.expiresWeek = finiteV54(state.dynamicMarketV54.expiresWeek, state.week + 5, state.week);
    state.omegaEndlessV54 ??= {division: 1, wins: 0, losses: 0, streak: 0, tokens: 0};
    ['wins','losses','streak','tokens'].forEach(key => state.omegaEndlessV54[key] = finiteV54(state.omegaEndlessV54[key]));
    state.omegaEndlessV54.division = finiteV54(state.omegaEndlessV54.division, 1, 1);
    state.trophies.super = Math.max(Number(state.trophies.super || 0), Math.max(0, state.omegaEndlessV54.division - 1));
    state.managerMasteryV54 = state.managerMasteryV54 && typeof state.managerMasteryV54 === 'object' ? state.managerMasteryV54 : {points: 3, skills: {}};
    state.managerMasteryV54.points = finiteV54(state.managerMasteryV54.points, 3);
    state.managerMasteryV54.skills = state.managerMasteryV54.skills && typeof state.managerMasteryV54.skills === 'object' ? state.managerMasteryV54.skills : {};
    state.seasonPassV54 = state.seasonPassV54 && typeof state.seasonPassV54 === 'object' ? state.seasonPassV54 : {xp: 0, claimed: []};
    state.seasonPassV54.xp = finiteV54(state.seasonPassV54.xp);
    state.seasonPassV54.claimed = Array.isArray(state.seasonPassV54.claimed) ? [...new Set(state.seasonPassV54.claimed.map(Number).filter(Number.isFinite))] : [];
    state.audio = state.audio && typeof state.audio === 'object' ? state.audio : {sound: true, music: false};
    state.audio.trackV54 ??= 'Club Kingdom';
    state.audio.sfxVolumeV54 ??= .48;
    state.audio.musicVolumeV54 ??= .16;
    refreshDynamicMarketV54();
  }

  function refreshDynamicMarketV54() {
    if (!state?.dynamicMarketV54) return;
    if (state.week < state.dynamicMarketV54.expiresWeek && state.dynamicMarketV54.ids.length === 3) return;
    const candidates = state.players.filter(p => p.marketV46 && p.teamId !== 'me' && p.listed && ['purple', 'orange', 'red'].includes(p.tier));
    state.dynamicMarketV54.cycle++;
    state.dynamicMarketV54.expiresWeek = state.week + 5;
    state.dynamicMarketV54.ids = [...candidates].sort(() => Math.random() - .5).slice(0, 3).map(p => p.id);
  }

  function positionNeedV54(position) {
    return {G: 1, V: 4, M: 3, A: 3}[position] || 0;
  }

  function autoBestLineupV54() {
    const own = state.players.filter(p => p.teamId === 'me' && !p.injuryWeeks);
    const selected = [];
    ['G', 'V', 'M', 'A'].forEach(position => {
      selected.push(...own.filter(p => p.pos === position).sort((a, b) => b.rating - a.rating).slice(0, positionNeedV54(position)));
    });
    own.sort((a, b) => b.rating - a.rating).forEach(player => {
      if (selected.length < 11 && !selected.includes(player)) selected.push(player);
    });
    state.lineup = selected.slice(0, 11).map(p => p.id);
    state.bench = own.filter(p => !state.lineup.includes(p.id)).sort((a, b) => b.rating - a.rating).slice(0, 4).map(p => p.id);
    save();
    render();
    toast('Best available lineup selected');
    playSfxV54('lineup');
  }

  function competitionHeroV54(icon, eyebrow, title, copy, art) {
    return `<header class="competition-hero-v54" style="--competition-art:url('assets/art-v54/${art}.jpg')">
      <img src="assets/art-v54/${icon}.png" alt=""><div><span class="hero-label">${eyebrow}</span><h2>${title}</h2><p>${copy}</p></div>
    </header>`;
  }

  function leagueStandingsV54() {
    const ranked = sorted(), meRank = ranked.findIndex(team => team.id === 'me') + 1;
    const leader = ranked[0], next = nextOpponent();
    return `${competitionHeroV54('standings', 'PREMIER NOVA LEAGUE', 'The Championship Race', 'Twenty clubs, one title and three Omega Cup places.', 'competition-arena')}
      <div class="competition-kpis-v54">
        <article><span>Your Position</span><b>#${meRank}</b><small>${state.me.pts} points</small></article>
        <article><span>League Leader</span><b>${leader.name}</b><small>${leader.pts} points</small></article>
        <article><span>Next Opponent</span><b>${next.name}</b><small>Week ${state.week}</small></article>
        <article><span>Season Progress</span><b>${Math.min(100, Math.round((state.week / 38) * 100))}%</b><small>Season ${state.season}</small></article>
      </div>
      <div class="compact-standings-v54">${competitionTableV44(state.teams, 1)}</div>`;
  }

  function nationalCupV54() {
    return `${competitionHeroV54('national-cup', 'KNOCKOUT FOOTBALL', 'National Cup', 'One defeat ends the run. Every round increases the rewards.', 'trophy-vault')}
      <div class="competition-inner-v54">${cupContent()}</div>`;
  }

  function omegaEndlessV54() {
    const omega = state.omegaEndlessV54;
    const difficulty = 70 + omega.division * 4;
    const nextOmegaTokens = 1 + Math.floor(omega.streak / 3);
    return `${competitionHeroV54('omega-cup', 'ENDLESS INTERNATIONAL DIVISIONS', 'Endless Omega Cup', 'Climb forever through harder international divisions and permanent records.', 'endless-omega')}
      <div class="omega-token-wallet-v54"><img src="assets/art-v54/omega-cup.png" alt=""><span>OMEGA TOKENS<small>Earned only in this game mode</small></span><b>${omega.tokens}</b></div>
      <div class="omega-layout-v54">
        <section class="omega-rank-v54"><img src="assets/art-v54/omega-cup.png" alt=""><span>OMEGA DIVISION</span><b>${omega.division}</b><small>Opponent strength ${difficulty}</small></section>
        <section class="omega-stats-v54"><div><b>${omega.wins}</b><small>Wins</small></div><div><b>${omega.losses}</b><small>Losses</small></div><div><b>${omega.streak}</b><small>Current streak</small></div><div><b>${Math.max(0, 3 - (omega.wins % 3))}</b><small>Wins to promotion</small></div></section>
        <section class="omega-actions-v54"><h3>Division Challenge</h3><p>Win three challenges to advance. Your Omega Token reward grows every three consecutive wins.</p><button class="primary play-omega-v54">Play Omega Challenge</button><small>Next win: <strong>+${nextOmegaTokens} Omega Token${nextOmegaTokens === 1 ? '' : 's'}</strong> · €${(omega.division * .25).toFixed(2)}M</small></section>
      </div>`;
  }

  league = function () {
    if (competitionV9Tab === 'international') competitionV9Tab = 'league';
    const body = competitionV9Tab === 'cup' ? nationalCupV54() : leagueStandingsV54();
    return shell(`<section class="card full competition-v54">
      <div class="subnav competition-tabs-v54">
        <button class="comp-v9 ${competitionV9Tab === 'league' ? 'active' : ''}" data-tab="league"><img src="assets/art-v54/standings.png" alt="">League Standings</button>
        <button class="comp-v9 ${competitionV9Tab === 'cup' ? 'active' : ''}" data-tab="cup"><img src="assets/art-v54/national-cup.png" alt="">National Cup</button>
      </div>${body}
    </section>`, 'Competitions');
  };

  function omegaPageV54() {
    return shell(`<section class="card full competition-v54 omega-standalone-v54">
      ${omegaEndlessV54()}
    </section>`, 'Endless Omega Cup');
  }

  const myclubBaseV54 = myclub;
  myclub = function () {
    return myclubBaseV54()
      .replaceAll('assets/art-v53/competition.png', 'assets/art-v54/trophy-cabinet.png')
      .replaceAll('assets/art-v53/my-club.png', 'assets/art-v54/national-cup.png')
      .replaceAll('assets/art-v53/club-level.png', 'assets/art-v54/omega-cup.png')
      .replaceAll('assets/art-v53/sponsors.png', 'assets/art-v54/standings.png');
  };

  const settingsBaseV54 = settings;
  settings = function () {
    return settingsBaseV54().replace(
      '<div class="field"><label>ABBREVIATION</label>',
      `<div class="field fullfield"><label>STADIUM NAME</label><input name="stadiumName" value="${state.me.stadiumName || `${state.me.name} Arena`}" maxlength="32" required></div><div class="field"><label>ABBREVIATION</label>`
    );
  };

  const advanceBaseV54 = advance;
  advance = function () {
    ensureV54();
    state.seasonPassV54.xp += 55;
    state.managerMasteryV54.points += state.week % 3 === 0 ? 1 : 0;
    advanceBaseV54();
  };

  function seasonalPassPanelV54() {
    const pass = state.seasonPassV54, level = Math.min(30, Math.floor(pass.xp / 100) + 1);
    const rewards = Array.from({length: 10}, (_, index) => {
      const target = index + 1, unlocked = level >= target, claimed = pass.claimed.includes(target);
      const label = target % 5 === 0 ? 'Pro Pack' : target % 3 === 0 ? '25 Tokens' : '€250K';
      return `<article class="${unlocked ? 'unlocked' : ''} ${claimed ? 'claimed' : ''}"><b>${target}</b><img src="assets/art-v54/${target % 5 === 0 ? 'mythic-tier' : target % 3 === 0 ? 'dynamic-market-icon' : 'seasonal-pass-icon'}.png" alt=""><span>${label}</span><button class="claim-pass-v54" data-level="${target}" ${!unlocked || claimed ? 'disabled' : ''}>${claimed ? 'Claimed' : unlocked ? 'Claim' : `${target * 100} XP`}</button></article>`;
    }).join('');
    return `<section class="season-pass-v54"><header><img src="assets/art-v54/seasonal-pass-icon.png" alt=""><div><span class="hero-label">FREE SEASON TRACK</span><h2>Seasonal Pass</h2><p>Play matches, earn XP and unlock cosmetics, currency and packs.</p></div><strong>Level ${level}<small>${pass.xp % 100}/100 XP</small></strong></header><div class="pass-progress-v54"><i style="width:${pass.xp % 100}%"></i></div><div class="pass-rewards-v54">${rewards}</div></section>`;
  }

  function managerMasteryPanelV54() {
    const mastery = state.managerMasteryV54;
    const skills = [
      ['tactical-eye', 'Tactical Eye', '+1 squad strength', 1],
      ['fitness-lab', 'Fitness Lab', '+5% recovery', 1],
      ['market-sense', 'Market Sense', '5% cheaper transfers', 2],
      ['big-game', 'Big Game Coach', '+2 Omega strength', 2],
      ['academy-mind', 'Player Growth', '+1 seasonal growth', 3],
      ['club-empire', 'Club Empire', '+10% match income', 4]
    ];
    return `<section class="manager-mastery-v54"><header><img src="assets/art-v54/auto-lineup.png" alt=""><div><span class="hero-label">MANAGER MASTERY</span><h2>Build Your Coaching Identity</h2></div><strong>${mastery.points}<small>skill points</small></strong></header><div class="mastery-grid-v54">${skills.map(([id, name, bonus, cost]) => { const level = mastery.skills[id] || 0; return `<article class="${level ? 'unlocked' : ''}"><img src="assets/art-v54/${id === 'market-sense' ? 'sort-value' : id === 'big-game' ? 'omega-cup' : 'auto-lineup'}.png" alt=""><div><b>${name}</b><span>${bonus}</span><small>Level ${level}/3</small></div><button class="mastery-upgrade-v54" data-skill="${id}" data-cost="${cost}" ${level >= 3 || mastery.points < cost ? 'disabled' : ''}>${level >= 3 ? 'MAX' : `${cost} SP`}</button></article>`; }).join('')}</div></section>`;
  }

  function dynamicMarketPanelV54() {
    const players = state.dynamicMarketV54.ids.map(id => state.players.find(p => p.id === id)).filter(Boolean);
    return `<section class="dynamic-market-v54"><header><img src="assets/art-v54/dynamic-market-icon.png" alt=""><div><span class="hero-label">LIMITED-TIME MARKET</span><h2>Dynamic Market · Cycle ${state.dynamicMarketV54.cycle}</h2><p>Three special offers rotate in ${Math.max(1, state.dynamicMarketV54.expiresWeek - state.week)} weeks. Dynamic players receive a 10% cashback.</p></div></header><div>${players.map(player => `<button class="dynamic-focus-v54" data-player="${player.id}"><b>${player.rating}</b><span>${player.name}</span><small>${player.tier.toUpperCase()} · ${player.pos}</small></button>`).join('')}</div></section>`;
  }

  function mythicPanelV54() {
    state.mythicOffersV54 ??= [
      {id: 'mythic-aurora', name: 'AURORA VELAS', pos: 'A', rating: 151, cost: 1600},
      {id: 'mythic-titan', name: 'TITAN OKORO', pos: 'V', rating: 153, cost: 1850},
      {id: 'mythic-oracle', name: 'ORACLE SATO', pos: 'M', rating: 152, cost: 1750}
    ];
    return `<section class="mythic-market-v54"><header><img src="assets/art-v54/mythic-tier.png" alt=""><div><span class="hero-label">ENDGAME RARITY</span><h2>Mythic Showcase</h2><p>Extremely rare red-base cards with Mythic presentation and ratings beyond the normal market.</p></div></header><div>${state.mythicOffersV54.map(player => `<article><img src="assets/art-v54/mythic-tier.png" alt=""><span>${player.pos}</span><b>${player.rating}</b><h3>${player.name}</h3><small>MYTHIC PLAYER</small><button class="buy-mythic-v54" data-mythic="${player.id}" ${state.tokens < player.cost ? 'disabled' : ''}><img src="assets/art-v52/token-icon-256.png" alt="">${player.cost}</button></article>`).join('')}</div></section>`;
  }

  function transferHistoryV54() {
    const entries = state.transferHistoryV54.slice(0, 8);
    return `<details class="transfer-history-v54"><summary><img src="assets/art-v54/transfer-history.png" alt=""><span><b>Transfer History</b><small>${state.transferHistoryV54.length} completed deals</small></span><i>Open history</i></summary><div>${entries.length ? entries.map(item => `<article><span class="${item.type}">${item.type === 'buy' ? 'IN' : 'OUT'}</span><b>${item.name}</b><small>${item.week}</small><strong>${fmt(item.value)}</strong></article>`).join('') : '<p>No transfers completed yet.</p>'}</div></details>`;
  }

  function decorateTransfersV54() {
    const pageRoot = document.querySelector('.transfer-market-v46');
    if (!pageRoot || pageRoot.dataset.v54) return;
    pageRoot.dataset.v54 = 'true';
    const toolbar = pageRoot.querySelector('.market-toolbar');
    const grid = pageRoot.querySelector('.collectible-grid-v46');
    toolbar.insertAdjacentHTML('afterend', `${transferTab === 'buy' ? dynamicMarketPanelV54() + mythicPanelV54() : ''}<div class="market-sort-v54"><span><img src="assets/art-v54/sort-rating.png" alt="">Sort Players</span><button data-sort-v54="rating" class="${marketSortV54 === 'rating' ? 'active' : ''}">Rating</button><button data-sort-v54="value" class="${marketSortV54 === 'value' ? 'active' : ''}">Market Value</button></div>`);
    grid.insertAdjacentHTML('afterend', `<div class="market-pages-v54"><button data-market-page="-1">← Previous</button><span></span><button data-market-page="1">Next →</button></div>${transferHistoryV54()}`);
    if (transferTab === 'sell') {
      pageRoot.querySelectorAll('.sell').forEach(button => {
        button.textContent = 'Quick Sell';
        button.classList.add('quick-sell-v54');
      });
    }
    applyMarketPageV54();
  }

  function applyMarketPageV54() {
    const grid = document.querySelector('.collectible-grid-v46');
    if (!grid) return;
    const items = [...grid.children];
    items.sort((a, b) => {
      const playerA = state.players.find(p => p.id === a.querySelector('[data-id]')?.dataset.id);
      const playerB = state.players.find(p => p.id === b.querySelector('[data-id]')?.dataset.id);
      return marketSortV54 === 'value' ? playerValue(playerB || {rating:0,age:30}) - playerValue(playerA || {rating:0,age:30}) : (playerB?.rating || 0) - (playerA?.rating || 0);
    }).forEach(item => grid.appendChild(item));
    const pages = Math.max(1, Math.ceil(items.length / marketPageSizeV54));
    marketPageV54 = Math.min(pages, Math.max(1, marketPageV54));
    items.forEach((item, index) => item.hidden = index < (marketPageV54 - 1) * marketPageSizeV54 || index >= marketPageV54 * marketPageSizeV54);
    const label = document.querySelector('.market-pages-v54 span');
    if (label) label.textContent = `Page ${marketPageV54} of ${pages} · ${items.length} players`;
  }

  function addPageEnhancementsV54() {
    ensureV54();
    document.body.classList.add('fc-v54');
    repairMenuIconsV54();
    const myClubNav = document.querySelector('.nav button[data-page="myclub"]');
    if (myClubNav) {
      myClubNav.querySelector('span').textContent = 'Trophy Cabinet';
      const icon = myClubNav.querySelector('img');
      if (icon) icon.src = 'assets/art-v54/trophy-cabinet.png';
    }
    document.querySelectorAll('.trophy-cabinet-v53 .trophy-stats-v53 img').forEach((image, index) => {
      image.src = `assets/art-v54/${['trophy-cabinet','national-cup','omega-cup','career-goals'][index]}.png`;
    });
    const omegaCabinetValue = document.querySelector('.trophy-cabinet-v53 .trophy-stats-v53 article:nth-child(3) b');
    if (omegaCabinetValue) omegaCabinetValue.textContent = Number(state.trophies.super || 0);
    document.querySelector('.red-xi-goal-v52')?.remove();
    const advanceButton = document.getElementById('advance');
    if (advanceButton) advanceButton.textContent = '▶ Play Next Match';
    const skipButton = document.getElementById('skip-match');
    if (skipButton) skipButton.textContent = '⏭ Skip Next Match';
    document.querySelector('.topbar .save-home-button-v53')?.remove();
    const tacticsHead = document.querySelector('.tactics-card .section-head');
    if (tacticsHead && !document.querySelector('.auto-lineup-v54')) tacticsHead.insertAdjacentHTML('beforeend', `<button class="primary auto-lineup-v54"><img src="assets/art-v54/auto-lineup.png" alt="">Best Automatic Lineup</button>`);
    const manager = document.querySelector('.manager-page-v49');
    if (manager && !document.querySelector('.manager-mastery-v54')) manager.insertAdjacentHTML('beforeend', managerMasteryPanelV54());
    const daily = document.querySelector('.daily-page-v50');
    if (daily && !document.querySelector('.season-pass-v54')) daily.insertAdjacentHTML('beforeend', seasonalPassPanelV54());
    const settingsForm = document.querySelector('.settings-hub-v53 #editclub');
    if (settingsForm && !document.querySelector('.music-library-v54')) {
      document.querySelector('.settings-side-v53').insertAdjacentHTML('beforeend', `<section class="music-library-v54"><header><img src="assets/art-v54/seasonal-pass-icon.png" alt=""><div><b>Music Library</b><small>Five original background moods</small></div></header><select class="music-track-v54">${MUSIC_TRACKS_V54.map(track => `<option ${state.audio.trackV54 === track.name ? 'selected' : ''}>${track.name}</option>`).join('')}</select><div><button class="test-sfx-v54" data-sfx="notification">Notification</button><button class="test-sfx-v54" data-sfx="unlock">Unlock</button><button class="test-sfx-v54" data-sfx="pack">Pack</button><span>36 sound effects active</span></div></section>`);
    }
    const settingsSide = document.querySelector('.settings-side-v53');
    if (settingsSide && !settingsSide.querySelector('.open-saves-v54')) settingsSide.insertAdjacentHTML('afterbegin', `<section class="save-manager-v54"><img src="assets/art-v53/overview.png" alt=""><div><b>Save Games</b><small>Switch careers, create a club or delete a save slot.</small></div><button class="open-saves-v54">Open Save Games</button></section>`);
    if (settingsSide && !settingsSide.querySelector('.admin-panel-v54')) settingsSide.insertAdjacentHTML('beforeend', adminPanelV54());
    decorateTransfersV54();
    decorateSponsorsV54();
    decoratePacksV54();
    decorateBenchPositionsV54();
    decorateStadiumStatsV54();
    decorateSubnavIconsV54();
    decorateSaveDeletesV54();
    polishEnglishV54();
    decorateSaveHomeV54();
  }

  function repairMenuIconsV54() {
    document.querySelectorAll('.sidebar .nav button[data-page]').forEach(button => {
      const source = MENU_ICONS_V54[button.dataset.page];
      if (!source) return;
      const icons = [...button.querySelectorAll(':scope > img.menu-icon-v53')];
      const icon = icons.shift() || document.createElement('img');
      icons.forEach(duplicate => duplicate.remove());
      icon.className = 'menu-icon-v53';
      icon.alt = '';
      icon.src = source;
      icon.decoding = 'async';
      if (button.firstElementChild !== icon) button.prepend(icon);
      button.classList.add(`menu-${button.dataset.page}-v53`);
    });
  }

  function decorateSaveHomeV54() {
    const home = document.querySelector('.save-home-v53');
    if (!home) return;
    home.classList.add('save-art-v54');
  }

  function decorateBenchPositionsV54() {
    const labels = {G: 'GK', V: 'DEF', M: 'MID', A: 'FWD'};
    document.querySelectorAll('.bench-player[data-player]').forEach(card => {
      if (card.querySelector('.bench-position-v54')) return;
      const player = state.players.find(item => item.id === card.dataset.player);
      if (player) card.insertAdjacentHTML('beforeend', `<span class="bench-position-v54">${labels[player.pos] || player.pos}</span>`);
    });
  }

  function decorateStadiumStatsV54() {
    const hero = document.querySelector('.stadium-hero-v50');
    if (!hero || document.querySelector('.stadium-stats-v54')) return;
    const fans = Number(state.clubLifeV49?.fans || state.fans?.count || 0);
    const capacity = Number(state.stadium?.capacity || 0);
    const attendance = Math.min(fans, capacity);
    const fanZone = fLevel('fanZone');
    const premium = fLevel('hospitality2') * 30000 + fanZone * 8000 + fLevel('eliteArena') * 45000;
    const stats = [
      ['next-match', 'Match Income', fmt(matchIncome()), 'Estimated home-match revenue'],
      ['standings', 'Capacity', capacity.toLocaleString('en-US'), `${attendance.toLocaleString('en-US')} projected attendance`],
      ['seasonal-pass-icon', 'Supporter Growth', `+${fanZone * 120}`, 'Total Fan Zone growth bonus'],
      ['trophy-cabinet', 'Home Advantage', `+${Math.floor(fLevel('roof') / 10) * 2}%`, 'From Stadium Roof levels'],
      ['sponsor-finance', 'Premium Income', fmt(premium), 'Hospitality and premium facilities'],
      ['auto-lineup', 'Supporter Mood', `+${Math.floor(fLevel('lighting') / 5)}%`, 'From Stadium Lighting']
    ];
    hero.insertAdjacentHTML('afterend', `<section class="stadium-stats-v54">${stats.map(([icon, label, value, copy]) => `<article><img src="assets/art-v54/${icon}.png" alt=""><div><span>${label}</span><b>${value}</b><small>${copy}</small></div></article>`).join('')}</section>`);
  }

  function adminPanelV54() {
    return `<section class="admin-panel-v54"><header><img src="assets/art-v53/settings.png" alt=""><div><b>Admin Panel</b><small>Local tools · only this save is changed</small></div><span>ADMIN</span></header><div class="admin-grid-v54">
      <label>Money<input type="number" data-admin="money" min="0" step="1000000" value="0"></label>
      <label>Tokens<input type="number" data-admin="tokens" min="0" step="10" value="0"></label>
      <label>League Titles<input type="number" data-admin="league" min="0" step="1" value="0"></label>
      <label>National Cups<input type="number" data-admin="cup" min="0" step="1" value="0"></label>
      <label>Omega Cups<input type="number" data-admin="omega" min="0" step="1" value="0"></label>
      <label>Omega Tokens<input type="number" data-admin="omegaTokens" min="0" step="1" value="0"></label>
    </div><button class="admin-apply-v54">Add to Current Save</button></section>`;
  }

  function applyAdminV54(panel) {
    const value = key => Math.max(0, Number(panel.querySelector(`[data-admin="${key}"]`)?.value || 0));
    state.me.cash += value('money');
    state.tokens += value('tokens');
    state.trophies.league += value('league');
    state.trophies.cup += value('cup');
    state.trophies.super += value('omega');
    state.omegaEndlessV54.tokens += value('omegaTokens');
    const titles = value('league') + value('cup') + value('omega');
    save(); render();
    if (titles) confettiV54('unlock');
    playSfxV54(titles ? 'trophy' : 'coin');
    toast('Admin rewards added to this save');
  }

  function decorateSponsorsV54() {
    const root = document.querySelector('.contracts-v36');
    if (!root || root.dataset.v54) return;
    root.dataset.v54 = 'true';
    const head = root.querySelector('.contracts-v36-head');
    if (head) head.insertAdjacentHTML('afterbegin', '<img class="sponsors-hero-icon-v54" src="assets/art-v53/sponsors.png" alt="">');
    const icons = {
      'Kit Manufacturer':'sponsor-kit', 'Main Shirt Sponsor':'sponsor-shirt', 'Stadium Sponsor':'sponsor-stadium',
      'Boot Sponsor':'sponsor-boot', 'Financial Sponsor':'sponsor-finance', 'Software Sponsor':'sponsor-software'
    };
    root.querySelectorAll('.achievement-contract').forEach(card => {
      const name = card.querySelector('h3')?.textContent.trim(), header = card.querySelector('header');
      if (!header || !icons[name]) return;
      header.querySelector(':scope>span')?.remove();
      header.insertAdjacentHTML('afterbegin', `<img class="contract-icon-v54" src="assets/art-v54/${icons[name]}.png" alt="">`);
    });
    root.querySelectorAll('.contract-unlock b').forEach((label, index) => {
      if (index === 0 && label.textContent.trim() === 'Starting XI') label.textContent = 'White';
    });
  }

  function decoratePacksV54() {
    const grid = document.querySelector('.pack-grid-v46');
    if (!grid || grid.dataset.v54) return;
    grid.dataset.v54 = 'true';
    grid.querySelectorAll('.pack-tile-v46').forEach(card => {
      card.querySelector('p')?.remove();
      const badge = card.querySelector(':scope>span');
      if (badge) badge.textContent = 'PLAYER PACK';
    });
  }

  function polishEnglishV54() {
    const replacements = new Map([
      ['Kom iedere dag terug. Day zeven bevat altijd een spelerspack.', 'Come back every day. Day seven always contains a player pack.'],
      ['Gratis packs bij clublevels 5, 10, 20, 35, 50, 75 en 100. Daarnaast iedere zeven gespeelde weeks een Starter Pack.', 'Free packs at Club Levels 5, 10, 20, 35, 50, 75 and 100. You also receive a Starter Pack every seven played weeks.'],
      ['Geen aanbod', 'No Offer'], ['Bedrijven benaderen je club niet iedere week. Verbeter je prestaties om aantrekkelijker te worden.', 'Companies do not approach your club every week. Improve results to become more attractive.'],
      ['Wedstrijd afgelopen', 'Match Finished'], ['Verder', 'Continue'], ['Sluiten', 'Close'], ['Thuiswedstrijd', 'Home Match'],
      ['Uitwedstrijd', 'Away Match'], ['Wissels', 'Substitutions'], ['Rust', 'Half Time'], ['Einde', 'Full Time'],
      ['Doelpunt', 'Goal'], ['Overwinning', 'Victory'], ['Nederlaag', 'Defeat'], ['Gelijkspel', 'Draw'],
      ['Beloning ophalen', 'Claim Reward'], ['Vandaag opgehaald', 'Claimed Today']
    ]);
    const walker = document.createTreeWalker(document.getElementById('app') || document.body, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => { let value = node.nodeValue; replacements.forEach((to, from) => value = value.replaceAll(from, to)); node.nodeValue = value; });
  }

  function decorateSubnavIconsV54() {
    document.querySelectorAll('.subnav button,.squad-nav-v50 button').forEach(button => {
      const text = button.textContent.toLowerCase();
      const icon = text.includes('omega') ? 'omega-cup' : text.includes('cup') ? 'national-cup' : text.includes('manager') ? 'auto-lineup' : text.includes('fitness') ? 'seasonal-pass-icon' : text.includes('growth') ? 'sort-rating' : text.includes('fusion') ? 'mythic-tier' : text.includes('sell') ? 'quick-sell' : text.includes('buy') ? 'dynamic-market-icon' : 'standings';
      const images = [...button.querySelectorAll(':scope > img')];
      const image = images.shift() || document.createElement('img');
      images.forEach(duplicate => duplicate.remove());
      image.src = `assets/art-v54/${icon}.png`;
      image.alt = '';
      image.decoding = 'async';
      if (button.firstElementChild !== image) button.prepend(image);
    });
  }

  function decorateSaveDeletesV54() {
    document.querySelectorAll('.save-slot-v53.occupied').forEach(slot => {
      if (slot.querySelector('.delete-slot-v54')) return;
      slot.insertAdjacentHTML('beforeend', `<button class="delete-slot-v54" data-delete-slot="${slot.dataset.slot}">Delete Save</button>`);
    });
  }

  function recordTransferV54(player, type, value) {
    if (!player) return;
    state.transferHistoryV54.unshift({name: player.name, type, value, week: `Season ${state.season} · Week ${state.week}`});
    state.transferHistoryV54 = state.transferHistoryV54.slice(0, 50);
  }

  function playOmegaV54() {
    const omega = state.omegaEndlessV54, playerPower = squadScore() + (state.managerMasteryV54.skills['big-game'] || 0) * 2;
    const opponent = 70 + omega.division * 4 + rnd(-4, 5), won = playerPower + rnd(-8, 9) >= opponent;
    if (won) {
      const omegaReward = 1 + Math.floor(omega.streak / 3);
      omega.wins++; omega.streak++; omega.tokens += omegaReward; state.me.cash += omega.division * 250000;
      if (omega.wins % 3 === 0) { omega.division++; state.trophies.super = Number(state.trophies.super || 0) + 1; confettiV54('omega'); playSfxV54('trophy'); toast(`Omega Division ${omega.division - 1} conquered — trophy added`); }
    } else { omega.losses++; omega.streak = 0; }
    save(); render(); toast(won ? 'Omega victory — Omega Tokens added!' : 'Omega challenge lost — strengthen your squad');
    playSfxV54(won ? 'win' : 'loss');
  }

  function decorateLiveMatchV54(root) {
    const overlay = root?.matches?.('.live-overlay') ? root : root?.querySelector?.('.live-overlay');
    if (!overlay || overlay.dataset.v54) return;
    overlay.dataset.v54 = 'true';
    overlay.classList.add('live-art-v54');
    const replacements = [
      ['LIVE STATSCompetitie', 'LIVE MATCH · LEAGUE'], ['LIVE STATSLeague', 'LIVE MATCH · LEAGUE'],
      ['Competitie', 'League'], ['WEDSTRIJD AFGELOPEN OVER', 'MATCH ENDS IN'],
      ['Skip wedstrijd', 'Skip Match'], ['Wedstrijdstatistieken', 'Match Statistics'],
      ['Balbezit', 'Possession'], ['Schoten op doel', 'Shots on Target'], ['Schoten', 'Shots'],
      ['Verwachte Goals', 'Expected Goals'], ['Reddingen', 'Saves'], ['Overtredingen', 'Fouls'],
      ['Teamenergie', 'Team Energy'], ['Live commentaar', 'Live Commentary'],
      ['heeft balbezit', 'has possession'], ['AAN DE BAL', 'IN POSSESSION'], ['ZONDER BAL', 'DEFENDING'],
      ['Wisselbank', 'Bench'], ['Breng in', 'Sub On'],
      ['Aanvallend', 'Attacking'], ['Gebalanceerd', 'Balanced'], ['Verdedigend', 'Defensive'],
      ['De wedstrijd is begonnen.', 'The match has kicked off.'], ['scoort voor', 'scores for']
    ];
    const walker = document.createTreeWalker(overlay, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let value = node.nodeValue;
      replacements.forEach(([from, to]) => value = value.replaceAll(from, to));
      node.nodeValue = value;
    });
    overlay.insertAdjacentHTML('afterbegin', '<div class="stadium-lights-v54"><i></i><i></i><i></i><i></i></div>');
  }

  function decorateSkipResultV54(root) {
    const overlay = root?.matches?.('.skip-result-v50') ? root : root?.querySelector?.('.skip-result-v50');
    if (!overlay || overlay.dataset.v54) return;
    overlay.dataset.v54 = 'true';
    overlay.classList.add('skip-art-v54');
    const replacements = [
      ['DIRECT GESIMULEERD', 'INSTANT MATCH RESULT'], ['Winst', 'Victory'],
      ['Verlies', 'Defeat'], ['Gelijkspel', 'Draw'], ['Verder', 'Continue']
    ];
    const walker = document.createTreeWalker(overlay, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let value = node.nodeValue;
      replacements.forEach(([from, to]) => value = value.replaceAll(from, to));
      node.nodeValue = value;
    });
    overlay.querySelectorAll('.skip-result-team-v50>div:first-child,.skip-result-team-v50 .crest,.crest').forEach(crest => crest.classList.add('round-club-v54'));
    overlay.querySelector('.skip-result-card-v50')?.insertAdjacentHTML('afterbegin', '<div class="skip-stadium-art-v54"></div>');
  }

  function claimPassV54(level) {
    const pass = state.seasonPassV54;
    if (Math.floor(pass.xp / 100) + 1 < level || pass.claimed.includes(level)) return;
    pass.claimed.push(level);
    if (level % 5 === 0) state.inventoryV46.packs.pro++;
    else if (level % 3 === 0) state.tokens += 25;
    else state.me.cash += 250000;
    save(); render(); confettiV54('pass'); playSfxV54('unlock'); toast(`Seasonal Pass level ${level} claimed`);
  }

  function buyMythicV54(id) {
    const offer = state.mythicOffersV54.find(player => player.id === id);
    if (!offer || state.tokens < offer.cost) return;
    state.tokens -= offer.cost;
    const player = genPlayer('me', 0);
    Object.assign(player, {id: `${offer.id}-${Date.now()}`, name: offer.name, pos: offer.pos, rating: offer.rating, tier: 'red', mythicV54: true, listed: false, teamId: 'me'});
    state.players.push(player);
    state.mythicOffersV54 = state.mythicOffersV54.filter(item => item.id !== id);
    recordTransferV54(player, 'buy', offer.cost);
    save(); render(); confettiV54('mythic'); playSfxV54('mythic'); toast(`${offer.name} joined your club`);
  }

  function upgradeMasteryV54(skill, cost) {
    const mastery = state.managerMasteryV54;
    if (mastery.points < cost || (mastery.skills[skill] || 0) >= 3) return;
    mastery.points -= cost; mastery.skills[skill] = (mastery.skills[skill] || 0) + 1;
    save(); render(); playSfxV54('skill'); toast('Manager Mastery upgraded');
  }

  function confettiV54(type = 'unlock') {
    const colors = type === 'mythic' ? ['#ec68ff','#6ce6ff','#ffd45a'] : ['#bdf33f','#5ed9ff','#ffca45','#9e78ff'];
    const layer = document.createElement('div'); layer.className = 'confetti-v54';
    layer.innerHTML = Array.from({length: 72}, (_, index) => `<i style="--x:${Math.random() * 100}vw;--r:${Math.random() * 720 - 360}deg;--d:${Math.random() * .8}s;--c:${colors[index % colors.length]}"></i>`).join('');
    document.body.appendChild(layer); setTimeout(() => layer.remove(), 3000);
  }

  /* 36 distinct synthesized game sounds and five background music moods. */
  const SFX_V54 = {
    click:[260,.035,'sine'], hover:[420,.025,'triangle'], confirm:[520,.07,'sine'], cancel:[155,.09,'square'],
    notification:[620,.11,'sine'], popup:[470,.1,'triangle'], unlock:[880,.22,'sine'], reward:[740,.18,'triangle'],
    pack:[125,.5,'sawtooth'], packTear:[185,.28,'square'], packBurst:[960,.35,'sine'], cardReveal:[680,.16,'triangle'],
    mythic:[1110,.65,'sine'], win:[780,.3,'triangle'], loss:[135,.3,'sawtooth'], draw:[330,.2,'sine'],
    goal:[920,.34,'square'], whistle:[1450,.16,'sine'], transfer:[560,.2,'triangle'], quickSell:[310,.16,'square'],
    coin:[1040,.08,'sine'], token:[1220,.12,'triangle'], lineup:[700,.2,'sine'], formation:[430,.14,'triangle'],
    skill:[840,.3,'sine'], promotion:[990,.55,'triangle'], level:[920,.42,'sine'], trophy:[1180,.5,'triangle'],
    buttonBig:[390,.11,'square'], error:[115,.25,'sawtooth'], save:[650,.12,'sine'], delete:[95,.3,'square'],
    tab:[350,.055,'triangle'], filter:[460,.06,'sine'], sort:[540,.08,'triangle'], stadium:[205,.2,'sawtooth']
  };
  const MUSIC_TRACKS_V54 = [
    {name:'Club Kingdom', bpm:92, wave:'triangle', notes:[220,277,330,277,247,330,370,330]},
    {name:'Stadium Sunrise', bpm:104, wave:'sine', notes:[262,330,392,523,392,330,294,349]},
    {name:'Transfer Night', bpm:116, wave:'sawtooth', notes:[147,196,220,196,165,220,247,196]},
    {name:'Omega Voyage', bpm:78, wave:'sine', notes:[196,247,294,370,330,294,247,220]},
    {name:'Victory Road', bpm:124, wave:'square', notes:[262,330,392,330,440,392,523,440]}
  ];
  let audioContextV54, musicTimerV54, musicStepV54 = 0;
  function contextV54() {
    audioContextV54 ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContextV54.state === 'suspended') audioContextV54.resume();
    return audioContextV54;
  }
  function toneV54(frequency, duration, wave = 'sine', volume = .08, offset = 0) {
    const context = contextV54(), oscillator = context.createOscillator(), gain = context.createGain(), now = context.currentTime + offset;
    oscillator.type = wave; oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.exponentialRampToValueAtTime(Math.max(.001, volume), now + .012); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(now); oscillator.stop(now + duration + .02);
  }
  function playSfxV54(name) {
    if (!state?.audio?.sound) return;
    const preset = SFX_V54[name] || SFX_V54.click;
    toneV54(preset[0], preset[1], preset[2], state.audio.sfxVolumeV54 * .16);
    if (['unlock','packBurst','mythic','promotion','trophy'].includes(name)) toneV54(preset[0] * 1.5, preset[1] * .8, 'sine', state.audio.sfxVolumeV54 * .1, .06);
  }
  function stopMusicV54() { clearInterval(musicTimerV54); musicTimerV54 = null; }
  function startMusicV54() {
    stopMusicV54();
    if (!state?.audio?.music) return;
    const track = MUSIC_TRACKS_V54.find(item => item.name === state.audio.trackV54) || MUSIC_TRACKS_V54[0];
    const beat = 60000 / track.bpm;
    const play = () => { const note = track.notes[musicStepV54++ % track.notes.length]; toneV54(note, beat / 1000 * .72, track.wave, state.audio.musicVolumeV54 * .12); toneV54(note / 2, beat / 1000 * .85, 'sine', state.audio.musicVolumeV54 * .07); };
    play(); musicTimerV54 = setInterval(play, beat);
  }
  startMusic = startMusicV54;
  stopMusic = stopMusicV54;

  const renderBaseV54 = render;
  render = function () {
    if (state && page === 'omega') {
      ensureV54();
      document.getElementById('app').innerHTML = omegaPageV54();
      bind();
      window.setTimeout(addPageEnhancementsV54, 0);
      return;
    }
    renderBaseV54();
    window.setTimeout(addPageEnhancementsV54, 0);
  };

  const bindBaseV54 = bind;
  bind = function () {
    bindBaseV54();
    document.querySelectorAll('.buy,.sell').forEach(button => {
      const player = state.players.find(item => item.id === button.dataset.id);
      const type = button.classList.contains('buy') ? 'buy' : 'sell', value = player ? playerValue(player) : 0;
      button.addEventListener('click', () => {
        if (!player) return;
        window.setTimeout(() => {
          const completed = type === 'buy' ? player.teamId === 'me' : player.teamId !== 'me';
          if (!completed) return;
          recordTransferV54(player, type, value);
          if (type === 'buy' && state.dynamicMarketV54.ids.includes(player.id)) state.me.cash += Math.round(value * .1);
          save(); playSfxV54(type === 'buy' ? 'transfer' : 'quickSell');
        }, 0);
      }, {capture:true, once:true});
    });
  };

  document.addEventListener('pointerdown', event => {
    if (!audioContextV54) contextV54();
    const button = event.target.closest('button');
    if (button && !button.disabled) playSfxV54(button.classList.contains('primary') ? 'buttonBig' : 'click');
    if (state?.audio?.music && !musicTimerV54) startMusicV54();
  }, true);
  document.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.matches('.auto-lineup-v54')) return autoBestLineupV54();
    if (target.matches('.play-omega-v54')) return playOmegaV54();
    if (target.matches('[data-sort-v54]')) {
      marketSortV54 = target.dataset.sortV54; localStorage.setItem('fc-market-sort-v54', marketSortV54); marketPageV54 = 1;
      playSfxV54('sort'); applyMarketPageV54(); document.querySelectorAll('[data-sort-v54]').forEach(item => item.classList.toggle('active', item === target)); return;
    }
    if (target.matches('[data-market-page]')) { marketPageV54 += Number(target.dataset.marketPage); playSfxV54('tab'); applyMarketPageV54(); return; }
    if (target.matches('.claim-pass-v54')) return claimPassV54(Number(target.dataset.level));
    if (target.matches('.buy-mythic-v54')) return buyMythicV54(target.dataset.mythic);
    if (target.matches('.mastery-upgrade-v54')) return upgradeMasteryV54(target.dataset.skill, Number(target.dataset.cost));
    if (target.matches('.dynamic-focus-v54')) {
      const playerCard = document.querySelector(`[data-id="${target.dataset.player}"]`)?.closest('.transfer-collectible-v46');
      if (playerCard) { playerCard.hidden = false; playerCard.scrollIntoView({behavior:'smooth', block:'center'}); playerCard.classList.add('dynamic-highlight-v54'); }
      return;
    }
    if (target.matches('.delete-slot-v54')) {
      event.stopPropagation();
      const slot = Number(target.dataset.deleteSlot), card = target.closest('.save-slot-v53'), club = card?.querySelector('h2')?.textContent || `Save Slot ${slot}`;
      if (!confirm(`Delete ${club}? This cannot be undone.`)) return;
      localStorage.removeItem(`football-coach-26-slot-${slot}`);
      if (localStorage.getItem('football-coach-26-active-slot') === String(slot)) localStorage.removeItem('clubbaas-save');
      playSfxV54('delete'); location.reload(); return;
    }
    if (target.matches('.test-sfx-v54')) playSfxV54(target.dataset.sfx);
    if (target.matches('.open-saves-v54')) return showSaveHomeV53();
    if (target.matches('.admin-apply-v54')) return applyAdminV54(target.closest('.admin-panel-v54'));
  });
  document.addEventListener('change', event => {
    if (!event.target.matches('.music-track-v54')) return;
    state.audio.trackV54 = event.target.value; save(); if (state.audio.music) startMusicV54(); playSfxV54('confirm');
  });
  let enhancementFrameV54 = 0;
  const scheduleEnhancementsV54 = () => {
    if (enhancementFrameV54) return;
    enhancementFrameV54 = requestAnimationFrame(() => {
      enhancementFrameV54 = 0;
      addPageEnhancementsV54();
    });
  };
  const observerV54 = new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      if (node.matches('.pack-opening-v46') || node.querySelector('.pack-opening-v46')) { playSfxV54('pack'); setTimeout(() => playSfxV54('packBurst'), 950); }
      if (node.matches('.pack-unlocked-v52') || node.querySelector('.pack-unlocked-v52')) { playSfxV54('unlock'); confettiV54('unlock'); }
      if (node.matches('.skip-result-v50,.season-modal,.trophy-notification') || node.querySelector('.skip-result-v50,.season-modal,.trophy-notification')) playSfxV54('popup');
      if (node.matches('.skip-result-v50') || node.querySelector?.('.skip-result-v50')) setTimeout(() => decorateSkipResultV54(node), 0);
      if (node.matches('.live-overlay') || node.querySelector?.('.live-overlay')) setTimeout(() => decorateLiveMatchV54(node), 0);
      if (node.id === 'app' || node.matches?.('.app,.save-home-v53') || node.querySelector?.('.save-home-v53,.sidebar .nav')) scheduleEnhancementsV54();
    }));
  });
  observerV54.observe(document.body, {childList:true, subtree:true});

  const navMyClubV54 = NAV.find(item => item[0] === 'myclub');
  if (navMyClubV54) navMyClubV54[2] = 'Trophy Cabinet';
  if (!NAV.some(item => item[0] === 'omega')) {
    const competitionIndex = NAV.findIndex(item => item[0] === 'league');
    NAV.splice(competitionIndex + 1, 0, ['omega', '', 'Omega Cup']);
  }
  ensureV54();
  save();
  render();
})();
