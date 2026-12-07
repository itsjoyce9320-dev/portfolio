(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scrollMode = () => reduced.matches ? 'instant' : 'smooth';

  function highlight(axis, stage) {
    for (const link of axis.querySelectorAll('[data-stage]')) {
      if (link.dataset.stage === stage) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function openStage(stage, move) {
    const detail = document.getElementById(stage);
    if (!detail) return;
    const axis = document.querySelector('[data-axis="' + stage.slice(0, stage.lastIndexOf('-')) + '"]');
    detail.open = true;
    if (axis) highlight(axis, stage);
    if (move) detail.scrollIntoView({behavior:scrollMode(), block:'start'});
  }
  for (const axis of document.querySelectorAll('[data-axis]')) {
    const panels = [...axis.querySelectorAll('[data-stage]')].map(link => document.getElementById(link.dataset.stage));
    axis.querySelector('.axis-tools').hidden = false;
    highlight(axis, panels.find(panel => panel.open)?.id);
    for (const panel of panels) {
      panel.querySelector('summary').addEventListener('click', () => highlight(axis, panel.id));
    }
    for (const button of axis.querySelectorAll('[data-axis-action]')) {
      button.addEventListener('click', () => {
        const open = button.dataset.axisAction === 'open';
        for (const panel of panels) panel.open = open;
        highlight(axis, open ? panels[0].id : null);
      });
    }
  }
  for (const link of document.querySelectorAll('[data-stage]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, '', link.hash);
      openStage(link.dataset.stage, true);
      document.getElementById(link.dataset.stage).querySelector('summary').focus({preventScroll:true});
    });
  }
  function showLinkedStage() {
    const hash = location.hash.slice(1);
    if (/^(law|wg)-axis-\d+$/.test(hash)) openStage(hash, true);
  }
  window.addEventListener('hashchange', showLinkedStage);
  showLinkedStage();

  const nav = [...document.querySelectorAll('[data-nav]')];
  const targets = nav.map(link => document.getElementById(link.dataset.nav));
  const header = document.querySelector('.v2-header');
  let pending = false;
  function updateNav() {
    const edge = header.getBoundingClientRect().bottom + 30;
    let current = 0;
    targets.forEach((section, i) => { if (section.getBoundingClientRect().top <= edge) current = i; });
    nav.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    pending = false;
  }
  window.addEventListener('scroll', () => {
    if (!pending) { pending = true; requestAnimationFrame(updateNav); }
  }, {passive:true});
  window.addEventListener('resize', updateNav);
  updateNav();

  const preview = {
    share:'奥斯卡把梦境和任务档案比对，找到一段不在档案里的记忆。',
    private:'乔治保留梦境记录。到任务现场时，只有他认出了与梦境重合的走廊。'
  };
  const buttons = [...document.querySelectorAll('[data-preview]')];
  buttons.forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      document.getElementById('preview-result').textContent = preview[button.dataset.preview];
    });
  });
})();

