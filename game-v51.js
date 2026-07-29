/* V51 — final English-language polish for the game and promotional screenshots */
(function () {
  const ENGLISH_FIXES_V51 = [
    ['VASTE SELECTIE · 50 SPELERS', 'FIXED MARKET · 50 PLAYERS'],
    ['20 wit · 10 groen · 10 paars · 5 oranje · 5 rood. De posities zijn eerlijk verdeeld.', '20 white · 10 green · 10 purple · 5 orange · 5 red. Positions are evenly distributed.'],
    ['50 spelers totaal', '50 players total'],
    ['JOUW THUISBASIS', 'YOUR HOME GROUND'],
    ['Bouw tribunes, verbeter de wedstrijddag en vergroot je publiek.', 'Build stands, improve matchday and grow your crowd.'],
    ['DAGELIJKSE BELONINGEN', 'DAILY REWARDS'],
    ['Log dagelijks in en bouw je zevendaagse reeks op.', 'Log in daily and build your seven-day streak.'],
    ['JOUW COLLECTIE', 'YOUR COLLECTION'],
    ['Bewaar packs en open ze wanneer jij wilt.', 'Save packs and open them whenever you want.'],
    ['Geen packs', 'No packs'],
    ['Pack openen', 'Open Pack'],
    ['Spelers kopen', 'Buy Players'],
    ['Spelers verkopen', 'Sell Players'],
    ['Kaartfusie', 'Card Fusion'],
    ['Tactiek & opstelling', 'Tactics & Lineup'],
    ['Spelers & groei', 'Players & Growth'],
    ['Leiderschap', 'Leadership'],
    ['Vorm & herstel', 'Form & Recovery'],
    ['Spelersprijzen', 'Player Awards'],
    ['Cluboverzicht', 'Club Overview'],
    ['Selectie & tactiek', 'Squad & Tactics'],
    ['Competitiepositie', 'League Position'],
    ['Clubkas', 'Club Funds'],
    ['Selectieniveau', 'Squad Rating'],
    ['Stadionniveau', 'Stadium Level'],
    ['Vereist:', 'Requires:'],
    ['Voltooid', 'Completed'],
    ['Tegenstander', 'Opponent'],
    ['Wedstrijd afgelopen', 'Match Finished'],
    ['DIRECT GESIMULEERD', 'SIMULATED'],
    ['Sluiten', 'Close'],
    ['Verder', 'Continue'],
    ['Competitionf', 'Competitive'],
    ['Club level', 'Club Level'],
    ['Prizes and total goals', 'Trophies and total goals'],
    ['Vorm', 'Form'],
    [' tegen ', ' vs '],
    [' jaar', ' years old'],
    ['Wit', 'White'],
    ['Groen', 'Green'],
    ['Paars', 'Purple'],
    ['Oranje', 'Orange'],
    ['Rood', 'Red'],
    ['Alle', 'All'],
    ['CLUBKAS', 'CLUB FUNDS'],
    ['Transferweergave', 'Transfer view'],
    ['Tactiekbord', 'Tactics Board'],
    ['Orange-geel', 'Orange'],
    ['BANK', 'BENCH'],
    ['Buy packs met tokens. Ze gaan ongeopend naar je Inventory.', 'Buy packs with tokens. They are added unopened to your Inventory.'],
    ['JOUW TOKENS', 'YOUR TOKENS'],
    ['3 SPELERS', '3 PLAYERS']
  ];

  function applyEnglishPolishV51() {
    if (typeof state === 'undefined' || !state || state.language !== 'en') return;
    document.documentElement.lang = 'en';

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let value = node.nodeValue;
      ENGLISH_FIXES_V51.forEach(([from, to]) => { value = value.replaceAll(from, to); });
      node.nodeValue = value;
    });

    document.querySelectorAll('[aria-label], [title], [placeholder]').forEach(element => {
      ['aria-label', 'title', 'placeholder'].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        let value = element.getAttribute(attribute);
        ENGLISH_FIXES_V51.forEach(([from, to]) => { value = value.replaceAll(from, to); });
        element.setAttribute(attribute, value);
      });
    });
  }

  const renderBaseV51 = render;
  render = function () {
    renderBaseV51();
    applyEnglishPolishV51();
  };

  Object.assign(EN, {
    'VASTE SELECTIE · 50 SPELERS': 'FIXED MARKET · 50 PLAYERS',
    '20 wit · 10 groen · 10 paars · 5 oranje · 5 rood. De posities zijn eerlijk verdeeld.': '20 white · 10 green · 10 purple · 5 orange · 5 red. Positions are evenly distributed.',
    '50 spelers totaal': '50 players total',
    'CLUBKAS': 'CLUB FUNDS',
    'Inventaris': 'Inventory',
    'JOUW COLLECTIE': 'YOUR COLLECTION',
    'Bewaar packs en open ze wanneer jij wilt.': 'Save packs and open them whenever you want.',
    'Geen packs': 'No packs',
    'Pack openen': 'Open Pack'
  });

  render();
})();
