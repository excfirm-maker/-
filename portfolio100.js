(() => {
  const archive = document.querySelector('[data-project-archive]');
  if (!archive) return;
  const cards = Array.from(archive.querySelectorAll('.archive-card'));
  const controls = document.querySelector('.archive-controls');
  const query = controls.querySelector('input[type="search"]');
  const category = controls.querySelector('select');
  const clear = controls.querySelector('[data-clear]');
  const status = document.querySelector('[data-result-count]');
  const more = document.querySelector('[data-load-more]');
  const pageSize = 24;
  let limit = pageSize;
  const normalize = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const storageKey = 'excfirm-review07-photo-v4';
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (saved) {
      query.value = typeof saved.q === 'string' ? saved.q : '';
      if (Array.from(category.options).some(o => o.value === saved.use)) category.value = saved.use;
      limit = Number.isFinite(saved.limit) ? Math.max(pageSize, saved.limit) : pageSize;
    }
  } catch (_) { /* The archive works even when browser storage is unavailable. */ }
  const matches = card => {
    const words = normalize(query.value).split(/\s+/).filter(Boolean);
    const haystack = normalize(card.dataset.search || card.textContent);
    return (!category.value || card.dataset.category === category.value) && words.every(word => haystack.includes(word));
  };
  function render(revealHash = false) {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = cards.find(card => card.id === id);
    if (revealHash && target && !matches(target)) { query.value = ''; category.value = ''; }
    const filtered = cards.filter(matches);
    if (revealHash && target) limit = Math.max(limit, filtered.indexOf(target) + 1);
    let shown = 0;
    cards.forEach(card => {
      const visible = matches(card) && shown < limit;
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    status.textContent = filtered.length ? `${shown} of ${filtered.length} projects shown` : 'No matching projects. Try another name or use.';
    more.hidden = filtered.length === 0;
    more.disabled = shown >= filtered.length;
    more.textContent = shown < filtered.length ? `Show ${Math.min(pageSize, filtered.length - shown)} more projects` : 'All matching projects shown';
    clear.hidden = !query.value && !category.value;
    try { sessionStorage.setItem(storageKey, JSON.stringify({q:query.value,use:category.value,limit})); } catch (_) {}
    if (revealHash && target && !target.hidden) target.scrollIntoView({block:'start'});
  }
  controls.hidden = false;
  more.hidden = false;
  query.addEventListener('input', () => { limit = pageSize; render(); });
  category.addEventListener('change', () => { limit = pageSize; render(); });
  clear.addEventListener('click', () => { query.value='';category.value='';limit=pageSize;render();query.focus(); });
  more.addEventListener('click', event => {
    const previouslyShown = cards.filter(card => !card.hidden).length;
    limit += pageSize;
    render();
    // Keyboard users continue at the first newly revealed project, not the footer.
    if (event.detail === 0) {
      const firstNew = cards.filter(card => !card.hidden)[previouslyShown];
      if (firstNew) {
        firstNew.focus({preventScroll:true});
        firstNew.scrollIntoView({block:'nearest'});
      }
    }
  });
  window.addEventListener('hashchange', () => render(true));
  window.addEventListener('pageshow', () => render(true));
  render(true);
})();
