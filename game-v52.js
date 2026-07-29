/* V52 — unified art direction, expanded endgame market and reward notifications */
(function () {
  const MARKET_QUOTAS_V52 = {
    standard: 20,
    green: 18,
    purple: 16,
    orange: 15,
    red: 11
  };
  const TIER_DATA_V52 = {
    standard: {label: 'White', color: '#e7eef7', min: 55, max: 78},
    green: {label: 'Green', color: '#38d981', min: 68, max: 92},
    purple: {label: 'Purple', color: '#a978ff', min: 78, max: 108},
    orange: {label: 'Orange', color: '#ffb43b', min: 88, max: 125},
    red: {label: 'Red', color: '#ff5964', min: 98, max: 145}
  };
  const RED_POSITIONS_V52 = ['G', 'V', 'V', 'V', 'V', 'M', 'M', 'M', 'A', 'A', 'A'];
  const BALANCED_POSITIONS_V52 = ['G', 'V', 'M', 'A'];
  const ARCHETYPES_V52 = {
    G: [
      ['Shot Stopper', 'Lijnkeeper'],
      ['Sweeper Keeper', 'Meevoetballende keeper']
    ],
    V: [
      ['Ball Winner', 'Balveroveraar'],
      ['Playmaking Defender', 'Opbouwende verdediger'],
      ['Wing Back', 'Aanvallende back']
    ],
    M: [
      ['Playmaker', 'Spelmaker'],
      ['Box-to-Box', 'Box-to-box'],
      ['Ball Winner', 'Balveroveraar']
    ],
    A: [
      ['Finisher', 'Afmaker'],
      ['Speedster', 'Snelheidsduivel'],
      ['Target Forward', 'Aanspeelpunt']
    ]
  };
  const PACK_META_V52 = {
    starter: {name: 'Starter Pack', asset: 'assets/art-v47/pack-starter.png', color: '#e7eef7'},
    pro: {name: 'Pro Pack', asset: 'assets/art-v47/pack-pro.png', color: '#38d981'},
    elite: {name: 'Elite Pack', asset: 'assets/art-v47/pack-elite.png', color: '#a978ff'},
    legend: {name: 'Legend Pack', asset: 'assets/art-v47/pack-legend.png', color: '#ffb43b'}
  };

  function hashV52(value) {
    let result = 0;
    for (const character of String(value || '')) result = (result * 31 + character.charCodeAt(0)) >>> 0;
    return result;
  }

  function archetypeV52(player) {
    const choices = ARCHETYPES_V52[player.pos] || ARCHETYPES_V52.M;
    const choice = choices[hashV52(player.id || player.name) % choices.length];
    return choice[0];
  }

  function prepareMarketPlayerV52(tier, position, index) {
    const player = genPlayer('market-v52', 0);
    const data = TIER_DATA_V52[tier];
    player.id = `market-v52-${tier}-${index}-${hashV52(player.name + index)}`;
    player.tier = tier;
    player.pos = position;
    player.rating = rnd(data.min, data.max);
    player.potential = Math.min(data.max, player.rating + rnd(3, 15));
    player.listed = true;
    player.marketV46 = true;
    player.marketV52 = true;
    player.marketIndex = index;
    player.goals = 0;
    player.growth ??= rnd(0, 80);
    player.archetypeV52 = archetypeV52(player);
    return player;
  }

  function ensureExpandedMarketV52() {
    if (!state?.players) return;
    let changed = false;
    const tierOrder = Object.keys(MARKET_QUOTAS_V52);

    tierOrder.forEach((tier, tierIndex) => {
      const quota = MARKET_QUOTAS_V52[tier];
      let players = state.players
        .filter(player => player.marketV46 && player.teamId !== 'me' && player.listed && (player.tier || 'standard') === tier)
        .sort((a, b) => (a.marketIndex || 0) - (b.marketIndex || 0));

      while (players.length > quota) {
        const removed = players.pop();
        removed.listed = false;
        removed.marketV46 = false;
        changed = true;
      }

      for (let index = players.length; index < quota; index++) {
        const position = tier === 'red'
          ? RED_POSITIONS_V52[index]
          : BALANCED_POSITIONS_V52[index % BALANCED_POSITIONS_V52.length];
        const player = prepareMarketPlayerV52(tier, position, tierIndex * 100 + index);
        state.players.push(player);
        players.push(player);
        changed = true;
      }

      players.forEach((player, index) => {
        const desiredPosition = tier === 'red'
          ? RED_POSITIONS_V52[index]
          : BALANCED_POSITIONS_V52[index % BALANCED_POSITIONS_V52.length];
        if (player.pos !== desiredPosition) {
          player.pos = desiredPosition;
          changed = true;
        }
        player.marketV52 = true;
        player.archetypeV52 = archetypeV52(player);
      });
    });

    state.marketExpandedV52 = true;
    if (changed) save();
  }

  function portraitPositionV52(player) {
    const cell = 2 + (hashV52(player?.id || player?.name) % 10);
    return `${(cell % 4) * 33.333}% ${Math.floor(cell / 4) * 50}%`;
  }

  function playerStatsV52(player) {
    const hash = hashV52(player.id);
    const rating = player.rating;
    return {
      pace: Math.max(25, Math.min(150, rating + (hash % 19) - 9)),
      shot: Math.max(20, Math.min(150, rating + ((hash >> 3) % 23) - 11)),
      pass: Math.max(20, Math.min(150, rating + ((hash >> 6) % 21) - 10)),
      dribble: Math.max(20, Math.min(150, rating + ((hash >> 9) % 17) - 8)),
      defense: Math.max(15, Math.min(150, rating + ((hash >> 12) % 29) - 14))
    };
  }

  function collectibleCardV52(player, compact = false) {
    const tier = player.tier || 'standard';
    const data = TIER_DATA_V52[tier];
    const stats = playerStatsV52(player);
    const nation = typeof nationOf === 'function' ? nationOf(player) : {flag: '⚽'};
    return `<article class="collect-card-v46 tier-${tier} ${compact ? 'compact' : ''}" style="--tier:${data.color};--portrait:${portraitPositionV52(player)}">
      <div class="card-shine-v46"></div>
      <header><strong>${player.rating}</strong><span>${player.pos}</span><i>${nation.flag}</i></header>
      <div class="card-player-v46"></div>
      <div class="card-name-v46">${player.name}</div>
      <div class="card-stats-v46">
        <span><i>⚡</i><b>${stats.pace}</b><small>PAC</small></span>
        <span><i>◎</i><b>${stats.shot}</b><small>SHO</small></span>
        <span><i>◆</i><b>${stats.pass}</b><small>PAS</small></span>
        <span><i>♟</i><b>${stats.dribble}</b><small>DRI</small></span>
        <span><i>⬡</i><b>${stats.defense}</b><small>DEF</small></span>
      </div>
      <footer>${archetypeV52(player)}</footer>
    </article>`;
  }

  function transferCardV52(player, action) {
    const tier = TIER_DATA_V52[player.tier || 'standard'];
    return `<div class="transfer-collectible-v46" style="--tier:${tier.color}">
      ${collectibleCardV52(player, true)}
      <div class="transfer-card-info-v46">
        <em class="player-type-v52">${archetypeV52(player)}</em>
        <span>${tier.label} · ${player.age} years old</span>
        <b>${fmt(playerValue(player))}</b>
        ${action === 'buy'
          ? `<button class="primary buy" data-id="${player.id}">Buy Player</button>`
          : `<button class="danger sell" data-id="${player.id}">Sell Player</button>`}
      </div>
    </div>`;
  }

  let marketViewV52 = localStorage.getItem('fc-market-view-v52') || 'cards';

  transfers = function () {
    ensureExpandedMarketV52();
    if (transferTab === 'fusion') {
      return shell(`<section class="card full transfer-fusion-v50">
        <div class="subnav">
          <button class="transfer-tab" data-tab="buy">Buy Players</button>
          <button class="transfer-tab" data-tab="sell">Sell Players</button>
          <button class="transfer-tab active" data-tab="fusion">Card Fusion</button>
        </div>
        ${window.FC49.fusionPanel()}
      </section>`, 'Transfers');
    }

    let source = transferTab === 'buy'
      ? state.players.filter(player => player.marketV46 && player.teamId !== 'me' && player.listed)
      : state.players.filter(player => player.teamId === 'me');
    if (transferPosition !== 'ALL') source = source.filter(player => player.pos === transferPosition);
    if (transferTier !== 'ALL') source = source.filter(player => (player.tier || 'standard') === transferTier);
    source.sort((a, b) => b.rating - a.rating);

    const totalText = transferTab === 'buy' ? '80 players total' : `${source.length} owned players`;
    return shell(`<section class="card full transfer-market-v46">
      <header class="market-hero">
        <div><span class="hero-label">EXPANDED MARKET · 80 PLAYERS</span><h2>Transfer Market</h2><p>20 white · 18 green · 16 purple · 15 orange · 11 red. Build a complete Red XI as your ultimate goal.</p></div>
        <div class="market-budget"><small>CLUB FUNDS</small><b>${fmt(state.me.cash)}</b><span>${totalText}</span></div>
      </header>
      <div class="market-toolbar">
        <div class="subnav">
          <button class="transfer-tab ${transferTab === 'buy' ? 'active' : ''}" data-tab="buy">Buy Players</button>
          <button class="transfer-tab ${transferTab === 'sell' ? 'active' : ''}" data-tab="sell">Sell Players</button>
          <button class="transfer-tab" data-tab="fusion">Card Fusion</button>
        </div>
        <div class="market-view-v47" role="group" aria-label="Transfer view">
          <button class="market-view-button-v47 ${marketViewV52 === 'cards' ? 'active' : ''}" data-view-v52="cards"><span>▦</span> Cards</button>
          <button class="market-view-button-v47 ${marketViewV52 === 'list' ? 'active' : ''}" data-view-v52="list"><span>☷</span> List</button>
        </div>
        <div class="market-filter-groups">
          <div class="position-filters">${['ALL', 'G', 'V', 'M', 'A'].map(position => `<button class="position-filter ${transferPosition === position ? 'active' : ''}" data-pos="${position}">${position === 'ALL' ? 'All Positions' : position}</button>`).join('')}</div>
          <div class="tier-filters">${['ALL', 'standard', 'green', 'purple', 'orange', 'red'].map(tier => `<button class="tier-filter ${transferTier === tier ? 'active' : ''}" style="--tier:${tier === 'ALL' ? '#fff' : TIER_DATA_V52[tier].color}" data-tier="${tier}">${tier === 'ALL' ? 'All' : TIER_DATA_V52[tier].label}</button>`).join('')}</div>
        </div>
      </div>
      <div class="collectible-grid-v46 ${marketViewV52 === 'list' ? 'list-v47' : ''}">${source.map(player => transferCardV52(player, transferTab)).join('')}</div>
    </section>`, 'Transfers');
  };

  function packCountsV52() {
    const packs = state?.inventoryV46?.packs || {};
    return Object.fromEntries(Object.keys(PACK_META_V52).map(id => [id, Number(packs[id] || 0)]));
  }

  let knownPacksV52 = packCountsV52();
  let packNoticeQueueV52 = [];
  let packNoticeOpenV52 = false;

  function queuePackNoticeV52(id, amount) {
    for (let count = 0; count < amount; count++) packNoticeQueueV52.push(id);
    showNextPackNoticeV52();
  }

  function showNextPackNoticeV52() {
    if (packNoticeOpenV52 || !packNoticeQueueV52.length) return;
    const id = packNoticeQueueV52.shift();
    const pack = PACK_META_V52[id];
    if (!pack) return showNextPackNoticeV52();
    packNoticeOpenV52 = true;
    document.querySelector('.pack-unlocked-v52')?.remove();
    const english = true;
    document.body.insertAdjacentHTML('beforeend', `
      <div class="pack-unlocked-v52" style="--pack-color:${pack.color}">
        <div class="pack-unlocked-card-v52">
          <button class="pack-unlocked-close-v52" aria-label="${english ? 'Close' : 'Sluiten'}">×</button>
          <div class="pack-unlocked-rays-v52"></div>
          <img src="${pack.asset}" alt="${pack.name}">
          <div>
            <span>${english ? 'PACK UNLOCKED' : 'PACK VRIJGESPEELD'}</span>
            <h2>${pack.name}</h2>
            <p>${english ? 'Your new pack has been added to Inventory.' : 'Je nieuwe pack is toegevoegd aan je inventaris.'}</p>
            <div class="pack-unlocked-actions-v52">
              <button class="secondary pack-later-v52">${english ? 'Save for later' : 'Later openen'}</button>
              <button class="primary pack-inventory-v52">${english ? 'View Inventory' : 'Naar inventaris'}</button>
            </div>
          </div>
        </div>
      </div>`);

    const close = () => {
      document.querySelector('.pack-unlocked-v52')?.remove();
      packNoticeOpenV52 = false;
      window.setTimeout(showNextPackNoticeV52, 180);
    };
    document.querySelector('.pack-unlocked-close-v52').onclick = close;
    document.querySelector('.pack-later-v52').onclick = close;
    document.querySelector('.pack-inventory-v52').onclick = () => {
      document.querySelector('.pack-unlocked-v52')?.remove();
      packNoticeOpenV52 = false;
      page = 'inventory';
      render();
      window.setTimeout(showNextPackNoticeV52, 180);
    };
    if (typeof successSound === 'function') successSound();
  }

  function decorateTokensV52() {
    document.querySelectorAll('.tokens, .token-balance-v46 b, .buy-pack-v46').forEach(element => {
      if (element.querySelector('.token-icon-v52')) return;
      const value = element.textContent.trim().replace(/^◆\s*/, '');
      element.innerHTML = `<img class="token-icon-v52" src="assets/art-v52/token-icon-256.png" alt=""> <span>${value}</span>`;
    });
  }

  function currentTransferSourceV52() {
    if (typeof transferTab === 'undefined') return [];
    let source = transferTab === 'buy'
      ? state.players.filter(player => player.marketV46 && player.teamId !== 'me' && player.listed)
      : state.players.filter(player => player.teamId === 'me');
    if (typeof transferPosition !== 'undefined' && transferPosition !== 'ALL') {
      source = source.filter(player => player.pos === transferPosition);
    }
    if (typeof transferTier !== 'undefined' && transferTier !== 'ALL') {
      source = source.filter(player => (player.tier || 'standard') === transferTier);
    }
    return source.sort((a, b) => b.rating - a.rating);
  }

  function decorateTransferCardsV52() {
    const cards = [...document.querySelectorAll('.transfer-collectible-v46')];
    const source = currentTransferSourceV52();
    cards.forEach((card, index) => {
      const player = source[index];
      if (!player) return;
      player.archetypeV52 = archetypeV52(player);
      const info = card.querySelector('.transfer-card-info-v46');
      if (info && !info.querySelector('.player-type-v52')) {
        info.insertAdjacentHTML('afterbegin', `<em class="player-type-v52">${player.archetypeV52}</em>`);
      }
      const footer = card.querySelector('.collect-card-v46 footer');
      if (footer) footer.textContent = player.archetypeV52;
    });

    const hero = document.querySelector('.transfer-market-v46 .market-hero');
    if (hero && !hero.querySelector('.red-xi-goal-v52')) {
      const redOwned = state.players.filter(player => player.teamId === 'me' && player.tier === 'red').length;
      const progress = Math.min(100, Math.round(redOwned / 11 * 100));
      hero.insertAdjacentHTML('beforeend', `<div class="red-xi-goal-v52"><span>ULTIMATE GOAL</span><b>Build a Red XI</b><small>${Math.min(redOwned, 11)}/11 red players</small><i><u style="width:${progress}%"></u></i></div>`);
    }
  }

  function decorateCardLanguageV52() {
    document.querySelectorAll('.card-stats-v46').forEach(stats => {
      const labels = ['PAC', 'SHO', 'PAS', 'DRI', 'DEF'];
      stats.querySelectorAll('small').forEach((label, index) => { if (labels[index]) label.textContent = labels[index]; });
    });
    document.querySelectorAll('.collect-card-v46 footer').forEach(footer => {
      footer.textContent = footer.textContent
        .replace(' speler', ' player')
        .replace('Wit', 'White')
        .replace('Groen', 'Green')
        .replace('Paars', 'Purple')
        .replace('Oranje', 'Orange')
        .replace('Rood', 'Red');
    });
  }

  function decorateEnglishOnlyV52() {
    const exactText = new Map([
      ['DEGRADATIE', 'RELEGATION'],
      ['Bank', 'Bench'],
      ['BANK', 'BENCH'],
      ['Basis', 'Starting XI'],
      ['Geen rivaal', 'No rival'],
      ['Geen packs', 'No packs'],
      ['Nog niet gespeeld', 'Not played yet']
    ]);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const value = node.nodeValue.trim();
      if (exactText.has(value)) node.nodeValue = node.nodeValue.replace(value, exactText.get(value));
    });

    const positionLabels = {G: 'GK', V: 'DEF', M: 'MID', A: 'FWD'};
    document.querySelectorAll('.position-filter[data-pos]').forEach(button => {
      if (positionLabels[button.dataset.pos]) button.textContent = positionLabels[button.dataset.pos];
    });
    document.querySelectorAll('.collect-card-v46 header span').forEach(position => {
      if (positionLabels[position.textContent.trim()]) position.textContent = positionLabels[position.textContent.trim()];
    });
    document.querySelectorAll('.pitch-player .shirt-dot').forEach(position => {
      if (positionLabels[position.textContent.trim()]) position.textContent = positionLabels[position.textContent.trim()];
    });

    const tableHeaders = ['#', 'Club', 'Stars', 'Squad', 'GP', 'W', 'D', 'L', 'GD', 'Pts'];
    document.querySelectorAll('.competition-standings table thead tr').forEach(row => {
      row.querySelectorAll('th').forEach((header, index) => {
        if (tableHeaders[index]) header.textContent = tableHeaders[index];
      });
    });
  }

  function decorateInterfaceV52() {
    document.body.classList.add('fc-art-v52');
    document.documentElement.lang = 'en';
    document.querySelectorAll('select').forEach(select => {
      if ([...select.options].some(option => /Nederlands|Dutch/i.test(option.textContent))) {
        (select.closest('.field') || select.closest('label') || select).remove();
      }
    });
    decorateTokensV52();
    decorateTransferCardsV52();
    decorateCardLanguageV52();
    decorateEnglishOnlyV52();
  }

  const renderBaseV52 = render;
  render = function () {
    if (state) state.language = 'en';
    ensureExpandedMarketV52();
    renderBaseV52();
    decorateInterfaceV52();
    const now = packCountsV52();
    Object.keys(PACK_META_V52).forEach(id => {
      const gained = now[id] - (knownPacksV52[id] || 0);
      if (gained > 0) window.setTimeout(() => queuePackNoticeV52(id, gained), 80);
    });
    knownPacksV52 = now;
  };

  const bindBaseV52 = bind;
  bind = function () {
    bindBaseV52();
    document.querySelectorAll('[data-view-v52]').forEach(button => {
      button.onclick = () => {
        marketViewV52 = button.dataset.viewV52;
        localStorage.setItem('fc-market-view-v52', marketViewV52);
        render();
      };
    });
  };

  const newGameBaseV52 = newGame;
  newGame = function (data) {
    newGameBaseV52(data);
    state.language = 'en';
    ensureExpandedMarketV52();
    save();
    render();
  };

  Object.assign(EN, {
    'UITGEBREIDE MARKT · 80 SPELERS': 'EXPANDED MARKET · 80 PLAYERS',
    '20 wit · 18 groen · 16 paars · 15 oranje · 11 rood. Bouw uiteindelijk een volledig rood elftal.': '20 white · 18 green · 16 purple · 15 orange · 11 red. Build a complete Red XI as your ultimate goal.',
    '80 spelers totaal': '80 players total',
    'EINDDOEL': 'ULTIMATE GOAL',
    'Bouw een rood elftal': 'Build a Red XI',
    'rode spelers': 'red players'
  });

  if (state) {
    state.language = 'en';
    save();
  }
  ensureExpandedMarketV52();
  render();
})();
