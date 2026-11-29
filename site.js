/* Jenny Teoh portfolio: shared behaviour for every page. */
(() => {
  // work menu
  const top = document.querySelector('.top'), mm = document.getElementById('mm');
  if (top && mm) {
    const btns = [...top.querySelectorAll('.mm-btn, .burger')];
    const set = open => { mm.hidden = !open; btns.forEach(b => b.setAttribute('aria-expanded', open)); };
    btns.forEach(b => b.addEventListener('click', e => { e.stopPropagation(); set(mm.hidden); }));
    document.addEventListener('click', e => { if (!mm.hidden && !top.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mm.hidden) { set(false); btns.find(b => b.offsetParent)?.focus(); } });
    mm.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
  }

  // tabs
  document.querySelectorAll('[data-tabs]').forEach(t => {
    const own = sel => [...t.querySelectorAll(sel)].filter(e => e.closest('[data-tabs]') === t);
    own('.tab-btns button').forEach(b => b.addEventListener('click', () => {
      own('.tab-btns button').forEach(x => x.classList.toggle('on', x === b));
      own('.tab').forEach(p => p.classList.toggle('on', p.id === b.dataset.t));
    }));
  });

  // calendars
  document.querySelectorAll('[data-cal]').forEach(w => {
  const panel = w.querySelector('.cal-detail'), evs = [...w.querySelectorAll('.ev')];
  const det = b => document.getElementById(b.dataset.ev);
  const narrow = () => matchMedia('(max-width:760px)').matches;
  const pick = b => {
    const d = det(b);
    if (narrow()) {
      const wasOpen = !d.hidden;
      evs.forEach(x => { x.classList.remove('on'); x.setAttribute('aria-expanded', 'false'); det(x).hidden = true; });
      if (!wasOpen) { d.hidden = false; b.classList.add('on'); b.setAttribute('aria-expanded', 'true'); }
      return;
    }
    evs.forEach(x => x.classList.toggle('on', x === b));
    panel.innerHTML = d.innerHTML;
    panel.style.setProperty('--c', d.style.getPropertyValue('--c'));
    panel.scrollTop = 0;
  };
  evs.forEach(b => b.addEventListener('click', () => pick(b)));
  const init = () => { if (evs[0] && !narrow() && !panel.querySelector('h4')) pick(evs[0]); };
  init();
  matchMedia('(max-width:760px)').addEventListener('change', init);
});

  // cancellation flow prototype
  document.querySelectorAll('[data-cx]').forEach(w => {
  const D = JSON.parse(w.querySelector('.cx-data').textContent);
  const pop = w.querySelector('.cx-pop'), side = w.querySelector('.cx-side-in'), steps = [...w.querySelectorAll('.cx-steps li')];
  let picked = null, text = '';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (txt, cls, fn) => { const b = el('button', 'cx-b ' + cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const top = back => { const t = el('div', 'cx-top'), x = btn('×', 'x', () => go('s0')); x.setAttribute('aria-label', 'Close and keep my subscription');
    t.append(back ? btn('← Back', 'link', back) : el('span'), x); return t; };
  const pauseRow = cls => { const r = el('div', 'cx-row');
    D.pauseDates.forEach((d, i) => r.append(btn('Pause ' + (i + 1) + (i ? ' months' : ' month'), cls, () => go('m', D.msgs.m2.replace('{d}', d))))); return r; };
  const note = n => { side.replaceChildren(el('p', 'cx-tag', n.tag), el('h4', '', n.title)); const ul = el('ul'); n.points.forEach(p => ul.append(el('li', '', p))); side.append(ul); };
  const screens = {
    s0() { const box = el('div', 'cx-plan');
      [['Plan', 'Melt monthly'], ['Next order', '12 Dec'], ['Status', 'Active']].forEach(([k, v]) => { const r = el('p'); r.append(el('span', '', k), el('b', '', v)); box.append(r); });
      pop.append(el('p', 'cx-kicker', 'My account'), el('h4', '', 'Your Melt plan'), box, btn('Pause my plan', 'pri', () => go('p0')),
        btn('Skip next order', 'sec', () => go('m', D.msgs.m3)), btn('Cancel subscription', 'link mid', () => go('s1'))); return [0, '', D.notes.s0]; },
    p0() { pop.append(top(() => go('s0')), el('h4', '', 'Pause my plan'), el('p', '', D.pauseBody), pauseRow('pri')); return [0, 'green', D.notes.p0]; },
    s1() { const list = el('div', 'cx-opts'), cont = btn('Continue', 'pri', () => go('s2'));
      D.branches.forEach((b, i) => { const o = btn(b.reason, 'opt' + (picked === i ? ' on' : ''), () => { picked = i; text = ''; [...list.children].forEach((c, j) => { c.classList.toggle('on', j === i); c.setAttribute('aria-pressed', j === i); }); cont.disabled = false; });
        o.setAttribute('aria-pressed', picked === i); list.append(o); });
      cont.disabled = picked === null;
      pop.append(top(), el('h4', '', 'Before you go, what’s the main reason you’re cancelling?'), list, cont, btn('Keep my subscription', 'link mid', () => go('s0'))); return [1, '', D.notes.s1]; },
    s2() { const b = D.branches[picked], exit = btn('Continue cancelling', 'link mid', () => go('s3'));
      pop.append(top(() => go('s1')));
      if (b.tag) pop.append(el('p', 'cx-pill', b.tag));
      pop.append(el('h4', '', b.h), el('p', '', b.body));
      if (b.safety) pop.append(el('p', 'cx-safe', b.safety));
      if (b.box) { const f = el('label', 'cx-field'), ta = el('textarea'); if (b.box.label) f.append(el('span', '', b.box.label));
        ta.rows = 3; ta.placeholder = b.box.ph; ta.value = text; f.append(ta); pop.append(f);
        if (b.box.required) { exit.disabled = text.trim().length < 3; ta.addEventListener('input', () => { text = ta.value; exit.disabled = text.trim().length < 3; }); } else ta.addEventListener('input', () => { text = ta.value; }); }
      (b.primary || []).forEach(([t, a]) => { const hint = el('p', 'cx-hint', D.hint); hint.hidden = true;
        pop.append(btn(t, 'pri', () => a === 'hint' ? (hint.hidden = false) : go('m', D.msgs[a])), hint); });
      if (b.secondary) { const r = el('div', 'cx-row'); b.secondary.forEach(([t, a]) => r.append(btn(t, 'sec', () => go('m', D.msgs[a])))); pop.append(r); }
      if (b.pause_main) pop.append(pauseRow('pri'));
      if (b.fine) pop.append(el('p', 'cx-fine', b.fine));
      if (b.pause) { const p = el('div', 'cx-pause'); p.append(el('b', '', b.pause), el('p', '', D.pauseBody), pauseRow('sec')); pop.append(p); }
      pop.append(exit); return [2, b.tone, { tag: b.note_tag, title: b.note_title, points: b.notes }]; },
    m(msg) { pop.append(el('span', 'cx-ok', '✓'), el('p', 'cx-msg', msg), btn('Back to my account', 'pri', () => go('s0'))); return [2, 'green', D.notes.m]; },
    s3() { const ul = el('ul', 'cx-list'); ['Your subscription ends on 12 Dec.', 'You won’t be charged again.', 'Any order already shipped will still arrive.'].forEach(t => ul.append(el('li', '', t)));
      pop.append(top(() => go('s2')), el('h4', '', 'Confirm your cancellation'), ul, btn('Cancel subscription', 'pri', () => go('s4')), btn('Keep my subscription', 'sec', () => go('s0'))); return [3, '', D.notes.s3]; },
    s4() { pop.append(el('span', 'cx-ok', '✓'), el('h4', '', 'Your subscription is cancelled'), el('p', '', 'We’ve emailed your confirmation. You can restart Melt anytime from your account.'), btn('Back to my account', 'pri', () => go('s0'))); return [4, '', D.notes.s4]; },
  };
  function go(state, arg) {
    if (state === 's0') { picked = null; text = ''; }
    pop.replaceChildren();
    const [step, tone, n] = screens[state](arg);
    pop.dataset.tone = tone || '';
    steps.forEach((s, i) => s.classList.toggle('on', i === step));
    note(n);
  }
  w.querySelector('.cx-reset').addEventListener('click', () => go('s0'));
  go('s0');
});

  // scroll hints on framed screenshots
  document.querySelectorAll('.scroller').forEach(s => {
  if (getComputedStyle(s).overflowY === 'hidden') return;
  const h = document.createElement('div');
  h.className = 'sh'; h.setAttribute('aria-hidden', 'true'); h.innerHTML = '<span>Scroll <i>↓</i></span>';
  s.append(h);
  const upd = () => {
    s.classList.toggle('sh-more', s.scrollHeight - s.clientHeight - s.scrollTop > 24);
    if (s.scrollTop > 30) s.classList.add('sh-used');
  };
  s.addEventListener('scroll', upd, { passive: true });
  s.querySelectorAll('img').forEach(i => i.addEventListener('load', upd));
  new IntersectionObserver(upd).observe(s);
  upd();
});

  // lightbox
  const lb = document.getElementById('lb');
  if (lb) {
    const lbImg = lb.querySelector('img');
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
    document.querySelectorAll('[data-full]').forEach(el => el.addEventListener('click', () => {
      lbImg.src = el.dataset.full; lb.hidden = false; document.body.style.overflow = 'hidden';
    }));
    lb.addEventListener('click', e => { if (e.target !== lbImg) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
})();
