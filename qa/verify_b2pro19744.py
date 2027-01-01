#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ kr.malpop.com — Backblaze B2 PRO MP3 12차 (+1,000 → 19,744 · 상황 13,790 100% + 패턴 예문 6,000 100%) QA

  A. static: tts.js MALPOP_AUDIO_B2_MAP 19,744 keys (sit 13,647 + pat 5,930 + drama 167) / MALPOP_AUDIO_MAP = 182 + 19,744 = 19,926
     audio/b2_map.json 19,744 (wave1 500 + wave2 1,000 + wave3 2,000 + … + wave11 1,244 + wave12 1,000)
     index.html tts.js?v=20270101b2pro19744
     wave-12 clips (work-kr-b2-wave12-1000/clips.json) 1,000 unique keys+ids — ext790 789 (10개 언어) + 패턴 잔여 44 + 미드 167
     disjoint from wave 1..11 + local 182 · 상황멘트 13,790 100% (기본 12,970 PRO + ext790 790) · 핵심 패턴 예문 6,000 100%
     legacy local MP3 612 sha256 unchanged · privacy.html · vipPass · 무료 0 · no MP3 added to the repo (audio/b2/ absent)
  B. Backblaze B2 via S3 ListObjectsV2 (Class C only — no per-file HEAD loop):
     prefix kr/audio/b2/ = exactly 19,744 objects · every wave-1..12 id exists · size == local out mp3 · total 224,302,800 B
     (skip with --skip-b2)
  C. Playwright LOCAL (B2 audio bytes served from work out/ via route fulfil — zero B2 downloads):
     guest locked · VIP: wave-1..11 anchors still B2 · wave-12: sit-en-1300 (ext790) plays 1.0x + 🐢 0.75x via the
     '직구·환불' chip · pat-en-076-ex2 (pattern leftover) follows ex1 · drama dr-006 plays (미드 실현 표현 PRO) ·
     source() for all 10 languages · local layer first · console 0 · overflow 0
  D. --live: against https://kr.malpop.com/ — new tts.js loaded (v=20270101b2pro19744) · b2Map 19,744 · total 19,926 ·
     real <audio> playback of sit-en-1300 (situations ext790) + pat-en-076-ex2 (pattern) + dr-006 (drama) · 0 console errors
  E. --head-sample N (with --live): N real B2 Range GETs (default 4) → 200/206 + audio/mpeg + CORS
     (default sample: sit-en-1300 · dr-006 · sit-ja-1300 · pat-en-076-ex2)

usage: python3 qa/verify_b2pro19744.py [--live] [--skip-b2] [--head-sample 4] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-b2-wave12-1000')
WORK11 = os.path.join(ROOT, 'work-kr-b2-wave11-1244')
WORK10 = os.path.join(ROOT, 'work-kr-b2-wave10-2000')
WORK9 = os.path.join(ROOT, 'work-kr-b2-wave9-2000')
WORK8 = os.path.join(ROOT, 'work-kr-b2-wave8-2000')
WORK7 = os.path.join(ROOT, 'work-kr-b2-wave7-2000')
WORK6 = os.path.join(ROOT, 'work-kr-b2-wave6-2000')
WORK5 = os.path.join(ROOT, 'work-kr-b2-wave5-2000')
WORK4 = os.path.join(ROOT, 'work-kr-b2-wave4-2000')
WORK3 = os.path.join(ROOT, 'work-kr-b2-wave3-2000')
WORK2 = os.path.join(ROOT, 'work-kr-b2-1000')
WORK1 = os.path.join(ROOT, 'work-kr-b2-500')
LIVE = '--live' in sys.argv
SKIP_B2 = '--skip-b2' in sys.argv
SHOTS = os.path.join(WORK, 'qa_shots_live' if LIVE else 'qa_shots_local')
OUT = os.path.join(WORK, 'qa_live_result.json' if LIVE else 'qa_local_result.json')
HEAD_SAMPLE = 4
for i, a in enumerate(sys.argv):
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--head-sample' and i + 1 < len(sys.argv): HEAD_SAMPLE = int(sys.argv[i + 1])

VER = 'tts.js?v=20270101b2pro19744'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
C12 = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']        # wave 12 · 1,000
C11 = json.load(open(os.path.join(WORK11, 'clips.json'), encoding='utf-8'))['clips']      # wave 11 · 1,244
C10 = json.load(open(os.path.join(WORK10, 'clips.json'), encoding='utf-8'))['clips']      # wave 10 · 2,000
C9 = json.load(open(os.path.join(WORK9, 'clips.json'), encoding='utf-8'))['clips']        # wave 9 · 2,000
C8 = json.load(open(os.path.join(WORK8, 'clips.json'), encoding='utf-8'))['clips']        # wave 8 · 2,000
C7 = json.load(open(os.path.join(WORK7, 'clips.json'), encoding='utf-8'))['clips']        # wave 7 · 2,000
C6 = json.load(open(os.path.join(WORK6, 'clips.json'), encoding='utf-8'))['clips']        # wave 6 · 2,000
C5 = json.load(open(os.path.join(WORK5, 'clips.json'), encoding='utf-8'))['clips']        # wave 5 · 2,000
C4 = json.load(open(os.path.join(WORK4, 'clips.json'), encoding='utf-8'))['clips']        # wave 4 · 2,000
C3 = json.load(open(os.path.join(WORK3, 'clips.json'), encoding='utf-8'))['clips']        # wave 3 · 2,000
C2 = json.load(open(os.path.join(WORK2, 'clips.json'), encoding='utf-8'))['clips']        # wave 2 · 1,000
C1 = json.load(open(os.path.join(WORK1, 'clips.json'), encoding='utf-8'))['clips']        # wave 1 · 500
B2_TOTAL_BYTES = 224302800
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
    for w in (WORK, WORK11, WORK10, WORK9, WORK8, WORK7, WORK6, WORK5, WORK4, WORK3, WORK2, WORK1):
        p = os.path.join(w, 'out', fid + '.mp3')
        if os.path.exists(p):
            return p
    return None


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

    # ── A) static ──────────────────────────────────────────────────────────
    tts = open(os.path.join(REPO, 'tts.js'), encoding='utf-8').read()
    idx = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    b2map = json.load(open(os.path.join(REPO, 'audio/b2_map.json'), encoding='utf-8'))
    waves = (('1', C1), ('2', C2), ('3', C3), ('4', C4), ('5', C5), ('6', C6), ('7', C7), ('8', C8),
             ('9', C9), ('10', C10), ('11', C11), ('12', C12))
    ids = {n: set(c['file_id'] for c in C) for n, C in waves}
    keys = {n: set(c['key'] for c in C) for n, C in waves}
    prev = [n for n in ids if n != '12']
    check('static.wave12.clips.1000', len(C12) == 1000 and len(ids['12']) == 1000 and len(keys['12']) == 1000,
          (len(C12), len(ids['12']), len(keys['12'])))
    check('static.wave12.disjoint.wave1-11', not any(ids['12'] & ids[n] or keys['12'] & keys[n] for n in prev))
    comp = {k: sum(1 for c in C12 if c['kind'] == k) for k in ('situation', 'pattern', 'drama')}
    check('static.wave12.composition', comp == {'situation': 789, 'pattern': 44, 'drama': 167}, comp)
    want12 = {'en': 250, 'zh': 81, 'ja': 81, 'es': 82, 'vi': 84, 'th': 84, 'fr': 85, 'de': 87, 'id': 83, 'pt': 83}
    got12 = {l: sum(1 for c in C12 if c['lang'] == l) for l in want12}
    check('static.wave12.per_lang', got12 == want12, got12)
    sit12 = [c for c in C12 if c['kind'] == 'situation']
    check('static.wave12.sit_ranges', all(c['idx'] >= 1300 for c in sit12) and
          all((min(c['idx'] for c in sit12 if c['lang'] == l), max(c['idx'] for c in sit12 if c['lang'] == l)) ==
              (1300, 1378) for l in want12) and
          sorted(c['file_id'] for c in sit12 if c['lang'] == 'ja') ==
          sorted('sit-ja-%04d' % i for i in range(1300, 1379) if i != 1331))
    sk = json.load(open(os.path.join(WORK, 'sit_skips.json'), encoding='utf-8'))
    check('static.wave12.skips.1ja', sum(len(v) for v in sk['sit_ext790'].values()) == 1 and
          sk['sit_ext790']['ja'] == [{'idx': 1331, 'ext_idx': 31, 'text': '保険は含まれていますか？', 'why': 'key'}],
          sk['sit_ext790'])
    pat12 = [c for c in C12 if c['kind'] == 'pattern']
    check('static.wave12.pattern.44', len(pat12) == 44 and
          {l: sum(1 for c in pat12 if c['lang'] == l) for l in want12} ==
          {'en': 4, 'zh': 2, 'ja': 3, 'es': 3, 'vi': 5, 'th': 5, 'fr': 6, 'de': 8, 'id': 4, 'pt': 4} and
          all(re.match(r'^pat-[a-z]{2}-\d{3}-ex[12]$', c['file_id']) for c in pat12))
    dr12 = [c for c in C12 if c['kind'] == 'drama']
    check('static.wave12.drama.167', len(dr12) == 167 and dr12[0]['file_id'] == 'dr-006' and dr12[-1]['file_id'] == 'dr-177' and
          {c['cat'] for c in dr12} == {'sitcom', 'office'} and
          sum(1 for c in dr12 if c['cat'] == 'sitcom') == 95, (len(dr12), dr12[0]['file_id'], dr12[-1]['file_id']))
    adj12 = [c for c in C12 if c['tts'] != c['text']]
    check('static.wave12.spoken_only.1th', len(adj12) == 1 and adj12[0]['file_id'] == 'sit-th-1370' and
          adj12[0]['text'] == 'ช่วยด้วยครับ/ค่ะ' and adj12[0]['tts'] == 'ช่วยด้วยค่ะ', [(c['file_id'], c['text'], c['tts']) for c in adj12])
    check('static.wave12.spoken_no_slash', not any(re.search(r'[/()]', c['tts']) for c in C12),
          [c['file_id'] for c in C12 if re.search(r'[/()]', c['tts'])][:5])
    check('static.wave12.th_display_unchanged', 'ช่วยด้วยครับ/ค่ะ' in open(os.path.join(REPO, 'data-situations-ext790.js'), encoding='utf-8').read())

    check('static.b2map.json.19744', b2map['count'] == 19744 and len(b2map['map']) == 19744
          and set(b2map['map'].values()) == set().union(*[ids[n] for n in ids]),
          (b2map['count'], len(b2map['map'])))
    check('static.b2map.waves', all(b2map.get('waves', {}).get('wave%d' % n, {}).get('count') == c
                                    for n, c in ((1, 500), (2, 1000), (3, 2000), (4, 2000), (5, 2000), (6, 2000),
                                                 (7, 2000), (8, 2000), (9, 2000), (10, 2000), (11, 1244), (12, 1000))),
          b2map.get('waves', {}).keys())
    w12 = b2map.get('waves', {}).get('wave12', {})
    check('static.b2map.wave12.meta', w12.get('situations') == 789 and w12.get('patterns') == 44 and w12.get('drama') == 167, w12)
    check('static.b2map.perLang', b2map.get('perLang') == {'en': 2116, 'zh': 1960, 'ja': 1956, 'es': 1955, 'vi': 1966,
                                                           'th': 1961, 'fr': 1953, 'de': 1953, 'id': 1968, 'pt': 1956},
          b2map.get('perLang'))
    check('static.b2map.kinds', b2map.get('kinds') == {'situation': 13647, 'pattern': 5930, 'drama': 167}, b2map.get('kinds'))
    check('static.b2map.url.prefix', b2map['url'] == B2_BASE + 'audio/b2/<id>.mp3', b2map['url'])
    check('static.tts.b2_markers', all(k in tts for k in ['MALPOP_AUDIO_B2_BASE', 'MALPOP_AUDIO_B2_DIR', 'MALPOP_AUDIO_B2_MAP',
                                                          "'" + B2_BASE + "'", "audio/b2/"]))
    n_sit = len(re.findall(r'^\s+".*": "sit-[a-z]{2}-\d{4}",?$', tts, re.M))
    n_pat = len(re.findall(r'^\s+".*": "pat-[a-z]{2}-\d{3}-ex[12]",?$', tts, re.M))
    n_dr = len(re.findall(r'^\s+".*": "dr-\d{3}",?$', tts, re.M))
    check('static.tts.inline_keys.19744', n_sit == 13647 and n_pat == 5930 and n_dr == 167, (n_sit, n_pat, n_dr))
    check('static.tts.v2.8.header', 'v2.8 web' in tts and 'B2 PRO 19,744 MP3' in tts)
    check('static.index.cachebust', VER in idx)
    check('static.no_mp3_in_repo_b2', not os.path.exists(os.path.join(REPO, 'audio/b2')))

    # ── coverage: 상황 13,790 100% · 핵심 패턴 예문 6,000 100% ────────────────
    try:
        import quickjs as _qjs
        qctx = _qjs.Context(); qctx.eval('var window = {}; var document = {};')
        for l in ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'):
            qctx.eval(open(os.path.join(REPO, 'data-%s.js' % l), encoding='utf-8').read())
            qctx.eval(open(os.path.join(REPO, 'patterns-%s.js' % l), encoding='utf-8').read())
        qctx.eval(open(os.path.join(REPO, 'data-situations-ext790.js'), encoding='utf-8').read())
        qctx.eval(open(os.path.join(REPO, 'data-us-drama-600.js'), encoding='utf-8').read())
        allk = set(b2map['map'])
        for nm in ('MALPOP_AUDIO_MAP', 'MALPOP_AUDIO_SAMPLE_MAP'):
            mm = re.search(r'window\.' + nm + r'\s*=\s*(\{.*?\n  \});', tts, re.S)
            qctx.eval('var __m = ' + mm.group(1) + ';')
            allk |= set(json.loads(qctx.eval('JSON.stringify(__m)')))

        def _clean(raw):
            return re.sub(r'\s+', ' ', re.sub(r'[\U0001F000-\U0001FAFF\u2190-\u27BF\uFE0F]', ' ', str(raw))).strip()

        pro = unmapped = 0
        ext_total = ext_unmapped = 0
        pat_total = pat_unmapped = 0
        dr_total = dr_mapped = 0
        for l in ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'):
            d = json.loads(qctx.eval("JSON.stringify(window.MALPOP_DATA['%s'])" % l))
            for x in d['lines']:
                if x.get('free'): continue
                pro += 1
                if ('%s|%s' % (d['tts'], _clean(x['text']))) not in allk: unmapped += 1
            for x in json.loads(qctx.eval("JSON.stringify(window.MALPOP_SIT_EXT790['lines']['%s'])" % l)):
                ext_total += 1
                if ('%s|%s' % (d['tts'], _clean(x['text']))) not in allk: ext_unmapped += 1
            for p in json.loads(qctx.eval("JSON.stringify(window.MALPOP_PATTERNS['%s'])" % l)):
                for ex in p['examples']:
                    pat_total += 1
                    if ('%s|%s' % (d['tts'], _clean(ex['text']))) not in allk: pat_unmapped += 1
        for it in json.loads(qctx.eval("JSON.stringify(window.MALPOP_KR_DRAMA.items)")):
            dr_total += 1
            if ('en-US|' + _clean(it['en'])) in allk: dr_mapped += 1
        check('static.pro.situations_100pct.mapped', pro == 12970 and unmapped == 0, (pro, unmapped))
        check('static.ext790.100pct.mapped', ext_total == 790 and ext_unmapped == 0, (ext_total, ext_unmapped))
        check('static.pattern_examples_6000.100pct', pat_total == 6000 and pat_unmapped == 0, (pat_total, pat_unmapped))
        check('static.drama.197of600', dr_total == 600 and dr_mapped == 197, (dr_total, dr_mapped))
        check('static.local_map.19926', len(allk) == 19926, len(allk))
    except Exception as e:  # noqa
        check('static.coverage', False, repr(e)[:200])

    man = os.path.join(WORK, 'legacy_sha256_before.txt')
    bad_hash = []
    if os.path.exists(man):
        for line in open(man, encoding='utf-8'):
            h, rel = line.strip().split(None, 1)
            p = os.path.join(REPO, rel)
            if not os.path.exists(p) or gh(p) != h:
                bad_hash.append(rel)
    check('static.legacy_local_mp3.612.same', os.path.exists(man) and not bad_hash, bad_hash[:5])
    meta_man = os.path.join(WORK, 'legacy_meta_sha256_before.txt')
    bad_meta = []
    for line in open(meta_man, encoding='utf-8'):
        h, rel = line.strip().split(None, 1)
        if not os.path.exists(os.path.join(REPO, rel)) or gh(os.path.join(REPO, rel)) != h:
            bad_meta.append(rel)
    check('static.meta.same', not bad_meta, bad_meta)
    check('static.vipPass', 'id="vipPass"' in idx)
    check('static.index.no_무료', '무료' not in idx)
    check('static.wallpaper.916', 'viewEmergencyWall' in idx and os.path.exists(os.path.join(REPO, 'emergency-wallpaper-ui.js')))

    # ── B) B2 via S3 ListObjectsV2 (Class C only) ─────────────────────────
    if not SKIP_B2:
        try:
            import boto3
            from botocore.config import Config
            key_id = open(os.path.join(ROOT, 'work-b2/key_id.txt')).read().strip()
            s3 = boto3.client('s3', endpoint_url='https://s3.us-west-004.backblazeb2.com', aws_access_key_id=key_id,
                              aws_secret_access_key=os.environ['B2_APPLICATION_KEY'], region_name='us-west-004',
                              config=Config(signature_version='s3v4', retries={'max_attempts': 5, 'mode': 'standard'}))
            objs = {}
            for page in s3.get_paginator('list_objects_v2').paginate(Bucket='malpop-audio', Prefix='kr/audio/b2/'):
                for o in page.get('Contents', []):
                    objs[o['Key']] = o['Size']
            check('b2.list.objects.19744', len(objs) == 19744, len(objs))
            bad_sz = []
            for C, wd in ((C12, WORK), (C11, WORK11), (C10, WORK10), (C9, WORK9), (C8, WORK8), (C7, WORK7),
                          (C6, WORK6), (C5, WORK5), (C4, WORK4), (C3, WORK3), (C2, WORK2), (C1, WORK1)):
                for c in C:
                    if objs.get(c['b2_key']) != os.path.getsize(os.path.join(wd, 'out', c['file_id'] + '.mp3')):
                        bad_sz.append(c['file_id'])
            check('b2.list.sizes.match.19744', not bad_sz, bad_sz[:10])
            check('b2.list.fr3.resynth.9984', all(objs.get('kr/audio/b2/%s.mp3' % f) == 9984
                                                   for f in ('sit-fr-0124', 'sit-fr-0126', 'sit-fr-0128')))
            total = sum(objs.values())
            check('b2.list.bytes.%d' % B2_TOTAL_BYTES, total == B2_TOTAL_BYTES, total)
        except Exception as e:  # noqa
            check('b2.list.error', False, repr(e)[:200])

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8836
        proc = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1', '--directory', REPO],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        wait_port(port)
        base = 'http://127.0.0.1:%d/index.html' % port

    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage',
                                          '--autoplay-policy=no-user-gesture-required'])

        def new_page(vp, init=None, mobile=True):
            ctx = browser.new_context(viewport=vp, locale='ko-KR', is_mobile=mobile, has_touch=mobile)
            ctx.add_init_script(HOOK)
            if init:
                ctx.add_init_script(init)
            pg = ctx.new_page()
            pg.on('console', lambda m: result['console'].append(m.text[:300]) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: result['pageerrors'].append(str(e)[:300]))
            if not LIVE:
                def fulfil(route):
                    fid = route.request.url.rsplit('/', 1)[-1][:-4]
                    fp = find_out(fid)
                    if fp:
                        route.fulfill(path=fp, content_type='audio/mpeg')
                    else:
                        route.fulfill(status=404, body=b'')
                pg.route('**://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/*.mp3', fulfil)
            return ctx, pg

        def open_pack(pg, lang):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpop.openPack()")
            pg.wait_for_timeout(900)
            pg.locator('#ctabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(500)

        def ensure_card(pg, i):
            for _ in range(64):
                if pg.locator('#packScroll .line-card[data-i="%d"]' % i).count():
                    return True
                if not pg.locator('#packScroll .more-btn').count():
                    return False
                pg.locator('#packScroll .more-btn').click()
                pg.wait_for_timeout(300)
            return pg.locator('#packScroll .line-card[data-i="%d"]' % i).count() > 0

        def ensure_pat_card(pg, i):
            for _ in range(60):
                if pg.locator('#patScroll .line-card[data-i="%d"]' % i).count():
                    return True
                if not pg.locator('#patScroll .more-btn').count():
                    return False
                pg.locator('#patScroll .more-btn').click()
                pg.wait_for_timeout(300)
            return pg.locator('#patScroll .line-card[data-i="%d"]' % i).count() > 0

        def play(pg, sel, wait_n=40):
            n0 = pg.evaluate("() => window.__audioPlayCalls.length")
            pg.locator(sel).click()
            for _ in range(wait_n):
                pg.wait_for_timeout(150)
                calls = pg.evaluate("() => window.__audioPlayCalls.slice(%d)" % n0)
                if calls:
                    return calls[-1]
            return None

        def open_patterns(pg, lang='en'):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpopPatterns.openPatterns()")
            pg.wait_for_timeout(600)
            if lang != 'en':
                pg.locator('#patLangTabs .ctab[data-lang="%s"]' % lang).click()
                pg.wait_for_timeout(500)

        def open_drama(pg):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpopDrama.openDrama()")
            pg.wait_for_timeout(1500)

        def ext_chip(pg, label='직구·환불'):
            pg.locator('#moodTabs .mtab[data-mood="%s"]' % label).click()
            pg.wait_for_timeout(500)

        byid = {c['file_id']: c for c in C1 + C2 + C3 + C4 + C5 + C6 + C7 + C8 + C9 + C10 + C11 + C12}

        if not LIVE:
            # ── C1) guest · English situation screen ────────────────────────
            ctx, pg = new_page({'width': 390, 'height': 844})
            open_pack(pg, 'en')
            check('c.guest.pro_locked', pg.evaluate("() => window.APP_IS_PRO !== true"))
            check('c.guest.locked_cards', pg.locator('#packScroll .line-card.locked').count() > 0)
            check('c.guest.no_무료', '무료' not in pg.locator('#viewPack').inner_text())
            ctx.close()

            # ── C2) VIP · wave-11 anchor + wave-12 ext790 (sit-en-1300 …) ────
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            check('c.vip.pro_state', vpg.evaluate('() => window.APP_IS_PRO === true'))
            check('c.vip.locked=0', vpg.locator('#packScroll .line-card.locked').count() == 0)
            check('c.map.wave1.sit-en-0003=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['sit-en-0003']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.sit-en-1299=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['sit-en-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave12.sit-en-1300=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['sit-en-1300']['text'], ensure_ascii=False)) == 'b2')
            for l in ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'):
                c = byid['sit-%s-1300' % l]
                check('c.map.wave12.%s-1300=b2' % l, vpg.evaluate("() => MalPopTTS.source(%s, %s)" % (
                    json.dumps(c['tts_lang']), json.dumps(c['text'], ensure_ascii=False))) == 'b2')
            c_last = byid['sit-th-1378']
            check('c.map.wave12.th-1378=b2', vpg.evaluate("() => MalPopTTS.source('th-TH', %s)" % json.dumps(c_last['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave12.pat-en-076-ex2=b2', vpg.evaluate("() => MalPopTTS.source('en-US', 'How was your trip?')") == 'b2')
            check('c.map.wave12.pat-de-096-ex2=b2', vpg.evaluate("() => MalPopTTS.source('de-DE', %s)" % json.dumps(byid['pat-de-096-ex2']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave12.dr-006=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['dr-006']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave12.dr-177=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['dr-177']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave12.th-slash-display=b2', vpg.evaluate("() => MalPopTTS.source('th-TH', %s)" % json.dumps('ช่วยด้วยครับ/ค่ะ', ensure_ascii=False)) == 'b2')
            check('c.map.local.sample-first', vpg.evaluate("() => MalPopTTS.source('en-US', 'Hi there! Where to?')") == 'local')
            check('c.map.wave8.pattern.last=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps('I really value our relationship.', ensure_ascii=False)) == 'b2')
            # ext790 card: '직구·환불' chip → data-i 1300 (sit-en-1300) plays 1.0x then 🐢 0.75x
            ext_chip(vpg, '직구·환불')
            check('c.ext790.chip.card1300', vpg.locator('#packScroll .line-card[data-i="1300"]').count() == 1)
            cardtext = vpg.locator('#packScroll .line-card[data-i="1300"]').inner_text()
            check('c.ext790.card1300.text', "My order still hasn't arrived." in cardtext, cardtext.replace('\n', ' | ')[:120])
            c1 = play(vpg, '#packScroll .line-card[data-i="1300"] .act.listen')
            check('c.play.en.sit-en-1300.b2.1.0x', c1 and c1['src'].endswith('/kr/audio/b2/sit-en-1300.mp3') and abs(c1['rate'] - 1.0) < 1e-6, c1)
            vpg.wait_for_timeout(250)
            vpg.locator('#packScroll .line-card[data-i="1300"] .act.slow').click()
            vpg.wait_for_timeout(200)
            c2 = play(vpg, '#packScroll .line-card[data-i="1300"] .act.listen')
            check('c.play.en.sit-en-1300.b2.0.75x', c2 and c2['src'].endswith('/kr/audio/b2/sit-en-1300.mp3') and abs(c2['rate'] - 0.75) < 1e-6, c2)
            vpg.wait_for_timeout(150)
            vpg.locator('#packScroll .line-card[data-i="1300"] .act.slow').click()
            vpg.wait_for_timeout(150)
            # wave-11 anchor still plays (sit-en-1299 via 전체 chip)
            vpg.locator('#moodTabs .mtab[data-mood="전체"]').click()
            vpg.wait_for_timeout(500)
            ensure_card(vpg, 1299)
            c9p = play(vpg, '#packScroll .line-card[data-i="1299"] .act.listen')
            check('c.play.en.sit-en-1299.b2', c9p and c9p['src'].endswith('/kr/audio/b2/sit-en-1299.mp3'), c9p)
            vpg.wait_for_timeout(150)
            vpg.locator('#ctabs .ctab[data-lang="ja"]').click()
            vpg.wait_for_timeout(700)
            ext_chip(vpg, '직구·환불')
            jcard = vpg.locator('#packScroll .line-card[data-i="1300"]')
            check('c.ja.ext790.card1300.text', '注文した商品がまだ届きません。' in jcard.inner_text(), jcard.inner_text().replace('\n', ' | ')[:120])
            c3 = play(vpg, '#packScroll .line-card[data-i="1300"] .act.listen')
            check('c.play.ja.sit-ja-1300.b2', c3 and c3['src'].endswith('/kr/audio/b2/sit-ja-1300.mp3'), c3)
            vpg.wait_for_timeout(150)
            vpg.locator('#ctabs .ctab[data-lang="th"]').click()
            vpg.wait_for_timeout(700)
            ext_chip(vpg, '응급·분실')
            # 응급·분실 has 9 lines → last is idx 1378 (sit-th-1378); scroll the last card into view
            ensure = vpg.locator('#packScroll .more-btn')
            if ensure.count():
                ensure.click(); vpg.wait_for_timeout(400)
            thcard = vpg.locator('#packScroll .line-card[data-i="1378"]')
            check('c.th.ext790.card1378.text', 'กระเป๋าของฉันถูกขโมย' in thcard.inner_text(), thcard.inner_text().replace('\n', ' | ')[:120])
            c4 = play(vpg, '#packScroll .line-card[data-i="1378"] .act.listen')
            check('c.play.th.sit-th-1378.b2', c4 and c4['src'].endswith('/kr/audio/b2/sit-th-1378.mp3'), c4)
            vpg.wait_for_timeout(150)
            ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            vpg.screenshot(path=os.path.join(SHOTS, 'm-01-sit-ext790-wave12.png'))
            vctx.close()

            # ── C3) VIP · pattern leftover pat-en-076-ex2 (card idx 75) ─────
            pctx, ppg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(ppg, 'en')
            ensure_pat_card(ppg, 75)
            check('c.pat.card75_visible', ppg.locator('#patScroll .line-card[data-i="75"]').count() > 0)
            p1 = play(ppg, '#patScroll .line-card[data-i="75"] .pat-listen')
            check('c.pat.card75.ex1.b2(sit-en-0033)', p1 and p1['src'].endswith('/kr/audio/b2/sit-en-0033.mp3'), p1)
            p2 = None
            n0 = ppg.evaluate("() => window.__audioPlayCalls.length")
            for _ in range(90):
                ppg.wait_for_timeout(200)
                calls = ppg.evaluate("() => window.__audioPlayCalls")
                if len(calls) > n0 and calls[-1]['src'].endswith('/kr/audio/b2/pat-en-076-ex2.mp3'):
                    p2 = calls[-1]; break
            check('c.pat.card75.ex2.b2', p2 and p2['src'].endswith('/kr/audio/b2/pat-en-076-ex2.mp3'), p2)
            ppg.screenshot(path=os.path.join(SHOTS, 'm-02-pat-leftover-wave12.png'))
            pctx.close()

            # ── C4) VIP · drama dr-006 (미드 실전 표현 PRO) ──────────────────
            dctx, dpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_drama(dpg)
            check('c.drama.card.dr-006', dpg.locator('.dr-card[data-id="dr-006"]').count() == 1)
            drcard = dpg.locator('.dr-card[data-id="dr-006"]')
            check('c.drama.card.dr-006.text', 'My mom is on the phone.' in drcard.inner_text(), drcard.inner_text().replace('\n', ' | ')[:120])
            d1 = play(dpg, '.dr-card[data-id="dr-006"] .act.listen')
            check('c.play.drama.dr-006.b2', d1 and d1['src'].endswith('/kr/audio/b2/dr-006.mp3'), d1)
            dpg.wait_for_timeout(200)
            d2 = play(dpg, '.dr-card[data-id="dr-006"] .act.slow')
            check('c.play.drama.dr-006.b2.0.8x', d2 and d2['src'].endswith('/kr/audio/b2/dr-006.mp3') and abs(d2['rate'] - 0.8) < 1e-6, d2)
            ovd0 = dpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.drama.overflow.390=0', ovd0['sw'] <= ovd0['iw'], ovd0)
            dpg.screenshot(path=os.path.join(SHOTS, 'm-03-drama-wave12.png'))
            dctx.close()

            # ── C5) desktop 1280 ────────────────────────────────────────────
            wctx, wpg = new_page({'width': 1280, 'height': 900}, mobile=False,
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(wpg, 'en')
            ext_chip(wpg, '직구·환불')
            w1 = play(wpg, '#packScroll .line-card[data-i="1300"] .act.listen')
            check('d.desktop.play.sit-en-1300.b2', w1 and w1['src'].endswith('/kr/audio/b2/sit-en-1300.mp3'), w1)
            ovw = wpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.overflow.1280=0', ovw['sw'] <= ovw['iw'], ovw)
            wpg.screenshot(path=os.path.join(SHOTS, 'd-01-sit-ext790-wave12.png'))
            wctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        else:
            # ── D) LIVE: new bundle + 3 real <audio> plays (no route fulfil) ──
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            facts = vpg.evaluate("""() => ({
                scripts: Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('tts.js') === 0),
                b2: Object.keys(window.MalPopTTS.b2Map || {}).length,
                total: Object.keys(MalPopTTS.audioMap || {}).length,
                w11en: window.MalPopTTS.source('en-US', 'All my travel photos disappeared.'),
                w12en: window.MalPopTTS.source('en-US', "My order still hasn't arrived."),
                w12zh: window.MalPopTTS.source('zh-CN', '我订的东西还没到。'),
                w12ja: window.MalPopTTS.source('ja-JP', '注文した商品がまだ届きません。'),
                w12es: window.MalPopTTS.source('es-ES', 'Mi pedido todavía no ha llegado.'),
                w12vi: window.MalPopTTS.source('vi-VN', 'Đơn hàng của tôi vẫn chưa đến.'),
                w12th: window.MalPopTTS.source('th-TH', 'สินค้าที่สั่งยังไม่มาเลย'),
                w12fr: window.MalPopTTS.source('fr-FR', "Ma commande n'est toujours pas arrivée."),
                w12de: window.MalPopTTS.source('de-DE', 'Meine Bestellung ist immer noch nicht angekommen.'),
                w12id: window.MalPopTTS.source('id-ID', 'Pesanan saya belum sampai juga.'),
                w12pt: window.MalPopTTS.source('pt-BR', 'Meu pedido ainda não chegou.'),
                w12pat: window.MalPopTTS.source('en-US', 'How was your trip?'),
                w12dr: window.MalPopTTS.source('en-US', %s),
                w12thslash: window.MalPopTTS.source('th-TH', 'ช่วยด้วยครับ/ค่ะ'),
                pro: window.APP_IS_PRO === true })""" % json.dumps(byid['dr-006']['text'], ensure_ascii=False))
            result['live_facts'] = facts
            check('d.live.script', facts['scripts'] == [VER], facts['scripts'])
            check('d.live.b2map.19744', facts['b2'] == 19744 and facts['total'] == 19926, (facts['b2'], facts['total']))
            check('d.live.wave11.anchor=b2', facts['w11en'] == 'b2', facts['w11en'])
            for k in ('w12en', 'w12zh', 'w12ja', 'w12es', 'w12vi', 'w12th', 'w12fr', 'w12de', 'w12id', 'w12pt', 'w12pat', 'w12dr', 'w12thslash'):
                check('d.live.%s=b2' % k, facts[k] == 'b2', facts[k])
            ext_chip(vpg, '직구·환불')
            l1 = play(vpg, '#packScroll .line-card[data-i="1300"] .act.listen', wait_n=90)
            check('d.live.play.sit-en-1300.b2', l1 and l1['src'].endswith('/kr/audio/b2/sit-en-1300.mp3'), l1)
            ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.live.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            vpg.wait_for_timeout(400)
            vctx.close()

            pctx, ppg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(ppg, 'en')
            ensure_pat_card(ppg, 75)
            l2a = play(ppg, '#patScroll .line-card[data-i="75"] .pat-listen', wait_n=90)
            n0 = ppg.evaluate("() => window.__audioPlayCalls.length")
            l2 = None
            for _ in range(120):
                ppg.wait_for_timeout(200)
                calls = ppg.evaluate("() => window.__audioPlayCalls")
                if len(calls) > n0 and calls[-1]['src'].endswith('/kr/audio/b2/pat-en-076-ex2.mp3'):
                    l2 = calls[-1]; break
            check('d.live.play.pat-en-076-ex2.b2', l2 and l2['src'].endswith('/kr/audio/b2/pat-en-076-ex2.mp3'), (l2a, l2))
            ppg.wait_for_timeout(300)
            pctx.close()

            dctx, dpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_drama(dpg)
            l3 = play(dpg, '.dr-card[data-id="dr-006"] .act.listen', wait_n=90)
            check('d.live.play.dr-006.b2', l3 and l3['src'].endswith('/kr/audio/b2/dr-006.mp3'), l3)
            dpg.wait_for_timeout(400)
            dctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        browser.close()

    if proc: proc.terminate()

    # ── E) LIVE only: a few real B2 Range GETs (Class B — free, tiny bytes) ──
    if LIVE and HEAD_SAMPLE > 0:
        import urllib.request
        ids_order = ['sit-en-1300', 'dr-006', 'sit-ja-1300', 'pat-en-076-ex2', 'sit-th-1378', 'dr-177']
        sample = [byid[i] for i in ids_order if i in byid][:HEAD_SAMPLE]
        bad, rows = [], []
        for c in sample:
            try:
                req = urllib.request.Request(c['url'], headers={'Range': 'bytes=0-1023', 'Origin': 'https://kr.malpop.com'})
                with urllib.request.urlopen(req, timeout=20) as r:
                    ct = r.headers.get('Content-Type', ''); acao = r.headers.get('Access-Control-Allow-Origin')
                    cr = r.headers.get('Content-Range') or ''
                    rows.append({'id': c['file_id'], 'status': r.status, 'ct': ct, 'acao': acao, 'clen': cr or r.headers.get('Content-Length')})
                    if r.status not in (200, 206) or not ct.startswith('audio/mpeg') or 'kr.malpop.com' not in (acao or ''):
                        bad.append((c['file_id'], r.status, ct, acao))
                    if not cr.endswith('/%d' % os.path.getsize(find_out(c['file_id']))):
                        bad.append((c['file_id'], 'content-range', cr, os.path.getsize(find_out(c['file_id']))))
            except Exception as e:  # noqa
                bad.append((c['file_id'], 'ERR', str(e)[:100]))
            time.sleep(0.2)
        result['head_rows'] = rows
        check('e.live.b2_range_gets.%d' % len(sample), not bad and len(sample) == HEAD_SAMPLE, bad or rows)

    passed = sum(1 for k in result['order'] if result['checks'][k]['ok'])
    result['passed'], result['total'] = passed, len(result['order'])
    json.dump(result, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n%d/%d PASS -> %s' % (passed, len(result['order']), OUT))
    if result['failed']:
        print('FAILED:', result['failed'])


if __name__ == '__main__':
    main()
