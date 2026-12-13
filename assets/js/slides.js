(function () {
  'use strict';

  const cfg = globalThis.WORKSHOP_CONFIG;
  if (!cfg) return;

  const root = document.documentElement;
  if (cfg.brand.accent) root.style.setProperty('--brand-accent', cfg.brand.accent);
  if (cfg.brand.accentDark) root.style.setProperty('--brand-accent-dark', cfg.brand.accentDark);
  if (cfg.brand.accentSoft) root.style.setProperty('--brand-accent-soft', cfg.brand.accentSoft);
  if (cfg.brand.accentBorder) root.style.setProperty('--brand-accent-border', cfg.brand.accentBorder);

  const deckBadgeEl = document.getElementById('deck-badge');
  if (deckBadgeEl) {
    const badge = (cfg.brand.badgeText || '').trim();
    deckBadgeEl.textContent = badge;
    deckBadgeEl.hidden = !badge;
  }
  const deckTitleEl = document.getElementById('deck-title');
  if (deckTitleEl) {
    deckTitleEl.textContent = `${cfg.brand.orgName} · ${cfg.brand.portalTitle}`;
  }

  const enabledTracks = cfg.tracks.filter((t) => t.enabled);
  const activeIds = new Set(enabledTracks.map((t) => t.id));
  const trackMap = new Map(enabledTracks.map((t) => [t.id, t]));
  const allTrackMap = new Map(cfg.tracks.map((t) => [t.id, t]));

  const params = new URLSearchParams(location.search);
  const requestedTrackId = (params.get('track') || '').trim();

  function docsifySlugify(text) {
    let s = String(text || '')
      .replace(/<[^>]+>/g, '')
      .trim()
      .toLowerCase();
    s = s.replace(/[^\w\u3131-\u318e\uac00-\ud7a3\s-]/g, '');
    s = s.replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    if (s && /^\d/.test(s)) s = '_' + s;
    return s;
  }

  function stripInlineMarkdown(text) {
    return String(text || '')
      .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function appendFormattedInline(parent, rawText) {
    const cleaned = String(rawText || '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/<[^>]+>/g, '');
    const re = /(`[^`]+`|\*\*[^*]+\*\*)/g;
    let last = 0;
    let match;
    while ((match = re.exec(cleaned)) !== null) {
      if (match.index > last) {
        parent.append(document.createTextNode(cleaned.slice(last, match.index)));
      }
      const token = match[0];
      if (token.startsWith('`')) {
        const code = document.createElement('code');
        code.textContent = token.slice(1, -1);
        parent.append(code);
      } else {
        const strong = document.createElement('strong');
        strong.textContent = token.slice(2, -2);
        parent.append(strong);
      }
      last = re.lastIndex;
    }
    if (last < cleaned.length) {
      parent.append(document.createTextNode(cleaned.slice(last)));
    }
  }

  function parseLeadingPromptChips(rawText) {
    let remaining = String(rawText || '').replace(/^\n+|\n+$/g, '');
    const chips = [];
    const tokenRe = /^(?:(\{\{var:([^}]+)\}\})|((?:\/|@)[^\s]+))(?:\s+|$)/;
    while (true) {
      const m = remaining.match(tokenRe);
      if (!m) break;
      if (m[1]) {
        chips.push({ label: m[2].trim(), hint: '+ Variables' });
      } else {
        let token = m[3];
        if (token.startsWith('@') && token.endsWith(':')) token = token.slice(0, -1);
        chips.push({ label: token, hint: token.startsWith('/') ? 'Tab ⇥' : '@ 선택' });
      }
      remaining = remaining.slice(m[0].length);
    }
    return { chips, body: remaining.trim() || String(rawText || '').trim() };
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        console.debug('Clipboard API fallback:', err);
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      console.debug('Fallback copy failed:', err);
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function isSafeRelativeImg(src) {
    const clean = String(src || '').trim().split(/\s+/)[0];
    if (!clean || clean.startsWith('/') || clean.includes('..')) return false;
    return /^(?:\.\/)?img\/[A-Za-z0-9._/-]+$/.test(clean);
  }

  function parseSectionBody(lines) {
    const data = {
      lead: '',
      subheadings: [],
      bullets: [],
      callout: null,
      prompt: null,
      codeBlock: null,
      mermaid: null,
      table: null,
      images: [],
    };

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed || trimmed === '---') {
        i += 1;
        continue;
      }

      const fenceMatch = trimmed.match(/^```([A-Za-z0-9_-]*)/);
      if (fenceMatch) {
        const lang = (fenceMatch[1] || '').toLowerCase();
        const block = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          block.push(lines[i]);
          i += 1;
        }
        i += 1;
        const text = block.join('\n').trim();
        if (lang === 'prompt' && !data.prompt && text) {
          data.prompt = text;
        } else if (lang === 'mermaid' && !data.mermaid && text) {
          data.mermaid = text;
        } else if (lang !== 'prompt' && lang !== 'mermaid' && !data.codeBlock && text) {
          data.codeBlock = { lang: lang || 'text', text };
        }
        continue;
      }

      if (trimmed.startsWith('### ') || trimmed.startsWith('#### ')) {
        const headingText = stripInlineMarkdown(trimmed.replace(/^#{3,4}\s+/, ''));
        if (headingText) {
          data.subheadings.push(headingText);
        }
        i += 1;
        continue;
      }

      const imgRe = /!\[([^\]]*)\]\(([^)\n]+)\)/g;
      let imgMatch;
      let hadImg = false;
      while ((imgMatch = imgRe.exec(trimmed)) !== null) {
        hadImg = true;
        const rawSrc = imgMatch[2].trim().split(/\s+/)[0];
        if (isSafeRelativeImg(rawSrc)) {
          const normalized = rawSrc.startsWith('./') ? rawSrc : `./${rawSrc}`;
          data.images.push({ alt: imgMatch[1].trim() || '실습 화면 예시', src: normalized });
        }
      }
      if (hadImg && trimmed.replace(/!\[[^\]]*\]\([^)\n]+\)/g, '').trim() === '') {
        i += 1;
        continue;
      }

      if (trimmed.startsWith('>')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        if (!data.callout && quoteLines.length > 0) {
          let kind = 'NOTE';
          const firstMatch = quoteLines[0].match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i);
          if (firstMatch) {
            kind = firstMatch[1].toUpperCase();
            quoteLines.shift();
          }
          const text = stripInlineMarkdown(quoteLines.join(' '));
          if (text) data.callout = { kind, text };
        }
        continue;
      }

      if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          const cells = lines[i]
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => stripInlineMarkdown(c));
          rows.push(cells);
          i += 1;
        }
        if (!data.table && rows.length >= 3) {
          data.table = { headers: rows[0], rows: rows.slice(2, 8), totalRows: rows.length - 2 };
        }
        continue;
      }

      if (/^(?:[-*]|\d+\.)\s+/.test(trimmed)) {
        const item = trimmed.replace(/^(?:[-*]|\d+\.)\s+/, '');
        if (data.bullets.length < 6 && item && !item.startsWith('<')) {
          data.bullets.push(item);
        }
        i += 1;
        continue;
      }

      if (trimmed.startsWith('<')) {
        i += 1;
        continue;
      }

      if (!data.lead && !trimmed.startsWith('#')) {
        const para = stripInlineMarkdown(trimmed);
        if (para) data.lead = para;
      }
      i += 1;
    }

    return data;
  }

  function parseTrackMarkdown(markdown, track) {
    const lines = markdown.split(/\r?\n/);
    let title = track.label;
    const introLines = [];
    const h2Blocks = [];
    let currentH2 = null;
    let inFence = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('```')) {
        inFence = !inFence;
      }
      if (!inFence && line.startsWith('# ') && !line.startsWith('## ')) {
        title = stripInlineMarkdown(line.slice(2));
        continue;
      }
      if (!inFence && line.startsWith('## ') && !line.startsWith('### ')) {
        currentH2 = { heading: stripInlineMarkdown(line.slice(3)), lines: [] };
        h2Blocks.push(currentH2);
        continue;
      }
      if (currentH2) {
        currentH2.lines.push(line);
      } else {
        introLines.push(line);
      }
    }

    // Split on H3 when track uses 2 overarching Parts (e.g., track2plus.md Part A / Part B).
    let rawSections = [];
    const totalH3 = h2Blocks.reduce((acc, b) => {
      let f = false;
      let count = 0;
      for (const l of b.lines) {
        if (l.trim().startsWith('```')) f = !f;
        if (!f && l.startsWith('### ') && !l.startsWith('#### ')) count += 1;
      }
      return acc + count;
    }, 0);

    if (h2Blocks.length <= 2 && totalH3 >= 3) {
      for (const block of h2Blocks) {
        let curH3 = null;
        let f = false;
        for (const l of block.lines) {
          if (l.trim().startsWith('```')) f = !f;
          if (!f && l.startsWith('### ') && !l.startsWith('#### ')) {
            curH3 = {
              kickerPrefix: block.heading,
              heading: stripInlineMarkdown(l.slice(4)),
              lines: [],
            };
            rawSections.push(curH3);
          } else if (curH3) {
            curH3.lines.push(l);
          }
        }
      }
    } else {
      rawSections = h2Blocks.map((b) => ({
        kickerPrefix: track.short,
        heading: b.heading,
        lines: b.lines,
      }));
    }

    const introParsed = parseSectionBody(introLines);
    const sections = rawSections.map((sec) => ({
      kickerPrefix: sec.kickerPrefix,
      heading: sec.heading,
      slug: docsifySlugify(sec.heading),
      body: parseSectionBody(sec.lines),
    }));

    return {
      title,
      intro: introParsed.lead || track.summary,
      sections,
    };
  }

  function buildDeckSwitcher() {
    const nav = document.getElementById('deck-switcher');
    if (!nav) return;
    nav.replaceChildren();

    const makeTab = (label, href, isActive, titleAttr) => {
      const a = document.createElement('a');
      a.className = 'deck-tab' + (isActive ? ' active' : '');
      a.href = href;
      a.textContent = label;
      if (titleAttr) a.title = titleAttr;
      return a;
    };

    nav.append(makeTab('오프닝', './slide.html', !requestedTrackId, 'Opening Keynote'));
    enabledTracks.forEach((t) => {
      nav.append(
        makeTab(t.short, `./slide.html?track=${encodeURIComponent(t.id)}`, requestedTrackId === t.id, t.label)
      );
    });
  }

  function createCard(pillText, metaText, titleText, bodyText, actions) {
    const card = document.createElement('div');
    card.className = 'card';
    const top = document.createElement('div');
    top.className = 'card-top';
    const pill = document.createElement('span');
    pill.className = 'pill';
    pill.textContent = pillText;
    const meta = document.createElement('span');
    meta.className = 'card-meta';
    meta.textContent = metaText;
    top.append(pill, meta);
    const h3 = document.createElement('h3');
    h3.textContent = titleText;
    const p = document.createElement('p');
    p.textContent = bodyText;
    card.append(top, h3, p);

    if (Array.isArray(actions) && actions.length > 0) {
      const footer = document.createElement('div');
      footer.className = 'card-actions';
      actions.forEach((act) => {
        const link = document.createElement('a');
        link.className = act.primary ? 'card-link primary' : 'card-link';
        link.href = act.href;
        link.textContent = act.label;
        footer.append(link);
      });
      card.append(footer);
    }
    return card;
  }

  function createEmptyCard(message) {
    const card = document.createElement('div');
    card.className = 'card';
    const p = document.createElement('p');
    p.textContent = message;
    card.append(p);
    return card;
  }

  function buildPromptWidget(rawPrompt) {
    const { chips, body } = parseLeadingPromptChips(rawPrompt);
    const wrap = document.createElement('div');
    wrap.className = 'slide-prompt-card';

    const head = document.createElement('div');
    head.className = 'slide-prompt-head';
    const lbl = document.createElement('span');
    lbl.className = 'slide-prompt-label';
    lbl.textContent = '✦ 핵심 실습 프롬프트';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slide-copy-btn';
    btn.textContent = chips.length > 0 ? '본문 복사' : '복사';
    btn.addEventListener('click', async () => {
      const ok = await copyText(body);
      clearTimeout(btn._timer);
      btn.textContent = ok ? '복사됨' : '복사 실패';
      btn.classList.toggle('copied', ok);
      btn._timer = setTimeout(() => {
        btn.textContent = chips.length > 0 ? '본문 복사' : '복사';
        btn.classList.remove('copied');
      }, 1500);
    });
    head.append(lbl, btn);
    wrap.append(head);

    if (chips.length > 0) {
      const chipRow = document.createElement('div');
      chipRow.className = 'slide-chip-row';
      chips.forEach((c) => {
        const chip = document.createElement('span');
        chip.className = 'slide-chip';
        chip.textContent = `${c.label} (${c.hint})`;
        chipRow.append(chip);
      });
      wrap.append(chipRow);
    }

    const pre = document.createElement('pre');
    pre.className = 'slide-prompt-body';
    pre.textContent = body.length > 360 ? `${body.slice(0, 357)}...` : body;
    wrap.append(pre);
    return wrap;
  }

  function buildVisualStage(body) {
    const stage = document.createElement('div');
    stage.className = 'slide-visual-stage';

    if (body.mermaid) {
      const box = document.createElement('div');
      box.className = 'slide-mermaid-box';
      const title = document.createElement('div');
      title.className = 'visual-caption-bar';
      title.textContent = '아키텍처 / 워크플로우 흐름';
      const mNode = document.createElement('div');
      mNode.className = 'mermaid';
      mNode.setAttribute('data-mermaid-src', body.mermaid);
      mNode.textContent = body.mermaid;
      box.append(title, mNode);
      stage.append(box);
      return stage;
    }

    if (body.images.length > 0) {
      let currentIdx = 0;
      const frame = document.createElement('div');
      frame.className = 'slide-image-frame';

      const img = document.createElement('img');
      img.loading = 'lazy';
      img.src = body.images[0].src;
      img.alt = body.images[0].alt;
      frame.append(img);

      const bar = document.createElement('div');
      bar.className = 'visual-caption-bar';
      const cap = document.createElement('span');
      cap.textContent = body.images[0].alt;
      bar.append(cap);

      if (body.images.length > 1) {
        const nav = document.createElement('div');
        nav.className = 'gallery-controls';
        const prev = document.createElement('button');
        prev.type = 'button';
        prev.className = 'gallery-btn';
        prev.textContent = '‹';
        prev.setAttribute('aria-label', '이전 화면');
        const idxLbl = document.createElement('span');
        idxLbl.className = 'gallery-counter';
        idxLbl.textContent = `1 / ${body.images.length}`;
        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'gallery-btn';
        next.textContent = '›';
        next.setAttribute('aria-label', '다음 화면');

        const update = (nextIdx) => {
          currentIdx = (nextIdx + body.images.length) % body.images.length;
          img.src = body.images[currentIdx].src;
          img.alt = body.images[currentIdx].alt;
          cap.textContent = body.images[currentIdx].alt;
          idxLbl.textContent = `${currentIdx + 1} / ${body.images.length}`;
        };
        prev.addEventListener('click', () => update(currentIdx - 1));
        next.addEventListener('click', () => update(currentIdx + 1));
        nav.append(prev, idxLbl, next);
        bar.append(nav);
      }

      stage.append(frame, bar);
      return stage;
    }

    return null;
  }

  function buildTableWidget(table) {
    const wrap = document.createElement('div');
    wrap.className = 'slide-table-wrap';
    const tbl = document.createElement('table');
    tbl.className = 'slide-table';

    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    table.headers.forEach((h) => {
      const th = document.createElement('th');
      th.textContent = h;
      htr.append(th);
    });
    thead.append(htr);
    tbl.append(thead);

    const tbody = document.createElement('tbody');
    table.rows.forEach((row) => {
      const tr = document.createElement('tr');
      row.forEach((cell) => {
        const td = document.createElement('td');
        td.textContent = cell;
        tr.append(td);
      });
      tbody.append(tr);
    });
    tbl.append(tbody);
    wrap.append(tbl);

    if (table.totalRows > table.rows.length) {
      const note = document.createElement('div');
      note.className = 'slide-table-more';
      note.textContent = `전체 ${table.totalRows}개 항목 중 핵심 ${table.rows.length}개 표시 (상세 내용은 실습 가이드 참고)`;
      wrap.append(note);
    }
    return wrap;
  }

  function renderTrackSlides(mainEl, track, parsed) {
    mainEl.replaceChildren();
    const totalSlides = parsed.sections.length + 2;

    // Slide 1: Track Cover
    const cover = document.createElement('section');
    cover.className = 'slide';
    const coverKicker = document.createElement('div');
    coverKicker.className = 'slide-kicker';
    coverKicker.textContent = `${track.short} · ${track.duration} · ${track.audience}`;
    const h1 = document.createElement('h1');
    h1.textContent = parsed.title;
    const intro = document.createElement('p');
    intro.className = 'lead';
    intro.textContent = parsed.intro;

    const agendaWrap = document.createElement('div');
    agendaWrap.className = 'slide-agenda-pills';
    parsed.sections.forEach((sec, idx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'agenda-jump-pill';
      chip.textContent = /^(?:\d|[A-Z]\.\d)/.test(sec.heading) ? sec.heading : `${idx + 1}. ${sec.heading}`;
      chip.addEventListener('click', () => {
        const target = mainEl.querySelectorAll('.slide')[idx + 1];
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
      agendaWrap.append(chip);
    });

    const ctaRow = document.createElement('div');
    ctaRow.className = 'cta-row';
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn btn-primary';
    startBtn.textContent = '첫 번째 섹션 보기 ↓';
    startBtn.addEventListener('click', () => {
      const next = mainEl.querySelectorAll('.slide')[1];
      if (next) next.scrollIntoView({ behavior: 'smooth' });
    });
    const portalLink = document.createElement('a');
    portalLink.className = 'btn';
    portalLink.href = `./index.html#/${encodeURIComponent(track.id)}`;
    portalLink.textContent = '이 트랙 실습 가이드 열기';
    ctaRow.append(startBtn, portalLink);

    cover.append(coverKicker, h1, intro, agendaWrap, ctaRow);
    mainEl.append(cover);

    // Section slides
    parsed.sections.forEach((sec, idx) => {
      const slide = document.createElement('section');
      slide.className = 'slide track-section-slide';

      const header = document.createElement('div');
      header.className = 'section-slide-header';
      const kicker = document.createElement('div');
      kicker.className = 'slide-kicker';
      kicker.textContent = `${sec.kickerPrefix} · Section ${idx + 1} / ${parsed.sections.length}`;
      const h2 = document.createElement('h2');
      h2.textContent = sec.heading;
      header.append(kicker, h2);
      if (sec.body.lead) {
        const lead = document.createElement('p');
        lead.className = 'section-lead';
        lead.textContent = sec.body.lead;
        header.append(lead);
      }
      slide.append(header);

      const visual = buildVisualStage(sec.body);
      const layout = document.createElement('div');
      layout.className = visual ? 'slide-split' : 'slide-single';

      const left = document.createElement('div');
      left.className = 'slide-col-main';

      if (sec.body.subheadings.length > 0) {
        const stepBox = document.createElement('div');
        stepBox.className = 'slide-steps-grid';
        sec.body.subheadings.slice(0, 6).forEach((sub, sIdx) => {
          const item = document.createElement('div');
          item.className = 'slide-step-chip';
          const num = document.createElement('span');
          num.className = 'step-num';
          num.textContent = String(sIdx + 1);
          const txt = document.createElement('span');
          txt.textContent = sub.replace(/^\d+[.)]\s+/, '');
          item.append(num, txt);
          stepBox.append(item);
        });
        left.append(stepBox);
      } else if (sec.body.bullets.length > 0) {
        const ul = document.createElement('ul');
        ul.className = 'slide-bullet-list';
        sec.body.bullets.slice(0, 5).forEach((b) => {
          const li = document.createElement('li');
          appendFormattedInline(li, b);
          ul.append(li);
        });
        left.append(ul);
      }

      if (sec.body.prompt) {
        left.append(buildPromptWidget(sec.body.prompt));
      } else if (sec.body.table) {
        left.append(buildTableWidget(sec.body.table));
      } else if (sec.body.codeBlock) {
        const codeCard = document.createElement('div');
        codeCard.className = 'slide-code-card';
        const codeHead = document.createElement('div');
        codeHead.className = 'slide-prompt-head';
        const codeLbl = document.createElement('span');
        codeLbl.className = 'slide-prompt-label';
        codeLbl.textContent = `코드 예시 (${sec.body.codeBlock.lang})`;
        codeHead.append(codeLbl);
        const pre = document.createElement('pre');
        pre.className = 'slide-code-body';
        const rawCode = sec.body.codeBlock.text;
        pre.textContent = rawCode.length > 420 ? `${rawCode.slice(0, 417)}...` : rawCode;
        codeCard.append(codeHead, pre);
        left.append(codeCard);
      }

      if (sec.body.callout) {
        const callout = document.createElement('div');
        callout.className = `slide-callout kind-${sec.body.callout.kind.toLowerCase()}`;
        const tag = document.createElement('strong');
        tag.textContent = `${sec.body.callout.kind}: `;
        callout.append(tag, document.createTextNode(sec.body.callout.text));
        left.append(callout);
      }

      layout.append(left);
      if (visual) {
        layout.append(visual);
      }
      slide.append(layout);

      const foot = document.createElement('div');
      foot.className = 'section-slide-footer';
      const deepLink = document.createElement('a');
      deepLink.className = 'section-deep-link';
      deepLink.href = `./index.html#/${encodeURIComponent(track.id)}?id=${encodeURIComponent(sec.slug)}`;
      deepLink.textContent = '이 섹션 실습 가이드에서 전체 단계 보기 →';
      foot.append(deepLink);
      slide.append(foot);

      mainEl.append(slide);
    });

    // Final Slide: Hands-on Transition
    const closing = document.createElement('section');
    closing.className = 'slide';
    const closeKicker = document.createElement('div');
    closeKicker.className = 'slide-kicker';
    closeKicker.textContent = `Ready for Hands-on · ${totalSlides} / ${totalSlides}`;
    const closeH2 = document.createElement('h2');
    closeH2.textContent = `${track.label} 실습을 시작합니다`;
    const closeLead = document.createElement('p');
    closeLead.className = 'lead';
    closeLead.textContent = '아래 버튼을 누르면 이 트랙의 상세 실습 포털로 이동합니다. 프롬프트 복사 버튼과 단계별 가이드를 따라 진행하세요.';
    const closeRow = document.createElement('div');
    closeRow.className = 'cta-row';

    const openTrackBtn = document.createElement('a');
    openTrackBtn.className = 'btn btn-primary';
    openTrackBtn.href = `./index.html#/${encodeURIComponent(track.id)}`;
    openTrackBtn.textContent = `${track.short} 실습 가이드 열기`;
    closeRow.append(openTrackBtn);

    const curTrackIdx = enabledTracks.findIndex((t) => t.id === track.id);
    if (curTrackIdx >= 0 && curTrackIdx + 1 < enabledTracks.length) {
      const nextTrack = enabledTracks[curTrackIdx + 1];
      const nextBtn = document.createElement('a');
      nextBtn.className = 'btn';
      nextBtn.href = `./slide.html?track=${encodeURIComponent(nextTrack.id)}`;
      nextBtn.textContent = `다음 트랙 슬라이드 (${nextTrack.short}) →`;
      closeRow.append(nextBtn);
    }

    const backOpening = document.createElement('a');
    backOpening.className = 'btn';
    backOpening.href = './slide.html';
    backOpening.textContent = '오프닝 키노트로 돌아가기';
    closeRow.append(backOpening);

    closing.append(closeKicker, closeH2, closeLead, closeRow);
    mainEl.append(closing);
  }

  function renderBlockedTrack(mainEl, title, message) {
    mainEl.replaceChildren();
    const slide = document.createElement('section');
    slide.className = 'slide';
    const kicker = document.createElement('div');
    kicker.className = 'slide-kicker';
    kicker.textContent = 'Track Unavailable';
    const h2 = document.createElement('h2');
    h2.textContent = title;
    const p = document.createElement('p');
    p.className = 'lead';
    p.textContent = message;
    const row = document.createElement('div');
    row.className = 'cta-row';
    const home = document.createElement('a');
    home.className = 'btn btn-primary';
    home.href = './slide.html';
    home.textContent = '오프닝 키노트로 이동';
    row.append(home);
    slide.append(kicker, h2, p, row);
    mainEl.append(slide);
  }

  async function renderMermaidInSlides() {
    if (!window.mermaid) return;
    const nodes = Array.from(document.querySelectorAll('.mermaid[data-mermaid-src]'));
    if (nodes.length === 0) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: isDark ? 'dark' : 'neutral',
      fontFamily: 'Noto Sans KR, Noto Sans CJK KR, sans-serif',
    });
    nodes.forEach((node) => {
      node.removeAttribute('data-processed');
      node.textContent = node.getAttribute('data-mermaid-src') || '';
    });
    try {
      await window.mermaid.run({ nodes });
    } catch (err) {
      console.error('Slide mermaid render failed:', err);
    }
  }

  function bindSlideNavigation() {
    const slides = Array.from(document.querySelectorAll('.slide'));
    const dotNav = document.getElementById('dot-nav');
    const counter = document.getElementById('slide-counter');
    const prevBtn = document.getElementById('slide-prev-btn');
    const nextBtn = document.getElementById('slide-next-btn');
    let current = 0;

    dotNav.replaceChildren();
    slides.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot' + (i === 0 ? ' active' : '');
      b.setAttribute('aria-label', `${i + 1}번 슬라이드`);
      b.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth' }));
      dotNav.appendChild(b);
    });
    const dots = Array.from(dotNav.querySelectorAll('.dot'));

    const setActive = (idx) => {
      current = Math.max(0, Math.min(slides.length - 1, idx));
      if (counter) counter.textContent = `${current + 1} / ${slides.length}`;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
      if (prevBtn) prevBtn.disabled = current <= 0;
      if (nextBtn) nextBtn.disabled = current >= slides.length - 1;
    };

    const go = (delta) => {
      const next = Math.max(0, Math.min(slides.length - 1, current + delta));
      if (slides[next]) slides[next].scrollIntoView({ behavior: 'smooth' });
    };

    if (prevBtn) prevBtn.onclick = () => go(-1);
    if (nextBtn) nextBtn.onclick = () => go(1);

    setActive(0);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = slides.indexOf(entry.target);
            if (idx >= 0) setActive(idx);
          }
        });
      },
      { threshold: 0.45 }
    );
    slides.forEach((s) => observer.observe(s));

    document.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        go(-1);
      }
    });
  }

  function hydrateOpeningDeck() {
    document.getElementById('hero-heading').textContent = `${cfg.brand.orgName} ${cfg.brand.portalTitle}`;
    document.title = `Opening Keynote · ${cfg.brand.orgName}`;

    const hasT3 = activeIds.has('track3_admin');
    const hasT4 = activeIds.has('track4_builder');
    const heroLead = document.getElementById('hero-lead');
    if (heroLead) {
      const parts = ['사내 지식 연결', '반복 보고서 자동화'];
      if (hasT3) parts.push('보안 거버넌스');
      if (hasT4) parts.push('Antigravity 실무 앱 구축');
      heroLead.textContent = `${parts.join(', ')}까지 직접 손으로 완성하는 실습 과정입니다.`;
    }
    const securityLead = document.getElementById('security-lead');
    if (securityLead) {
      securityLead.textContent = hasT3
        ? 'Track 3 관리자 가이드에서는 아래 세 계층을 필수 설정 20선과 보안 검증 시나리오로 확인합니다.'
        : '전사 도입 시 아래 세 계층의 접근 통제, 입출력 가드레일, 감사 추적 체계를 함께 검증합니다.';
    }
    const agyCard = document.getElementById('agy-overview-card');
    if (agyCard) agyCard.hidden = !hasT4;
    const preflightT4 = document.getElementById('preflight-track4');
    if (preflightT4) preflightT4.hidden = !hasT4;

    const firstTrackHref = enabledTracks.length > 0 ? `./index.html#/${enabledTracks[0].id}` : './index.html#/';
    const firstTrackLabel = enabledTracks.length > 0 ? `${enabledTracks[0].label} 시작하기` : '워크샵 홈 열기';
    const heroCta = document.getElementById('hero-start-cta');
    const finalCta = document.getElementById('final-start-cta');
    if (heroCta) {
      heroCta.href = firstTrackHref;
      heroCta.textContent = firstTrackLabel;
    }
    if (finalCta) {
      finalCta.href = firstTrackHref;
      finalCta.textContent = firstTrackLabel;
    }

    const tracksGrid = document.getElementById('tracks-grid');
    if (tracksGrid) {
      tracksGrid.replaceChildren();
      if (enabledTracks.length === 0) {
        tracksGrid.append(createEmptyCard('활성화된 트랙이 없습니다.'));
      } else {
        enabledTracks.forEach((t) => {
          tracksGrid.append(
            createCard(`${t.short} · ${t.duration}`, t.audience, t.label, t.summary, [
              { label: '발표 슬라이드', href: `./slide.html?track=${encodeURIComponent(t.id)}`, primary: true },
              { label: '실습 가이드', href: `./index.html#/${encodeURIComponent(t.id)}` },
            ])
          );
        });
      }
    }

    const validAgendas = (cfg.agendas || []).filter(
      (ag) =>
        Array.isArray(ag.trackIds) &&
        ag.trackIds.length > 0 &&
        ag.trackIds.every((id) => activeIds.has(id))
    );
    const agendasGrid = document.getElementById('agendas-grid');
    if (agendasGrid) {
      agendasGrid.replaceChildren();
      if (validAgendas.length === 0) {
        agendasGrid.append(createEmptyCard('현재 활성 트랙 조합에 맞는 표준 시간표 프리셋이 없습니다.'));
      } else {
        validAgendas.forEach((ag) => {
          const combo = ag.trackIds.map((id) => trackMap.get(id).short).join(' + ');
          agendasGrid.append(createCard(combo, ag.duration, ag.name, ag.description));
        });
      }
    }
  }

  function initThemeToggle() {
    const basePath = location.pathname.replace(/\/slide\.html$/, '/');
    const themeKey = `${cfg.workshopId}:${basePath}:theme`;
    const themeBtn = document.getElementById('theme-btn');
    const applyTheme = (mode) => {
      const dark = mode === 'dark';
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
      if (themeBtn) themeBtn.textContent = dark ? '라이트' : '다크';
      try {
        localStorage.setItem(themeKey, dark ? 'dark' : 'light');
      } catch (err) {
        console.debug('Slide theme storage unavailable:', err);
      }
      renderMermaidInSlides();
    };
    let initialTheme = 'light';
    try {
      initialTheme = localStorage.getItem(themeKey) || 'light';
    } catch (err) {
      console.debug('Slide theme read failed:', err);
    }
    applyTheme(initialTheme);
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      });
    }
  }

  async function init() {
    buildDeckSwitcher();
    initThemeToggle();

    const portalCta = document.getElementById('deck-portal-cta');
    const mainEl = document.getElementById('deck-main');

    if (!requestedTrackId) {
      hydrateOpeningDeck();
      bindSlideNavigation();
      return;
    }

    const track = trackMap.get(requestedTrackId);
    if (!track) {
      const disabled = allTrackMap.get(requestedTrackId);
      const title = disabled ? disabled.label : '트랙을 찾을 수 없습니다';
      const msg = disabled
        ? '이번 워크샵 과정에서는 진행하지 않는 트랙입니다.'
        : '요청한 트랙 슬라이드 경로가 올바르지 않습니다. 상단 탭에서 활성 트랙을 선택하세요.';
      document.title = `${title} · ${cfg.brand.orgName}`;
      renderBlockedTrack(mainEl, title, msg);
      bindSlideNavigation();
      return;
    }

    document.title = `${track.label} 슬라이드 · ${cfg.brand.orgName}`;
    if (portalCta) {
      portalCta.href = `./index.html#/${encodeURIComponent(track.id)}`;
      portalCta.textContent = `${track.short} 실습 보기`;
    }

    try {
      const resp = await fetch(`./${track.file}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const md = await resp.text();
      const parsed = parseTrackMarkdown(md, track);
      renderTrackSlides(mainEl, track, parsed);
      bindSlideNavigation();
      await renderMermaidInSlides();
    } catch (err) {
      console.error('Failed to load track markdown for slides:', err);
      renderBlockedTrack(
        mainEl,
        track.label,
        '트랙 마크다운을 불러오지 못했습니다. 로컬 환경에서는 정적 웹 서버(http://localhost:8000)로 열어 주세요.'
      );
      bindSlideNavigation();
    }
  }

  init();
})();
