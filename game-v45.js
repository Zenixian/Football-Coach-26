/* Football Coach 26 — illustrated world art direction */
(function(){
  const portraitFor=(seed,manager=false)=>{
    let n=0;for(const ch of String(seed||''))n=(n*31+ch.charCodeAt(0))>>>0;
    const cell=manager?n%2:2+(n%10);
    return `${(cell%4)*33.333}% ${Math.floor(cell/4)*50}%`;
  };
  function decorateWorldV45(){
    document.body.classList.add('fc-world-v45');
    document.querySelectorAll('.player .avatar,.bench-player .avatar,.scout-player .avatar,.player-card .avatar').forEach((el,i)=>{
      const host=el.closest('[data-player],tr,article')||el.parentElement;
      const seed=host?.querySelector('b')?.textContent||host?.textContent||i;
      el.classList.add('character-portrait-v45');
      el.style.setProperty('--portrait-position',portraitFor(seed));
      el.textContent='';
    });
    document.querySelectorAll('.pitch-player').forEach((el,i)=>{
      const seed=el.querySelector('b')?.textContent||i;
      el.style.setProperty('--portrait-position',portraitFor(seed));
    });
    document.querySelectorAll('.overview-club-centre,.club-identity,.custom-preview,.setup-preview-v41').forEach(el=>{
      el.style.setProperty('--manager-position',portraitFor(state?.me?.manager||'manager',true));
    });
  }
  const oldBind=bind;
  bind=function(){oldBind();decorateWorldV45()};
  const oldSetup=setup;
  setup=function(){oldSetup();decorateWorldV45()};
  if(typeof welcomeScreen==='function'){
    const oldWelcome=welcomeScreen;
    welcomeScreen=function(){oldWelcome();decorateWorldV45()};
  }
  decorateWorldV45();
})();
