#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🇰🇷 kr 보강 QA — 비즈니스 200 · 퀴즈 100 · 상황 14,000 · 통합 검색 24,270 · B2 31,531 (2027-01-02)

  A. static: business-pack-data.js 200 (en 30·ja 20·zh 20·es·th·de·pt 19·vi·fr·id 18 · 20 맛보기 / 180 Pro)
     quiz-data.json ko.questions 100 (7개 언어 en 15·zh 15·ja 14·es/vi/th/fr 14)
     data-situations-ext790.js 1,000 (10개 언어 × 100 · 태그 13/13/12/13/12/12/12/12)
     tts.js MALPOP_AUDIO_B2_MAP 31,531 (situation 13,857 + business 190 + … + vocab 9,809) · MALPOP_AUDIO_MAP 31,713
     audio/b2_map.json 31,531 · index.html 비즈니스 200·퀴즈 100·상황 14,000·검색 24,270 + cache-bust
     coverage: 비즈니스 200/200 · 상황(기본 13,000 + 추가팩 1,000) 100% · 패턴 예문 6,000 · 눈치·온도 300 · 연결어 220 · 교정 200
     legacy local MP3 612 sha256 identical · meta untouched · no MP3 in repo · vipPass · 무료 0
  B. Playwright LOCAL (B2 audio served from work out/ via route fulfil) or --live (https://kr.malpop.com/):
     home labels · business view chips/cards · VIP <audio> play of new clips (biz-es-011 · biz-pt-019 · sit-en-1379 · sit-th-1379)
     · global search index 24,270 (sit 14,000 + biz 200) · quiz fetch 100 · overflow 0 (390×844 · 1280×900) · console 0
  C. --head-sample N (with --live): range GET on the played B2 URLs → 206 audio/mpeg + CORS

usage: python3 qa/verify_boost_20270102.py [--live] [--skip-b2] [--head-sample 4] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-boost-20270102')
LIVE = '--live' in sys.argv
SKIP_B2 = '--skip-b2' in sys.argv
SHOTS = os.path.join(WORK, 'qa_shots_live' if LIVE else 'qa_shots_local')
OUT = os.path.join(WORK, 'qa_live_result.json' if LIVE else 'qa_local_result.json')
HEAD_SAMPLE = 4
for i, a in enumerate(sys.argv):
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--head-sample' and i + 1 < len(sys.argv): HEAD_SAMPLE = int(sys.argv[i + 1])

VER = 'tts.js?v=20270102b2pro31531'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
LANGS10 = ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt')
CLIPS = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']
HOOK = """
(() => {
  window.__audioPlayCalls = [];
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    let src = ''; try { src = this.src || this.currentSrc || ''; } catch (e) {}
    window.__audioPlayCalls.push({ src: String(src), rate: Number(this.playbackRate || 1) });
    return orig.apply(this, arguments);
  };
})();
"""


def wait_port(port, timeout=8):
    t0 = time.time()
    while time.time() - t0 < timeout:
        s = socket.socket(); s.settimeout(0.3)
        try:
            s.connect(('127.0.0.1', port)); s.close(); return True
        except Exception:
            time.sleep(0.15)
    return False


def gh(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def find_out(fid):
    p = os.path.join(WORK, 'out', fid + '.mp3')
    return p if os.path.exists(p) else None


def main():
    os.makedirs(SHOTS, exist_ok=True)
    result = {'live': LIVE, 'checks': {}, 'order': [], 'failed': [], 'console': [], 'pageerrors': []}

    def check(name, cond, detail=None):
        ok = bool(cond)
        result['checks'][name] = {'ok': ok, 'detail': None if detail is None else str(detail)[:300]}
        result['order'].append(name)
        if not ok: result['failed'].append(name)
        print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  :: ' + str(detail)[:220]))
        return ok

    # ── A) static ─────────────────────────────────────────────────────────
    import quickjs
    idx = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    tts = open(os.path.join(REPO, 'tts.js'), encoding='utf-8').read()
    b2map = json.load(open(os.path.join(REPO, 'audio/b2_map.json'), encoding='utf-8'))
    quiz = json.load(open(os.path.join(REPO, 'quiz-data.json'), encoding='utf-8'))

    ctx = quickjs.Context(); ctx.eval('var window = {};')
    for l in LANGS10:
        ctx.eval(open(os.path.join(REPO, 'data-%s.js' % l), encoding='utf-8').read())
        ctx.eval(open(os.path.join(REPO, 'patterns-%s.js' % l), encoding='utf-8').read())
    for f in ('data-situations-ext790.js', 'culture-humor-data.js', 'tone-slider-data.js', 'data-connectors-100.js',
              'mistakes-data.js', 'business-pack-data.js', 'travel-kit-data.js', 'vocab-data.js', 'data-vocab-ext3k.js',
              'data-us-drama-600.js', 'data-travel-lines-400.js'):
        ctx.eval(open(os.path.join(REPO, f), encoding='utf-8').read())

    def J(e):
        return json.loads(ctx.eval('JSON.stringify(%s)' % e))

    bp = J('window.MALPOP_BUSINESS_PACK')
    ext = J('window.MALPOP_SIT_EXT790')

    check('static.business.count_200', bp['count'] == 200 and len(bp['items']) == 200 and bp['free_count'] == 20
          and bp['per_lang'] == {'en': 30, 'ja': 20, 'zh': 20, 'es': 19, 'fr': 18, 'de': 19, 'vi': 18, 'th': 19, 'id': 18, 'pt': 19},
          (bp['count'], bp['per_lang']))
    ids = [x['id'] for x in bp['items']]
    texts = [x['text'].strip().lower() for x in bp['items']]
    free = sum(1 for x in bp['items'] if x['free_sample'])
    check('static.business.no_duplicates', len(set(ids)) == 200 and len(set(texts)) == 200 and free == 20 and
          all(x['free_sample'] is (int(x['id'].split('-')[-1]) <= 2) for x in bp['items']), (free,))
    newbiz = [x for x in bp['items'] if x['lang'] in ('es', 'fr', 'de', 'vi', 'th', 'id', 'pt') and int(x['id'].split('-')[-1]) >= 11]
    check('static.business.new60', len(newbiz) == 60 and all(not x['free_sample'] for x in newbiz)
          and all(all(x.get(k) for k in ('id', 'lang', 'category', 'situation_ko', 'text', 'rom', 'ko', 'tone', 'alt_casual', 'tip_ko')) for x in newbiz),
          len(newbiz))

    qs = quiz['ko']['questions']
    from collections import Counter
    qlang = Counter(q['lang'] for q in qs)
    qok = (len(qs) == 100 and len({q['id'] for q in qs}) == 100 and len({q['text'].strip().lower() for q in qs}) == 100
           and qlang == {'en': 15, 'zh': 15, 'ja': 14, 'es': 14, 'vi': 14, 'th': 14, 'fr': 14}
           and len({q['ko'] for q in qs[70:]}) == 30
           and all(len(q['options']) == 4 and len(set(q['options'])) == 4 and 0 <= q['answer'] < 4 and q['options'][q['answer']] == q['ko'] for q in qs)
           and all(q['flag'] and q['langName'] and q['tts'] and q['tag'] and q['tip'] for q in qs))
    check('static.quiz.hero_100', '100문제 중 오늘의 5문제' in (quiz['ko'].get('ui') or {}).get('sub', ''), (quiz['ko'].get('ui') or {}).get('sub'))
    check('static.quiz.100', qok, dict(qlang))

    tagc = Counter(x['tag'] for x in ext['lines']['en'])
    want_tag = {'직구·환불': 13, 'AI·업무': 13, 'SNS·댓글': 12, '운전·렌트카': 13, '반려·육아': 12, '집·부동산': 12, '팝업·공연': 12, '응급·분실': 13}
    need_keys = {'en': {'tag', 'text', 'ko', 'tip'}, 'zh': {'tag', 'text', 'pinyin', 'ko', 'tip'},
                 'ja': {'tag', 'text', 'reading', 'romaji', 'ko', 'tip'}}
    ext_ok = (ext['count'] == 1000 and ext['perLang'] == 100 and all(len(ext['lines'][l]) == 100 for l in LANGS10)
              and dict(tagc) == want_tag
              and all(set(x.keys()) == (need_keys.get(l) or {'tag', 'text', 'phonetic_ko', 'ko', 'tip'}) for l in LANGS10 for x in ext['lines'][l]))
    check('static.situations.1000', ext_ok, dict(tagc))
    dup = []
    for l in LANGS10:
        t = [x['text'].strip().lower() for x in ext['lines'][l]]
        if len(set(t)) != 100: dup.append(l)
    new_ko = [x['ko'] for x in ext['lines']['en'][79:]]
    check('static.situations.no_duplicates', not dup and len(set(new_ko)) == 21, dup)

    m = re.search(r'window\.MALPOP_AUDIO_B2_MAP\s*=\s*(\{.*?\n  \});', tts, re.S)
    b2t = json.loads(m.group(1)) if m else {}
    m2 = re.search(r'window\.MALPOP_AUDIO_MAP\s*=\s*(\{.*?\n  \});', tts, re.S)
    loc0 = json.loads(m2.group(1)) if m2 else {}
    m3 = re.search(r'window\.MALPOP_AUDIO_SAMPLE_MAP\s*=\s*(\{.*?\n  \});', tts, re.S)
    smp = json.loads(m3.group(1)) if m3 else {}
    loc = {}
    loc.update(loc0); loc.update(smp); loc.update(b2t)
    check('static.local_layers.32+150+31531', len(loc0) == 32 and len(smp) == 150, (len(loc0), len(smp)))
    check('static.tts.b2map.31531', len(b2t) == 31531 and len(b2map['map']) == 31531 and b2t == b2map['map'],
          (len(b2t), len(b2map['map'])))
    check('static.b2map.meta', b2map['count'] == 31531 and b2map.get('kinds') == {'situation': 13857, 'pattern': 5930, 'drama': 570, 'humor': 486,
          'tone': 287, 'connectors': 196, 'mistakes': 182, 'business': 190, 'travelkit': 24, 'vocab': 9809}
          and b2map.get('perLang') == {'en': 3672, 'zh': 3098, 'ja': 3095, 'es': 3086, 'vi': 3108, 'th': 3093, 'fr': 3090, 'de': 3085, 'id': 3110, 'pt': 3094},
          b2map.get('kinds'))
    check('static.local_map.31713', len(loc) == 31713, len(loc))
    check('static.index.cachebust', VER in idx and 'smalltalk.js?v=3.2' in idx and 'business-pack-data.js?v=2.0.0' in idx
          and 'business-pack-ui.js?v=1.2.0' in idx and 'global-search.js?v=1.5.0' in idx and 'quiz-engine.js?v=1.1.0' in idx
          and 'quiz-data.json?v=20270102' in idx)
    check('static.index.strings', all(s in idx for s in ('비즈니스 팩 200', '100문제', '100문제 중 오늘의 5문제, 1분이면 끝', '14,000', '24,270', '비즈니스 200'))
          and not any(s in idx for s in ('13,790', '24,000', '70문제', '비즈니스 140', '1,379', '13790')))
    check('static.index.no_무료', '무료' not in idx)
    check('static.onvia', 'ONVIA Co., Ltd.' in idx and 'TRADING' not in idx)
    check('static.index.heroTrust.31531', '원어민 AI MP3 31,531개 · by ONVIA' in idx)
    check('static.vipPass', 'id="vipPass"' in idx)
    check('static.smalltalk.ext.1000', 'const SIT_EXT_COUNT = 1000;' in open(os.path.join(REPO, 'smalltalk.js'), encoding='utf-8').read())

    # coverage: every new clip mapped to its id
    allk = set(b2t) | set(loc0) | set(smp)
    bad_map = [c['file_id'] for c in CLIPS if b2t.get(c['key']) != c['file_id']]
    check('static.new270.mapped', not bad_map and len(CLIPS) == 270, bad_map[:5])
    tl = {l: J("window.MALPOP_DATA['%s']['tts']" % l) for l in LANGS10}

    def clean(raw):
        return re.sub(r'\s+', ' ', re.sub(r'[\U0001F000-\U0001FAFF\u2190-\u27BF\uFE0F]', ' ', str(raw))).strip()

    bkeys = ['%s|%s' % (tl[x['lang']], clean(x['text'])) for x in bp['items']]
    check('static.business.200of200', len(set(bkeys)) == 200 and sum(1 for k in bkeys if k in allk) == 200,
          sum(1 for k in bkeys if k in allk))
    sk = 0
    for l in LANGS10:
        for x in ext['lines'][l]:
            sk += 1 if ('%s|%s' % (tl[l], clean(x['text']))) in allk else 0
    check('static.situations_ext.1000of1000', sk == 1000, sk)
    base_ok = 0
    for l in LANGS10:
        for x in J("window.MALPOP_DATA['%s']['lines']" % l):
            if ('%s|%s' % (tl[l], clean(x['text']))) in allk: base_ok += 1
    check('static.situations_base.13000mapped', base_ok == 13000, base_ok)
    pat = pn = 0
    for l in LANGS10:
        for p in J("window.MALPOP_PATTERNS['%s']" % l):
            for ex in p['examples']:
                pat += 1; pn += 1 if ('%s|%s' % (tl[l], clean(ex['text']))) in allk else 0
    check('static.pattern_examples_6000.100pct', pat == 6000 and pn == 6000, (pat, pn))
    tn = tnm = 0
    for s in J('window.MALPOP_KR_TONE.items'):
        for st in ('casual', 'polite', 'formal'):
            tn += 1; tnm += 1 if ('%s|%s' % (tl[s['lang']], clean(s[st]['text']))) in allk else 0
    check('static.tone.300of300', tn == 300 and tnm == 300, (tn, tnm))
    ck = set()
    for it in J('window.MALPOP_KR_CONNECTORS.items'):
        ts = [it['text']] + ([it['casual']['text']] if it.get('casual') else []) + ([it['polite']['text']] if it.get('polite') else []) + [it['ex']['text']]
        for t in ts: ck.add('%s|%s' % (tl[it['lang']], clean(t)))
    check('static.connectors.220of220', len(ck) == 220 and sum(1 for k in ck if k in allk) == 220, len(ck))
    mk = set('%s|%s' % (tl[x['lang']], clean(x['right'])) for x in J('window.MALPOP_MISTAKES.items'))
    check('static.mistakes.200of200', len(mk) == 200 and sum(1 for k in mk if k in allk) == 200, len(mk))

    bad_hash = []
    for line in open(os.path.join(WORK, 'legacy_sha256_before.txt'), encoding='utf-8'):
        h, rel = line.strip().split(None, 1)
        p = os.path.join(REPO, rel)
        if not os.path.exists(p) or gh(p) != h: bad_hash.append(rel)
    check('static.legacy_local_mp3.612.same', not bad_hash, bad_hash[:5])
    bad_meta = []
    for line in open('/workspace/work-kr-b2-wave25/legacy_meta_sha256_before.txt', encoding='utf-8'):
        h, rel = line.strip().split(None, 1)
        if not os.path.exists(os.path.join(REPO, rel)) or gh(os.path.join(REPO, rel)) != h: bad_meta.append(rel)
    check('static.meta.same', not bad_meta, bad_meta[:5])
    check('static.no_mp3_in_repo_b2', not os.path.exists(os.path.join(REPO, 'audio/b2')))

    # ── B) B2 ───────────────────────────────────────────────────────────────
    if not SKIP_B2:
        try:
            v = json.load(open(os.path.join(WORK, 'verify_b2_list.json'), encoding='utf-8'))
            check('b2.list.25014', v.get('ok') and v.get('objects') == 25014 and v.get('bytes') == 274934880
                  and v.get('old_objects') == 24744 and v.get('old_bytes') == 271094832 and v.get('wave_bytes') == 3840048, (v.get('objects'), v.get('bytes')))
        except Exception as e:  # noqa
            check('b2.list.error', False, repr(e)[:200])

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8841
        proc = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1', '--directory', REPO],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        wait_port(port)
        base = 'http://127.0.0.1:%d/index.html' % port

    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])

        def new_page(vp, init=None, mobile=False):
            ctxb = browser.new_context(viewport=vp, locale='ko-KR', is_mobile=mobile, has_touch=mobile)
            ctxb.add_init_script(HOOK)
            if init: ctxb.add_init_script(init)
            pg = ctxb.new_page()
            pg.on('console', lambda m: result['console'].append(m.text[:300]) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: result['pageerrors'].append(str(e)[:300]))
            if not LIVE:
                def fulfil(route):
                    fid = route.request.url.rsplit('/', 1)[-1][:-4]
                    fp = find_out(fid)
                    if fp: route.fulfill(path=fp, content_type='audio/mpeg')
                    else: route.fulfill(status=404, body=b'')
                pg.route('**://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/*.mp3', fulfil)
            return ctxb, pg

        def goto_home(pg):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(900)

        def wait_audio(pg, want, tries=120):
            for _ in range(tries):
                pg.wait_for_timeout(150)
                calls = pg.evaluate('() => window.__audioPlayCalls.slice()')
                for c in calls:
                    if c['src'].endswith(want):
                        return c
            return None

        def overflow(pg):
            return pg.evaluate("() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")

        played = []

        # ── 1) home labels + cache-bust (desktop 1280) ─────────────────────
        c1, pg = new_page({'width': 1280, 'height': 900})
        goto_home(pg)
        labels = pg.evaluate("""() => ({
          smalltalk: (document.getElementById('smalltalkCount')||{}).textContent || '',
          quizSub: (document.getElementById('quizBannerSub')||{}).textContent || '',
          packSub: (document.getElementById('packSubtitle')||{}).textContent || '',
          tabs: Array.from(document.querySelectorAll('.mode-tab[data-mode="pack"]')).map(b => b.textContent.trim()),
          gsTotal: (document.getElementById('gSearchTotal')||{}).textContent || '',
          gsScope: (document.querySelector('.gs-scope')||{}).textContent || '',
          desc: (document.querySelector('meta[name="description"]')||{}).content || '',
          scripts: Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(Boolean)
        })""")
        check('pw.home.labels', labels['smalltalk'] == '14,000개 멘트' and '100문제' in labels['quizSub']
              and '14,000개' in labels['packSub'] and all('14,000' in t for t in labels['tabs'])
              and labels['gsTotal'] == '총 24,270개 검색' and '상황 14,000' in labels['gsScope'] and '비즈니스 200' in labels['gsScope']
              and '14,000개' in labels['desc'] and '비즈니스 팩 200' in labels['desc'] and '퀴즈 100문제' in labels['desc'] and '24,270' in labels['desc'],
              labels['smalltalk'] + ' / ' + labels['quizSub'] + ' / ' + labels['gsTotal'])
        sv = labels['scripts']
        check('pw.scripts', VER in sv and 'smalltalk.js?v=3.2' in sv and 'business-pack-data.js?v=2.0.0' in sv
              and 'business-pack-ui.js?v=1.2.0' in sv and 'global-search.js?v=1.5.0' in sv and 'quiz-engine.js?v=1.1.0' in sv,
              [s for s in sv][:6])
        maps = pg.evaluate("() => ({b2: Object.keys(MalPopTTS.b2Map||{}).length, all: Object.keys(MalPopTTS.audioMap||{}).length})")
        check('pw.tts.maps', maps['b2'] == 31531 and maps['all'] == 31713, maps)
        ov_home_d = overflow(pg)
        check('pw.overflow.home.1280', ov_home_d == 0, ov_home_d)

        pg.evaluate("() => window.__malpopBusiness.openBusinessPack()")
        pg.wait_for_timeout(500)
        bstats = pg.evaluate("""() => {
          const q = s => document.querySelector(s);
          return {
            all: (q('#bpLangTabs .ctab[data-lang="all"] .ctab-n')||{}).textContent,
            en: (q('#bpLangTabs .ctab[data-lang="en"] .ctab-n')||{}).textContent,
            es: (q('#bpLangTabs .ctab[data-lang="es"] .ctab-n')||{}).textContent,
            vi: (q('#bpLangTabs .ctab[data-lang="vi"] .ctab-n')||{}).textContent,
            title: (q('#viewBusinessPack .chat-title b')||{}).textContent,
            intro: (q('#viewBusinessPack .pack-intro-desc')||{}).textContent
          };
        }""")
        check('pw.business.chips', bstats['all'] == '200' and bstats['en'] == '30' and bstats['es'] == '19' and bstats['vi'] == '18'
              and bstats['title'] == '💼 직장·비즈니스 팩 200' and ('180개는 Pro' in bstats['intro'] or '180개 Pro' in bstats['intro']), bstats)
        pg.evaluate("() => window.__malpopBusiness.setFilter('es', 'all')")
        pg.wait_for_timeout(300)
        es_cards = pg.evaluate("() => ({n: document.querySelectorAll('#bpScroll .bp-card').length, ids: Array.from(document.querySelectorAll('#bpScroll .bp-card')).map(c => c.dataset.id), lockedNew: document.querySelector('.bp-card[data-id=\"biz-es-011\"]') ? document.querySelector('.bp-card[data-id=\"biz-es-011\"]').className.includes('locked') : null})")
        check('pw.business.es.cards19', es_cards['n'] == 19 and es_cards['ids'][-1] == 'biz-es-019' and 'biz-es-011' in es_cards['ids'] and es_cards['lockedNew'] is True, es_cards['n'])
        ov_biz_d = overflow(pg)
        check('pw.overflow.business.1280', ov_biz_d == 0, ov_biz_d)

        pg.evaluate("() => window.__malpopSearch.open()")
        idx_n = 0
        for _ in range(80):
            pg.wait_for_timeout(250)
            idx_n = pg.evaluate("() => window.__malpopSearch.indexSize()")
            if idx_n >= 24270: break
        gs = pg.evaluate("() => ({n: window.__malpopSearch.indexSize(), sit: window.__malpopSearch.groupCount('sit'), biz: window.__malpopSearch.groupCount('biz'), total: (document.getElementById('gSearchTotal')||{}).textContent})")
        check('pw.search.24270', gs['n'] == 24270 and gs['sit'] == 14000 and gs['biz'] == 200 and gs['total'] == '총 24,270개 검색', gs)
        ov_gs_d = overflow(pg)
        check('pw.overflow.search.1280', ov_gs_d == 0, ov_gs_d)
        pg.evaluate("() => window.__malpopSearch.close()")
        qv = pg.evaluate("() => ({ver: (window.MalPopQuiz||{}).version})")
        qd = pg.evaluate("() => fetch('quiz-data.json?v=20270102').then(r => r.json()).then(d => ({n: d.ko.questions.length, built: d.built}))")
        check('pw.quiz.100', qv['ver'] == '1.1.0' and qd['n'] == 100, (qv, qd))
        oo = pg.evaluate("() => (document.body.innerText.match(/\\[object Object\\]/g) || []).length")
        check('pw.objectObject.1280', oo == 0, oo)
        pg.screenshot(path=os.path.join(SHOTS, 'desktop_home.png'))
        c1.close()

        # ── 2) VIP: business new clips + situation new clips playback ─────
        VIP = "try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}"
        c2, pv = new_page({'width': 1280, 'height': 900}, init=VIP)
        resps = []
        pv.on('response', lambda r: resps.append((r.status, r.headers.get('content-type', ''), r.url)) if '/kr/audio/b2/' in r.url else None)
        goto_home(pv)
        check('pw.vip.isPro', pv.evaluate("() => window.APP_IS_PRO === true"))
        pv.evaluate("() => window.__malpopBusiness.openBusinessPack()")
        pv.wait_for_timeout(400)
        pv.evaluate("() => window.__malpopBusiness.setFilter('es', 'all')")
        pv.wait_for_timeout(300)
        pv.locator('.bp-card[data-id="biz-es-011"] .bp-listen').first.click()
        a1 = wait_audio(pv, '/biz-es-011.mp3')
        check('pw.play.biz-es-011', a1 is not None and a1['src'].startswith(B2_BASE + 'audio/b2/'), a1 and a1['src'])
        played.append(('biz-es-011', a1 and a1['src']))
        pv.wait_for_timeout(300)
        pv.evaluate("() => window.__malpopBusiness.setFilter('pt', 'all')")
        pv.wait_for_timeout(300)
        pv.locator('.bp-card[data-id="biz-pt-019"] .bp-listen').first.click()
        a2 = wait_audio(pv, '/biz-pt-019.mp3')
        check('pw.play.biz-pt-019', a2 is not None and a2['src'].startswith(B2_BASE + 'audio/b2/'), a2 and a2['src'])
        played.append(('biz-pt-019', a2 and a2['src']))
        pv.wait_for_timeout(300)
        pv.evaluate("() => { window.__malpopBusiness.hideBusinessPack(); window.__malpop.openPack({ situation: '직구·환불' }); }")
        try:
            pv.wait_for_selector('#packScroll .line-card[data-i="1379"]', timeout=15000)
        except Exception:
            pass
        pv.wait_for_timeout(400)
        sit_en = pv.evaluate("""() => ({
          chips: Array.from(document.querySelectorAll('#moodTabs .mtab')).map(b => b.dataset.mood + ':' + (b.querySelector('.mt-n')||{}).textContent),
          cards: document.querySelectorAll('#packScroll .line-card').length,
          c1379: (document.querySelector('#packScroll .line-card[data-i="1379"]')||{}).innerText || ''
        })""")
        check('pw.situation.en.직구환불13', sit_en['cards'] == 13 and '직구·환불:13' in sit_en['chips'] and 'Can I cancel my order?' in sit_en['c1379'], (sit_en['cards'], sit_en['chips']))
        pv.locator('#packScroll .line-card[data-i="1379"] .act.listen').first.click()
        a3 = wait_audio(pv, '/sit-en-1379.mp3')
        check('pw.play.sit-en-1379', a3 is not None, a3 and a3['src'])
        played.append(('sit-en-1379', a3 and a3['src']))
        pv.wait_for_timeout(300)
        pv.locator('#ctabs .ctab[data-lang="th"]').first.click()
        pv.wait_for_timeout(500)
        pv.locator('#moodTabs .mtab[data-mood="직구·환불"]').first.click()
        pv.wait_for_timeout(500)
        thtxt = pv.evaluate("() => (document.querySelector('#packScroll .line-card[data-i=\"1379\"]')||{}).innerText || ''")
        check('pw.situation.th.1379', 'ยกเลิกคำสั่งซื้อได้ไหม' in thtxt, thtxt[:80])
        pv.locator('#packScroll .line-card[data-i="1379"] .act.listen').first.click()
        a4 = wait_audio(pv, '/sit-th-1379.mp3')
        check('pw.play.sit-th-1379', a4 is not None, a4 and a4['src'])
        played.append(('sit-th-1379', a4 and a4['src']))
        pv.wait_for_timeout(400)
        if LIVE:
            for fid, src in played:
                if not src: continue
                hit = [r for r in resps if r[2].endswith('/%s.mp3' % fid)]
                check('live.http.%s' % fid, bool(hit) and hit[0][0] in (200, 206) and 'audio/mpeg' in hit[0][1], hit[:1])
        else:
            for fid, src in played:
                if not src: continue
                hit = [r for r in resps if r[2].endswith('/%s.mp3' % fid)]
                check('local.route.%s' % fid, bool(hit) and hit[0][0] == 200 and 'audio/mpeg' in hit[0][1], hit[:1])
        oo2 = pv.evaluate("() => (document.body.innerText.match(/\\[object Object\\]/g) || []).length")
        check('pw.objectObject.vip', oo2 == 0, oo2)
        pv.screenshot(path=os.path.join(SHOTS, 'desktop_business.png'))
        c2.close()

        # ── 3) mobile 390×844 ─────────────────────────────────────────────
        c3, pm = new_page({'width': 390, 'height': 844}, init=VIP, mobile=True)
        goto_home(pm)
        ovs = {}
        ovs['home'] = overflow(pm)
        pm.evaluate("() => window.__malpopBusiness.openBusinessPack()")
        pm.wait_for_timeout(500)
        ovs['business'] = overflow(pm)
        pm.evaluate("() => { window.__malpopBusiness.hideBusinessPack(); window.__malpop.openPack({ situation: '직구·환불' }); }")
        try:
            pm.wait_for_selector('#packScroll .line-card[data-i="1379"]', timeout=15000)
        except Exception:
            pass
        pm.wait_for_timeout(400)
        ovs['pack'] = overflow(pm)
        pm.evaluate("() => window.__malpopSearch.open()")
        for _ in range(80):
            pm.wait_for_timeout(250)
            if pm.evaluate("() => window.__malpopSearch.indexSize()") >= 24270: break
        ovs['search'] = overflow(pm)
        check('pw.overflow.mobile.390', all(v == 0 for v in ovs.values()), ovs)
        check('pw.mobile.search.total', pm.evaluate("() => (document.getElementById('gSearchTotal')||{}).textContent") == '총 24,270개 검색')
        pm.screenshot(path=os.path.join(SHOTS, 'mobile_search.png'))
        c3.close()

        browser.close()

    if proc is not None:
        proc.terminate()

    # ── C) real B2 Range GET sample (live only) ────────────────────────────
    if LIVE and HEAD_SAMPLE > 0:
        import urllib.request
        done = 0
        for fid, src in played:
            if done >= HEAD_SAMPLE or not src: break
            done += 1
            try:
                req = urllib.request.Request(src, headers={'Range': 'bytes=0-1023', 'Origin': 'https://kr.malpop.com'})
                with urllib.request.urlopen(req, timeout=20) as r:
                    body = r.read(1024)
                    check('range.%s' % fid, r.status == 206 and r.headers.get('content-type', '').startswith('audio/mpeg')
                          and len(body) == 1024 and 'kr.malpop.com' in (r.headers.get('access-control-allow-origin') or ''),
                          '%s %s len=%d' % (r.status, r.headers.get('content-type'), len(body)))
            except Exception as e:  # noqa
                check('range.%s' % fid, False, repr(e)[:200])

    result['passed'] = sum(1 for k in result['order'] if result['checks'][k]['ok'])
    result['total'] = len(result['order'])
    result['console_errors'] = result['console']
    result['pageerrors'] = result['pageerrors']
    result['played'] = played
    json.dump(result, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nkr boost QA %s — %d/%d PASS · %s' % ('LIVE' if LIVE else 'LOCAL', result['passed'], result['total'], time.strftime('%Y-%m-%d %H:%M:%S')))
    if result['console']: print('console errors', result['console'][:5])
    if result['pageerrors']: print('page errors', result['pageerrors'][:5])
    sys.exit(0 if result['passed'] == result['total'] else 1)


if __name__ == '__main__':
    main()
