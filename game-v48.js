/* V48 — interface polish, Omega Cup naming and language cleanup */
(function () {
  const dutchTextV48 = {
    'International Cup': 'Omega Cup',
    'Internationaal': 'Omega Cup',
    'Inventory': 'Inventaris',
    'Facilities': 'Faciliteiten',
    'Stadion Tier': 'Stadionniveau',
    'PLAYER PACKS': 'SPELERPACKS',
    'CLUBLEVEL': 'CLUBNIVEAU',
    'Facility Tier': 'Faciliteitenniveau',
    'Stadium Lighting': 'Stadionverlichting',
    'Hospitality Suites': 'Hospitalityruimtes',
    'Fan Zone': 'Fanzone',
    'Stadium Roof': 'Stadiondak',
    'Elite Arena': 'Elite-arena',
    'Grandstands': 'Tribunes',
    'Stadium': 'Stadion',
    'Training Complex': 'Trainingscomplex',
    'Office': 'Kantoor',
    'Football Operations': 'Voetbalzaken',
    'Marketing Department': 'Marketingafdeling'
  };
  const englishTextV48 = {
    'International Cup': 'Omega Cup',
    'International': 'Omega Cup',
    'Automatisch opgeslagen': 'Autosaved',
    'Wit': 'White',
    'Groen': 'Green',
    'Paars': 'Purple',
    'Oranje-geel': 'Orange',
    'Oranje': 'Orange',
    'Rood': 'Red',
    'jaar': 'years old',
    'Geen packs': 'No packs',
    'Bereik clublevel': 'Reach club level',
    'speler': 'player'
  };

  NAV.splice(0, NAV.length,
    ['dashboard', '', 'Overzicht'],
    ['myclub', '', 'Mijn club'],
    ['league', '', 'Competitie'],
    ['squad', '', 'Selectie & tactiek'],
    ['transfers', '', 'Transfers'],
    ['shop', '', 'Token Shop'],
    ['inventory', '', 'Inventaris'],
    ['contracts', '', 'Sponsors'],
    ['stadium', '', 'Faciliteiten'],
    ['settings', '', 'Instellingen']
  );

  function cleanVisibleTextV48(root) {
    const replacements = state.language === 'en' ? englishTextV48 : dutchTextV48;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let value = node.nodeValue;
      Object.entries(replacements).forEach(([from, to]) => {
        value = value.replaceAll(from, to);
      });
      node.nodeValue = value;
    });
    root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(element => {
      ['title', 'aria-label', 'placeholder'].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        let value = element.getAttribute(attribute);
        Object.entries(replacements).forEach(([from, to]) => {
          value = value.replaceAll(from, to);
        });
        element.setAttribute(attribute, value);
      });
    });
  }

  competitionTableV44 = function (teams = state.teams, division = 1) {
    const ordered = [...teams].sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga));
    return `<div class="standings-legend"><span class="intl"><i></i> Top 3 · Omega Cup</span><span class="relegation"><i></i> Laatste 3 · degradatie</span></div>
      <div class="table-wrap competition-standings competition-clean-v48"><table>
      <thead><tr><th>#</th><th>Club</th><th>Sterren</th><th>Selectie</th><th>GS</th><th>W</th><th>G</th><th>V</th><th>DV</th><th>Pt</th></tr></thead>
      <tbody>${ordered.map((t, index) => {
        const rank = index + 1;
        const zone = rank <= 3 ? 'international-zone' : rank >= 18 ? 'relegation-zone' : '';
        const destination = rank <= 3 ? '<span class="destination intl">OMEGA CUP</span>' : rank >= 18 ? '<span class="destination relegation">DEGRADATIE</span>' : '';
        return `<tr class="${t.id === 'me' ? 'me ' : ''}${zone}">
          <td><span class="rank-number">${rank}</span></td>
          <td><div class="team-cell team-form-cell-v42">${clubLogoV43(t, 'table-logo-v43')}<div class="team-name-v42"><b>${t.name}</b>${destination}</div></div></td>
          <td><span class="club-stars">${t.id === 'me' ? stars() : teamStars(t)}</span></td>
          <td><span class="squad-pill">${teamSquadScore(t)}</span></td>
          <td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td>
          <td>${t.gf - t.ga > 0 ? '+' : ''}${t.gf - t.ga}</td><td><b>${t.pts}</b></td>
        </tr>`;
      }).join('')}</tbody></table></div>`;
  };

  leagueOverviewV32 = function () {
    return `<div class="single-league-v46">
      <div class="section-head league-head-v48"><div><h2>Premier Nova League</h2><small class="season-chip">20 clubs · top 3 naar de Omega Cup</small></div><span class="tag">Seizoen ${state.season}</span></div>
      ${competitionTableV44(state.teams, 1)}
      <div class="directory-head"><h3>Clubselecties bekijken</h3><small>Klik op een club om alle spelers te bekijken</small></div>
      ${clubDirectoryV32(state.teams)}${leagueClubDetailV32()}
    </div>`;
  };

  league = function () {
    const body = competitionV9Tab === 'cup'
      ? cupContent()
      : competitionV9Tab === 'international'
        ? internationalPanel().replaceAll('International Cup', 'Omega Cup').replaceAll('Internationaal', 'Omega Cup')
        : leagueOverviewV32();
    return shell(`<section class="card full"><div class="subnav">
      <button class="comp-v9 ${competitionV9Tab === 'league' ? 'active' : ''}" data-tab="league">Competitie</button>
      <button class="comp-v9 ${competitionV9Tab === 'cup' ? 'active' : ''}" data-tab="cup">Nationale beker</button>
      <button class="comp-v9 ${competitionV9Tab === 'international' ? 'active' : ''}" data-tab="international">Omega Cup</button>
      </div>${body}</section>`, 'Competities');
  };

  const dashboardBaseV48 = dashboard;
  dashboard = function () {
    return dashboardBaseV48()
      .replace(/<div class="recent-form-summary-v42">[\s\S]*?<\/div><\/div>/g, '')
      .replace(/<div class="recent-form-summary-v42">[\s\S]*?<\/div>/g, '');
  };

  const renderBaseV48 = render;
  render = function () {
    renderBaseV48();
    if (state) cleanVisibleTextV48(document.getElementById('app'));
  };

  Object.assign(EN, {
    'Omega Cup': 'Omega Cup',
    'Inventaris': 'Inventory',
    'Faciliteiten': 'Facilities',
    'SPELERPACKS': 'PLAYER PACKS',
    'CLUBNIVEAU': 'CLUB LEVEL',
    'Stadionniveau': 'Stadium Tier',
    'Selectie': 'Squad',
    'Laatste 3 · degradatie': 'Bottom 3 · relegation',
    '20 clubs · top 3 naar de Omega Cup': '20 clubs · top 3 qualify for the Omega Cup',
    'ongeopende packs': 'unopened packs',
    'Bewaar packs zolang je wilt en open ze wanneer jij er klaar voor bent.': 'Save packs for as long as you like and open them whenever you are ready.'
  });

  render();
})();
