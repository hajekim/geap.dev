(function () {
  'use strict';

  const cfg = globalThis.WORKSHOP_CONFIG;
  if (!cfg) {
    console.error('WORKSHOP_CONFIG is missing.');
    return;
  }

  const enabledTracks = cfg.tracks.filter((t) => t.enabled);
  const enabledTrackMap = new Map(enabledTracks.map((t) => [t.id, t]));
  const allTrackMap = new Map(cfg.tracks.map((t) => [t.id, t]));

  const basePath = location.pathname.replace(/\/index\.html$/, '/');
  const storagePrefix = `${cfg.workshopId}:${basePath}`;
  const searchNamespace = `${storagePrefix}:${enabledTracks.map((t) => t.id).join(',')}:${cfg.showInstructorGuide ? '1' : '0'}`;

  let zoomInstance = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyBrandTokens() {
    const root = document.documentElement;
    if (cfg.brand.accent) root.style.setProperty('--accent', cfg.brand.accent);
    if (cfg.brand.accentDark) root.style.setProperty('--accent-dark', cfg.brand.accentDark);
    if (cfg.brand.accentSoft) root.style.setProperty('--brand-accent-soft', cfg.brand.accentSoft);
    if (cfg.brand.accentBorder) root.style.setProperty('--brand-accent-border', cfg.brand.accentBorder);

    const badgeEl = document.getElementById('brand-badge');
    const titleEl = document.getElementById('brand-title');
    if (badgeEl) badgeEl.textContent = cfg.brand.badgeText || 'ENTERPRISE AI WORKSHOP';
    if (titleEl) titleEl.textContent = `${cfg.brand.orgName} · ${cfg.brand.portalTitle}`;
    document.title = `${cfg.brand.orgName} · ${cfg.brand.portalTitle}`;
  }

  function buildSidebarMarkdown() {
    const lines = ['- [홈](README.md)'];
    for (const t of enabledTracks) {
      lines.push(`- [${t.label}](${t.file})`);
    }
    if (cfg.showInstructorGuide) {
      lines.push('- [운영자 가이드](INSTRUCTOR_GUIDE.md)');
    }
    return lines.join('\n') + '\n';
  }

  function getRouteTrackId(routePath) {
    const clean = (routePath || '').replace(/^\/+/, '').replace(/\.md$/, '');
    if (!clean || clean === 'README') return null;
    return clean;
  }

  function isBlockedRouteId(routeId) {
    if (!routeId) return false;
    if (routeId === 'INSTRUCTOR_GUIDE' && !cfg.showInstructorGuide) return true;
    return allTrackMap.has(routeId) && !enabledTrackMap.has(routeId);
  }

  function parseLeadingPromptChips(rawText) {
    let remaining = rawText.replace(/^\n+|\n+$/g, '');
    const chips = [];
    const tokenRe = /^(?:(\{\{var:([^}]+)\}\})|((?:\/|@)[^\s]+))(?:\s+|$)/;

    while (true) {
      const m = remaining.match(tokenRe);
      if (!m) break;
      if (m[1]) {
        chips.push({ label: m[2].trim(), hint: '+ Variables' });
      } else {
        let token = m[3];
        if (token.startsWith('@') && token.endsWith(':')) {
          token = token.slice(0, -1);
        }
        const hint = token.startsWith('/') ? 'Tab ⇥' : '@ 선택';
        chips.push({ label: token, hint });
      }
      remaining = remaining.slice(m[0].length);
    }

    return { chips, body: remaining.trim() || rawText.trim() };
  }

  function renderPromptCard(rawCode) {
    const { chips, body } = parseLeadingPromptChips(rawCode);
    const hasChips = chips.length > 0;
    const btnLabel = hasChips ? '뒷문장만 복사' : '프롬프트 복사';
    const chipsHtml = hasChips
      ? `<div class="prompt-chips-row" aria-label="입력 칩 안내">${chips
          .map(
            (c) =>
              `<span class="prompt-chip" data-chip="${escapeHtml(c.label)}" data-hint="${escapeHtml(c.hint)}"></span>`
          )
          .join('')}</div>`
      : '';

    return [
      '<div class="prompt-card">',
      '<div class="prompt-card-header">',
      '<span class="prompt-card-label">실습 프롬프트</span>',
      `<button type="button" class="prompt-copy-btn" data-copy-text="${escapeHtml(body)}">${btnLabel}</button>`,
      '</div>',
      chipsHtml,
      `<pre class="prompt-pre"><code class="prompt-body">${escapeHtml(body)}</code></pre>`,
      '</div>',
    ].join('');
  }

  function showToast(message) {
    const el = document.getElementById('portal-toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.hidden = true;
    }, 2000);
  }

  function fallbackExecCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  async function copyTextWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        return fallbackExecCopy(text);
      }
    }
    return fallbackExecCopy(text);
  }

  function getProgressState() {
    try {
      return JSON.parse(localStorage.getItem(`${storagePrefix}:progress`) || '{}');
    } catch (err) {
      console.debug('Progress storage read failed:', err);
      return {};
    }
  }

  function saveProgressState(state) {
    try {
      localStorage.setItem(`${storagePrefix}:progress`, JSON.stringify(state));
    } catch (err) {
      console.debug('Progress storage unavailable:', err);
    }
  }

  function updateProgressUI(activeTrack) {
    const state = getProgressState();
    const totalEnabled = enabledTracks.reduce((acc, t) => acc + (t.checkpoints || 0), 0);
    let totalDone = 0;
    for (const t of enabledTracks) {
      const doneForTrack = Object.keys(state).filter(
        (k) => k.startsWith(`${t.id}::`) && state[k] === true
      ).length;
      totalDone += Math.min(doneForTrack, t.checkpoints || doneForTrack);
    }

    let box = document.getElementById('sidebar-progress-card');
    const sidebarNav = document.querySelector('.sidebar-nav');
    if (sidebarNav && !box) {
      box = document.createElement('div');
      box.id = 'sidebar-progress-card';
      box.className = 'sidebar-progress-card';
      sidebarNav.parentNode.insertBefore(box, sidebarNav);
    }

    const topPill = document.getElementById('topbar-progress-pill');
    const topText = document.getElementById('topbar-progress-text');

    if (activeTrack) {
      const trackTotal = activeTrack.checkpoints || 0;
      const trackDone = Object.keys(state).filter(
        (k) => k.startsWith(`${activeTrack.id}::`) && state[k] === true
      ).length;
      const trackPct = trackTotal > 0 ? Math.min(100, Math.round((trackDone / trackTotal) * 100)) : 0;
      const totalPct = totalEnabled > 0 ? Math.min(100, Math.round((totalDone / totalEnabled) * 100)) : 0;

      if (box) {
        box.innerHTML = [
          `<div class="sidebar-progress-row"><span>${escapeHtml(activeTrack.short)} 진도</span><strong>${trackDone} / ${trackTotal} (${trackPct}%)</strong></div>`,
          `<div class="sidebar-progress-bar"><div class="sidebar-progress-fill" style="width:${trackPct}%"></div></div>`,
          `<div class="sidebar-progress-sub"><span>전체 활성 트랙</span><span>${totalDone} / ${totalEnabled} (${totalPct}%)</span></div>`,
        ].join('');
      }
      if (topPill && topText) {
        topPill.hidden = false;
        topText.textContent = `${activeTrack.short} ${trackDone}/${trackTotal} (${trackPct}%)`;
      }
    } else {
      const totalPct = totalEnabled > 0 ? Math.min(100, Math.round((totalDone / totalEnabled) * 100)) : 0;
      if (box) {
        box.innerHTML = [
          `<div class="sidebar-progress-row"><span>전체 워크샵 진도</span><strong>${totalDone} / ${totalEnabled} (${totalPct}%)</strong></div>`,
          `<div class="sidebar-progress-bar"><div class="sidebar-progress-fill" style="width:${totalPct}%"></div></div>`,
          `<div class="sidebar-progress-sub"><span>활성 트랙 ${enabledTracks.length}개</span><span>체크박스로 기록</span></div>`,
        ].join('');
      }
      if (topPill) topPill.hidden = true;
    }

    if (activeTrack) {
      document.querySelectorAll('.app-sub-sidebar a').forEach((a) => {
        const href = a.getAttribute('href') || '';
        const idMatch = href.match(/id=([^&]+)/);
        if (!idMatch) return;
        const key = `${activeTrack.id}::${decodeURIComponent(idMatch[1])}`;
        a.classList.toggle('cp-done', Boolean(state[key]));
      });
    }
  }

  function mountLandingDynamicBlocks() {
    document.querySelectorAll('[data-requires-track]').forEach((el) => {
      const requiredId = el.getAttribute('data-requires-track');
      el.hidden = !enabledTrackMap.has(requiredId);
    });

    const agendasMount = document.querySelector('[data-workshop-agendas]');
    if (agendasMount) {
      const validAgendas = (cfg.agendas || []).filter(
        (ag) =>
          Array.isArray(ag.trackIds) &&
          ag.trackIds.length > 0 &&
          ag.trackIds.every((id) => enabledTrackMap.has(id))
      );

      if (validAgendas.length === 0) {
        agendasMount.innerHTML =
          '<div class="empty-state-box">현재 활성화된 트랙 조합에 맞는 표준 시간표 프리셋이 없습니다. 아래 활성 트랙 목록에서 필요한 과정을 선택해 진행하세요.</div>';
      } else {
        agendasMount.innerHTML = `<div class="workshop-grid">${validAgendas
          .map((ag) => {
            const pills = ag.trackIds
              .map((id) => enabledTrackMap.get(id).short)
              .join(' + ');
            return [
              '<div class="workshop-card">',
              `<div class="workshop-card-head"><span class="track-pill">${escapeHtml(pills)}</span><span class="track-meta">${escapeHtml(ag.duration)}</span></div>`,
              `<div class="workshop-card-title">${escapeHtml(ag.name)}</div>`,
              `<div class="workshop-card-desc">${escapeHtml(ag.description)}</div>`,
              '</div>',
            ].join('');
          })
          .join('')}</div>`;
      }
    }

    const tracksMount = document.querySelector('[data-workshop-tracks]');
    if (tracksMount) {
      if (enabledTracks.length === 0) {
        tracksMount.innerHTML =
          '<div class="empty-state-box">활성화된 실습 트랙이 없습니다. workshop.config.js에서 트랙을 활성화하세요.</div>';
      } else {
        tracksMount.innerHTML = `<div class="workshop-grid">${enabledTracks
          .map(
            (t) => [
              `<a class="workshop-card" href="#/${escapeHtml(t.id)}">`,
              `<div class="workshop-card-head"><span class="track-pill">${escapeHtml(t.short)} · ${escapeHtml(t.duration)}</span><span class="track-meta">${escapeHtml(t.audience)}</span></div>`,
              `<div class="workshop-card-title">${escapeHtml(t.label)}</div>`,
              `<div class="workshop-card-desc">${escapeHtml(t.summary)}</div>`,
              '</a>',
            ].join('')
          )
          .join('')}</div>`;
      }
    }

    document.querySelectorAll('[data-workshop-org]').forEach((el) => {
      el.textContent = cfg.brand.orgName;
    });
  }

  function enhanceCodeAndPromptBlocks() {
    document.querySelectorAll('.prompt-copy-btn').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.dataset.origLabel = btn.textContent;
      btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy-text') || '';
        const orig = btn.dataset.origLabel || '프롬프트 복사';
        const ok = await copyTextWithFallback(text);
        clearTimeout(btn._resetTimer);
        btn.classList.remove('copied', 'copy-failed');
        if (ok) {
          btn.classList.add('copied');
          btn.textContent = '복사됨';
          showToast('클립보드에 복사했습니다.');
        } else {
          btn.classList.add('copy-failed');
          btn.textContent = '복사 실패';
          showToast('자동 복사에 실패했습니다. 텍스트를 직접 선택해 복사하세요.');
        }
        btn._resetTimer = setTimeout(() => {
          btn.classList.remove('copied', 'copy-failed');
          btn.textContent = orig;
        }, 1600);
      });
    });

    document.querySelectorAll('.markdown-section pre[data-lang]').forEach((pre) => {
      if (pre.closest('.code-block-shell')) return;
      const code = pre.querySelector('code');
      if (!code) return;
      const shell = document.createElement('div');
      shell.className = 'code-block-shell';
      pre.parentNode.insertBefore(shell, pre);
      shell.appendChild(pre);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy-btn';
      btn.textContent = '복사';
      btn.dataset.origLabel = '복사';
      btn.addEventListener('click', async () => {
        const ok = await copyTextWithFallback(code.textContent || '');
        clearTimeout(btn._resetTimer);
        btn.classList.remove('copied', 'copy-failed');
        btn.classList.add(ok ? 'copied' : 'copy-failed');
        btn.textContent = ok ? '복사됨' : '복사 실패';
        btn._resetTimer = setTimeout(() => {
          btn.classList.remove('copied', 'copy-failed');
          btn.textContent = btn.dataset.origLabel;
        }, 1500);
      });
      shell.appendChild(btn);
    });
  }

  function getZoomOverlayColor() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(17, 24, 39, 0.86)';
  }

  function enhanceScreenshots() {
    const imgs = document.querySelectorAll('.markdown-section img');
    imgs.forEach((img) => {
      if (img.closest('.screenshot-figure')) return;
      img.setAttribute('loading', 'lazy');
      const alt = img.getAttribute('alt') || '';
      const fig = document.createElement('figure');
      fig.className = 'screenshot-figure';
      const frame = document.createElement('div');
      frame.className = 'screenshot-frame';

      const parent = img.parentNode;
      parent.insertBefore(fig, img);
      frame.appendChild(img);
      fig.appendChild(frame);

      const cap = document.createElement('figcaption');
      cap.className = 'screenshot-caption';
      cap.innerHTML = `<span>${escapeHtml(alt || '화면 예시')}</span><span class="screenshot-zoom-hint">클릭하여 확대</span>`;
      fig.appendChild(cap);
    });

    if (typeof window.mediumZoom === 'function') {
      if (!zoomInstance) {
        zoomInstance = window.mediumZoom({
          margin: 24,
          background: getZoomOverlayColor(),
        });
      } else {
        zoomInstance.detach();
        zoomInstance.update({ background: getZoomOverlayColor() });
      }
      zoomInstance.attach('.screenshot-frame img');
    }
  }

  function injectCheckpoints(activeTrack) {
    if (!activeTrack) return;
    const selector = activeTrack.checkpointSelector || 'h2';
    const headings = Array.from(document.querySelectorAll(`.markdown-section ${selector}`));
    const state = getProgressState();

    headings.forEach((heading, idx) => {
      const slug = heading.id || `step-${idx + 1}`;
      const key = `${activeTrack.id}::${slug}`;

      let cursor = heading.nextElementSibling;
      let insertBefore = null;
      while (cursor) {
        const tag = cursor.tagName.toLowerCase();
        if (tag === selector || (selector === 'h3' && tag === 'h2')) {
          insertBefore = cursor;
          break;
        }
        cursor = cursor.nextElementSibling;
      }

      const label = document.createElement('label');
      label.className = 'verify-card' + (state[key] ? ' done' : '');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state[key]);
      cb.setAttribute('data-checkpoint-key', key);

      const span = document.createElement('span');
      span.className = 'verify-card-text';
      span.textContent = `${heading.textContent.trim()} 완료 체크`;

      cb.addEventListener('change', () => {
        const cur = getProgressState();
        cur[key] = cb.checked;
        saveProgressState(cur);
        label.classList.toggle('done', cb.checked);
        updateProgressUI(activeTrack);
      });

      label.appendChild(cb);
      label.appendChild(span);

      if (insertBefore) {
        heading.parentNode.insertBefore(label, insertBefore);
      } else {
        heading.parentNode.appendChild(label);
      }
    });
  }

  async function renderMermaidDiagrams() {
    if (!window.mermaid) return;
    const nodes = Array.from(document.querySelectorAll('.mermaid[data-mermaid-src]'));
    if (nodes.length === 0) return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: isDark ? 'dark' : 'neutral',
      fontFamily: 'Noto Sans KR, Noto Sans CJK KR, sans-serif',
    });

    for (const node of nodes) {
      node.removeAttribute('data-processed');
      node.textContent = node.getAttribute('data-mermaid-src') || '';
    }

    try {
      await window.mermaid.run({ nodes });
    } catch (err) {
      console.error('Mermaid render failed:', err);
    }
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    const lbl = document.getElementById('theme-toggle-label');
    if (lbl) lbl.textContent = isDark ? '라이트' : '다크';
    try {
      localStorage.setItem(`${storagePrefix}:theme`, isDark ? 'dark' : 'light');
    } catch (err) {
      console.debug('Theme storage unavailable:', err);
    }
    if (zoomInstance) {
      zoomInstance.update({ background: getZoomOverlayColor() });
    }
    renderMermaidDiagrams();
  }

  function initChromeControls() {
    let savedTheme = 'light';
    try {
      savedTheme = localStorage.getItem(`${storagePrefix}:theme`) || 'light';
    } catch (_) {
      savedTheme = 'light';
    }
    applyTheme(savedTheme);

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
      });
    }

    const menuBtn = document.getElementById('mobile-menu-btn');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    const setDrawer = (open) => {
      document.body.classList.toggle('drawer-open', open);
      if (backdrop) backdrop.hidden = !open;
      if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        setDrawer(!document.body.classList.contains('drawer-open'));
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', () => setDrawer(false));
    }
    document.addEventListener('click', (e) => {
      if (document.body.classList.contains('drawer-open') && e.target.closest('.sidebar-nav a')) {
        setDrawer(false);
      }
    });

    const progressBar = document.getElementById('reading-progress');
    const backBtn = document.getElementById('back-to-top');
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const ratio = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      if (progressBar) progressBar.style.width = `${ratio.toFixed(1)}%`;
      if (backBtn) backBtn.classList.toggle('visible', window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // Intercept _sidebar.md and disabled track/guide .md requests so staged and local builds
  // behave identically without triggering 404 before hook.beforeEach runs.
  (function installPortalXhrInterceptor() {
    const OrigOpen = XMLHttpRequest.prototype.open;
    const OrigSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (method, url) {
      this.__syntheticResponse = null;
      if (typeof url === 'string') {
        if (/(?:^|\/)_sidebar\.md(?:\?.*)?$/.test(url)) {
          this.__syntheticResponse = buildSidebarMarkdown();
        } else {
          const mdMatch = url.match(/(?:^|\/)([^/?#]+)\.md(?:\?.*)?$/);
          if (mdMatch && isBlockedRouteId(mdMatch[1])) {
            this.__syntheticResponse = '<!-- disabled-route -->';
          }
        }
      }
      return OrigOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function () {
      if (this.__syntheticResponse !== null) {
        const body = this.__syntheticResponse;
        Object.defineProperty(this, 'readyState', { value: 4, configurable: true });
        Object.defineProperty(this, 'status', { value: 200, configurable: true });
        Object.defineProperty(this, 'statusText', { value: 'OK', configurable: true });
        Object.defineProperty(this, 'responseText', { value: body, configurable: true });
        Object.defineProperty(this, 'response', { value: body, configurable: true });
        queueMicrotask(() => {
          this.dispatchEvent(new Event('readystatechange'));
          this.dispatchEvent(new ProgressEvent('load'));
        });
        return;
      }
      return OrigSend.apply(this, arguments);
    };
  })();

  const searchPaths = ['/'].concat(enabledTracks.map((t) => `/${t.id}`));
  if (cfg.showInstructorGuide) {
    searchPaths.push('/INSTRUCTOR_GUIDE');
  }

  window.$docsify = {
    name: '',
    loadSidebar: true,
    subMaxLevel: 3,
    auto2top: true,
    relativePath: false,
    themeable: {
      readyTransition: false,
      responsiveTables: false,
    },
    search: {
      paths: searchPaths,
      namespace: searchNamespace,
      placeholder: '실습 키워드 검색...',
      noData: '일치하는 항목이 없습니다.',
      depth: 3,
      maxAge: 300000,
    },
    pagination: {
      previousText: '이전 트랙',
      nextText: '다음 트랙',
      crossChapter: true,
      crossChapterText: true,
    },
    'flexible-alerts': {
      style: 'flat',
    },
    markdown: {
      renderer: {
        code: function (code, lang) {
          const normalized = (lang || '').trim().toLowerCase();
          if (normalized === 'mermaid') {
            return `<div class="mermaid" data-mermaid-src="${escapeHtml(code)}">${escapeHtml(code)}</div>`;
          }
          if (normalized === 'prompt') {
            return renderPromptCard(code);
          }
          return this.origin.code.apply(this, arguments);
        },
      },
    },
    plugins: [
      function portalPlugin(hook, vm) {
        hook.init(() => {
          applyBrandTokens();
          initChromeControls();
        });

        hook.beforeEach((content) => {
          const routeId = getRouteTrackId(vm.route.path);
          if (isBlockedRouteId(routeId)) {
            const title =
              routeId === 'INSTRUCTOR_GUIDE'
                ? '운영자 가이드'
                : allTrackMap.get(routeId).label;
            const message =
              routeId === 'INSTRUCTOR_GUIDE'
                ? '참가자 화면에서는 운영자 가이드를 노출하지 않습니다.'
                : '이번 워크샵 과정에서는 진행하지 않는 트랙입니다.';
            return [
              '<div class="disabled-track-notice">',
              `<h2>${escapeHtml(title)}</h2>`,
              `<p>${escapeHtml(message)}</p>`,
              '<p><a class="download-btn" href="#/">워크샵 홈으로 돌아가기</a></p>',
              '</div>',
            ].join('\n');
          }
          return content;
        });

        hook.doneEach(() => {
          const routeId = getRouteTrackId(vm.route.path);
          const activeTrack = routeId ? enabledTrackMap.get(routeId) || null : null;

          if (activeTrack) {
            document.title = `${activeTrack.label} · ${cfg.brand.orgName}`;
          } else {
            document.title = `${cfg.brand.orgName} · ${cfg.brand.portalTitle}`;
          }

          mountLandingDynamicBlocks();
          enhanceCodeAndPromptBlocks();
          enhanceScreenshots();
          injectCheckpoints(activeTrack);
          updateProgressUI(activeTrack);
          renderMermaidDiagrams();
        });
      },
    ],
  };
})();
