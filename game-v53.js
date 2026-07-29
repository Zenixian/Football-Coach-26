/* V53 — three career slots, premium start flow, custom navigation art and English-only polish */
(function () {
  const SLOT_PREFIX_V53 = 'football-coach-26-slot-';
  const ICONS_V53 = {
    dashboard: 'overview', myclub: 'my-club', league: 'competition', squad: 'squad',
    transfers: 'transfers', clublife: 'daily-rewards', shop: 'token-shop',
    inventory: 'inventory', contracts: 'sponsors', stadium: 'stadium', settings: 'settings'
  };
  let activeSlotV53 = Number(localStorage.getItem('football-coach-26-active-slot') || 0);
  let careerOpenV53 = false;
  let pendingSlotV53 = 0;

  const slotKeyV53 = slot => SLOT_PREFIX_V53 + slot;
  const readSlotV53 = slot => {
    try { return JSON.parse(localStorage.getItem(slotKeyV53(slot)) || 'null'); }
    catch (_) { return null; }
  };

  /* Preserve an existing single-save career by moving it into slot one once. */
  if (!readSlotV53(1) && state?.me) {
    localStorage.setItem(slotKeyV53(1), JSON.stringify(state));
    activeSlotV53 = 1;
    localStorage.setItem('football-coach-26-active-slot', '1');
  }

  const saveBaseV53 = save;
  save = function () {
    saveBaseV53();
    if (!activeSlotV53 || !state?.me) return;
    state.language = 'en';
    state.saveUpdatedV53 = Date.now();
    localStorage.setItem(slotKeyV53(activeSlotV53), JSON.stringify(state));
  };

  function compactV53(value) {
    const n = Number(value || 0);
    if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}K`;
    return String(n);
  }

  function slotSummaryV53(slot) {
    const data = readSlotV53(slot);
    if (!data?.me) return `
      <article class="save-slot-v53 empty" data-slot="${slot}">
        <div class="save-number-v53">0${slot}</div>
        <div class="empty-crest-v53">+</div>
        <span>EMPTY CAREER SLOT</span>
        <h2>Create a New Club</h2>
        <p>Build your identity and begin at Club Level 1.</p>
        <button class="primary new-slot-v53" data-slot="${slot}">Create Club</button>
      </article>`;
    const trophies = Object.values(data.trophies || {}).reduce((sum, value) => sum + Number(value || 0), 0);
    const level = typeof clubLevel === 'function' && data === state ? clubLevel() : Math.max(1, trophies * 5 + Math.floor(Number(data.me.gf || 0) / 25));
    return `
      <article class="save-slot-v53 occupied" data-slot="${slot}" style="--club-a:${data.me.color || '#4e7cff'};--club-b:${data.me.color2 || '#b8ef3e'}">
        <div class="save-number-v53">0${slot}</div>
        <div class="save-crest-v53">${data.me.short || 'FC'}</div>
        <span>CAREER SLOT ${slot}</span>
        <h2>${data.me.name}</h2>
        <p>${data.me.city || 'Home City'} · ${data.me.manager || 'Club Manager'}</p>
        <div class="save-stats-v53">
          <div><img src="assets/art-v53/club-level.png" alt=""><small>Club Level</small><b>${level}</b></div>
          <div><small>Season</small><b>${data.season || 1}</b></div>
          <div><small>Funds</small><b>€${compactV53(data.me.cash)}</b></div>
        </div>
        <button class="primary continue-slot-v53" data-slot="${slot}">Continue Career</button>
      </article>`;
  }

  function showSaveHomeV53() {
    careerOpenV53 = false;
    document.documentElement.lang = 'en';
    document.body.classList.add('fc-art-v52', 'fc-start-v53');
    document.getElementById('app').innerHTML = `
      <main class="save-home-v53">
        <header class="save-home-brand-v53">
          <img src="assets/art-v45/app-icon.png" alt="Football Coach 26">
          <div><span>YOUR FOOTBALL WORLD</span><h1>Football Coach 26</h1><p>Choose a career and continue your journey.</p></div>
        </header>
        <section class="save-home-heading-v53">
          <div><span class="hero-label">CAREER HOME</span><h2>Your Save Games</h2></div>
          <p>Three independent clubs. Every career is saved automatically in this browser.</p>
        </section>
        <section class="save-grid-v53">${[1, 2, 3].map(slotSummaryV53).join('')}</section>
        <footer class="save-home-footer-v53"><b>Build. Coach. Conquer.</b><span>Local autosave · English edition</span></footer>
      </main>`;
    document.querySelectorAll('.continue-slot-v53').forEach(button => button.onclick = () => openSlotV53(Number(button.dataset.slot)));
    document.querySelectorAll('.new-slot-v53').forEach(button => button.onclick = () => showClubCreationV53(Number(button.dataset.slot)));
  }

  function openSlotV53(slot) {
    const data = readSlotV53(slot);
    if (!data?.me) return showClubCreationV53(slot);
    activeSlotV53 = slot;
    localStorage.setItem('football-coach-26-active-slot', String(slot));
    state = data;
    state.language = 'en';
    page = 'dashboard';
    careerOpenV53 = true;
    render();
  }

  function showClubCreationV53(slot) {
    pendingSlotV53 = slot;
    document.body.classList.add('fc-start-v53');
    document.getElementById('app').innerHTML = `
      <main class="club-create-v53">
        <section class="create-copy-v53">
          <button class="back-saves-v53" type="button">← Save Games</button>
          <img class="create-logo-v53" src="assets/art-v45/app-icon.png" alt="Football Coach 26">
          <span class="hero-label">NEW CAREER · SLOT ${slot}</span>
          <h1>Create Your<br><em>Football Club</em></h1>
          <p>Choose the identity that supporters will carry from the first match to the Omega Cup final.</p>
          <div class="create-features-v53"><span>One national league</span><span>80-player market</span><span>Club Levels & packs</span></div>
        </section>
        <section class="create-panel-v53">
          <div class="creation-preview-v53">
            <div id="previewCrestV53">RNV</div>
            <span>NEW CLUB</span><h2 id="previewNameV53">Racing Nova</h2><p id="previewCityV53">Nova City</p>
          </div>
          <form id="create-v53">
            <div class="fields">
              <div class="field fullfield"><label>CLUB NAME</label><input name="name" value="Racing Nova" maxlength="24" required></div>
              <div class="field"><label>MANAGER NAME</label><input name="manager" value="Alex Cooper" required></div>
              <div class="field"><label>HOME CITY</label><input name="city" value="Nova City" required></div>
              <div class="field"><label>ABBREVIATION</label><input name="short" value="RNV" maxlength="3" required></div>
              <div class="field"><label>PRIMARY COLOUR</label><input type="color" name="c1" value="#6256e8"></div>
              <div class="field"><label>SECONDARY COLOUR</label><input type="color" name="c2" value="#baf23d"></div>
              <input type="hidden" name="logo" value="★"><input type="hidden" name="crest" value="crest-shield"><input type="hidden" name="pattern" value="stripes">
            </div>
            <button class="primary create-career-v53" type="submit">Create Club & Start Career</button>
            <small>Your career is stored locally in Save Slot ${slot}.</small>
          </form>
        </section>
      </main>`;
    const form = document.getElementById('create-v53');
    const preview = () => {
      const data = Object.fromEntries(new FormData(form));
      const crest = document.getElementById('previewCrestV53');
      crest.textContent = (data.short || 'FC').toUpperCase();
      crest.style.background = `linear-gradient(145deg,${data.c1},${data.c2})`;
      document.getElementById('previewNameV53').textContent = data.name || 'Your Club';
      document.getElementById('previewCityV53').textContent = data.city || 'Home City';
    };
    form.oninput = preview;
    preview();
    document.querySelector('.back-saves-v53').onclick = showSaveHomeV53;
    form.onsubmit = event => {
      event.preventDefault();
      activeSlotV53 = pendingSlotV53;
      localStorage.setItem('football-coach-26-active-slot', String(activeSlotV53));
      careerOpenV53 = true;
      newGame(Object.fromEntries(new FormData(form)));
    };
  }

  const ENGLISH_V53 = new Map([
    ['NATIONALE CUP', 'NATIONAL CUP'], ['INTERNATIONAL CHAMPIONS CUP', 'OMEGA CUP'],
    ['International Champions Cup', 'Omega Cup'], ['In 2 weeken', 'In 2 weeks'],
    ['Eindig in de top 4 om volgend seizoen deel te nemen.', 'Finish in the top four to qualify next season.'],
    ['Club Level komt alleen uit prijzen en alle gemaakte doelpunten.', 'Club Level grows through trophies and every goal your club scores.'],
    ['Clubbaas', 'Club Manager'], [' spelers', ' players'], [' Seizoen ', ' Season '],
    ['Sterk', 'Strong'], ['Amateur', 'Amateur'], ['Wereldklasse', 'World Class'],
    ['SEIZOENSTROPHIES', 'SEASON AWARDS'], ['0 prijzen', '0 awards'],
    ['De eerste prijzen worden na dit seizoen uitgereikt.', 'The first awards are presented after this season.'],
    ['Top Scorer, beste speler en beste keeper krijgen een permanente vermelding en één ratingpunt.', 'The top scorer, best player and best goalkeeper receive a permanent honour and one rating point.'],
    ['AANVOERDER', 'CAPTAIN'], ['RIVALITEIT', 'RIVALRY'], ['vorm', 'form'],
    ['MANAGERTEAM', 'MANAGEMENT TEAM'], ['Iedere manager verdient ervaring per wedstrijd en kan doorgroeien tot level 10.', 'Every manager earns experience per match and can reach level 10.'],
    ['Fitnessexpert', 'Fitness Expert'], ['Clubmagnaat', 'Club Mogul'], ['Tacticus', 'Tactician'],
    ['VORM & CONDITIE', 'FORM & FITNESS'], ['Er zijn momenteel geen geblesseerde spelers.', 'There are currently no injured players.'],
    ['7-DAGENREEKS', '7-DAY STREAK'], ['Dag ', 'Day '], ['herstelkaart', 'recovery card'],
    ['Gratis Pro Pack', 'Free Pro Pack'], ['Packs cadeau krijgen', 'Receive Gift Packs'],
    [' packs in je inventaris', ' packs in your Inventory'], ['Bereik clublevel', 'Reach Club Level'],
    [' contracten', ' contracts'], ['NATIONALE BEKER', 'NATIONAL CUP'], ['JOUW COLLECTIE', 'YOUR COLLECTION'],
    ['Sponsor tiers ontgrendelen uitsluitend via je clublevel: 5 wit, 15 groen, 30 paars, 60 oranje en 100 rood.', 'Sponsor tiers unlock only through your Club Level: 5 White, 15 Green, 30 Purple, 60 Orange and 100 Red.'],
    ['Inventaris', 'Inventory'], ['Instellingen', 'Settings'], ['Overzicht', 'Overview'],
    ['Mijn club', 'My Club'], ['Competitie', 'Competition'], ['Selectie & tactiek', 'Squad & Tactics']
  ]);

  function polishEnglishV53(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let text = node.nodeValue;
      ENGLISH_V53.forEach((to, from) => { text = text.replaceAll(from, to); });
      node.nodeValue = text.replace(/In (\d+) weeken/g, 'In $1 weeks');
    });
    root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(element => {
      ['title', 'aria-label', 'placeholder'].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        let text = element.getAttribute(attribute);
        ENGLISH_V53.forEach((to, from) => { text = text.replaceAll(from, to); });
        element.setAttribute(attribute, text);
      });
    });
  }

  function decorateGameV53() {
    document.body.classList.remove('fc-start-v53');
    document.querySelectorAll('.sidebar .nav button[data-page]').forEach(button => {
      const icon = ICONS_V53[button.dataset.page];
      if (!icon || button.querySelector('.menu-icon-v53')) return;
      button.insertAdjacentHTML('afterbegin', `<img class="menu-icon-v53" src="assets/art-v53/${icon}.png" alt="">`);
      button.classList.add(`menu-${button.dataset.page}-v53`);
    });
    const level = document.querySelector('.club-level-top-v46');
    if (level && !level.querySelector('img')) level.insertAdjacentHTML('afterbegin', '<img src="assets/art-v53/club-level.png" alt="">');
    const actions = document.querySelector('.top-actions');
    if (actions && !actions.querySelector('.save-home-button-v53')) {
      actions.insertAdjacentHTML('afterbegin', '<button class="save-home-button-v53" title="Save Games"><img src="assets/art-v53/overview.png" alt=""><span>Save Games</span></button>');
      actions.querySelector('.save-home-button-v53').onclick = showSaveHomeV53;
    }
    document.querySelectorAll('.music-toggle-v46').forEach(button => button.remove());
    if (page === 'contracts') {
      const title = document.querySelector('.topbar h1');
      if (title) title.textContent = 'Sponsors';
      document.querySelectorAll('.contracts-v36-head,.contracts-page,.sponsor-unlock-v46').forEach(section => {
        const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          if (walker.currentNode.nodeValue.trim() === 'Starting XI') walker.currentNode.nodeValue = 'White';
        }
      });
    }
    document.querySelectorAll('img').forEach(image => {
      image.decoding = 'async';
      if (!image.closest('.topbar,.sidebar,.save-home-brand-v53,.creation-preview-v53')) image.loading = 'lazy';
    });
    polishEnglishV53(document.getElementById('app'));
  }

  /* My Club is now a single, large trophy cabinet. Club editing lives in Settings. */
  myclub = function () {
    const trophies = state.trophies || {};
    const careerGoals = typeof totalCareerGoals === 'function' ? totalCareerGoals() : Number(state.me.gf || 0);
    const cabinet = [
      ['competition', 'League Titles', Number(trophies.league || 0), 'Win the Premier Nova League'],
      ['my-club', 'National Cups', Number(trophies.cup || 0), 'Conquer the National Cup'],
      ['club-level', 'Omega Cups', Number(trophies.super || trophies.international || 0), 'Rule the international stage'],
      ['sponsors', 'Career Goals', careerGoals, 'Every goal in club history']
    ];
    return shell(`<section class="card full trophy-cabinet-v53">
      <header class="trophy-hero-v53">
        <div><span class="hero-label">CLUB LEGACY</span><h2>${state.me.name} Trophy Cabinet</h2><p>Every title, award and milestone earned by your club in one place.</p></div>
        <div class="trophy-level-v53"><img src="assets/art-v53/club-level.png" alt=""><span>CLUB LEVEL</span><b>${clubLevel()}</b></div>
      </header>
      <div class="trophy-stats-v53">${cabinet.map(([icon, label, value, description]) => `<article><img src="assets/art-v53/${icon}.png" alt=""><div><span>${label}</span><b>${value}</b><small>${description}</small></div></article>`).join('')}</div>
      <div class="player-honours-v53"><div class="honours-heading-v53"><img src="assets/art-v53/squad.png" alt=""><div><span class="hero-label">PLAYER HONOURS</span><h2>Season Awards</h2></div></div>${window.FC49.awardsPanel()}</div>
    </section>`, 'Trophy Cabinet');
  };

  settings = function () {
    const m = state.me;
    return shell(`<section class="card full settings-hub-v53">
      <header class="settings-hero-v53"><img src="assets/art-v53/settings.png" alt=""><div><span class="hero-label">CLUB CONTROL</span><h2>Settings & Club Identity</h2><p>Edit your club here. Changes are saved inside the active career slot.</p></div></header>
      <div class="settings-onepage-v53">
        <form id="editclub" class="club-editor-v53">
          <div class="editor-title-v53"><img src="assets/art-v53/my-club.png" alt=""><div><h3>Edit Club</h3><p>Update the identity shown throughout the game.</p></div></div>
          <div class="fields">
            <div class="field fullfield"><label>CLUB NAME</label><input name="name" value="${m.name}" maxlength="24" required></div>
            <div class="field"><label>MANAGER NAME</label><input name="manager" value="${m.manager || ''}" required></div>
            <div class="field"><label>HOME CITY</label><input name="city" value="${m.city || ''}" required></div>
            <div class="field"><label>ABBREVIATION</label><input name="short" value="${m.short}" maxlength="3" required></div>
            <div class="field"><label>PRIMARY COLOUR</label><input type="color" name="color" value="${m.color}"></div>
            <div class="field"><label>SECONDARY COLOUR</label><input type="color" name="color2" value="${m.color2}"></div>
          </div>
          <button class="primary" type="submit">Save Club Identity</button>
        </form>
        <aside class="settings-side-v53">
          <div class="settings-preview-v53" style="--club-a:${m.color};--club-b:${m.color2}"><div>${m.short}</div><span>LIVE CLUB IDENTITY</span><h3>${m.name}</h3><p>${m.city} · ${m.manager}</p></div>
          <div class="audio-settings settings-audio-v53">
            <div class="setting-row"><div><b>Interface Sound</b><small>Button and confirmation sounds.</small></div><button class="audio-toggle sound-toggle ${state.audio?.sound ? 'active' : ''}">${state.audio?.sound ? 'On' : 'Off'}</button></div>
            <div class="setting-row"><div><b>Stadium Ambience</b><small>Music and subtle match atmosphere.</small></div><button class="audio-toggle music-toggle ${state.audio?.music ? 'active' : ''}">${state.audio?.music ? 'On' : 'Off'}</button></div>
          </div>
          <div class="danger-zone settings-danger-v53"><div><b>Delete This Career</b><small>Removes only Save Slot ${activeSlotV53}.</small></div><button class="danger reset-save-v53">Delete Career</button></div>
        </aside>
      </div>
    </section>`, 'Settings');
  };

  const renderBaseV53 = render;
  render = function () {
    if (!careerOpenV53) return showSaveHomeV53();
    renderBaseV53();
    decorateGameV53();
  };

  const bindBaseV53 = bind;
  bind = function () {
    bindBaseV53();
    const home = document.querySelector('.save-home-button-v53');
    if (home) home.onclick = showSaveHomeV53;
    const editor = document.getElementById('editclub');
    if (editor) editor.onsubmit = event => {
      event.preventDefault();
      Object.assign(state.me, Object.fromEntries(new FormData(editor)));
      state.me.short = state.me.short.toUpperCase().slice(0, 3);
      save();
      render();
      toast('Club identity saved');
    };
    const reset = document.querySelector('.reset-save-v53');
    if (reset) reset.onclick = () => {
      if (!confirm(`Delete ${state.me.name} from Save Slot ${activeSlotV53}?`)) return;
      localStorage.removeItem(slotKeyV53(activeSlotV53));
      localStorage.removeItem('clubbaas-save');
      activeSlotV53 = 0;
      state = null;
      showSaveHomeV53();
    };
  };

  showSaveHomeV53();
})();
