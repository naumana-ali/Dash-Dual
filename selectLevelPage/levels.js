// Level selector, built from levelsPage/levels/registry.js.
// Level 1 is always open; each later level opens once the one before it is
// completed (saved as localStorage `level{n}Completed`). `level{n}Best` holds
// the best progress % reached.
(function () {
  'use strict';

  const levels = window.DASH_LEVELS || [];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    remove(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };
  const isCompleted = (n) => store.get('level' + n + 'Completed') === 'true';
  const best = (n) => parseInt(store.get('level' + n + 'Best') || '0', 10) || 0;

  const grid = document.getElementById('levels');
  const summary = document.getElementById('summary');

  const nodes = levels.map((entry, i) => {
    const n = i + 1;
    const a = document.createElement('a');
    a.className = 'level-node';
    a.dataset.level = String(n);
    a.href = '../levelsPage/play.html?level=' + n;
    a.innerHTML =
      '<span class="level-number"></span><span class="level-name"></span>' +
      '<span class="level-best"></span><span class="badge" aria-hidden="true"></span>';
    a.querySelector('.level-number').textContent = String(n);
    a.querySelector('.level-name').textContent = entry.name;
    a.addEventListener('click', (e) => {
      if (a.classList.contains('locked')) e.preventDefault();
    });
    grid.appendChild(a);
    return a;
  });

  function refresh() {
    let done = 0;
    nodes.forEach((node, i) => {
      const n = i + 1;
      const open = n === 1 || isCompleted(n - 1);
      const complete = isCompleted(n);
      if (complete) done++;
      node.classList.toggle('locked', !open);
      node.classList.toggle('available', open && !complete);
      node.classList.toggle('completed', complete);
      node.querySelector('.badge').textContent = complete ? '✓' : open ? '' : '🔒';
      const b = best(n);
      node.querySelector('.level-best').textContent = !complete && open && b > 0 ? 'best ' + b + '%' : '';
      node.setAttribute('aria-disabled', String(!open));
      node.setAttribute('aria-label', 'Level ' + n + ', ' + levels[i].name +
        (complete ? ', completed' : open ? '' : ', locked'));
      node.tabIndex = open ? 0 : -1;
    });
    summary.textContent = done + ' of ' + levels.length + ' levels cleared';
  }

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!confirm('Lock every level except the first and clear your progress?')) return;
    levels.forEach((_, i) => {
      store.remove('level' + (i + 1) + 'Completed');
      store.remove('level' + (i + 1) + 'Best');
    });
    refresh();
  });

  refresh();
  // Coming back with the browser's Back button can restore a cached page.
  window.addEventListener('pageshow', refresh);
})();
