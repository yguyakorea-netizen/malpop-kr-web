#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🔥 kr.malpop.com — 상황 14,000 · 검색창 + 1줄 카테고리 아코디언 UX (2027-01-02 v4.0)

  A. static
     · SIT_GROUPS 9개 카테고리가 기존 line.tag 29개를 빠짐없이 1회씩 묶음 (중복 0 · 누락 0)
     · 10개 언어 × 1,400문장 = 14,000문장 그대로 (data-*.js 1,300 + data-situations-ext790.js 100) · 삭제 0
     · index.html: #sitSearchInput(placeholder '표현이나 상황을 검색해 보세요') · #sitSearchClear · sit-accordion.css?v=
       smalltalk.js?v=20270102acc1 · vibe-slider-ui.js?v=20270102acc1 · #moodTabs 숨김(상태 동기화 유지)
     · vibe-slider-ui.js: #vibeSliderCard 를 #packIntro 앞(검색·아코디언 아래)에 마운트
     · tts.js · audio/ · audio/b2_map.json 무변경 (git diff HEAD --quiet)
     · 타사 이름 0건 (변경 파일)
  B. Playwright LOCAL(file://) / --live(https://kr.malpop.com/)
     · 390×844 모바일 · 1280×800 데스크톱
     · 첫 화면: 검색창 + 카테고리 9개 전부 보임 · 기본 전체 접힘 · docH 전(8,170px) → 후 실측 비교
     · 펼침(1개만) → 하위 상황 칩 → 문장 카드 30장 → 더 보기 60장 → 접힘
     · 검색 즉시: 하위 상황 칩 + 문장 카드 · × 지우기 → 아코디언 복귀 · 빈 결과 안내
     · zh →↗∨↘ · vi ↘↗∨∿↓ 성조 화살표 유지 · Pro 잠금 모달 · 즐겨찾기 ☆ · 🔊 재생 · 🐢 0.75x · 🎤 따라 말하기
     · 말투 온도계(#vibeSliderCard) 1장 · 아코디언 아래 · getState 정상
     · 통합검색 '상황에서 보기' → 해당 카테고리 자동 펼침 + 하위 상황 선택
     · 콘솔 에러 0 · 가로 오버플로 0

usage: python3 qa/verify_sit_accordion_20270102.py [--live] [--out FILE] [--shots DIR] [--collage FILE]
"""
import hashlib, json, os, re, sys, time, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
WORK = '/workspace/work-sit-accordion'
LIVE = '--live' in sys.argv
BASE = 'https://kr.malpop.com/' if LIVE else 'file://' + os.path.join(REPO, 'index.html')
OUT = os.path.join(WORK, 'qa_sit_accordion_live.json' if LIVE else 'qa_sit_accordion_local.json')
SHOTS = os.path.join(WORK, 'qa_shots_live' if LIVE else 'qa_shots_local')
COLLAGE = None
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
    if a == '--collage' and i + 1 < len(sys.argv): COLLAGE = sys.argv[i + 1]
os.makedirs(SHOTS, exist_ok=True)
os.makedirs(WORK, exist_ok=True)

VER_SMALLTALK = 'smalltalk.js?v=20270102acc1'
VER_VIBE = 'vibe-slider-ui.js?v=20270102acc1'
VER_CSS = 'sit-accordion.css?v=20270102acc1'
LANGS10 = ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt')
BEFORE = {'390x844': 8170, '1280x800': 4583}  # 2027-01-02 개편 전 실측 (probe_before)

result = {'run': 'live' if LIVE else 'local', 'base': BASE, 'checks': [], 'facts': {}, 'console': [], 'pageerrors': []}


def check(name, ok, detail=None):
    ok = bool(ok)
    result['checks'].append({'name': name, 'ok': ok, 'detail': detail})
    print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  ' + str(detail)[:170]), flush=True)
    return ok


def read(p):
    return open(p, encoding='utf-8').read()


def lang_lines(fname):
    """data 파일에서 한 줄(line) 객체의 tag 개수만 센다 (JSON 비의존)."""
    s = read(os.path.join(REPO, fname))
    # data-en/zh/ja: { tag: "..", ... } / 그 외: {"tag": "..", ...}
    tags = re.findall(r'(?:\{\s*tag\s*:\s*"|\{"tag"\s*:\s*")([^"]+)"', s)
    # 튜터 tag:"다정한 회화 담당" 등은 lines 밖 — text 필드 유무로 줄만 추림
    lines = []
    for m in re.finditer(r'(?:\{\s*tag\s*:\s*"|\{"tag"\s*:\s*")([^"]+)"([^\n]*)', s):
        seg = m.group(2)
        if 'text' in seg:
            lines.append(m.group(1))
    return lines


def lang_tag_counts(fname):
    import collections
    return collections.Counter(lang_lines(fname))


def sit_groups_from_js(smalltalk):
    m = re.search(r'const SIT_GROUPS = \[(.*?)\n\];', smalltalk, re.S)
    assert m, 'SIT_GROUPS'
    body = m.group(1)
    out = []
    for gm in re.finditer(r"\{\s*key:\s*'([^']+)',\s*name:\s*'([^']+)',\s*icon:\s*'([^']+)',\s*tint:\s*'([^']+)',\s*sub:\s*'([^']+)',\s*tags:\s*\[([^\]]+)\]\s*\}", body):
        tags = re.findall(r"'([^']+)'", gm.group(6))
        out.append({'key': gm.group(1), 'name': gm.group(2), 'icon': gm.group(3), 'tint': gm.group(4), 'sub': gm.group(5), 'tags': tags})
    return out


# ───────────── A. static ─────────────
def static_checks():
    st = read(os.path.join(REPO, 'smalltalk.js'))
    idx = read(os.path.join(REPO, 'index.html'))
    css = read(os.path.join(REPO, 'sit-accordion.css'))
    vb = read(os.path.join(REPO, 'vibe-slider-ui.js'))
    groups = sit_groups_from_js(st)
    check('static.groups.9', len(groups) == 9, [g['name'] for g in groups])
    check('static.groups.unique_keys', len(set(g['key'] for g in groups)) == 9)
    all_tags = [t for g in groups for t in g['tags']]
    check('static.groups.tags.no_dup', len(all_tags) == len(set(all_tags)) == 29, len(all_tags))

    # 10개 언어 데이터 태그 전수와 대조: 누락 0 · 1,400문장/언어 그대로
    ext_tags = {}
    exts = read(os.path.join(REPO, 'data-situations-ext790.js'))
    for m in re.finditer(r'"tag":"([^"]+)","text"', exts):
        pass
    ok_missing, ok_total, per_lang = [], [], {}
    for lg in LANGS10:
        c = lang_tag_counts('data-%s.js' % lg)
        base_total = sum(c.values())
        # ext: 언어별 블록에서 tag 수 집계
        em = re.search(r'"%s":\[(.*?)\](?:,"[a-z]{2}":\[|\})' % lg, exts, re.S)
        ext_n = len(re.findall(r'"tag":"[^"]+"', em.group(1))) if em else 0
        per_lang[lg] = (base_total, ext_n)
        if base_total != 1300 or ext_n != 100:
            ok_total.append((lg, base_total, ext_n))
        present = set(c.keys())
        # 그 언어의 13개 기본 태그가 모두 SIT_GROUPS 안에 있는지
        for t in present:
            if t not in all_tags:
                ok_missing.append((lg, t))
    check('static.data.1400.per.lang', not ok_total, per_lang)
    check('static.data.tags.covered', not ok_missing, ok_missing[:5])
    check('static.data.14000.total', sum(a + b for a, b in per_lang.values()) == 14000, sum(a + b for a, b in per_lang.values()))

    # index.html
    check('static.index.search_input', 'id="sitSearchInput"' in idx and 'placeholder="표현이나 상황을 검색해 보세요"' in idx and 'id="sitSearchClear"' in idx)
    check('static.index.stylesheet', VER_CSS in idx and 'sit-accordion.css' in idx)
    check('static.index.scripts', VER_SMALLTALK in idx and VER_VIBE in idx)
    check('static.index.moodTabs.hidden', '#viewPack #moodTabs{display:none' in css and 'id="moodTabs"' in idx)
    check('static.index.moodTabs.kept', "getElementById('moodTabs')" in st and "sitSyncMoodTabs" in st)
    check('static.css.tokens', all(x in css for x in ['var(--bg', 'var(--card)', 'var(--ink)', 'var(--line)', 'var(--sand)', 'grid-template-rows:0fr', 'grid-template-rows:1fr', 'text-overflow:ellipsis']))
    check('static.css.accordion', '#sitAccordion' in css and '.sit-item.open > .sit-panel{grid-template-rows:1fr}' in css and '.sit-item.open .sit-panel-in{visibility:visible' in css)
    check('static.js.api', all(x in st for x in ['function renderPack(', 'function sitSearchLines(', 'function sitRenderSearch(', 'function sitRenderPanel(', 'function buildSitAccordion(', 'function appendPackCards(']))
    check('static.vibe.anchor', "var anchor = document.getElementById('packIntro')" in vb and 'insertBefore(card, anchor)' in vb)
    check('static.vibe.no_api_break', 'window.__malpopVibe' in vb and 'onPackRender' in vb)

    # 타사 이름 0건 — 변경 파일 전체
    banned = ['듀오링고', 'Duolingo', '글로벌 회화', '글로벌회화', '카카오', 'Memrise', 'Babbel', 'Rosetta', 'Busuu', 'Quizlet']
    hit = []
    for f in ['smalltalk.js', 'sit-accordion.css', 'vibe-slider-ui.js']:
        txt = read(os.path.join(REPO, f))
        for b in banned:
            if b in txt:
                hit.append((f, b))
    diff_hunk = ''
    for f in ['index.html']:
        txt = read(os.path.join(REPO, f))
        for b in banned:
            if b in txt:
                hit.append((f, b))
    check('static.banned_names.0', not hit, hit[:5])

    # tts.js · audio/ · b2_map.json 무변경
    import subprocess
    r = subprocess.run(['git', '-C', REPO, 'diff', '--name-only', 'HEAD', '--', 'tts.js', 'audio/'], capture_output=True, text=True)
    changed = [x for x in r.stdout.split('\n') if x.strip()]
    check('static.tts_audio_untouched', r.returncode == 0 and not changed, changed)
    r2 = subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%h', '--', 'tts.js', 'audio/'], capture_output=True, text=True)
    result['facts']['tts_last_commit'] = r2.stdout.strip()


# ───────────── B. Playwright ─────────────
HOOK = """
(() => {
  window.__plays = [];
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    let src = ''; try { src = this.src || this.currentSrc || ''; } catch (e) {}
    window.__plays.push({ src: String(src), rate: Number(this.playbackRate || 1) });
    return orig.apply(this, arguments);
  };
})();
"""


def run_playwright():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])
        for tag, vp, mobile in [('m390', {'width': 390, 'height': 844}, True), ('d1280', {'width': 1280, 'height': 800}, False)]:
            ctx = b.new_context(viewport=vp, locale='ko-KR', is_mobile=mobile, has_touch=mobile)
            ctx.add_init_script(HOOK)
            pg = ctx.new_page()
            errs = []
            pg.on('console', lambda m: (errs.append(m.text), result['console'].append(m.text)) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: (errs.append(str(e)), result['pageerrors'].append(str(e))))
            pg.goto(BASE, wait_until='domcontentloaded', timeout=60000)
            pg.wait_for_timeout(2500 if LIVE else 1500)
            if tag == 'd1280':
                # 실제 진입 경로: 홈의 '해외 스몰톡·작업멘트' 카드 클릭 → 상황 화면
                pg.locator('button[data-id="smalltalk"]').first.click()
            else:
                pg.evaluate('() => window.__malpop.openPack({})')
            pg.wait_for_timeout(2600)
            pg.wait_for_function("() => window.__malpop && window.__malpop.getSitExtState && window.__malpop.getSitExtState() === 'ready'", timeout=15000)
            pg.wait_for_timeout(300)

            facts = pg.evaluate("""() => {
              const acc = document.getElementById('sitAccordion');
              const items = acc ? [...acc.querySelectorAll('.sit-item')] : [];
              const rows = acc ? [...acc.querySelectorAll('.sit-row')] : [];
              const st = document.getElementById('packSticky');
              const stR = st.getBoundingClientRect();
              const vh = innerHeight;
              const vis = rows.filter(r => { const b = r.getBoundingClientRect(); return b.top >= stR.bottom - 1 && b.bottom <= vh; }).length;
              const inp = document.getElementById('sitSearchInput');
              return {
                vh, docH: document.documentElement.scrollHeight, stickyH: Math.round(stR.height),
                items: items.length, names: items.map(i => i.querySelector('.sit-name').textContent),
                subs: items.map(i => i.querySelector('.sit-sub').textContent),
                visRows: vis, rowH: rows.length ? Math.round(rows[0].getBoundingClientRect().height) : 0,
                open: document.querySelectorAll('.sit-item.open').length,
                cards: document.querySelectorAll('#packScroll .line-card').length,
                accH: acc ? Math.round(acc.getBoundingClientRect().height) : -1,
                searchVisible: !!(inp && inp.getBoundingClientRect().height > 30 && inp.getBoundingClientRect().bottom <= stR.bottom + 1),
                placeholder: inp ? inp.placeholder : '', clearHidden: document.getElementById('sitSearchClear').hidden,
                moodDisplay: getComputedStyle(document.getElementById('moodTabs')).display,
                vibeCount: document.querySelectorAll('#vibeSliderCard').length,
                vibeAfterAcc: (() => { const v = document.getElementById('vibeSliderCard'), a = document.getElementById('sitAccordion'), s = document.getElementById('sitSearchPanel'); if (!v || !a) return false; const pos = a.compareDocumentPosition(v); return !!(pos & Node.DOCUMENT_POSITION_FOLLOWING) && (s.compareDocumentPosition(v) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0; })(),
                vibeState: window.__malpopVibe ? window.__malpopVibe.getState() : null,
                overflowX: document.documentElement.scrollWidth - innerWidth
              };
            }""")
            result['facts'][tag + '.collapsed'] = facts
            check('pw.%s.collapsed.groups9' % tag, facts['items'] == 9 and facts['open'] == 0 and facts['cards'] == 0, facts['names'])
            check('pw.%s.collapsed.subtitles_ellipsis' % tag, all(s.endswith('…') for s in facts['subs']) and all(len(s) >= 8 for s in facts['subs']), facts['subs'][:3])
            check('pw.%s.firstscreen.rows>=8' % tag, facts['visRows'] >= 8, facts['visRows'])
            check('pw.%s.search.visible' % tag, facts['searchVisible'] and facts['placeholder'] == '표현이나 상황을 검색해 보세요', facts['placeholder'])
            check('pw.%s.moodTabs.hidden' % tag, facts['moodDisplay'] == 'none')
            check('pw.%s.vibe.once_below_accordion' % tag, facts['vibeCount'] == 1 and facts['vibeAfterAcc'] and facts['vibeState'] and facts['vibeState']['cards'] == 1, facts['vibeState'])
            check('pw.%s.no_overflow_x' % tag, facts['overflowX'] == 0, facts['overflowX'])
            key = '390x844' if tag == 'm390' else '1280x800'
            if key in BEFORE:
                result['facts'][tag + '.before_docH'] = BEFORE[key]
                check('pw.%s.docH.compressed' % tag, facts['docH'] < BEFORE[key] * 0.45, '%d -> %d (-%.1f%%)' % (BEFORE[key], facts['docH'], 100 * (1 - facts['docH'] / BEFORE[key])))
            pg.screenshot(path=os.path.join(SHOTS, 'after_%s_collapsed.png' % tag))

            # ── 펼침: 1개만 · 하위 상황 칩 · 카드 30 · 더 보기 60 ──
            grp = 'heart' if tag == 'm390' else 'heart'
            pg.locator('#sitAccordion .sit-item[data-group="%s"] .sit-row' % grp).click()
            pg.wait_for_timeout(600)
            o = pg.evaluate("""() => { const it = document.querySelector('#sitAccordion .sit-item[data-group="heart"]');
              const pn = it.querySelector('.sit-panel'); const pin = it.querySelector('.sit-panel-in');
              return {open1: document.querySelectorAll('.sit-item.open').length, aria: it.querySelector('.sit-row').getAttribute('aria-expanded'),
                inert: pn.inert, vis: getComputedStyle(pin).visibility, cards: it.querySelectorAll('.line-card').length,
                chips: [...it.querySelectorAll('.sit-chip')].map(c => c.textContent.trim()),
                chipOn: it.querySelector('.sit-chip.on') ? it.querySelector('.sit-chip.on').textContent.trim() : '',
                legend: it.querySelector('.tone-legend') ? it.querySelector('.tone-legend').textContent : '',
                more: it.querySelector('.more-btn') ? it.querySelector('.more-btn').textContent : '',
                moodOn: document.querySelector('#moodTabs .mtab.on').dataset.mood,
                openH: Math.round(pn.getBoundingClientRect().height), docH: document.documentElement.scrollHeight,
                overflowX: document.documentElement.scrollWidth - innerWidth }; }""")
            result['facts'][tag + '.open_heart'] = o
            check('pw.%s.open.one_only' % tag, o['open1'] == 1 and o['aria'] == 'true' and o['inert'] is False and o['vis'] == 'visible', o['aria'])
            check('pw.%s.open.chips' % tag, len(o['chips']) == 4 and o['chips'][0].startswith('전체 300'), o['chips'])
            check('pw.%s.open.cards30' % tag, o['cards'] == 30 and '더 보기' in o['more'] and '70개' in o['more'], o['more'])
            check('pw.%s.open.no_overflow_x' % tag, o['overflowX'] == 0, o['overflowX'])
            if tag == 'm390':
                # 콜라주용: 펼친 카테고리(행·칩·카드 버튼)가 한 화면에 보이도록 스크롤
                pg.evaluate("() => { const it = document.querySelector('.sit-item.open'); const st = document.getElementById('packSticky'); if (it && st) window.scrollTo(0, Math.max(0, window.scrollY + it.getBoundingClientRect().top - st.getBoundingClientRect().height - 8)); }")
                pg.wait_for_timeout(450)
            pg.screenshot(path=os.path.join(SHOTS, 'after_%s_open_heart.png' % tag))
            pg.evaluate("() => window.scrollTo(0, 0)")
            pg.wait_for_timeout(200)

            # 다른 카테고리 열면 기존 닫힘
            pg.evaluate("() => window.scrollTo(0, 0)")
            pg.wait_for_timeout(250)
            pg.locator('#sitAccordion .sit-item[data-group="shop"] .sit-row').click()
            pg.wait_for_timeout(600)
            o2 = pg.evaluate("""() => ({open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
              heartInert: document.querySelector('#sitAccordion .sit-item[data-group="heart"] .sit-panel').inert,
              chips: [...document.querySelectorAll('#sitAccordion .sit-item.open .sit-chip')].map(c => c.textContent.trim()),
              cards: document.querySelectorAll('#sitAccordion .sit-item.open .line-card').length})""")
            check('pw.%s.accordion.exclusive' % tag, o2['open'] == ['shop'] and o2['heartInert'] is True and len(o2['chips']) == 3 and o2['cards'] == 30, o2)

            # 하위 상황 칩: 직구·환불 → 13장
            pg.locator('#sitAccordion .sit-item.open .sit-chip[data-tag="직구·환불"]').click()
            pg.wait_for_timeout(500)
            o3 = pg.evaluate("""() => ({cards: document.querySelectorAll('#sitAccordion .sit-item.open .line-card').length,
              all: [...document.querySelectorAll('#sitAccordion .sit-item.open .line-card')].every(c => c.dataset.mood === '직구·환불'),
              chipOn: document.querySelector('#sitAccordion .sit-item.open .sit-chip.on').textContent.trim(),
              moodOn: document.querySelector('#moodTabs .mtab.on').dataset.mood})""")
            check('pw.%s.chip.filter' % tag, o3['cards'] == 13 and o3['all'] and o3['chipOn'].startswith('🛒 직구·환불') and o3['moodOn'] == '직구·환불', o3)

            # 더 보기: 전체 칩 → 30 → 60
            pg.locator('#sitAccordion .sit-item.open .sit-chip[data-tag="전체"]').click()
            pg.wait_for_timeout(400)
            pg.locator('#sitAccordion .sit-item.open .more-btn').click()
            pg.wait_for_timeout(450)
            n60 = pg.evaluate("document.querySelectorAll('#sitAccordion .sit-item.open .line-card').length")
            check('pw.%s.more.60' % tag, n60 == 60, n60)

            # 접힘
            pg.locator('#sitAccordion .sit-item.open .sit-row').click()
            pg.wait_for_timeout(500)
            o4 = pg.evaluate("""() => ({open: document.querySelectorAll('.sit-item.open').length,
              accH: Math.round(document.getElementById('sitAccordion').getBoundingClientRect().height),
              docH: document.documentElement.scrollHeight, moodOn: document.querySelector('#moodTabs .mtab.on').dataset.mood})""")
            check('pw.%s.collapse.back' % tag, o4['open'] == 0 and o4['accH'] <= facts['rowH'] * 9 + 10 and o4['moodOn'] == '전체', o4)

            # ── 검색 ──
            pg.evaluate("() => window.scrollTo(0, 0)")
            pg.wait_for_timeout(250)
            pg.fill('#sitSearchInput', '환불')
            pg.wait_for_timeout(900)
            s = pg.evaluate("""() => ({accHidden: document.getElementById('sitAccordion').hidden,
              panelShown: !document.getElementById('sitSearchPanel').hidden,
              head: document.querySelector('.sit-res-head b').textContent,
              n: document.querySelector('.sit-res-n').textContent,
              cats: [...document.querySelectorAll('#sitSearchPanel .sit-chip')].map(c => c.textContent.trim()),
              cards: document.querySelectorAll('#sitSearchPanel .line-card').length,
              clearShown: !document.getElementById('sitSearchClear').hidden,
              docH: document.documentElement.scrollHeight, scrollY: Math.round(scrollY),
              overflowX: document.documentElement.scrollWidth - innerWidth})""")
            result['facts'][tag + '.search_환불'] = s
            check('pw.%s.search.instant' % tag, s['accHidden'] and s['panelShown'] and '환불' in s['head'] and s['cards'] == 26 and len(s['cats']) == 2 and s['clearShown'], s['head'] + ' / ' + s['n'])
            check('pw.%s.search.no_overflow_x' % tag, s['overflowX'] == 0, s['overflowX'])
            pg.screenshot(path=os.path.join(SHOTS, 'after_%s_search.png' % tag))

            # 검색 결과 칩 → 해당 카테고리 열림 + 검색 지우기
            pg.locator('#sitSearchPanel .sit-chip[data-tag="직구·환불"]').first.click()
            pg.wait_for_timeout(750)
            s2 = pg.evaluate("""() => ({q: document.getElementById('sitSearchInput').value, accHidden: document.getElementById('sitAccordion').hidden,
              open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
              chipOn: document.querySelector('#sitAccordion .sit-item.open .sit-chip.on').textContent.trim(),
              cards: document.querySelectorAll('#sitAccordion .sit-item.open .line-card').length})""")
            check('pw.%s.search.cat_jump' % tag, s2['q'] == '' and s2['accHidden'] is False and s2['open'] == ['shop'] and s2['chipOn'].startswith('🛒 직구·환불') and s2['cards'] == 13, s2)

            # 빈 결과 + × 지우기
            pg.evaluate("() => window.scrollTo(0, 0)")
            pg.wait_for_timeout(200)
            pg.fill('#sitSearchInput', 'zzzzqqq')
            pg.wait_for_timeout(500)
            e = pg.evaluate("""() => ({empty: document.querySelector('.sit-empty') ? document.querySelector('.sit-empty').textContent : '', cards: document.querySelectorAll('#sitSearchPanel .line-card').length})""")
            check('pw.%s.search.empty_state' % tag, '일치하는 표현이 없어요' in e['empty'] and e['cards'] == 0, e['empty'][:50])
            pg.locator('#sitSearchClear').click()
            pg.wait_for_timeout(500)
            e2 = pg.evaluate("""() => ({v: document.getElementById('sitSearchInput').value, accHidden: document.getElementById('sitAccordion').hidden, clearHidden: document.getElementById('sitSearchClear').hidden})""")
            check('pw.%s.search.clear_btn' % tag, e2['v'] == '' and e2['accHidden'] is False and e2['clearHidden'] is True, e2)

            if tag == 'm390':
                # ── 10개 언어 + 플러팅: 카테고리 합계 = 1,400문장 · 태그 중복 0 ──
                allg = pg.evaluate("""() => { const M = window.__malpop; const out = [];
                  M.SMALLTALK.forEach((c) => { const gs = M.sitGroupsFor(c); const sum = gs.reduce((a, g) => a + g.total, 0);
                    const tags = [].concat(...gs.map(g => g.tags));
                    out.push({ id: c.id, groups: gs.length, sum: sum, lines: c.lines.length, dup: tags.length !== new Set(tags).size }); });
                  return out; }""")
                check('pw.all10langs.groups.sum1400', len(allg) == 10 and all(x['groups'] == 9 and x['sum'] == 1400 and x['lines'] == 1400 and not x['dup'] for x in allg), [(x['id'], x['groups'], x['sum']) for x in allg])

                # ── Pro 잠금 모달 (게스트) ──
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(250)
                pg.locator('#sitAccordion .sit-item[data-group="cafe"] .sit-row').click()
                pg.wait_for_timeout(550)
                lock = pg.evaluate("""() => ({locked: document.querySelectorAll('#sitAccordion .sit-item.open .line-card.locked').length,
                  veil: document.querySelectorAll('#sitAccordion .sit-item.open .lock-veil').length})""")
                check('pw.%s.guest.locked_veil' % tag, lock['locked'] > 0 and lock['veil'] > 0, lock)
                pg.locator('#sitAccordion .sit-item.open .line-card.locked').first.click()
                pg.wait_for_timeout(450)
                pw = pg.evaluate("""() => { const p = document.getElementById('paywall'); return p ? !p.hidden : false; }""")
                check('pw.%s.locked.tap_paywall' % tag, pw is True)
                pg.evaluate("""() => { if (typeof closePaywall === 'function') closePaywall(); }""")
                pg.wait_for_timeout(300)

                # ── 즐겨찾기 ☆ · 🔊 재생 · 🐢 0.75x · 🎤 따라 말하기 (free 카드가 있는 감정·관계) ──
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(250)
                pg.locator('#sitAccordion .sit-item[data-group="heart"] .sit-row').click()
                pg.wait_for_timeout(600)
                acts = pg.evaluate("""() => { const c = document.querySelector('#sitAccordion .sit-item.open .line-card:not(.locked)');
                  return {free: !!c, acts: c ? [...c.querySelectorAll('.lc-actions button')].map(b => b.textContent) : [],
                    save: c ? !!c.querySelector('.save-btn') : false, share: c ? !!c.querySelector('.cm-sh-ico') : false}; }""")
                check('pw.%s.card.actions' % tag, acts['free'] and acts['save'] and acts['share'] and any('듣기' in a for a in acts['acts']) and any('0.75x' in a for a in acts['acts']) and any('따라 말하기' in a for a in acts['acts']), acts)
                pg.locator('#sitAccordion .sit-item.open .line-card:not(.locked) .act.listen').first.click()
                pg.wait_for_timeout(1000)
                li = pg.evaluate("""() => ({plays: window.__plays.slice(-1), btn: document.querySelector('#sitAccordion .sit-item.open .line-card:not(.locked) .act.listen').textContent})""")
                check('pw.%s.card.audio_play' % tag, len(li['plays']) >= 1 and li['plays'][-1]['src'] and ('재생 중' in li['btn'] or li['plays'][-1]['rate'] > 0), li)
                pg.locator('#sitAccordion .sit-item.open .line-card:not(.locked) .act.slow').first.click()
                pg.wait_for_timeout(300)
                sl = pg.evaluate("""() => ({on: [...document.querySelectorAll('#sitAccordion .sit-item.open .act.slow')].every(b => b.classList.contains('on')), toast: document.getElementById('toast').textContent})""")
                check('pw.%s.card.slow_toggle' % tag, sl['on'] and '0.75x' in sl['toast'], sl)
                pg.locator('#sitAccordion .sit-item.open .line-card:not(.locked) .act.slow').first.click()
                pg.wait_for_timeout(200)
                pg.locator('#sitAccordion .sit-item.open .line-card:not(.locked) .save-btn').first.click()
                pg.wait_for_timeout(350)
                sv = pg.evaluate("""() => ({cls: document.querySelector('#sitAccordion .sit-item.open .line-card:not(.locked) .save-btn').className, toast: document.getElementById('toast').textContent})""")
                check('pw.%s.card.save' % tag, 'on' in sv['cls'], sv)

                # ── zh 성조 화살표 · vi 성조 화살표 ──
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(250)
                pg.locator('#ctabs .ctab[data-lang="zh"]').click()
                pg.wait_for_timeout(1700)
                pg.locator('#sitAccordion .sit-item[data-group="daily"] .sit-row').click()
                pg.wait_for_timeout(600)
                zh = pg.evaluate("""() => { const c = document.querySelector('#sitAccordion .sit-item.open .line-card');
                  return {hang: c.querySelector('.lc-hang') ? c.querySelector('.lc-hang').textContent : '', legend: document.querySelector('.tone-legend') ? document.querySelector('.tone-legend').textContent : ''}; }""")
                check('pw.zh.tone_arrows', any(ch in zh['hang'] for ch in '→↗∨↘') and '→높게' in zh['legend'], zh['hang'][:36])
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(250)
                pg.locator('#ctabs .ctab[data-lang="vi"]').click()
                pg.wait_for_timeout(1700)
                pg.locator('#sitAccordion .sit-item[data-group="daily"] .sit-row').click()
                pg.wait_for_timeout(600)
                vi = pg.evaluate("""() => { const c = document.querySelector('#sitAccordion .sit-item.open .line-card');
                  return {phon: c.querySelector('.lc-phon') ? c.querySelector('.lc-phon').textContent : '', legend: document.querySelector('.tone-legend') ? document.querySelector('.tone-legend').textContent : ''}; }""")
                check('pw.vi.tone_arrows', any(ch in vi['phon'] for ch in '↗∨↘∿↓') or '성조' in vi['legend'], vi['phon'][:36])

                # ── 플러팅 합본 탭: 카테고리 1개(설렘 멘트) 자동 펼침 ──
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(250)
                pg.locator('#ctabs .ctab[data-lang="flirt"]').click()
                pg.wait_for_timeout(1600)
                fl = pg.evaluate("""() => ({items: [...document.querySelectorAll('#sitAccordion .sit-item .sit-name')].map(n => n.textContent),
                  open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
                  cards: document.querySelectorAll('#sitAccordion .sit-item.open .line-card').length})""")
                check('pw.flirt.single_group_open', fl['items'] == ['설렘 멘트'] and fl['open'] == ['flirt'] and fl['cards'] == 30, fl)

                # ── 튜터 전환: 열린 카테고리 유지 ──
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(200)
                pg.locator('#ctabs .ctab[data-lang="en"]').click()
                pg.wait_for_timeout(1600)
                pg.locator('#sitAccordion .sit-item[data-group="daily"] .sit-row').click()
                pg.wait_for_timeout(500)
                pg.locator('#tutorTabs .ttab').nth(1).click()
                pg.wait_for_timeout(700)
                tu = pg.evaluate("""() => ({open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group), cards: document.querySelectorAll('#sitAccordion .sit-item.open .line-card').length, tutor: document.querySelector('#tutorTabs .ttab.on .ttab-txt b').textContent, vibe: document.querySelectorAll('#vibeSliderCard').length})""")
                check('pw.tutor.switch_keeps_group', tu['open'] == ['daily'] and tu['cards'] == 30 and tu['tutor'] == '샘' and tu['vibe'] == 1, tu)

                # ── 라이브/로컬: 통합검색 '상황에서 보기' 점프는 통합검색 UI로 ──
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(200)
                pg.evaluate("() => { if (typeof window.__malpop.showHome === 'function') window.__malpop.showHome(); }")
                pg.wait_for_timeout(600)
                pg.locator('#gSearchBtn').click()
                pg.wait_for_timeout(500)
                pg.locator('.gs-input').first.fill('환불')
                pg.wait_for_timeout(900)
                n_sit = pg.locator('.gs-item[data-gs-key="sit"]').count()
                if n_sit:
                    pg.locator('.gs-item[data-gs-key="sit"] .gs-go').first.click()
                    pg.wait_for_timeout(1500)
                    gj = pg.evaluate("""() => ({pack: !document.getElementById('viewPack').hidden,
                      open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
                      chipOn: document.querySelector('#sitAccordion .sit-item.open .sit-chip.on') ? document.querySelector('#sitAccordion .sit-item.open .sit-chip.on').textContent.trim() : '',
                      cards: document.querySelectorAll('#sitAccordion .sit-item.open .line-card').length,
                      itemTop: Math.round(document.querySelector('.sit-item.open').getBoundingClientRect().top),
                      stickyB: Math.round(document.getElementById('packSticky').getBoundingClientRect().bottom)})""")
                    check('pw.globalsearch.jump_opens_category', gj['pack'] and len(gj['open']) == 1 and gj['cards'] == 30 and gj['chipOn'] != '' and gj['itemTop'] >= gj['stickyB'] - 4, gj)
                else:
                    check('pw.globalsearch.jump_opens_category', False, 'no sit results for 환불')

            # ── 콘솔 에러 0 ──
            real = [e for e in errs if 'quiz-data.json' not in e and 'favicon' not in e]
            check('pw.%s.console_errors.0' % tag, not real, real[:3])
            ctx.close()
        b.close()


def live_version_check():
    try:
        html = urllib.request.urlopen(BASE, timeout=30).read().decode('utf-8', 'ignore')
        check('live.index.serves_acc1', VER_SMALLTALK in html and VER_CSS in html and VER_VIBE in html)
    except Exception as e:
        check('live.index.serves_acc1', False, str(e))


def make_collage():
    from PIL import Image, ImageDraw, ImageFont
    try:
        font = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 30)
        fs = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 20)
    except Exception:
        font = fs = ImageFont.load_default()
    paths = [('1. 접힘 — 검색창 + 1줄 카테고리 9개', os.path.join(SHOTS, 'after_m390_collapsed.png')),
             ('2. 펼침 — 하위 상황 칩 → 문장 카드', os.path.join(SHOTS, 'after_m390_open_heart.png')),
             ('3. 검색 — 표현·상황 즉시 매칭', os.path.join(SHOTS, 'after_m390_search.png'))]
    shots = [(t, Image.open(p).convert('RGB')) for t, p in paths]
    W = sum(im.width for _, im in shots) + 40 * (len(shots) + 1)
    head = 108
    H = head + max(im.height for _, im in shots) + 40
    canvas = Image.new('RGB', (W, H), '#FBF5EA')
    d = ImageDraw.Draw(canvas)
    d.text((40, 22), 'kr.malpop.com · 상황 14,000 — 검색창 + 1줄 아코디언 카테고리 UX (2027-01-02)', fill='#15243F', font=font)
    x = 40
    for t, im in shots:
        d.text((x, 70), t, fill='#94570B', font=fs)
        canvas.paste(im, (x, head))
        x += im.width + 40
    canvas.save(COLLAGE)
    return COLLAGE


if __name__ == '__main__':
    static_checks()
    if LIVE:
        live_version_check()
    run_playwright()
    if LIVE and COLLAGE:
        try:
            print('COLLAGE', make_collage())
        except Exception as e:
            print('collage error', e)
    passed = sum(1 for c in result['checks'] if c['ok'])
    total = len(result['checks'])
    result['summary'] = {'passed': passed, 'total': total}
    json.dump(result, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('SUMMARY %d/%d %s' % (passed, total, 'ALL PASS' if passed == total else 'FAILURES'))
    sys.exit(0 if passed == total else 1)
