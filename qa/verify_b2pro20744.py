#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ kr.malpop.com — Backblaze B2 PRO MP3 13차 (+1,000 → 20,744 · 미드 PRO 100% + 유머 100% + 눈치·온도 앞 111) QA

  A. static: tts.js MALPOP_AUDIO_B2_MAP 20,744 keys (sit 13,647 + pat 5,930 + drama 570 + humor 486 + tone 111)
     / MALPOP_AUDIO_MAP = 182 + 20,744 = 20,926 · audio/b2_map.json 20,744 (wave1 500 + wave2 1,000 + … + wave12 1,000 + wave13 1,000)
     index.html tts.js?v=20270101b2pro20744
     wave-13 clips (work-kr-b2-wave13/clips.json) 1,000 unique keys+ids — drama 403 (dr-178~dr-600) + humor 486 (hum-<lang>-NN) + tone 111 (tone-<lang>-NN-<stage>)
     disjoint from wave 1..12 + local 182 · 미드 600 = 600/600 · 유머 500 = 500/500 · 눈치·온도 124/300 (잔여 176)
     legacy local MP3 612 sha256 unchanged · privacy.html/hermes.css/hermes.js · vipPass · 무료 0 · no MP3 added to the repo (audio/b2/ absent)
  B. Backblaze B2 via S3 ListObjectsV2 (Class C only — no per-file HEAD loop):
     prefix kr/audio/b2/ = exactly 20,744 objects · every wave-1..13 id exists · size == local out mp3 · total 238,660,224 B
     (skip with --skip-b2)
  C. Playwright LOCAL (B2 audio bytes served from work out/ via route fulfil — zero B2 downloads):
     guest locked · VIP: wave-1..12 anchors still B2 · wave-13: drama dr-178 (검색 → 1.0x + 0.8x) · humor hum-en-02 ·
     humor 표시문/발성문 분리 4건 (Guapa / guapo · ばえる（映える） · 555 · Bapak / Ibu) · tone kr-en-02 polite → casual → formal ·
     tone fr-02 casual · console 0 · overflow 0
  D. --live: against https://kr.malpop.com/ — new tts.js loaded (v=20270101b2pro20744) · b2Map 20,744 · total 20,926 ·
     real <audio> playback of dr-178 (drama) + hum-en-02 (humor) + tone-en-02-casual (tone) · 0 console errors · 0 [object Object]
  E. --head-sample N (with --live): N real B2 Range GETs (default 4) → 200/206 + audio/mpeg + CORS
     (default sample: dr-178 · hum-en-02 · tone-en-02-casual · hum-es-43)

usage: python3 qa/verify_b2pro20744.py [--live] [--skip-b2] [--head-sample 4] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-b2-wave13')
WORK12 = os.path.join(ROOT, 'work-kr-b2-wave12-1000')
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

VER = 'tts.js?v=20270101b2pro20744'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
LANGS10 = ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt')
C13 = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']        # wave 13 · 1,000
C12 = json.load(open(os.path.join(WORK12, 'clips.json'), encoding='utf-8'))['clips']      # wave 12 · 1,000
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
B2_TOTAL_BYTES = 238660224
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
    for w in (WORK, WORK12, WORK11, WORK10, WORK9, WORK8, WORK7, WORK6, WORK5, WORK4, WORK3, WORK2, WORK1):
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
             ('9', C9), ('10', C10), ('11', C11), ('12', C12), ('13', C13))
    ids = {n: set(c['file_id'] for c in C) for n, C in waves}
    keys = {n: set(c['key'] for c in C) for n, C in waves}
    prev = [n for n in ids if n != '13']
    check('static.wave13.clips.1000', len(C13) == 1000 and len(ids['13']) == 1000 and len(keys['13']) == 1000,
          (len(C13), len(ids['13']), len(keys['13'])))
    check('static.wave13.disjoint.wave1-12', not any(ids['13'] & ids[n] or keys['13'] & keys[n] for n in prev))
    comp = {k: sum(1 for c in C13 if c['kind'] == k) for k in ('drama', 'humor', 'tone')}
    check('static.wave13.composition', comp == {'drama': 403, 'humor': 486, 'tone': 111}, comp)
    want13 = {'en': 479, 'zh': 76, 'ja': 76, 'es': 75, 'vi': 47, 'th': 47, 'fr': 54, 'de': 48, 'id': 50, 'pt': 48}
    got13 = {l: sum(1 for c in C13 if c['lang'] == l) for l in want13}
    check('static.wave13.per_lang', got13 == want13, got13)
    dr13 = [c for c in C13 if c['kind'] == 'drama']
    dr_sample_ids = set('dr-%03d' % i for b in (201, 301, 401, 501) for i in range(b, b + 5))
    check('static.wave13.drama.403', len(dr13) == 403 and dr13[0]['file_id'] == 'dr-178' and dr13[-1]['file_id'] == 'dr-600'
          and sorted(c['file_id'] for c in dr13) == ['dr-%03d' % i for i in range(178, 601) if 'dr-%03d' % i not in dr_sample_ids]
          and {c['cat'] for c in dr13} == {'office', 'romance', 'clash', 'investigation', 'reaction'}
          and {k: sum(1 for c in dr13 if c['cat'] == k) for k in ('office', 'romance', 'clash', 'investigation', 'reaction')} ==
          {'office': 23, 'romance': 95, 'clash': 95, 'investigation': 95, 'reaction': 95}
          and all(c['tier'] == 'pro' and c['voice'] == 'en-US-JennyNeural' for c in dr13),
          (len(dr13), dr13[0]['file_id'], dr13[-1]['file_id']))
    hu13 = [c for c in C13 if c['kind'] == 'humor']
    check('static.wave13.humor.486', len(hu13) == 486 and all(re.match(r'^hum-[a-z]{2}-\d{2}$', c['file_id']) for c in hu13)
          and {k: sum(1 for c in hu13 if c['lang'] == k) for k in LANGS10} ==
          {'en': 49, 'zh': 49, 'ja': 49, 'es': 49, 'vi': 47, 'th': 47, 'fr': 50, 'de': 48, 'id': 50, 'pt': 48}
          and {k: sum(1 for c in hu13 if c['type'] == k) for k in ('유머·드립', '속뜻·완곡', '말장난', '문화 반전')} ==
          {'유머·드립': 129, '속뜻·완곡': 122, '말장난': 122, '문화 반전': 113},
          (len(hu13), {k: sum(1 for c in hu13 if c['lang'] == k) for k in LANGS10}))
    tn13 = [c for c in C13 if c['kind'] == 'tone']
    check('static.wave13.tone.111', len(tn13) == 111 and tn13[0]['file_id'] == 'tone-en-02-casual' and tn13[-1]['file_id'] == 'tone-fr-02-casual'
          and all(re.match(r'^tone-[a-z]{2}-\d{2}-(casual|polite|formal)$', c['file_id']) for c in tn13)
          and {k: sum(1 for c in tn13 if c['lang'] == k) for k in ('en', 'ja', 'zh', 'es', 'fr')} ==
          {'en': 27, 'ja': 27, 'zh': 27, 'es': 26, 'fr': 4}
          and {k: sum(1 for c in tn13 if c['stage'] == k) for k in ('casual', 'polite', 'formal')} ==
          {'casual': 38, 'polite': 37, 'formal': 36},
          (len(tn13), tn13[0]['file_id'], tn13[-1]['file_id']))
    adj13 = sorted([c for c in C13 if c['tts'] != c['text']], key=lambda c: c['file_id'])
    check('static.wave13.spoken_overrides.4',
          [(c['file_id'], c['text'], c['tts']) for c in adj13] ==
          [('hum-es-43', 'Guapa / guapo', 'Guapa o guapo'), ('hum-id-09', 'Bapak / Ibu', 'Bapak atau Ibu'),
           ('hum-ja-13', 'ばえる（映える）', 'ばえる'), ('hum-th-16', '555', 'ห้า ห้า ห้า')],
          [(c['file_id'], c['text'], c['tts']) for c in adj13])
    check('static.wave13.spoken_no_slash', not any(re.search(r'[/()]', c['tts']) for c in C13),
          [c['file_id'] for c in C13 if re.search(r'[/()]', c['tts'])][:5])
    hum_data = open(os.path.join(REPO, 'culture-humor-data.js'), encoding='utf-8').read()
    check('static.wave13.humor_display_unchanged',
          all(s in hum_data for s in ('Guapa / guapo', 'Bapak / Ibu', 'ばえる（映える）', '"555"')))

    check('static.b2map.json.20744', b2map['count'] == 20744 and len(b2map['map']) == 20744
          and set(b2map['map'].values()) == set().union(*[ids[n] for n in ids]),
          (b2map['count'], len(b2map['map'])))
    check('static.b2map.waves', all(b2map.get('waves', {}).get('wave%d' % n, {}).get('count') == c
                                    for n, c in ((1, 500), (2, 1000), (3, 2000), (4, 2000), (5, 2000), (6, 2000),
                                                 (7, 2000), (8, 2000), (9, 2000), (10, 2000), (11, 1244), (12, 1000), (13, 1000))),
          b2map.get('waves', {}).keys())
    w13 = b2map.get('waves', {}).get('wave13', {})
    check('static.b2map.wave13.meta', w13.get('drama') == 403 and w13.get('humor') == 486 and w13.get('tone') == 111, w13)
    check('static.b2map.perLang', b2map.get('perLang') == {'en': 2595, 'zh': 2036, 'ja': 2032, 'es': 2030, 'vi': 2013,
                                                           'th': 2008, 'fr': 2007, 'de': 2001, 'id': 2018, 'pt': 2004},
          b2map.get('perLang'))
    check('static.b2map.kinds', b2map.get('kinds') == {'situation': 13647, 'pattern': 5930, 'drama': 570, 'humor': 486, 'tone': 111},
          b2map.get('kinds'))
    check('static.b2map.url.prefix', b2map['url'] == B2_BASE + 'audio/b2/<id>.mp3', b2map['url'])
    check('static.tts.b2_markers', all(k in tts for k in ['MALPOP_AUDIO_B2_BASE', 'MALPOP_AUDIO_B2_DIR', 'MALPOP_AUDIO_B2_MAP',
                                                          "'" + B2_BASE + "'", "audio/b2/"]))
    n_sit = len(re.findall(r'^\s+".*": "sit-[a-z]{2}-\d{4}",?$', tts, re.M))
    n_pat = len(re.findall(r'^\s+".*": "pat-[a-z]{2}-\d{3}-ex[12]",?$', tts, re.M))
    n_dr = len(re.findall(r'^\s+".*": "dr-\d{3}",?$', tts, re.M))
    n_hum = len(re.findall(r'^\s+".*": "hum-[a-z]{2}-\d{2}",?$', tts, re.M))
    n_tone = len(re.findall(r'^\s+".*": "tone-[a-z]{2}-\d{2}-(?:casual|polite|formal)",?$', tts, re.M))
    check('static.tts.inline_keys.20744', (n_sit, n_pat, n_dr, n_hum, n_tone) == (13647, 5930, 570, 486, 111),
          (n_sit, n_pat, n_dr, n_hum, n_tone))
    check('static.tts.v2.9.header', 'v2.9 web' in tts and 'B2 PRO 20,744 MP3' in tts)
    check('static.index.cachebust', VER in idx)
    check('static.no_mp3_in_repo_b2', not os.path.exists(os.path.join(REPO, 'audio/b2')))

    # ── coverage: 미드 600/600 · 유머 500/500 · 눈치·온도 124/300 ──────────────
    try:
        import quickjs as _qjs
        qctx = _qjs.Context(); qctx.eval('var window = {}; var document = {};')
        for l in LANGS10:
            qctx.eval(open(os.path.join(REPO, 'data-%s.js' % l), encoding='utf-8').read())
            qctx.eval(open(os.path.join(REPO, 'patterns-%s.js' % l), encoding='utf-8').read())
        for f in ('data-situations-ext790.js', 'data-us-drama-600.js', 'culture-humor-data.js', 'tone-slider-data.js'):
            qctx.eval(open(os.path.join(REPO, f), encoding='utf-8').read())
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
        for l in LANGS10:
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
        hu_total = hu_mapped = 0
        for it in json.loads(qctx.eval("JSON.stringify(window.MALPOP_CULTURE_HUMOR.items)")):
            hu_total += 1
            tl = json.loads(qctx.eval("JSON.stringify(window.MALPOP_DATA['%s']['tts'])" % it['lang']))
            if ('%s|%s' % (tl, _clean(it['phrase']))) in allk: hu_mapped += 1
        tn_total = tn_mapped = 0
        for s in json.loads(qctx.eval("JSON.stringify(window.MALPOP_KR_TONE.items)")):
            tl = json.loads(qctx.eval("JSON.stringify(window.MALPOP_DATA['%s']['tts'])" % s['lang']))
            for st in ('casual', 'polite', 'formal'):
                tn_total += 1
                if ('%s|%s' % (tl, _clean(s[st]['text']))) in allk: tn_mapped += 1
        check('static.pro.situations_100pct.mapped', pro == 12970 and unmapped == 0, (pro, unmapped))
        check('static.ext790.100pct.mapped', ext_total == 790 and ext_unmapped == 0, (ext_total, ext_unmapped))
        check('static.pattern_examples_6000.100pct', pat_total == 6000 and pat_unmapped == 0, (pat_total, pat_unmapped))
        check('static.drama.600of600', dr_total == 600 and dr_mapped == 600, (dr_total, dr_mapped))
        check('static.humor.500of500', hu_total == 500 and hu_mapped == 500, (hu_total, hu_mapped))
        check('static.tone.124of300', tn_total == 300 and tn_mapped == 124, (tn_total, tn_mapped))
        check('static.local_map.20926', len(allk) == 20926, len(allk))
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
            check('b2.list.objects.20744', len(objs) == 20744, len(objs))
            bad_sz = []
            for C, wd in ((C13, WORK), (C12, WORK12), (C11, WORK11), (C10, WORK10), (C9, WORK9), (C8, WORK8), (C7, WORK7),
                          (C6, WORK6), (C5, WORK5), (C4, WORK4), (C3, WORK3), (C2, WORK2), (C1, WORK1)):
                for c in C:
                    if objs.get(c['b2_key']) != os.path.getsize(os.path.join(wd, 'out', c['file_id'] + '.mp3')):
                        bad_sz.append(c['file_id'])
            check('b2.list.sizes.match.20744', not bad_sz, bad_sz[:10])
            check('b2.list.hum-fr-30.retake.4656', objs.get('kr/audio/b2/hum-fr-30.mp3') == 4656,
                  objs.get('kr/audio/b2/hum-fr-30.mp3'))
            total = sum(objs.values())
            check('b2.list.bytes.%d' % B2_TOTAL_BYTES, total == B2_TOTAL_BYTES, total)
        except Exception as e:  # noqa
            check('b2.list.error', False, repr(e)[:200])

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8837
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

        def play(pg, sel, wait_n=40):
            n0 = pg.evaluate("() => window.__audioPlayCalls.length")
            pg.locator(sel).click()
            for _ in range(wait_n):
                pg.wait_for_timeout(150)
                calls = pg.evaluate("() => window.__audioPlayCalls.slice(%d)" % n0)
                if calls:
                    return calls[-1]
            return None

        def open_pack(pg, lang):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpop.openPack()")
            pg.wait_for_timeout(900)
            pg.locator('#ctabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(500)

        def open_drama(pg):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpopDrama.openDrama()")
            pg.wait_for_timeout(1500)

        def drama_search(pg, q):
            pg.locator('#drSearchInput').fill(q)
            pg.wait_for_timeout(700)

        def open_humor(pg, lang='en'):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpopHumor.openHumor()")
            pg.wait_for_timeout(900)
            pg.locator('#humorLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(600)

        def open_tone(pg, lang='en'):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpopTone.openTone()")
            pg.wait_for_timeout(900)
            pg.locator('#tsLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(600)

        byid = {c['file_id']: c for c in C1 + C2 + C3 + C4 + C5 + C6 + C7 + C8 + C9 + C10 + C11 + C12 + C13}

        if not LIVE:
            # ── C1) guest · English situation screen ────────────────────────
            ctx, pg = new_page({'width': 390, 'height': 844})
            open_pack(pg, 'en')
            check('c.guest.pro_locked', pg.evaluate("() => window.APP_IS_PRO !== true"))
            check('c.guest.locked_cards', pg.locator('#packScroll .line-card.locked').count() > 0)
            check('c.guest.no_무료', '무료' not in pg.locator('#viewPack').inner_text())
            ctx.close()

            # ── C2) VIP · map sources (anchors + wave-13 keys) ──────────────
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            check('c.vip.pro_state', vpg.evaluate('() => window.APP_IS_PRO === true'))
            check('c.vip.locked=0', vpg.locator('#packScroll .line-card.locked').count() == 0)
            check('c.map.wave1.sit-en-0003=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['sit-en-0003']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave12.sit-en-1300=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['sit-en-1300']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave13.dr-178=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['dr-178']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave13.dr-600=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['dr-600']['text'], ensure_ascii=False)) == 'b2')
            for fid in ('hum-en-02', 'hum-ja-13', 'hum-es-43', 'hum-th-16', 'hum-id-09', 'hum-th-44',
                        'tone-en-02-casual', 'tone-en-02-formal', 'tone-ja-02-polite', 'tone-zh-02-casual', 'tone-fr-02-casual'):
                c = byid[fid]
                check('c.map.wave13.%s=b2' % fid, vpg.evaluate("() => MalPopTTS.source(%s, %s)" % (
                    json.dumps(c['tts_lang']), json.dumps(c['text'], ensure_ascii=False))) == 'b2')
            check('c.map.local.sample-first', vpg.evaluate("() => MalPopTTS.source('en-US', 'Hi there! Where to?')") == 'local')
            vctx.close()

            # ── C3) VIP · drama dr-178 (검색 → 듣기 1.0x / 0.8x) ─────────────
            dctx, dpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_drama(dpg)
            drama_search(dpg, 'new software is bad')
            check('c.drama.card.dr-178', dpg.locator('.dr-card[data-id="dr-178"]').count() == 1,
                  dpg.locator('#drScroll .dr-card').count())
            drcard = dpg.locator('.dr-card[data-id="dr-178"]')
            check('c.drama.card.dr-178.text', 'new software is bad' in drcard.inner_text(), drcard.inner_text().replace('\n', ' | ')[:120])
            d1 = play(dpg, '.dr-card[data-id="dr-178"] .act.listen')
            check('c.play.drama.dr-178.b2', d1 and d1['src'].endswith('/kr/audio/b2/dr-178.mp3'), d1)
            dpg.wait_for_timeout(200)
            d2 = play(dpg, '.dr-card[data-id="dr-178"] .act.slow')
            check('c.play.drama.dr-178.b2.0.8x', d2 and d2['src'].endswith('/kr/audio/b2/dr-178.mp3') and abs(d2['rate'] - 0.8) < 1e-6, d2)
            drama_search(dpg, 'you win. Happy now')
            check('c.drama.card.dr-600', dpg.locator('.dr-card[data-id="dr-600"]').count() == 1)
            d3 = play(dpg, '.dr-card[data-id="dr-600"] .act.listen')
            check('c.play.drama.dr-600.b2', d3 and d3['src'].endswith('/kr/audio/b2/dr-600.mp3'), d3)
            ovd0 = dpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.drama.overflow.390=0', ovd0['sw'] <= ovd0['iw'], ovd0)
            dpg.screenshot(path=os.path.join(SHOTS, 'm-01-drama-dr178-wave13.png'))
            dctx.close()

            # ── C4) VIP · humor (en hum-en-02 · es slash · ja paren · th 555) ─
            hctx, hpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_humor(hpg, 'en')
            check('c.humor.card.ch-en-02', hpg.locator('#humorScroll .hm-card[data-id="ch-en-02"]').count() == 1)
            hcard = hpg.locator('#humorScroll .hm-card[data-id="ch-en-02"]')
            check('c.humor.card.ch-en-02.text', 'Spill the tea' in hcard.inner_text(), hcard.inner_text().replace('\n', ' | ')[:100])
            h1 = play(hpg, '#humorScroll .hm-card[data-id="ch-en-02"] .hm-listen')
            check('c.play.humor.hum-en-02.b2', h1 and h1['src'].endswith('/kr/audio/b2/hum-en-02.mp3'), h1)
            hpg.locator('#humorLangTabs .ctab[data-lang="es"]').click()
            hpg.wait_for_timeout(600)
            check('c.humor.card.ch-es-43.text', 'Guapa / guapo' in hpg.locator('#humorScroll .hm-card[data-id="ch-es-43"]').inner_text())
            h2 = play(hpg, '#humorScroll .hm-card[data-id="ch-es-43"] .hm-listen')
            check('c.play.humor.hum-es-43.slash.b2', h2 and h2['src'].endswith('/kr/audio/b2/hum-es-43.mp3'), h2)
            hpg.locator('#humorLangTabs .ctab[data-lang="ja"]').click()
            hpg.wait_for_timeout(600)
            h3 = play(hpg, '#humorScroll .hm-card[data-id="ch-ja-13"] .hm-listen')
            check('c.play.humor.hum-ja-13.paren.b2', h3 and h3['src'].endswith('/kr/audio/b2/hum-ja-13.mp3'), h3)
            hpg.locator('#humorLangTabs .ctab[data-lang="th"]').click()
            hpg.wait_for_timeout(600)
            check('c.humor.card.ch-th-16.text', '555' in hpg.locator('#humorScroll .hm-card[data-id="ch-th-16"]').inner_text())
            h4 = play(hpg, '#humorScroll .hm-card[data-id="ch-th-16"] .hm-listen')
            check('c.play.humor.hum-th-16.555.b2', h4 and h4['src'].endswith('/kr/audio/b2/hum-th-16.mp3'), h4)
            ovh = hpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.humor.overflow.390=0', ovh['sw'] <= ovh['iw'], ovh)
            hpg.screenshot(path=os.path.join(SHOTS, 'm-02-humor-wave13.png'))
            hctx.close()

            # ── C5) VIP · tone (en kr-en-02 polite → casual → formal · fr-02) ─
            tctx, tpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_tone(tpg, 'en')
            check('c.tone.card.kr-en-02', tpg.locator('#tsScroll .ts-card[data-id="kr-en-02"]').count() == 1)
            t1 = play(tpg, '#tsScroll .ts-card[data-id="kr-en-02"] .ts-listen')
            check('c.play.tone.tone-en-02-polite.b2(default)', t1 and t1['src'].endswith('/kr/audio/b2/tone-en-02-polite.mp3'), t1)
            tpg.locator('#tsScroll .ts-card[data-id="kr-en-02"] .ts-stage-btn[data-stage="0"]').click()
            tpg.wait_for_timeout(300)
            t2 = play(tpg, '#tsScroll .ts-card[data-id="kr-en-02"] .ts-listen')
            check('c.play.tone.tone-en-02-casual.b2', t2 and t2['src'].endswith('/kr/audio/b2/tone-en-02-casual.mp3'), t2)
            tpg.locator('#tsScroll .ts-card[data-id="kr-en-02"] .ts-stage-btn[data-stage="2"]').click()
            tpg.wait_for_timeout(300)
            t3 = play(tpg, '#tsScroll .ts-card[data-id="kr-en-02"] .ts-listen')
            check('c.play.tone.tone-en-02-formal.b2', t3 and t3['src'].endswith('/kr/audio/b2/tone-en-02-formal.mp3'), t3)
            tpg.locator('#tsLangTabs .ctab[data-lang="fr"]').click()
            tpg.wait_for_timeout(600)
            t4 = play(tpg, '#tsScroll .ts-card[data-id="kr-fr-01"] .ts-listen')
            check('c.play.tone.tone-fr-01-polite.b2(default)', t4 and t4['src'].endswith('/kr/audio/b2/tone-fr-01-polite.mp3'), t4)
            tpg.locator('#tsScroll .ts-card[data-id="kr-fr-01"] .ts-stage-btn[data-stage="2"]').click()
            tpg.wait_for_timeout(300)
            t5 = play(tpg, '#tsScroll .ts-card[data-id="kr-fr-01"] .ts-listen')
            check('c.play.tone.tone-fr-01-formal.b2', t5 and t5['src'].endswith('/kr/audio/b2/tone-fr-01-formal.mp3'), t5)
            tpg.locator('#tsScroll .ts-card[data-id="kr-fr-02"] .ts-stage-btn[data-stage="0"]').click()
            tpg.wait_for_timeout(300)
            t6 = play(tpg, '#tsScroll .ts-card[data-id="kr-fr-02"] .ts-listen')
            check('c.play.tone.tone-fr-02-casual.b2', t6 and t6['src'].endswith('/kr/audio/b2/tone-fr-02-casual.mp3'), t6)
            check('c.map.tone.kr-fr-02-polite=next_cursor(not_b2)', tpg.evaluate("() => MalPopTTS.source('fr-FR', 'Merci beaucoup pour votre aide.')") == '')
            ovt = tpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.tone.overflow.390=0', ovt['sw'] <= ovt['iw'], ovt)
            tpg.screenshot(path=os.path.join(SHOTS, 'm-03-tone-wave13.png'))
            tctx.close()

            # ── C6) desktop 1280 ────────────────────────────────────────────
            wctx, wpg = new_page({'width': 1280, 'height': 900}, mobile=False,
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_humor(wpg, 'en')
            w1 = play(wpg, '#humorScroll .hm-card[data-id="ch-en-02"] .hm-listen')
            check('d.desktop.play.hum-en-02.b2', w1 and w1['src'].endswith('/kr/audio/b2/hum-en-02.mp3'), w1)
            ovw = wpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.overflow.1280=0', ovw['sw'] <= ovw['iw'], ovw)
            wpg.screenshot(path=os.path.join(SHOTS, 'd-01-humor-wave13.png'))
            wctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        else:
            # ── D) LIVE: new bundle + real <audio> plays (no route fulfil) ──
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            facts = vpg.evaluate("""() => ({
                scripts: Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('tts.js') === 0),
                b2: Object.keys(window.MalPopTTS.b2Map || {}).length,
                total: Object.keys(MalPopTTS.audioMap || {}).length,
                w12en: window.MalPopTTS.source('en-US', "My order still hasn't arrived."),
                w13dr178: window.MalPopTTS.source('en-US', %s),
                w13dr600: window.MalPopTTS.source('en-US', %s),
                w13hmen: window.MalPopTTS.source('en-US', 'Spill the tea'),
                w13humes: window.MalPopTTS.source('es-ES', 'Guapa / guapo'),
                w13humja: window.MalPopTTS.source('ja-JP', 'ばえる（映える）'),
                w13humth: window.MalPopTTS.source('th-TH', '555'),
                w13humid: window.MalPopTTS.source('id-ID', 'Bapak / Ibu'),
                w13toneen: window.MalPopTTS.source('en-US', 'Thanks a lot! You\\'re a lifesaver.'),
                w13tonefr: window.MalPopTTS.source('fr-FR', 'Merci, tu me sauves !'),
                pro: window.APP_IS_PRO === true,
                objobj: (document.body.innerText.match(/\\[object Object\\]/g) || []).length })""" % (
                json.dumps(byid['dr-178']['text'], ensure_ascii=False), json.dumps(byid['dr-600']['text'], ensure_ascii=False)))
            result['live_facts'] = facts
            check('d.live.script', facts['scripts'] == [VER], facts['scripts'])
            check('d.live.b2map.20744', facts['b2'] == 20744 and facts['total'] == 20926, (facts['b2'], facts['total']))
            check('d.live.wave12.anchor=b2', facts['w12en'] == 'b2', facts['w12en'])
            for k in ('w13dr178', 'w13dr600', 'w13hmen', 'w13humes', 'w13humja', 'w13humth', 'w13humid', 'w13toneen', 'w13tonefr'):
                check('d.live.%s=b2' % k, facts[k] == 'b2', facts[k])
            check('d.live.objectobject.0', facts['objobj'] == 0, facts['objobj'])
            ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.live.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            vctx.close()

            # LIVE drama dr-178 (real audio)
            dctx, dpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_drama(dpg)
            drama_search(dpg, 'new software is bad')
            l0 = play(dpg, '.dr-card[data-id="dr-178"] .act.listen', wait_n=90)
            check('d.live.play.dr-178.b2', l0 and l0['src'].endswith('/kr/audio/b2/dr-178.mp3'), l0)
            dpg.wait_for_timeout(300)
            dctx.close()

            # LIVE humor hum-en-02 (real audio)
            hctx, hpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_humor(hpg, 'en')
            l1 = play(hpg, '#humorScroll .hm-card[data-id="ch-en-02"] .hm-listen', wait_n=90)
            check('d.live.play.hum-en-02.b2', l1 and l1['src'].endswith('/kr/audio/b2/hum-en-02.mp3'), l1)
            hpg.wait_for_timeout(300)
            hctx.close()

            # LIVE tone tone-en-02-casual (real audio)
            tctx, tpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_tone(tpg, 'en')
            tpg.locator('#tsScroll .ts-card[data-id="kr-en-02"] .ts-stage-btn[data-stage="0"]').click()
            tpg.wait_for_timeout(300)
            l2 = play(tpg, '#tsScroll .ts-card[data-id="kr-en-02"] .ts-listen', wait_n=90)
            check('d.live.play.tone-en-02-casual.b2', l2 and l2['src'].endswith('/kr/audio/b2/tone-en-02-casual.mp3'), l2)
            tpg.wait_for_timeout(300)
            tctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        browser.close()

    if proc: proc.terminate()

    # ── E) LIVE only: a few real B2 Range GETs (Class B — free, tiny bytes) ──
    if LIVE and HEAD_SAMPLE > 0:
        import urllib.request
        ids_order = ['dr-178', 'hum-en-02', 'tone-en-02-casual', 'hum-es-43', 'hum-ja-13', 'dr-600']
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
