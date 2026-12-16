(function () {
  const STORAGE_KEY = 'islamic_studio_state_v1';
  const baseUrl = (window.STUDIO_CONFIG && window.STUDIO_CONFIG.baseUrl) || '';

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        completed: {},
        bookmarks: [],
        positions: {},
        goals: []
      };
    } catch (e) {
      return { completed: {}, bookmarks: [], positions: {}, goals: [] };
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    renderProgressUI();
  }

  // 1. Dark / Light Theme
  const savedTheme = localStorage.getItem('studio_theme');
  if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('studio_theme', next);
    });
  }

  // 2. Study Drawer Controls
  const drawer = document.getElementById('study-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openDrawerBtn = document.getElementById('open-drawer-btn');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');

  function toggleDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', !open);
    if (backdrop) backdrop.hidden = !open;
  }
  if (openDrawerBtn) openDrawerBtn.addEventListener('click', () => toggleDrawer(true));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', () => toggleDrawer(false));
  if (backdrop) backdrop.addEventListener('click', () => toggleDrawer(false));

  // 3. Circular Progress Rings & Study Dashboard
  function setRingPercent(circleEl, pct) {
    if (!circleEl) return;
    const radius = parseFloat(circleEl.getAttribute('r'));
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (Math.min(100, Math.max(0, pct)) / 100) * circumference;
    circleEl.style.strokeDasharray = circumference;
    circleEl.style.strokeDashoffset = offset;
  }

  function renderProgressUI() {
    const state = loadState();
    const completedUrls = Object.keys(state.completed);
    const totalLessons = (window.STUDIO_CONFIG && window.STUDIO_CONFIG.totalLessons) || 1;

    // Overall ring
    setRingPercent(document.getElementById('overall-ring-fill'), (completedUrls.length / totalLessons) * 100);
    const overallLabel = document.getElementById('overall-progress-label');
    if (overallLabel) overallLabel.textContent = `${completedUrls.length} of ${totalLessons} Modules Completed`;

    // Track cards on homepage
    document.querySelectorAll('.track-card[data-track-slug]').forEach((card) => {
      const total = parseInt(card.dataset.trackTotal, 10) || 1;
      const links = card.querySelectorAll('[data-lesson-link]');
      let doneCount = 0;
      links.forEach((a) => {
        const isDone = Boolean(state.completed[a.dataset.lessonLink]);
        if (isDone) doneCount++;
        const dot = a.querySelector('.lesson-status-dot');
        if (dot) dot.classList.toggle('done', isDone);
      });
      setRingPercent(card.querySelector('.ring-fill'), (doneCount / total) * 100);
    });

    // Bookmarks list
    const bmList = document.getElementById('bookmarks-list');
    if (bmList) {
      if (!state.bookmarks.length) {
        bmList.innerHTML = '<p class="muted-small">Tap "Bookmark" on any lesson or Dalil box to save it here.</p>';
      } else {
        bmList.innerHTML = state.bookmarks.map((b, i) => `
          <div class="drawer-item">
            <a href="${b.url}">${b.title}</a>
            <button type="button" class="btn-mini" data-remove-bm="${i}">&times;</button>
          </div>
        `).join('');
        bmList.querySelectorAll('[data-remove-bm]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const st = loadState();
            st.bookmarks.splice(parseInt(btn.dataset.removeBm, 10), 1);
            saveState(st);
          });
        });
      }
    }

    // Active Goals list
    const goalsList = document.getElementById('goals-list');
    if (goalsList) {
      if (!state.goals.length) {
        goalsList.innerHTML = '<p class="muted-small">No active study goal set yet.</p>';
      } else {
        goalsList.innerHTML = state.goals.map((g, i) => {
          const daysLeft = Math.max(0, Math.ceil((new Date(g.dueDate) - new Date()) / 86400000));
          return `
            <div class="drawer-item">
              <a href="${g.url}">${g.title} <span class="muted-small">(${daysLeft}d left)</span></a>
              <button type="button" class="btn-mini" data-remove-goal="${i}">&times;</button>
            </div>
          `;
        }).join('');
        goalsList.querySelectorAll('[data-remove-goal]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const st = loadState();
            st.goals.splice(parseInt(btn.dataset.removeGoal, 10), 1);
            saveState(st);
          });
        });
      }
    }
  }

  // 4. Lesson Page Features (Completion, Bookmarks, Scroll Resume, Goals + .ics)
  const article = document.querySelector('.lesson-article[data-lesson-url]');
  if (article) {
    const lessonUrl = article.dataset.lessonUrl;
    const lessonTitle = article.dataset.lessonTitle;

    // Mark Complete
    const completeBtn = document.getElementById('mark-complete-btn');
    if (completeBtn) {
      const updateCompleteBtn = () => {
        const done = Boolean(loadState().completed[lessonUrl]);
        completeBtn.textContent = done ? 'Completed ✓ (Click to Undo)' : 'Mark Chapter Complete ✓';
      };
      updateCompleteBtn();
      completeBtn.addEventListener('click', () => {
        const st = loadState();
        if (st.completed[lessonUrl]) delete st.completed[lessonUrl];
        else st.completed[lessonUrl] = new Date().toISOString();
        saveState(st);
        updateCompleteBtn();
      });
    }

    // Bookmark Lesson
    const bmLessonBtn = document.getElementById('bookmark-lesson-btn');
    if (bmLessonBtn) {
      bmLessonBtn.addEventListener('click', () => {
        const st = loadState();
        if (!st.bookmarks.some((b) => b.url === lessonUrl)) {
          st.bookmarks.push({ title: lessonTitle, url: lessonUrl });
          saveState(st);
        }
        bmLessonBtn.textContent = 'Bookmarked ✓';
      });
    }

    // Study Goal & .ics Calendar Export
    const setGoalBtn = document.getElementById('set-goal-btn');
    const goalPanel = document.getElementById('goal-setup-panel');
    if (setGoalBtn && goalPanel) {
      setGoalBtn.addEventListener('click', () => {
        goalPanel.hidden = !goalPanel.hidden;
      });
      goalPanel.querySelectorAll('.goal-choice').forEach((btn) => {
        btn.addEventListener('click', () => {
          const days = parseInt(btn.dataset.days, 10);
          const due = new Date(Date.now() + days * 86400000);
          const st = loadState();
          st.goals = st.goals.filter((g) => g.url !== lessonUrl);
          st.goals.push({ title: lessonTitle, url: lessonUrl, dueDate: due.toISOString() });
          saveState(st);
          setGoalBtn.textContent = `Goal: ${days}d ✓`;
        });
      });
      const icsBtn = document.getElementById('download-ics-btn');
      if (icsBtn) {
        icsBtn.addEventListener('click', () => {
          const st = loadState();
          const goal = st.goals.find((g) => g.url === lessonUrl);
          const targetDate = goal ? new Date(goal.dueDate) : new Date(Date.now() + 7 * 86400000);
          const stamp = targetDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
          const ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'BEGIN:VEVENT',
            `DTSTART:${stamp}`,
            `DTEND:${stamp}`,
            `SUMMARY:Complete Study Module: ${lessonTitle}`,
            `DESCRIPTION:Continue your verified study module at ${window.location.href}`,
            'END:VEVENT',
            'END:VCALENDAR'
          ].join('\r\n');
          const blob = new Blob([ics], { type: 'text/calendar' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = 'islamic-study-reminder.ics';
          link.click();
        });
      }
    }

    // Exact Scroll Position Resume + Top Progress Bar
    const state = loadState();
    const savedScroll = state.positions[lessonUrl];
    const resumeBanner = document.getElementById('resume-banner');
    if (savedScroll && savedScroll > 350 && resumeBanner) {
      resumeBanner.hidden = false;
      document.getElementById('resume-jump-btn').addEventListener('click', () => {
        window.scrollTo({ top: savedScroll, behavior: 'smooth' });
        resumeBanner.hidden = true;
      });
      document.getElementById('resume-dismiss-btn').addEventListener('click', () => {
        resumeBanner.hidden = true;
      });
    }

    let scrollTimer;
    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      const bar = document.getElementById('reading-progress-bar');
      if (bar) bar.style.width = `${Math.min(100, pct)}%`;

      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const st = loadState();
        st.positions[lessonUrl] = window.scrollY;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
      }, 400);
    });
  }

  // 5. Smart Dalil Box Buttons (Copy Proof & Bookmark Proof)
  document.querySelectorAll('.dalil-box').forEach((box) => {
    const copyBtn = box.querySelector('.copy-dalil-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const arabic = box.querySelector('.arabic-text')?.innerText || '';
        const trans = box.querySelector('.dalil-translation')?.innerText || '';
        const source = box.querySelector('.dalil-source')?.innerText || '';
        const text = `${arabic}\n\n${trans}\n— ${source}\n(${window.location.href})`.trim();
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = 'Copied ✓';
          setTimeout(() => (copyBtn.textContent = 'Copy Proof'), 1800);
        });
      });
    }

    const bmBtn = box.querySelector('.bookmark-dalil-btn');
    if (bmBtn) {
      bmBtn.addEventListener('click', () => {
        const st = loadState();
        const url = `${window.location.pathname}#${box.dataset.dalilId}`;
        if (!st.bookmarks.some((b) => b.url === url)) {
          st.bookmarks.push({ title: `Dalil: ${bmBtn.dataset.title}`, url });
          saveState(st);
        }
        bmBtn.textContent = 'Saved ✓';
      });
    }
  });

  // 6. Self-Check Multiple Choice Cards
  document.querySelectorAll('.sc-options').forEach((group) => {
    const correctIdx = group.dataset.answer;
    const feedback = group.parentElement.querySelector('.sc-feedback');
    group.querySelectorAll('.sc-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.sc-opt').forEach((b) => {
          b.classList.toggle('correct', b.dataset.idx === correctIdx);
          if (b.dataset.idx !== correctIdx) b.classList.add('wrong');
        });
        if (feedback) feedback.hidden = false;
      });
    });
  });

  // 7. Export / Import Progress JSON Backup
  const exportBtn = document.getElementById('export-progress-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(loadState(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'my-islamic-study-progress.json';
      a.click();
    });
  }
  const importInput = document.getElementById('import-progress-input');
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && typeof parsed === 'object') {
            saveState(parsed);
            alert('Study progress restored successfully!');
          }
        } catch (err) {
          alert('Invalid backup JSON file.');
        }
      };
      reader.readAsText(file);
    });
  }

  // 8. Wikipedia-Style Glossary Hover / Tap Popover
  const popover = document.getElementById('glossary-popover');
  fetch(`${baseUrl}/glossary.json`)
    .then((r) => r.json())
    .then((glossary) => {
      document.querySelectorAll('a[href*="/glossary/"]').forEach((link) => {
        const slug = link.getAttribute('href').replace(/\/$/, '').split('/').pop().toLowerCase();
        const entry = glossary[slug];
        if (!entry) return;
        link.classList.add('glossary-term');
        const showPopover = (e) => {
          if (!popover) return;
          document.getElementById('gp-title').textContent = entry.title;
          document.getElementById('gp-summary').textContent = entry.summary;
          document.getElementById('gp-link').href = entry.url;
          const rect = link.getBoundingClientRect();
          popover.style.top = `${Math.min(window.innerHeight - 170, rect.bottom + 8)}px`;
          popover.style.left = `${Math.min(window.innerWidth - 330, Math.max(12, rect.left))}px`;
          popover.hidden = false;
        };
        link.addEventListener('mouseenter', showPopover);
        link.addEventListener('click', (e) => {
          if (popover && popover.hidden) {
            e.preventDefault();
            showPopover(e);
          }
        });
      });
      document.addEventListener('click', (e) => {
        if (popover && !popover.contains(e.target) && !e.target.classList.contains('glossary-term')) {
          popover.hidden = true;
        }
      });
    })
    .catch(() => {});

  // 9. Instant Client-Side Search
  const searchInput = document.getElementById('studio-search-input');
  const searchResults = document.getElementById('search-results');
  if (searchInput && searchResults) {
    let indexData = null;
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (q.length < 2) {
        searchResults.hidden = true;
        return;
      }
      const runSearch = (items) => {
        const matches = items.filter((item) =>
          (item.title + ' ' + item.verdict + ' ' + item.primary_dalil + ' ' + item.content)
            .toLowerCase()
            .includes(q)
        ).slice(0, 8);
        searchResults.innerHTML = matches.length
          ? matches.map((m) => `<a href="${m.url}"><strong>${m.title}</strong><br><span class="muted-small">${m.track} • ${m.primary_dalil || ''}</span></a>`).join('')
          : '<div style="padding:12px" class="muted-small">No matching lessons found yet.</div>';
        searchResults.hidden = false;
      };
      if (indexData) runSearch(indexData);
      else {
        fetch(`${baseUrl}/knowledge.json`)
          .then((r) => r.json())
          .then((data) => {
            indexData = data;
            runSearch(indexData);
          });
      }
    });
  }

  renderProgressUI();
})();
