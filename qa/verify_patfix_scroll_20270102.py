#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🎯 kr.malpop.com — 핵심 패턴 3,000개 무음 수리 + 🔥 상황(스몰톡) PC·모바일 스크롤 UX (2027-01-02)

  A. static
     · tts.js v4.2 MALPOP_AUDIO_B2_MAP 31,567 == audio/b2_map.json map 31,567 (count/perLang/kinds/pattern 5,966 · wave26 36)
     · patterns-*.js 10개 예문 6,000개 전수 → B2 맵 누락 0 · examples[0] 3,000개 누락 0
     · 런타임 MALPOP_AUDIO_MAP 31,713 (로컬 182 + B2 비중복 31,531) · 6,000 예문 모두 오디오 소스 확인
       (sample 36 + b2 5,964) · pat-001~003(en·zh·ja·es)·pat-001(6개국) 로컬 sample 1순위 유지
     · index.html: tts.js?v=20270102b2pro31867 · smalltalk.js?v=20270102scroll1 · patterns-ui.js?v=20270102patfix1 ·
       #heroTrust 31,567개 · #packSticky · #packToTop · CSS 단일 스크롤·sticky 숨김·to-top
     · patterns-ui.js: patSpeakFirst / patPlayOne / pat-say / pat-ex-say (제목 🔊 → examples[0] 즉시 재생)
     · smalltalk.js: initPackScrollUX / centerPackChip / keepScroll
  B. B2 (S3, --skip-b2로 생략): 신규 36객체 존재 · ETag==md5 36/36 · 크기 일치 · prefix 합계 31,587객체 341,917,344 B
  C. Playwright LOCAL (file:// 또는--base): 1280×800 · 1440×900 · 390×844 상황 스크롤 실측(전/후 비교 수치) ·
     단일 문서 스크롤(내부 overflow-y auto/scroll 0) · sticky 자동 숨김/복귀 · ↑ 맨 위로 · 필터 한 줄 레일 ·
     CLS 0 · 패턴 제목 🔊 클릭 10개 언어 pat-001 전부 실제 재생 · ES pat-004(PRO·B2 전용) B2 재생 ·
     ES pat-001 예문 2 버튼 · 콘솔 0 · 오류 0
  D. --live: https://kr.malpop.com/ 에서 동일 핵심 항목 + B2 Range 206 4건 + 스크린샷 저장

usage: python3 qa/verify_patfix_scroll_20270102.py [--live] [--skip-b2] [--base URL] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, sys, time, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-pattern-audio-fix')
LIVE = '--live' in sys.argv
SKIP_B2 = '--skip-b2' in sys.argv
BASE = 'https://kr.malpop.com/' if LIVE else 'file://' + os.path.join(REPO, 'index.html')
for i, a in enumerate(sys.argv):
    if a == '--base' and i + 1 < len(sys.argv): BASE = sys.argv[i + 1]
OUT = os.path.join(WORK, 'qa_patfix_live_result.json' if LIVE else 'qa_patfix_local_result.json')
SHOTS = os.path.join(WORK, 'qa_shots_live' if LIVE else 'qa_shots_local')
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
os.makedirs(SHOTS, exist_ok=True)

VER_TTS = 'tts.js?v=20270102b2pro31867'
VER_ST = 'smalltalk.js?v=20270102vibe1'
VER_PAT = 'patterns-ui.js?v=20270102patfix1'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/'
LANGS10 = ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt')
TTS = {'en': 'en-US', 'zh': 'zh-CN', 'ja': 'ja-JP', 'es': 'es-ES', 'vi': 'vi-VN',
       'th': 'th-TH', 'fr': 'fr-FR', 'de': 'de-DE', 'id': 'id-ID', 'pt': 'pt-BR'}
CLIPS = {c['file_id']: c for c in json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']}
EXPECTED_PERLANG = {'en': 3708, 'zh': 3134, 'ja': 3131, 'es': 3122, 'vi': 3140, 'th': 3125, 'fr': 3122, 'de': 3117, 'id': 3142, 'pt': 3126}
# 전/후 실측(2027-01-02 라이브 BEFORE = probe_scroll, AFTER = 이번 QA 실측)
BEFORE = {
    '1280x800': {'chrome_px': 413, 'sticky_bar_px': 377, 'banner_px': 36, 'cards_visible_px': 423, 'doc_overflow_px': 36},
    '1440x900': {'chrome_px': 413, 'sticky_bar_px': 377, 'banner_px': 36, 'cards_visible_px': 523, 'doc_overflow_px': 36},
    '390x844': {'chrome_px': 277, 'sticky_bar_px': 245, 'banner_px': 32, 'cards_visible_px': 567, 'doc_overflow_px': 32},
}

result = {'run': 'live' if LIVE else 'local', 'base': BASE, 'checks': [], 'facts': {}, 'console': [], 'pageerrors': [], 'bad_responses': []}


def check(name, ok, detail=None):
    ok = bool(ok)
    result['checks'].append({'name': name, 'ok': ok, 'detail': detail})
    print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  ' + str(detail)[:160]), flush=True)
    return ok


HOOK = """
(() => {
  window.__audioPlayCalls = []; window.__audioEvents = []; window.__clsPack = 0;
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) window.__clsPack += e.value; } })
      .observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    let src = ''; try { src = this.src || this.currentSrc || ''; } catch (e) {}
    window.__audioPlayCalls.push({ src: String(src), rate: Number(this.playbackRate || 1) });
    this.addEventListener('error', () => window.__audioEvents.push({ type: 'error', src: String(this.src), code: this.error && this.error.code }));
    this.addEventListener('playing', () => window.__audioEvents.push({ type: 'playing', src: String(this.src) }));
    this.addEventListener('ended', () => window.__audioEvents.push({ type: 'ended', src: String(this.src) }));
    return orig.apply(this, arguments);
  };
})();
"""


def read(p):
    return open(p, encoding='utf-8').read()


# ───────────── A. static ─────────────
def static_checks():
    tts = read(os.path.join(REPO, 'tts.js'))
    idx = read(os.path.join(REPO, 'index.html'))
    pat_ui = read(os.path.join(REPO, 'patterns-ui.js'))
    st = read(os.path.join(REPO, 'smalltalk.js'))
    b2map = json.load(open(os.path.join(REPO, 'audio/b2_map.json'), encoding='utf-8'))

    def getmap(name):
        m = re.search(r'window\.' + name + r'\s*=\s*(\{.*?\n  \});', tts, re.S)
        assert m, name
        return json.loads(re.sub(r'/\*.*?\*/', '', m.group(1), flags=re.S))
    A = getmap('MALPOP_AUDIO_MAP'); S = getmap('MALPOP_AUDIO_SAMPLE_MAP'); B = getmap('MALPOP_AUDIO_B2_MAP')
    check('static.tts.v4.2.header', 'v4.3 web' in tts and 'B2 PRO 31,867 MP3' in tts)
    check('static.tts.b2map.31867', len(B) == 31867 and len(b2map['map']) == 31867 and B == b2map['map'], (len(B), len(b2map['map'])))
    check('static.b2map.meta', b2map['count'] == 31867 and b2map.get('perLang') == EXPECTED_PERLANG
          and b2map.get('kinds', {}).get('pattern') == 5966
          and b2map.get('waves', {}).get('wave26', {}).get('count') == 36
          and len([k for k in b2map['waves'] if k.startswith('wave')]) == 27 and b2map.get('waves', {}).get('wave27', {}).get('count') == 300 and b2map.get('kinds', {}).get('vibe') == 300, b2map.get('kinds'))
    # 36 new clips mapped to their id + ids free of dupes
    miss_new = [fid for fid, c in CLIPS.items() if B.get(c['key']) != fid]
    check('static.new36.ids', not miss_new and len(CLIPS) == 36, miss_new[:5])
    check('static.local_layers.32+150', len(A) == 32 and len(S) == 150, (len(A), len(S)))

    tot = 0; miss_b2 = []; miss_rt = []; ex1 = 0; ex1_miss = []; src = {}
    M = dict(A)
    for k, v in S.items(): M.setdefault(k, v)
    for k, v in B.items(): M.setdefault(k, B2_BASE + v + '.mp3')
    for lang in LANGS10:
        s = read(os.path.join(REPO, 'patterns-%s.js' % lang))
        arr = json.loads(re.search(r'window\.MALPOP_PATTERNS\.' + lang + r'\s*=\s*(\[.*\]);', s, re.S).group(1))
        assert len(arr) == 300
        for it in arr:
            for k, ex in enumerate(it['examples']):
                key = '%s|%s' % (TTS[lang], ex['text'])
                tot += 1
                if key not in B: miss_b2.append(key)
                if key not in M: miss_rt.append(key)
                else:
                    p = M[key]
                    tag = 'b2' if p.startswith('https://') else ('sample' if p.startswith('audio/sample') else 'other')
                    src[tag] = src.get(tag, 0) + 1
                if k == 0:
                    ex1 += 1
                    if key not in B: ex1_miss.append(key)
    check('static.pattern.examples.6000.b2.missing.0', tot == 6000 and not miss_b2, (tot, len(miss_b2), miss_b2[:3]))
    check('static.pattern.examples0.3000.b2.missing.0', ex1 == 3000 and not ex1_miss, (ex1, len(ex1_miss), ex1_miss[:3]))
    check('static.runtime.audio_map.32013', len(M) == 32013 and not miss_rt, (len(M), len(miss_rt)))
    check('static.pattern.source.sample36+b2_5964', src == {'sample': 36, 'b2': 5964}, src)

    check('static.index.cachebust', VER_TTS in idx and VER_ST in idx and VER_PAT in idx)
    check('static.index.heroTrust.31867', '원어민 AI MP3 31,867개 · by ONVIA' in idx and '31,567개' not in idx)
    check('static.index.packSticky+ToTop', 'id="packSticky"' in idx and 'id="packToTop"' in idx and '#packSticky.is-hidden' in idx)
    check('static.patterns_ui.title_play', all(x in pat_ui for x in ('function patSpeakFirst', 'function patPlayOne', "className = 'pat-say'", 'pat-ex-say', 'is-sounding')))
    check('static.patterns_ui.no_blank_speak', 'speakPack(it.pattern' not in pat_ui and "speakPack(q[k], L.tts" in pat_ui)
    check('static.smalltalk.scroll_ux', all(x in st for x in ('initPackScrollUX', 'centerPackChip', 'keepScroll', "is-hidden'", "is-stuck'")))
    check('static.no_new_mp3_in_repo', not os.path.isdir(os.path.join(REPO, 'audio/b2')))
    result['facts']['static'] = {'b2_keys': len(B), 'runtime_audio_map': len(M), 'examples': tot, 'ex1': ex1, 'source': src,
                                 'perLang': b2map['perLang'], 'kinds': b2map['kinds']}


def b2_checks():
    if SKIP_B2:
        return
    try:
        import boto3
        from botocore.config import Config
        key_id = (open(os.path.join(ROOT, 'work-b2/key_id.txt')).read().strip())
        s3 = boto3.client('s3', endpoint_url='https://s3.us-west-004.backblazeb2.com', aws_access_key_id=key_id,
                          aws_secret_access_key=os.environ['B2_APPLICATION_KEY'], region_name='us-west-004',
                          config=Config(signature_version='s3v4'))
        ok_n = etag_ok = size_ok = 0; bad = []
        for fid, c in CLIPS.items():
            p = os.path.join(WORK, 'out', fid + '.mp3')
            md5 = hashlib.md5(open(p, 'rb').read()).hexdigest()
            h = s3.head_object(Bucket='malpop-audio', Key=c['b2_key'])
            ok_n += 1
            if h['ETag'].strip('"') == md5: etag_ok += 1
            if h['ContentLength'] == os.path.getsize(p): size_ok += 1
            if h['ETag'].strip('"') != md5 or h['ContentLength'] != os.path.getsize(p): bad.append(fid)
        check('b2.new36.exist', ok_n == 36, ok_n)
        check('b2.new36.etag_md5', etag_ok == 36 and not bad, (etag_ok, bad[:3]))
        check('b2.new36.size', size_ok == 36, size_ok)
        tot = totb = 0
        for page in s3.get_paginator('list_objects_v2').paginate(Bucket='malpop-audio', Prefix='kr/audio/b2/'):
            for o in page.get('Contents', []):
                tot += 1; totb += o['Size']
        check('b2.prefix.total.31887.347961456', tot == 31887 and totb == 347961456, (tot, totb))
        result['facts']['b2'] = {'new36': ok_n, 'etag_md5': etag_ok, 'prefix_objects': tot, 'prefix_bytes': totb}
    except Exception as e:  # noqa
        check('b2.check.exception', False, repr(e)[:200])


# ───────────── C/D. Playwright ─────────────
PACK_FACTS_JS = """() => {
  const st = document.getElementById('packSticky'); const sc = document.getElementById('packScroll');
  const r = st.getBoundingClientRect(); const rs = sc.getBoundingClientRect();
  const bars = {}; ['.pack-top','.modetabs','#ctabs','#tutorTabs','#moodTabs'].forEach(q => { const e = document.querySelector('#viewPack ' + q); bars[q] = Math.round(e.getBoundingClientRect().height); });
  const over = [...document.querySelectorAll('#viewPack *')].filter(e => { const cs = getComputedStyle(e); return cs.overflowY === 'auto' || cs.overflowY === 'scroll'; }).length;
  const oneLine = (sel) => { const els = [...document.querySelectorAll(sel)]; if (!els.length) return true; const t0 = Math.round(els[0].getBoundingClientRect().top); return els.every(e => Math.abs(e.getBoundingClientRect().top - t0) <= 2); };
  return {
    stickyH: Math.round(r.height), stickyTop: Math.round(r.top), chromePx: Math.round(rs.top), scrollTop: Math.round(rs.top),
    cardsVisiblePx: innerHeight - Math.round(rs.top), winH: innerHeight, winW: innerWidth,
    docH: document.documentElement.scrollHeight, docScrollable: document.documentElement.scrollHeight > innerHeight + 1,
    scrollOverflowY: getComputedStyle(sc).overflowY, innerOverflowBoxes: over,
    bars, ctabsOneLine: oneLine('#ctabs .ctab'), moodOneLine: oneLine('#moodTabs .mtab'),
    ctabsOverflowX: document.getElementById('ctabs').scrollWidth > document.getElementById('ctabs').clientWidth + 1,
    moodOverflowX: document.getElementById('moodTabs').scrollWidth > document.getElementById('moodTabs').clientWidth + 1,
    cards: document.querySelectorAll('#packScroll .line-card').length,
    sitExt: window.__malpop && window.__malpop.getSitExtState ? window.__malpop.getSitExtState() : 'n/a'
  };
}"""


def run_pw():
    from playwright.sync_api import sync_playwright
    facts = result['facts']
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])

        def new_ctx(vp, mobile=False):
            ctx = b.new_context(viewport=vp, locale='ko-KR', is_mobile=mobile, has_touch=mobile)
            ctx.add_init_script(HOOK)
            pg = ctx.new_page()
            pg.on('console', lambda m: result['console'].append(m.text[:200]) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: result['pageerrors'].append(str(e)[:200]))
            pg.on('response', lambda r: result['bad_responses'].append((r.status, r.url)) if r.status >= 400 and 'favicon' not in r.url else None)
            return ctx, pg

        def pack_scroll_suite(name, vp, mobile, shots):
            ctx, pg = new_ctx(vp, mobile)
            pg.goto(BASE, wait_until='networkidle', timeout=60000)
            pg.wait_for_timeout(500)
            cls0 = pg.evaluate('() => window.__clsPack')
            pg.evaluate('() => window.openPack()')
            for _ in range(40):
                pg.wait_for_timeout(150)
                if pg.evaluate("() => (window.__malpop && window.__malpop.getSitExtState ? window.__malpop.getSitExtState() : '') === 'ready'"):
                    break
            pg.wait_for_timeout(400)
            top = pg.evaluate(PACK_FACTS_JS)
            cls1 = pg.evaluate('() => window.__clsPack')
            pg.screenshot(path=os.path.join(SHOTS, shots + '_top.png'))
            # real wheel scroll down over content
            pg.mouse.move(vp['width'] // 2, int(vp['height'] * 0.7))
            for _ in range(5):
                pg.mouse.wheel(0, 500); pg.wait_for_timeout(120)
            pg.wait_for_timeout(600)
            mid = pg.evaluate("""() => { const s = document.getElementById('packSticky').getBoundingClientRect(); const b = document.getElementById('packToTop');
              return { y: Math.round(window.scrollY), docScrollTop: Math.round(document.documentElement.scrollTop), packScrollTop: Math.round(document.getElementById('packScroll').scrollTop),
                stickyHidden: document.getElementById('packSticky').classList.contains('is-hidden'), stickyTop: Math.round(s.top), stickyBottom: Math.round(s.bottom),
                chromePx: Math.max(0, Math.round(s.bottom)), cardsVisiblePx: innerHeight - Math.max(0, Math.round(s.bottom)),
                toTopShow: b.classList.contains('show'), toTopOpacity: getComputedStyle(b).opacity }; }""")
            cls2 = pg.evaluate('() => window.__clsPack')
            pg.screenshot(path=os.path.join(SHOTS, shots + '_mid.png'))
            # wheel up 200 → sticky returns
            pg.mouse.wheel(0, -240); pg.wait_for_timeout(500)
            up = pg.evaluate("() => ({ y: Math.round(window.scrollY), stickyHidden: document.getElementById('packSticky').classList.contains('is-hidden'), toTopShow: document.getElementById('packToTop').classList.contains('show') })")
            # click ↑ 맨 위로
            pg.evaluate("() => document.getElementById('packToTop').click()")
            for _ in range(30):
                pg.wait_for_timeout(120)
                if pg.evaluate('() => window.scrollY') <= 2: break
            pg.wait_for_timeout(300)
            end = pg.evaluate("() => ({ y: Math.round(window.scrollY), stickyHidden: document.getElementById('packSticky').classList.contains('is-hidden'), toTopShow: document.getElementById('packToTop').classList.contains('show') })")
            # filter rail: wheel → horizontal scroll (desktop) / one line both
            rail = pg.evaluate("() => { const r = document.getElementById('moodTabs'); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, sl: r.scrollLeft }; }")
            pg.mouse.move(rail['x'], rail['y']); pg.mouse.wheel(0, 350); pg.wait_for_timeout(300)
            rail_after = pg.evaluate("() => document.getElementById('moodTabs').scrollLeft")
            pg.screenshot(path=os.path.join(SHOTS, shots + '_top_after_scrolltop.png'))
            ctx.close()
            return {'top': top, 'mid': mid, 'up': up, 'end': end, 'cls_open': round(cls1 - cls0, 5), 'cls_scroll': round(cls2 - cls0, 5),
                    'rail_before': rail['sl'], 'rail_after': rail_after}

        # 1280×800
        r1280 = pack_scroll_suite('1280x800', {'width': 1280, 'height': 800}, False, 'pack_1280')
        facts['1280x800'] = r1280
        t = r1280['top']; m = r1280['mid']
        check('pw.1280.single_doc_scroll', t['scrollOverflowY'] == 'visible' and t['innerOverflowBoxes'] == 0 and t['docScrollable'], (t['scrollOverflowY'], t['innerOverflowBoxes'], t['docScrollable']))
        check('pw.1280.top.chrome<=260', t['chromePx'] <= 260 and t['stickyH'] <= 230, (t['chromePx'], t['stickyH'], t['bars']))
        check('pw.1280.filter_one_line', t['ctabsOneLine'] and t['moodOneLine'] and t['ctabsOverflowX'] and t['moodOverflowX'], (t['ctabsOneLine'], t['moodOneLine']))
        check('pw.1280.wheel_scrolls_document', m['y'] >= 1500 and m['packScrollTop'] == 0, (m['y'], m['packScrollTop']))
        check('pw.1280.sticky_auto_hide', m['stickyHidden'] and m['stickyBottom'] <= 0 and m['chromePx'] == 0 and m['cardsVisiblePx'] == 800, (m['stickyTop'], m['stickyBottom'], m['cardsVisiblePx']))
        check('pw.1280.toTop_shows_on_scroll', m['toTopShow'] and float(m['toTopOpacity']) > 0.9, (m['toTopShow'], m['toTopOpacity']))
        check('pw.1280.sticky_returns_on_scroll_up', (not r1280['up']['stickyHidden']) and r1280['up']['y'] < m['y'], r1280['up'])
        check('pw.1280.toTop_click_returns_top', r1280['end']['y'] <= 2 and not r1280['end']['toTopShow'] and not r1280['end']['stickyHidden'], r1280['end'])
        check('pw.1280.rail_wheel_horizontal', r1280['rail_after'] > r1280['rail_before'], (r1280['rail_before'], r1280['rail_after']))
        check('pw.1280.cls_0', r1280['cls_open'] == 0 and r1280['cls_scroll'] == 0, (r1280['cls_open'], r1280['cls_scroll']))

        # 1440×900
        r1440 = pack_scroll_suite('1440x900', {'width': 1440, 'height': 900}, False, 'pack_1440')
        facts['1440x900'] = r1440
        check('pw.1440.top.chrome<=260', r1440['top']['chromePx'] <= 260 and r1440['mid']['chromePx'] == 0, (r1440['top']['chromePx'], r1440['mid']['chromePx']))
        check('pw.1440.cls_0', r1440['cls_open'] == 0 and r1440['cls_scroll'] == 0, (r1440['cls_open'], r1440['cls_scroll']))

        # 390×844 mobile
        r390 = pack_scroll_suite('390x844', {'width': 390, 'height': 844}, True, 'pack_390')
        facts['390x844'] = r390
        t = r390['top']; m = r390['mid']
        check('pw.390.single_doc_scroll', t['scrollOverflowY'] == 'visible' and t['innerOverflowBoxes'] == 0 and t['docScrollable'], (t['scrollOverflowY'], t['innerOverflowBoxes']))
        check('pw.390.top.chrome<=270', t['chromePx'] <= 270 and t['stickyH'] <= 235, (t['chromePx'], t['stickyH'], t['bars']))
        check('pw.390.filter_one_line', t['ctabsOneLine'] and t['moodOneLine'])
        check('pw.390.sticky_auto_hide_fullview', m['stickyHidden'] and m['chromePx'] == 0 and m['cardsVisiblePx'] == 844, (m['stickyBottom'], m['cardsVisiblePx']))
        check('pw.390.toTop_shows+returns', m['toTopShow'] and r390['end']['y'] <= 2, (m['toTopShow'], r390['end']))
        check('pw.390.cls_0', r390['cls_open'] == 0 and r390['cls_scroll'] == 0, (r390['cls_open'], r390['cls_scroll']))

        # ── patterns: 10개 언어 pat-001 제목 🔊 클릭 → 첫 예문 재생 ──
        ctx, pg = new_ctx({'width': 1280, 'height': 800})
        resp = {}
        pg.on('response', lambda r: resp.__setitem__(r.url, r.status) if ('.mp3' in r.url) else None)
        pg.goto(BASE, wait_until='networkidle', timeout=60000)
        pg.wait_for_timeout(400)
        pg.evaluate('() => window.__malpopPatterns.openPatterns()')
        pg.wait_for_timeout(500)
        tabs = pg.locator('#patLangTabs .ctab')
        names = {'en': '영어', 'zh': '중국어', 'ja': '일본어', 'es': '스페인어', 'vi': '베트남어', 'th': '태국어', 'fr': '프랑스어', 'de': '독일어', 'id': '인도네시아어', 'pt': '포르투갈어'}
        lang_res = {}
        for lang in LANGS10:
            for i in range(tabs.count()):
                if names[lang] in tabs.nth(i).inner_text():
                    tabs.nth(i).click(); break
            pg.wait_for_timeout(450)
            card = pg.locator('#patScroll .pat-card').first
            pat_title = card.locator('.pat-main').inner_text()
            expected = pg.evaluate("(l) => window.MALPOP_PATTERNS[l][0].examples[0].text", lang)
            exp_file = 'pat-%s-001-ex1.mp3' % lang
            pg.evaluate('() => { window.__audioPlayCalls = []; window.__audioEvents = []; }')
            card.locator('button.pat-say').click()
            playing = False; call = None; sounding = 0
            for _ in range(30):
                pg.wait_for_timeout(150)
                st = pg.evaluate("() => ({calls: window.__audioPlayCalls, ev: window.__audioEvents, sounding: document.querySelectorAll('#patScroll .pat-card .pat-ex.is-sounding').length, btn: document.querySelectorAll('#patScroll .pat-card .pat-say.playing').length})")
                if st['calls'] and not call: call = st['calls'][0]
                if any(e['type'] == 'playing' for e in st['ev']): playing = True
                sounding = max(sounding, st['sounding'])
                if any(e['type'] == 'ended' for e in st['ev']): break
            err = any(e['type'] == 'error' for e in pg.evaluate('() => window.__audioEvents'))
            src = call['src'] if call else ''
            status = resp.get(src) or resp.get(src.replace('http://127.0.0.1', '')) or None
            lang_res[lang] = {'title': pat_title, 'expected_ex1': expected, 'src': src, 'call': call, 'playing': playing, 'sounding_max': sounding, 'status': status, 'error': err}
        facts['pat_title_10langs'] = lang_res
        ok10 = all(v['playing'] and not v['error'] and (v['src'].endswith('pat-%s-001-ex1.mp3' % l) or v['src'].endswith('pat-%s-01-ex1.mp3' % l)) and (v['status'] in (200, 206) or LIVE) for l, v in lang_res.items())
        check('pw.pat.title_click_10langs_pat001', ok10, {l: (v['src'].rsplit('/', 1)[-1], v['status'], v['playing'], v['error']) for l, v in lang_res.items()})
        check('pw.pat.title_click_10langs_same_ex1', all(v['expected_ex1'] and v['expected_ex1'] != v['title'] for v in lang_res.values()))
        # ES card1: sounding highlight + example2 button
        for i in range(tabs.count()):
            if '스페인어' in tabs.nth(i).inner_text(): tabs.nth(i).click(); break
        pg.wait_for_timeout(450)
        card = pg.locator('#patScroll .pat-card').first
        pg.evaluate('() => { window.__audioPlayCalls = []; window.__audioEvents = []; }')
        card.locator('button.pat-say').click(); pg.wait_for_timeout(450)
        pg.screenshot(path=os.path.join(SHOTS, 'pat_es_001_title_playing.png'))
        hi = pg.evaluate("() => ({sounding: document.querySelectorAll('#patScroll .pat-card .pat-ex.is-sounding').length, btn: document.querySelectorAll('#patScroll .pat-card .pat-say.playing').length})")
        check('pw.pat.es001_title_highlight', hi['sounding'] == 1 and hi['btn'] == 1, hi)
        pg.wait_for_timeout(2200)
        pg.evaluate('() => { window.__audioPlayCalls = []; window.__audioEvents = []; }')
        card.locator('button.pat-ex-say').nth(1).click(); pg.wait_for_timeout(500)
        ex2 = pg.evaluate("() => ({calls: window.__audioPlayCalls, sounding: document.querySelectorAll('#patScroll .pat-card .pat-ex.is-sounding').length})")
        check('pw.pat.es001_ex2_button', ex2['calls'] and ex2['calls'][0]['src'].endswith('pat-es-01-ex2.mp3') and ex2['sounding'] == 1, ex2)
        pg.wait_for_timeout(2200)
        locked = pg.locator('#patScroll .pat-card.locked').first
        check('pw.pat.locked_card_no_say_button', locked.locator('button.pat-say').count() == 0)
        # locked card click → paywall
        locked.click(); pg.wait_for_timeout(300)
        pw_open = pg.evaluate("() => !document.getElementById('paywall').hidden")
        check('pw.pat.locked_card_click_paywall', pw_open)
        pg.evaluate("() => { const b = document.getElementById('pwClose'); if (b) b.click(); }")
        # PRO → ES pat-004 title → B2-only clip playback
        pg.evaluate('() => { window.APP_IS_PRO = true; window.__malpopPatterns.renderPatterns(); }')
        pg.wait_for_timeout(500)
        c4 = pg.locator('#patScroll .pat-card').nth(3)
        t4 = c4.locator('.pat-main').inner_text()
        pg.evaluate('() => { window.__audioPlayCalls = []; window.__audioEvents = []; }')
        c4.locator('button.pat-say').click()
        call4 = None; ev4 = []
        for _ in range(60):
            pg.wait_for_timeout(150)
            st = pg.evaluate("() => ({calls: window.__audioPlayCalls, ev: window.__audioEvents})")
            if st['calls'] and not call4: call4 = st['calls'][0]
            ev4 = st['ev']
            if any(e['type'] == 'ended' for e in ev4) or any(e['type'] == 'error' for e in ev4): break
        resp4 = resp.get(call4['src']) if call4 else None
        b2ok = bool(call4) and ('f004.backblazeb2.com' in call4['src']) and call4['src'].endswith('pat-es-004-ex1.mp3') and any(e['type'] == 'playing' for e in ev4) and any(e['type'] == 'ended' for e in ev4) and not any(e['type'] == 'error' for e in ev4)
        facts['pat_es_004_b2'] = {'title': t4, 'call': call4, 'events': ev4, 'status': resp4}
        check('pw.pat.es004_b2_title_playback', b2ok and (resp4 in (200, 206) or LIVE), (call4, resp4, [e['type'] for e in ev4]))
        pg.screenshot(path=os.path.join(SHOTS, 'pat_es_004_b2_playing.png'))
        check('pw.console.errors.0', not result['console'], result['console'][:3])
        check('pw.pageerrors.0', not result['pageerrors'], result['pageerrors'][:3])
        check('pw.http.bad_responses.0', not result['bad_responses'], result['bad_responses'][:3])
        ctx.close()

        # B2 Range 206 sample (HTTP)
        rr = []
        for fid in ('pat-es-001-ex1', 'pat-ja-001-ex1', 'pat-en-001-ex1', 'pat-zh-001-ex1'):
            try:
                req = urllib.request.Request(B2_BASE + fid + '.mp3', headers={'Range': 'bytes=0-1023'})
                with urllib.request.urlopen(req, timeout=30) as r:
                    rr.append({'id': fid, 'status': r.status, 'ctype': r.headers.get('Content-Type'), 'len': len(r.read())})
            except Exception as e:  # noqa
                rr.append({'id': fid, 'error': repr(e)[:120]})
        facts['b2_range'] = rr
        check('b2.range.206.x4', all(x.get('status') == 206 and x.get('ctype') == 'audio/mpeg' and x.get('len') == 1024 for x in rr), rr)
        b.close()


def main():
    static_checks()
    b2_checks()
    run_pw()
    passed = sum(1 for c in result['checks'] if c['ok'])
    total = len(result['checks'])
    result['passed'] = passed; result['total'] = total; result['ok'] = passed == total
    json.dump(result, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('RESULT %d/%d %s -> %s' % (passed, total, 'PASS' if passed == total else 'FAIL', OUT))


if __name__ == '__main__':
    main()
