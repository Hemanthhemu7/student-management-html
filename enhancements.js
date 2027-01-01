/* Student Management Web App v2.0 — Class Analytics, Grades, Print & Dark Mode */
(function () {
  'use strict';

  function findStudents() {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (!k || k.startsWith('sm_v2_')) continue;
      try {
        const v = JSON.parse(localStorage.getItem(k));
        if (Array.isArray(v) && v.some((x) => x && typeof x === 'object' && ('marks' in x || 'score' in x || 'name' in x))) {
          return v;
        }
      } catch {}
    }
    return [];
  }

  function gradeOf(m) {
    if (m >= 90) return 'A+';
    if (m >= 80) return 'A';
    if (m >= 70) return 'B';
    if (m >= 50) return 'C';
    if (m >= 40) return 'D';
    return 'F';
  }

  function renderPanel() {
    let wrap = document.getElementById('smV2Panel');
    if (!wrap) {
      wrap = document.createElement('section');
      wrap.id = 'smV2Panel';
      wrap.className = 'sm-v2-panel';
      wrap.setAttribute('aria-label', 'Class Performance Analytics');
      document.body.insertBefore(wrap, document.body.firstChild);
    }

    const list = findStudents();
    const marks = list.map((s) => Number(s.marks ?? s.score ?? 0)).filter((n) => !Number.isNaN(n));
    const avg = marks.length ? (marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(1) : '0.0';
    const max = marks.length ? Math.max(...marks) : 0;
    const passRate = marks.length ? Math.round((marks.filter((m) => m >= 40).length / marks.length) * 100) : 0;

    const dist = { 'A+': 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
    marks.forEach((m) => { dist[gradeOf(m)] += 1; });

    wrap.innerHTML = `
      <div class="sm-v2-grid">
        <div class="sm-v2-card"><small>Total Students</small><strong>${list.length}</strong></div>
        <div class="sm-v2-card"><small>Class Average</small><strong>${avg}</strong></div>
        <div class="sm-v2-card"><small>Highest Score</small><strong>${max}</strong></div>
        <div class="sm-v2-card"><small>Pass Rate</small><strong>${passRate}%</strong></div>
      </div>
      <div class="sm-v2-bars">
        <div class="sm-v2-bar-row">
          ${Object.entries(dist).map(([g, c]) => `<span class="sm-v2-pill">${g}: ${c}</span>`).join('')}
        </div>
        <div style="display:flex;gap:8px">
          <button type="button" class="sm-v2-btn" id="smPrintBtn">🖨 Print Summary</button>
          <button type="button" class="sm-v2-btn secondary" id="smThemeBtn">🌙 Dark Mode</button>
        </div>
      </div>
    `;

    wrap.querySelector('#smPrintBtn').addEventListener('click', () => window.print());
    wrap.querySelector('#smThemeBtn').addEventListener('click', () => {
      const dark = document.documentElement.classList.toggle('sm-dark');
      localStorage.setItem('sm_v2_theme', dark ? 'dark' : 'light');
    });
  }

  function boot() {
    if (localStorage.getItem('sm_v2_theme') === 'dark') document.documentElement.classList.add('sm-dark');
    renderPanel();
    document.addEventListener('click', () => setTimeout(renderPanel, 120));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
