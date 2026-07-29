/* V49 — club life: rewards, fusion, captains, rivalry, managers and collections */
(function () {
  const TIERS_V49 = ['standard', 'green', 'purple', 'orange', 'red'];
  const TIER_LABEL_V49 = {standard: 'Wit', green: 'Groen', purple: 'Paars', orange: 'Oranje', red: 'Rood'};
  const TIER_COLOR_V49 = {standard: '#e7eef7', green: '#38d981', purple: '#a978ff', orange: '#ffb43b', red: '#ff5964'};
  const MANAGERS_V49 = [
    {id: 'tactician', name: 'Milan Vermeer', style: 'Tacticus', bonus: '+2 selectiekracht', unlock: 1, portrait: '0% 0%'},
    {id: 'motivator', name: 'Sofia Costa', style: 'Motivator', bonus: '+25% vormherstel', unlock: 5, portrait: '33.333% 0%'},
    {id: 'medic', name: 'Noah Mensah', style: 'Fitnessexpert', bonus: '-35% blessurekans', unlock: 10, portrait: '66.666% 0%'},
    {id: 'mogul', name: 'Elena Rossi', style: 'Clubmagnaat', bonus: '+15% wedstrijdinkomsten', unlock: 20, portrait: '100% 0%'}
  ];
  const LOGOS_V49 = [
    {id: 'shield', symbol: '⚽', name: 'Oprichterschild', level: 1},
    {id: 'lion', symbol: '♞', name: 'Leeuwenmoed', level: 5},
    {id: 'eagle', symbol: '◆', name: 'Adelaarsvlucht', level: 15},
    {id: 'crown', symbol: '♛', name: 'Kampioenskroon', level: 30},
    {id: 'omega', symbol: 'Ω', name: 'Omega-embleem', level: 60}
  ];
  const KITS_V49 = [
    {id: 'home', name: 'Thuistenue', level: 1, a: '#196ed2', b: '#eaf5ff'},
    {id: 'away', name: 'Uittenue', level: 3, a: '#f4f7fb', b: '#1f4a86'},
    {id: 'night', name: 'Nachttenue', level: 10, a: '#081a38', b: '#9df238'},
    {id: 'omega', name: 'Omega-tenue', level: 25, a: '#6a39d8', b: '#ffca43'},
    {id: 'champion', name: 'Kampioenstenue', level: 50, a: '#f3b82e', b: '#7c1e25'}
  ];
  let progressTabV49 = 'rewards';

  function todayV49() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function ownV49() { return state.players.filter(p => p.teamId === 'me'); }
  function managerV49() { return MANAGERS_V49.find(m => m.id === state.clubLifeV49.manager) || MANAGERS_V49[0]; }
  function migrateV49() {
    if (!state) return;
    state.inventoryV46 ??= {packs: {starter: 0, pro: 0, elite: 0, legend: 0}};
    state.inventoryV46.packs ??= {starter: 0, pro: 0, elite: 0, legend: 0};
    ['starter','pro','elite','legend'].forEach(id => state.inventoryV46.packs[id] ??= 0);
    state.clubLifeV49 ??= {};
    const c = state.clubLifeV49;
    c.login ??= {last: '', streak: 0, claimed: false};
    c.fusionSelected ??= [];
    c.captain ??= state.lineup?.[0] || null;
    c.rival ??= null;
    c.rivalry ??= {played: 0, won: 0, draw: 0, lost: 0};
    c.awards ??= [];
    c.fans ??= Math.max(2500, Math.round((state.stadium?.capacity || 8500) * .68));
    c.manager ??= 'tactician';
    c.managerXP ??= {};
    MANAGERS_V49.forEach(m => c.managerXP[m.id] ??= 0);
    c.recoveryCards ??= 2;
    c.logos ??= ['shield'];
    c.activeLogo ??= 'shield';
    c.kits ??= ['home'];
    c.activeKit ??= 'home';
    c.giftMilestones ??= [];
    c.weeklyGift ??= 0;
    ownV49().forEach(p => {
      p.fitness ??= 100;
      p.formV49 ??= 0;
      p.playerAwardsV49 ??= [];
    });
    LOGOS_V49.filter(x => clubLevel() >= x.level).forEach(x => { if (!c.logos.includes(x.id)) c.logos.push(x.id); });
    KITS_V49.filter(x => clubLevel() >= x.level).forEach(x => { if (!c.kits.includes(x.id)) c.kits.push(x.id); });
    [5, 10, 20, 35, 50, 75, 100].forEach(level => {
      if (clubLevel() >= level && !c.giftMilestones.includes(level)) {
        const pack = level >= 75 ? 'legend' : level >= 35 ? 'elite' : level >= 15 ? 'pro' : 'starter';
        state.inventoryV46.packs[pack] = (state.inventoryV46.packs[pack] || 0) + 1;
        c.giftMilestones.push(level);
      }
    });
    save();
  }

  function loginRewardV49(day) {
    return [
      {label: '€ 250.000', cash: 250000},
      {label: '◆ 20 tokens', tokens: 20},
      {label: '1 herstelkaart', recovery: 1},
      {label: '€ 500.000', cash: 500000},
      {label: '◆ 40 tokens', tokens: 40},
      {label: '2 herstelkaarten', recovery: 2},
      {label: 'Gratis Pro Pack', pack: 'pro'}
    ][day - 1];
  }
  function managerLevelV49(id) { return Math.min(10, 1 + Math.floor((state.clubLifeV49.managerXP[id] || 0) / 5)); }
  function claimDailyV49() {
    const c = state.clubLifeV49, today = todayV49();
    if (c.login.last === today) return toast('De beloning van vandaag is al opgehaald');
    const gap = c.login.last ? Math.round((new Date(`${today}T12:00:00`) - new Date(`${c.login.last}T12:00:00`)) / 86400000) : 0;
    c.login.streak = gap === 1 ? (c.login.streak % 7) + 1 : 1;
    c.login.last = today;
    const reward = loginRewardV49(c.login.streak);
    if (reward.cash) state.me.cash += reward.cash;
    if (reward.tokens) state.tokens += reward.tokens;
    if (reward.recovery) c.recoveryCards += reward.recovery;
    if (reward.pack) state.inventoryV46.packs[reward.pack]++;
    save(); render(); toast(`${reward.label} ontvangen!`);
  }

  function rewardPanelV49() {
    const c = state.clubLifeV49, claimed = c.login.last === todayV49(), nextDay = claimed ? (c.login.streak % 7) + 1 : Math.max(1, c.login.streak || 1);
    return `<div class="daily-v49"><header><div><span class="hero-label">7-DAGENREEKS</span><h2>Dagelijkse inlogbeloning</h2><p>Kom iedere dag terug. Dag zeven bevat altijd een spelerspack.</p></div><button class="primary claim-daily-v49" ${claimed ? 'disabled' : ''}>${claimed ? 'Vandaag opgehaald' : 'Beloning ophalen'}</button></header><div class="daily-track-v49">${Array.from({length: 7}, (_, i) => { const r = loginRewardV49(i + 1); return `<article class="${i + 1 < nextDay || claimed && i + 1 === c.login.streak ? 'done' : ''} ${i + 1 === nextDay && !claimed ? 'current' : ''}"><b>Dag ${i + 1}</b><span>${r.label}</span></article>`; }).join('')}</div><div class="gift-v49"><div><span>🎁</span><div><b>Packs cadeau krijgen</b><small>Gratis packs bij clublevels 5, 10, 20, 35, 50, 75 en 100. Daarnaast iedere zeven gespeelde weken een Starter Pack.</small></div></div><strong>${state.inventoryV46.packs.starter + state.inventoryV46.packs.pro + state.inventoryV46.packs.elite + state.inventoryV46.packs.legend} packs in je inventaris</strong></div></div>`;
  }

  function fusionPanelV49() {
    const selected = state.clubLifeV49.fusionSelected;
    const candidates = ownV49().filter(p => !state.lineup.includes(p.id) && !state.bench.includes(p.id));
    return `<div class="fusion-v49"><header><div><span class="hero-label">KAARTFUSIE</span><h2>Combineer drie gelijke tiers</h2><p>Kies drie reservekaarten uit dezelfde tier. Je ontvangt één kaart uit de volgende tier.</p></div><div class="fusion-count-v49">${selected.length}/3</div></header><div class="fusion-grid-v49">${candidates.map(p => `<button class="fusion-player-v49 ${selected.includes(p.id) ? 'selected' : ''}" data-fuse-id="${p.id}" style="--tier:${TIER_COLOR_V49[p.tier || 'standard']}"><span>${p.rating}</span><b>${p.name}</b><small>${TIER_LABEL_V49[p.tier || 'standard']} · ${p.pos}</small></button>`).join('') || '<div class="empty">Je hebt nog geen beschikbare reservekaarten.</div>'}</div><button class="primary fuse-v49" ${selected.length !== 3 ? 'disabled' : ''}>Kaarten samenvoegen</button></div>`;
  }
  function fuseV49() {
    const ids = state.clubLifeV49.fusionSelected, cards = ids.map(id => state.players.find(p => p.id === id)).filter(Boolean);
    if (cards.length !== 3 || new Set(cards.map(p => p.tier || 'standard')).size !== 1) return toast('Kies drie kaarten van dezelfde tier');
    const oldTier = cards[0].tier || 'standard', index = TIERS_V49.indexOf(oldTier);
    if (index >= TIERS_V49.length - 1) return toast('Rode kaarten kunnen niet verder worden gecombineerd');
    const tier = TIERS_V49[index + 1], created = genPlayer('me', 0);
    created.tier = tier; created.rating = Math.max(...cards.map(p => p.rating)) + 4; created.rating = Math.min(playerTier(created).max, created.rating);
    created.fitness = 100; created.formV49 = 0; created.playerAwardsV49 = [];
    state.players = state.players.filter(p => !ids.includes(p.id)); state.players.push(created);
    state.clubLifeV49.fusionSelected = []; save(); render(); toast(`${TIER_LABEL_V49[tier]} kaart gemaakt: ${created.name}`);
  }

  function leadershipPanelV49() {
    const c = state.clubLifeV49, candidates = ownV49().sort((a, b) => b.rating - a.rating);
    const rival = state.teams.find(t => t.id === c.rival);
    return `<div class="leadership-grid-v49"><section><span class="hero-label">AANVOERDER</span><h2>Kies je leider</h2><p>Een fitte aanvoerder geeft +1 selectiekracht. Een aanvoerder met vorm 2 geeft nog eens +1.</p><div class="captain-list-v49">${candidates.slice(0, 16).map(p => `<button data-captain="${p.id}" class="${c.captain === p.id ? 'active' : ''}"><b>${p.name}</b><span>${p.rating} · vorm ${p.formV49 >= 0 ? '+' : ''}${p.formV49} · ${p.fitness}% fit</span></button>`).join('')}</div></section><section><span class="hero-label">RIVALITEIT</span><h2>${rival ? rival.name : 'Kies een rivaal'}</h2><p>Derbyzeges leveren 20 tokens, extra supporters en een hogere wedstrijdopbrengst op.</p><select class="rival-select-v49"><option value="">Geen rivaal</option>${state.teams.filter(t => t.id !== 'me').map(t => `<option value="${t.id}" ${c.rival === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}</select><div class="rival-stats-v49"><div><b>${c.rivalry.played}</b><small>Gespeeld</small></div><div><b>${c.rivalry.won}</b><small>Gewonnen</small></div><div><b>${c.rivalry.draw}</b><small>Gelijk</small></div><div><b>${c.rivalry.lost}</b><small>Verloren</small></div></div></section></div>`;
  }

  function managerPanelV49() {
    const active = managerV49(), activeLevel = managerLevelV49(active.id);
    return `<div class="manager-page-v49"><header><div><span class="hero-label">MANAGERTEAM</span><h2>${active.name} · ${active.style}</h2><p>Iedere manager verdient ervaring per wedstrijd en kan doorgroeien tot level 10.</p></div><span class="tag">Level ${activeLevel} · ${active.bonus}</span></header><div class="manager-grid-v49">${MANAGERS_V49.map(m => { const open = clubLevel() >= m.unlock, level = managerLevelV49(m.id), xp = state.clubLifeV49.managerXP[m.id] % 5; return `<article class="${state.clubLifeV49.manager === m.id ? 'active' : ''} ${open ? '' : 'locked'}"><div class="manager-face-v49" style="--portrait:${m.portrait}"></div><h3>${m.name}</h3><b>${m.style} · level ${level}</b><p>${m.bonus}</p><div class="manager-xp-v49"><i style="width:${level === 10 ? 100 : xp * 20}%"></i></div><button class="primary choose-manager-v49" data-manager="${m.id}" ${open ? '' : 'disabled'}>${open ? state.clubLifeV49.manager === m.id ? 'Actief' : 'Aanstellen' : `Clublevel ${m.unlock}`}</button></article>`; }).join('')}</div></div>`;
  }

  function fitnessPanelV49() {
    const injured = ownV49().filter(p => p.injuryWeeks > 0);
    return `<div class="fitness-page-v49"><header><div><span class="hero-label">VORM & CONDITIE</span><h2>Houd je selectie wedstrijdfit</h2><p>Basisspelers worden moe. Reserves herstellen en vorm verandert na ieder resultaat.</p></div><div class="recovery-stock-v49"><b>${state.clubLifeV49.recoveryCards}</b><small>herstelkaarten</small></div></header><div class="fitness-list-v49">${ownV49().sort((a, b) => a.fitness - b.fitness).map(p => `<article><div><b>${p.name}</b><small>${p.pos} · vorm ${p.formV49 >= 0 ? '+' : ''}${p.formV49}${p.injuryWeeks ? ` · ${p.injuryTypeV49 || 'Blessure'} · ${p.injuryWeeks} weken` : ''}</small></div><div class="fitness-bar-v49"><i style="width:${p.fitness}%"></i></div><strong>${p.fitness}%</strong>${p.injuryWeeks ? `<button class="secondary heal-v49" data-heal="${p.id}" ${state.clubLifeV49.recoveryCards ? '' : 'disabled'}>Herstelkaart</button>` : ''}</article>`).join('')}</div>${!injured.length ? '<div class="notice">Er zijn momenteel geen geblesseerde spelers.</div>' : ''}</div>`;
  }

  function collectionPanelV49() {
    const c = state.clubLifeV49;
    return `<div class="collection-v49"><section><span class="hero-label">CLUBLOGO'S</span><h2>Vrijgespeelde emblemen</h2><div class="logo-grid-v49">${LOGOS_V49.map(x => { const open = c.logos.includes(x.id); return `<button class="${c.activeLogo === x.id ? 'active' : ''} ${open ? '' : 'locked'}" data-logo="${x.id}" ${open ? '' : 'disabled'}><i>${x.symbol}</i><b>${x.name}</b><small>${open ? 'Vrijgespeeld' : `Clublevel ${x.level}`}</small></button>`; }).join('')}</div></section><section><span class="hero-label">TENUECOLLECTIE</span><h2>Kies je clubtenue</h2><div class="kit-grid-v49">${KITS_V49.map(x => { const open = c.kits.includes(x.id); return `<button class="${c.activeKit === x.id ? 'active' : ''} ${open ? '' : 'locked'}" data-kit="${x.id}" ${open ? '' : 'disabled'}><i style="--a:${x.a};--b:${x.b}"></i><b>${x.name}</b><small>${open ? 'Beschikbaar' : `Clublevel ${x.level}`}</small></button>`; }).join('')}</div></section></div>`;
  }

  function awardsPanelV49() {
    const awards = state.clubLifeV49.awards;
    return `<div class="awards-v49"><header><div><span class="hero-label">SEIZOENSPRIJZEN</span><h2>De erelijst van je spelers</h2><p>Topscorer, beste speler en beste keeper krijgen een permanente vermelding en één ratingpunt.</p></div><strong>${awards.length} prijzen</strong></header><div class="award-list-v49">${awards.length ? awards.map(a => `<article><span>🏆</span><div><b>${a.title}</b><small>${a.player} · seizoen ${a.season}</small></div></article>`).join('') : '<div class="empty">De eerste prijzen worden na dit seizoen uitgereikt.</div>'}</div></div>`;
  }

  function clubLifeV49() {
    const tabs = [
      ['rewards', 'Beloningen'], ['fusion', 'Kaartfusie'], ['leadership', 'Leiderschap'],
      ['managers', 'Managers'], ['fitness', 'Vorm & herstel'], ['collection', 'Collectie'], ['awards', 'Prijzen']
    ];
    const body = progressTabV49 === 'fusion' ? fusionPanelV49() : progressTabV49 === 'leadership' ? leadershipPanelV49() : progressTabV49 === 'managers' ? managerPanelV49() : progressTabV49 === 'fitness' ? fitnessPanelV49() : progressTabV49 === 'collection' ? collectionPanelV49() : progressTabV49 === 'awards' ? awardsPanelV49() : rewardPanelV49();
    return shell(`<section class="card full club-life-v49"><div class="club-life-hero-v49"><div><span class="hero-label">CLUBCENTRUM</span><h2>Jouw club, jouw verhaal</h2><p>Beloningen, leiderschap, rivaliteit en verzamelingen komen hier samen.</p></div><div><small>SUPPORTERS</small><b>${state.clubLifeV49.fans.toLocaleString('nl-NL')}</b><span>capaciteit ${(state.stadium.capacity || 0).toLocaleString('nl-NL')}</span></div></div><div class="club-life-tabs-v49">${tabs.map(t => `<button class="life-tab-v49 ${progressTabV49 === t[0] ? 'active' : ''}" data-life-tab="${t[0]}">${t[1]}</button>`).join('')}</div>${body}</section>`, 'Clubcentrum');
  }

  function inventoryV49() {
    const packs = {
      starter: ['Starter Pack', 'assets/art-v47/pack-starter.png', '#e7eef7'],
      pro: ['Pro Pack', 'assets/art-v47/pack-pro.png', '#38d981'],
      elite: ['Elite Pack', 'assets/art-v47/pack-elite.png', '#a978ff'],
      legend: ['Legend Pack', 'assets/art-v47/pack-legend.png', '#ffb43b']
    };
    const total = Object.values(state.inventoryV46.packs).reduce((a, b) => a + b, 0);
    return shell(`<section class="card full inventory-v46"><header><div><span class="hero-label">JOUW COLLECTIE</span><h2>Inventaris</h2><p>Bewaar packs zolang je wilt en open ze wanneer jij er klaar voor bent.</p></div><div class="inventory-total-v46"><b>${total}</b><small>ongeopende packs</small></div></header><div class="inventory-grid-v46">${Object.entries(packs).map(([id, p]) => { const count = state.inventoryV46.packs[id] || 0; return `<article style="--accent:${p[2]}" class="pack-${id} ${count ? '' : 'empty'}"><img src="${p[1]}" alt="${p[0]}"><div><span>${count}×</span><h3>${p[0]}</h3><button class="primary open-pack-v46" data-pack="${id}" ${count ? '' : 'disabled'}>${count ? 'Pack openen' : 'Geen packs'}</button></div></article>`; }).join('')}</div></section>`, 'Inventaris');
  }

  function processMatchV49(beforeResults, oldSeason) {
    const result = state.results?.[0];
    if ((state.results?.length || 0) <= beforeResults || !result) return;
    const c = state.clubLifeV49, won = result.result === 'Winst', draw = result.result === 'Gelijk';
    c.managerXP[c.manager] = (c.managerXP[c.manager] || 0) + 1;
    ownV49().forEach(p => {
      if (state.lineup.includes(p.id)) p.fitness = Math.max(35, p.fitness - rnd(8, 15));
      else p.fitness = Math.min(100, p.fitness + rnd(8, 14) + (c.manager === 'motivator' ? 4 : 0));
      p.formV49 = Math.max(-2, Math.min(2, p.formV49 + (won ? 1 : draw ? 0 : -1)));
      if (c.manager === 'motivator' && p.formV49 < 0) p.formV49++;
      if (p.injuryWeeks > 0) {
        p.injuryTypeV49 ??= ['Hamstring', 'Enkel', 'Knie', 'Spierverrekking'][rnd(0, 3)];
        if (c.manager === 'medic' && Math.random() < .35) p.injuryWeeks = Math.max(0, p.injuryWeeks - 1);
      } else p.injuryTypeV49 = null;
    });
    c.fans = Math.max(1000, c.fans + (won ? rnd(180, 420) : draw ? rnd(20, 120) : -rnd(30, 110)));
    const rival = state.teams.find(t => t.id === c.rival);
    if (rival && (result.home === rival.name || result.away === rival.name)) {
      c.rivalry.played++;
      if (won) { c.rivalry.won++; state.tokens += 20; c.fans += 500; state.me.cash += 250000; }
      else if (draw) c.rivalry.draw++; else c.rivalry.lost++;
    }
    const careerWeek = (state.season - 1) * 38 + state.week;
    if (careerWeek > 0 && careerWeek % 7 === 0 && c.weeklyGift !== careerWeek) {
      state.inventoryV46.packs.starter++; c.weeklyGift = careerWeek;
    }
    if (state.season !== oldSeason) awardSeasonV49(oldSeason);
    migrateV49(); save();
  }
  function awardSeasonV49(season) {
    const own = ownV49();
    if (!own.length || state.clubLifeV49.awards.some(a => a.season === season)) return;
    const scorer = [...own].sort((a, b) => b.goals - a.goals)[0];
    const best = [...own].sort((a, b) => b.rating - a.rating || b.formV49 - a.formV49)[0];
    const keeper = [...own].filter(p => p.pos === 'G').sort((a, b) => b.rating - a.rating)[0] || best;
    [['Clubtopscorer', scorer], ['Speler van het seizoen', best], ['Keeper van het seizoen', keeper]].forEach(([title, p]) => {
      p.rating = Math.min(playerTier(p).max, p.rating + 1);
      p.playerAwardsV49.push({title, season});
      state.clubLifeV49.awards.unshift({title, player: p.name, season});
    });
  }

  const squadScoreBaseV49 = squadScore;
  squadScore = function () {
    let score = squadScoreBaseV49(), c = state?.clubLifeV49;
    if (!c) return score;
    const captain = state.players.find(p => p.id === c.captain);
    if (captain && state.lineup.includes(captain.id) && !captain.injuryWeeks && captain.fitness >= 65) score += captain.formV49 >= 2 ? 2 : 1;
    if (c.manager === 'tactician') score += 1 + Math.floor(managerLevelV49('tactician') / 3);
    return score;
  };
  const matchIncomeBaseV49 = matchIncome;
  matchIncome = function () {
    let income = matchIncomeBaseV49();
    if (state?.clubLifeV49?.manager === 'mogul') income *= 1.15;
    const attendance = Math.min(state?.clubLifeV49?.fans || 0, state?.stadium?.capacity || 0);
    if (attendance && attendance >= state.stadium.capacity) income *= 1.08;
    return Math.round(income);
  };

  const advanceBaseV49 = advance;
  advance = function () { const before = state.results?.length || 0, season = state.season; advanceBaseV49(); processMatchV49(before, season); render(); };
  const finishLiveBaseV49 = finishLive;
  finishLive = function () { const before = state.results?.length || 0, season = state.season; finishLiveBaseV49(); processMatchV49(before, season); render(); };
  const newGameBaseV49 = newGame;
  newGame = function (data) { newGameBaseV49(data); migrateV49(); render(); };

  NAV.splice(0, NAV.length,
    ['dashboard', '', 'Overzicht'], ['myclub', '', 'Mijn club'], ['league', '', 'Competitie'],
    ['squad', '', 'Selectie & tactiek'], ['transfers', '', 'Transfers'], ['clublife', '', 'Clubcentrum'],
    ['shop', '', 'Token Shop'], ['inventory', '', 'Inventaris'], ['contracts', '', 'Sponsors'],
    ['stadium', '', 'Faciliteiten'], ['settings', '', 'Instellingen']
  );

  const bindBaseV49 = bind;
  bind = function () {
    bindBaseV49();
    document.querySelectorAll('.life-tab-v49').forEach(b => b.onclick = () => { progressTabV49 = b.dataset.lifeTab; render(); });
    document.querySelector('.claim-daily-v49')?.addEventListener('click', claimDailyV49);
    document.querySelectorAll('[data-fuse-id]').forEach(b => b.onclick = () => {
      const list = state.clubLifeV49.fusionSelected, id = b.dataset.fuseId;
      if (list.includes(id)) list.splice(list.indexOf(id), 1); else if (list.length < 3) list.push(id);
      render();
    });
    document.querySelector('.fuse-v49')?.addEventListener('click', fuseV49);
    document.querySelectorAll('[data-captain]').forEach(b => b.onclick = () => { state.clubLifeV49.captain = b.dataset.captain; save(); render(); toast('Aanvoerder gekozen'); });
    const rival = document.querySelector('.rival-select-v49');
    if (rival) rival.onchange = () => { state.clubLifeV49.rival = rival.value || null; state.clubLifeV49.rivalry = {played: 0, won: 0, draw: 0, lost: 0}; save(); render(); toast('Rivaal opgeslagen'); };
    document.querySelectorAll('.choose-manager-v49').forEach(b => b.onclick = () => { state.clubLifeV49.manager = b.dataset.manager; save(); render(); toast('Manager aangesteld'); });
    document.querySelectorAll('.heal-v49').forEach(b => b.onclick = () => {
      const p = state.players.find(x => x.id === b.dataset.heal);
      if (!p || !state.clubLifeV49.recoveryCards) return;
      state.clubLifeV49.recoveryCards--; p.injuryWeeks = Math.max(0, p.injuryWeeks - 3); p.fitness = Math.min(100, p.fitness + 25); save(); render(); toast('Herstelkaart gebruikt');
    });
    document.querySelectorAll('[data-logo]').forEach(b => b.onclick = () => { state.clubLifeV49.activeLogo = b.dataset.logo; const logo = LOGOS_V49.find(x => x.id === b.dataset.logo); state.me.logo = logo.symbol; save(); render(); });
    document.querySelectorAll('[data-kit]').forEach(b => b.onclick = () => { state.clubLifeV49.activeKit = b.dataset.kit; const kit = KITS_V49.find(x => x.id === b.dataset.kit); state.me.color = kit.a; state.me.color2 = kit.b; save(); render(); });
  };

  function polishLanguageV49(root) {
    const nl = {'International Cup':'Omega Cup','Internationaal':'Omega Cup','Inventory':'Inventaris','Facilities':'Faciliteiten','CLUBLEVEL':'CLUBNIVEAU','Stadion Tier':'Stadionniveau','Squad':'Selectie'};
    const en = {
      'International Cup':'Omega Cup','Automatisch opgeslagen':'Autosaved','Jouw club, jouw verhaal':'Your club, your story',
      'CLUBCENTRUM':'CLUB CENTRE',
      'Beloningen, leiderschap, rivaliteit en verzamelingen komen hier samen.':'Rewards, leadership, rivalry and collections come together here.',
      'SUPPORTERS':'SUPPORTERS','capaciteit':'capacity','7-DAGENREEKS':'7-DAY STREAK','Dag ':'Day ',
      'Kom iedere dag terug. Dag zeven bevat altijd een spelerspack.':'Return every day. Day seven always contains a player pack.',
      'Kom iedere dag terug. Day zeven bevat altijd een spelerspack.':'Return every day. Day seven always contains a player pack.',
      'Packs cadeau krijgen':'Receive Gift Packs','Gratis packs bij clublevels':'Free packs at club levels',
      'Gratis packs bij clublevels 5, 10, 20, 35, 50, 75 en 100. Daarnaast iedere zeven gespeelde weken een Starter Pack.':'Free packs at club levels 5, 10, 20, 35, 50, 75 and 100. You also receive a Starter Pack every seven weeks played.',
      'Free packs at club levels 5, 10, 20, 35, 50, 75 en 100. Daarnaast iedere zeven gespeelde weeks een Starter Pack.':'Free packs at club levels 5, 10, 20, 35, 50, 75 and 100. You also receive a Starter Pack every seven weeks played.',
      'packs in je inventaris':'packs in your inventory','KAARTFUSIE':'CARD FUSION','Combineer drie gelijke tiers':'Combine Three Matching Tiers',
      'Kies drie reservekaarten uit dezelfde tier. Je ontvangt één kaart uit de volgende tier.':'Choose three reserve cards from the same tier. You receive one card from the next tier.',
      'Je hebt nog geen beschikbare reservekaarten.':'You do not have any available reserve cards yet.',
      'AANVOERDER':'CAPTAIN','Een fitte aanvoerder geeft +1 selectiekracht. Een aanvoerder met vorm 2 geeft nog eens +1.':'A fit captain adds +1 squad strength. A captain with form 2 adds another +1.',
      'RIVALITEIT':'RIVALRY','Derbyzeges leveren 20 tokens, extra supporters en een hogere wedstrijdopbrengst op.':'Derby wins award 20 tokens, extra supporters and increased match income.',
      'MANAGERTEAM':'MANAGEMENT TEAM','Iedere manager verdient ervaring per wedstrijd en kan doorgroeien tot level 10.':'Every manager earns experience per match and can grow to level 10.',
      'VORM & CONDITIE':'FORM & FITNESS','Basisspelers worden moe. Reserves herstellen en vorm verandert na ieder resultaat.':'Starting players get tired. Reserves recover and form changes after every result.',
      'Er zijn momenteel geen geblesseerde spelers.':'There are currently no injured players.',
      "CLUBLOGO'S":'CLUB BADGES','TENUECOLLECTIE':'KIT COLLECTION','Vrijgespeeld':'Unlocked',
      'SEIZOENSPRIJZEN':'SEASON AWARDS','Topscorer, beste speler en beste keeper krijgen een permanente vermelding en één ratingpunt.':'Top scorer, best player and best goalkeeper receive a permanent honour and one rating point.',
      'De eerste prijzen worden na dit seizoen uitgereikt.':'The first awards will be presented after this season.',
      'vorm':'form',' fit':' fit','prijzen':'awards',
      '1 herstelkaart':'1 recovery card','2 herstelkaarten':'2 recovery cards','Gratis Pro Pack':'Free Pro Pack',
      'Wit':'White','Groen':'Green','Paars':'Purple','Oranje':'Orange','Rood':'Red','Geen packs':'No packs','Pack openen':'Open Pack'
    };
    const replacements = state.language === 'en' ? en : nl;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => { let value = node.nodeValue; Object.entries(replacements).forEach(([a,b]) => value = value.replaceAll(a,b)); node.nodeValue = value; });
    root.querySelectorAll('[title],[aria-label]').forEach(el => ['title','aria-label'].forEach(attr => { if (!el.hasAttribute(attr)) return; let value=el.getAttribute(attr); Object.entries(replacements).forEach(([a,b])=>value=value.replaceAll(a,b)); el.setAttribute(attr,value); }));
  }

  const setupBaseV49 = setup;
  setup = function () {
    setupBaseV49();
    const replacements = {
      'Koop spelers, scout talent en bepaal je tactiek.':'Koop spelers, bouw kaartcollecties en bepaal je tactiek.',
      'Verbeter facilities, sponsors en je Youth Academy.':'Verbeter faciliteiten, supporters, sponsors en je clubcollectie.',
      'Stijg in clublevel en verover nationale en Europese bekers.':'Stijg in clublevel en verover de nationale beker en de Omega Cup.'
    };
    const root = document.getElementById('app'), walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => { let value=node.nodeValue; Object.entries(replacements).forEach(([a,b])=>value=value.replaceAll(a,b)); node.nodeValue=value; });
    const form = document.getElementById('create');
    if(form) form.onsubmit = event => {
      event.preventDefault();
      newGame(Object.fromEntries(new FormData(form)));
    };
  };

  render = function () {
    if (!state) return setup();
    migrateV49();
    if (page === 'department' || page === 'news') page = 'dashboard';
    const views = {dashboard, league, squad: tactics, myclub, transfers, clublife: clubLifeV49, shop, inventory: inventoryV49, contracts, stadium, settings};
    document.getElementById('app').innerHTML = (views[page] || dashboard)();
    bind();
    polishLanguageV49(document.getElementById('app'));
    if (typeof translateUI === 'function') translateUI();
    polishLanguageV49(document.getElementById('app'));
  };

  Object.assign(EN, {
    'Clubcentrum': 'Club Centre', 'Beloningen': 'Rewards', 'Kaartfusie': 'Card Fusion',
    'Leiderschap': 'Leadership', 'Managers': 'Managers', 'Vorm & herstel': 'Form & Recovery',
    'Collectie': 'Collection', 'Prijzen': 'Awards', 'Dagelijkse inlogbeloning': 'Daily Login Reward',
    'Beloning ophalen': 'Claim Reward', 'Vandaag opgehaald': 'Claimed Today',
    'Kaarten samenvoegen': 'Merge Cards', 'Kies je leider': 'Choose Your Leader',
    'Kies een rivaal': 'Choose a Rival', 'Gespeeld': 'Played', 'Gewonnen': 'Won',
    'Gelijk': 'Drawn', 'Verloren': 'Lost', 'Aanstellen': 'Hire', 'Actief': 'Active',
    'Houd je selectie wedstrijdfit': 'Keep Your Squad Match Fit', 'herstelkaarten': 'recovery cards',
    'Herstelkaart': 'Recovery Card', 'Vrijgespeelde emblemen': 'Unlocked Badges',
    'Kies je clubtenue': 'Choose Your Club Kit', 'Beschikbaar': 'Available',
    'De erelijst van je spelers': 'Your Players’ Hall of Fame', 'Geen rivaal': 'No Rival',
    'Supporters': 'Supporters', 'capaciteit': 'capacity'
  });

  window.FC49 = {
    rewardPanel: rewardPanelV49,
    fusionPanel: fusionPanelV49,
    leadershipPanel: leadershipPanelV49,
    managerPanel: managerPanelV49,
    fitnessPanel: fitnessPanelV49,
    awardsPanel: awardsPanelV49
  };

  migrateV49();
  render();
})();
