#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ kr.malpop.com — Backblaze B2 PRO MP3 11차 최종 (+1,244 → 18,744 · 상황멘트 100% 완주) QA

  A. static: tts.js MALPOP_AUDIO_B2_MAP 18,744 keys (sit 12,858 + pat 5,886) / MALPOP_AUDIO_MAP = 182 + 18,744 = 18,926
     audio/b2_map.json 18,744 (wave1 500 + wave2 1,000 + wave3 2,000 + … + wave10 2,000 + wave11 1,244)
     index.html tts.js?v=20261231b2pro18744
     wave-11 clips (work-kr-b2-wave11-1244/clips.json) 1,244 unique keys+ids (en 118 · zh 129 · ja 127 · es 124 · vi 129 ·
     th 128 · fr 117 · de 120 · id 130 · pt 122), disjoint from wave 1..10 + local 182
     PRO 상황멘트 100% — every non-free situation line whose key has no audio in waves 1..10 is covered by wave 11 (0 unmapped of 12,970)
     legacy local MP3 612 sha256 unchanged (work-kr-b2-wave11-1244/legacy_sha256_before.txt) · privacy.html ·
     vipPass · 무료 0 · no MP3 added to the repo (audio/b2/ absent)
  B. Backblaze B2 via S3 ListObjectsV2 (Class C only — no per-file HEAD loop):
     prefix kr/audio/b2/ = exactly 18,744 objects · every wave-1..11 id exists · size == local out mp3 · total 211,440,816 B
     (skip with --skip-b2)
  C. Playwright LOCAL (B2 audio bytes served from work out/ via route fulfil — zero B2 downloads):
     guest locked · VIP: wave-1..10 anchors still B2 · wave-11 situation sit-en-1299 plays (1.0x) and 🐢 0.75x ·
     sit-en-1182 (first wave-11) · sit-ja-1299 · desktop 1280 pat-ja-283-ex1 (wave-8 pattern) · fr re-synth texts resolve to B2 ·
     local layer first · console 0 · overflow 0
  D. --live: against https://kr.malpop.com/ — new tts.js loaded (v=20261231b2pro18744) · b2Map 18,744 · total 18,926 ·
     real <audio> playback of sit-en-1299 (situation) + pat-en-283-ex1 (pattern) · 0 console errors
  E. --head-sample N (with --live): N real B2 Range GETs (default 4) → 200/206 + audio/mpeg + CORS
     (default sample: wave-11 sit-en-1299 · sit-zh-1299 · sit-ja-1299 · sit-th-1299)

usage: python3 qa/verify_b2pro18744.py [--live] [--skip-b2] [--head-sample 4] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-b2-wave11-1244')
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

VER = 'tts.js?v=20261231b2pro18744'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
C11 = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']        # wave 11 · 1,244
C10 = json.load(open(os.path.join(WORK10, 'clips.json'), encoding='utf-8'))['clips']       # wave 10 · 2,000
C9 = json.load(open(os.path.join(WORK9, 'clips.json'), encoding='utf-8'))['clips']        # wave 9 · 2,000
C8 = json.load(open(os.path.join(WORK8, 'clips.json'), encoding='utf-8'))['clips']         # wave 8 · 2,000
C7 = json.load(open(os.path.join(WORK7, 'clips.json'), encoding='utf-8'))['clips']        # wave 7 · 2,000
C6 = json.load(open(os.path.join(WORK6, 'clips.json'), encoding='utf-8'))['clips']         # wave 6 · 2,000
C5 = json.load(open(os.path.join(WORK5, 'clips.json'), encoding='utf-8'))['clips']         # wave 5 · 2,000
C4 = json.load(open(os.path.join(WORK4, 'clips.json'), encoding='utf-8'))['clips']         # wave 4 · 2,000
C3 = json.load(open(os.path.join(WORK3, 'clips.json'), encoding='utf-8'))['clips']         # wave 3 · 2,000
C2 = json.load(open(os.path.join(WORK2, 'clips.json'), encoding='utf-8'))['clips']         # wave 2 · 1,000
C1 = json.load(open(os.path.join(WORK1, 'clips.json'), encoding='utf-8'))['clips']         # wave 1 · 500
B2_TOTAL_BYTES = 211440816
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
    for w in (WORK, WORK10, WORK9, WORK8, WORK7, WORK6, WORK5, WORK4, WORK3, WORK2, WORK1):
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
    dfr = open(os.path.join(REPO, 'data-fr.js'), encoding='utf-8').read()
    b2map = json.load(open(os.path.join(REPO, 'audio/b2_map.json'), encoding='utf-8'))
    ids = {n: set(c['file_id'] for c in C) for n, C in (('1', C1), ('2', C2), ('3', C3), ('4', C4), ('5', C5), ('6', C6), ('7', C7), ('8', C8), ('9', C9), ('10', C10), ('11', C11))}
    keys = {n: set(c['key'] for c in C) for n, C in (('1', C1), ('2', C2), ('3', C3), ('4', C4), ('5', C5), ('6', C6), ('7', C7), ('8', C8), ('9', C9), ('10', C10), ('11', C11))}
    check('static.wave11.clips.1244', len(C11) == 1244 and len(ids['11']) == 1244 and len(keys['11']) == 1244,
          (len(C11), len(ids['11']), len(keys['11'])))
    check('static.wave11.disjoint.wave1-10', not any(ids['11'] & ids[n] or keys['11'] & keys[n] for n in ('1', '2', '3', '4', '5', '6', '7', '8', '9', '10')))
    check('static.wave11.composition.1244sit', sum(1 for c in C11 if c['kind'] == 'situation') == 1244
          and sum(1 for c in C11 if c['kind'] == 'pattern') == 0,
          (sum(1 for c in C11 if c['kind'] == 'situation'), sum(1 for c in C11 if c['kind'] == 'pattern')))
    want11 = {'en': 118, 'zh': 129, 'ja': 127, 'es': 124, 'vi': 129, 'th': 128, 'fr': 117, 'de': 120, 'id': 130, 'pt': 122}
    check('static.wave11.per_lang', {l: sum(1 for c in C11 if c['lang'] == l) for l in want11} == want11,
          {l: sum(1 for c in C11 if c['lang'] == l) for l in want11})
    check('static.wave11.sit_ranges', all(c['idx'] >= 1170 for c in C11) and
          {l: (min(c['idx'] for c in C11 if c['lang'] == l), max(c['idx'] for c in C11 if c['lang'] == l)) for l in want11} ==
          {'en': (1182, 1299), 'zh': (1170, 1299), 'ja': (1173, 1299), 'es': (1176, 1299), 'vi': (1171, 1299),
           'th': (1172, 1299), 'fr': (1183, 1299), 'de': (1180, 1299), 'id': (1170, 1299), 'pt': (1177, 1299)})
    check('static.wave11.skips.2', json.load(open(os.path.join(WORK, 'sit_skips.json'), encoding='utf-8')) ==
          {l: [{'idx': 1181, 'text': t, 'why': 'key'}] if l in ('zh', 'pt') else []
           for l, t in (('en', None), ('zh', '能帮我叫辆出租车吗？'), ('ja', None), ('es', None), ('vi', None), ('th', None),
                        ('fr', None), ('de', None), ('id', None), ('pt', 'Pode chamar um táxi para mim?'))})
    check('static.wave10.still.2000', len(C10) == 2000 and len(ids['10']) == 2000 and len(keys['10']) == 2000
          and not any(ids['10'] & ids[n] for n in ('1', '2', '3', '4', '5', '6', '7', '8', '9')), len(C10))
    check('static.b2map.json.18744', b2map['count'] == 18744 and len(b2map['map']) == 18744
          and set(b2map['map'].values()) == ids['1'] | ids['2'] | ids['3'] | ids['4'] | ids['5'] | ids['6'] | ids['7'] | ids['8'] | ids['9'] | ids['10'] | ids['11'],
          (b2map['count'], len(b2map['map'])))
    check('static.b2map.waves', all(b2map.get('waves', {}).get('wave%d' % n, {}).get('count') == c
                                    for n, c in ((1, 500), (2, 1000), (3, 2000), (4, 2000), (5, 2000), (6, 2000), (7, 2000), (8, 2000), (9, 2000), (10, 2000), (11, 1244))),
          b2map.get('waves', {}).keys())
    check('static.b2map.perLang', b2map.get('perLang') == {'en': 1866, 'zh': 1879, 'ja': 1875, 'es': 1873, 'vi': 1882,
                                                           'th': 1877, 'fr': 1868, 'de': 1866, 'id': 1885, 'pt': 1873},
          b2map.get('perLang'))
    check('static.b2map.url.prefix', b2map['url'] == B2_BASE + 'audio/b2/<id>.mp3', b2map['url'])
    check('static.tts.b2_markers', all(k in tts for k in ['MALPOP_AUDIO_B2_BASE', 'MALPOP_AUDIO_B2_DIR', 'MALPOP_AUDIO_B2_MAP',
                                                          "'" + B2_BASE + "'", "audio/b2/"]))
    n_sit = len(re.findall(r'^\s+"(?:en-US|zh-CN|ja-JP|es-ES|vi-VN|th-TH|fr-FR|de-DE|id-ID|pt-BR)\|[^"]+": "sit-[a-z]{2}-\d{4}",?$', tts, re.M))
    n_pat = len(re.findall(r'^\s+"(?:en-US|zh-CN|ja-JP|es-ES|vi-VN|th-TH|fr-FR|de-DE|id-ID|pt-BR)\|[^"]+": "pat-[a-z]{2}-\d{3}-ex[12]",?$', tts, re.M))
    check('static.tts.inline_keys.18744', n_sit == 12858 and n_pat == 5886, (n_sit, n_pat))
    check('static.tts.v2.7.header', 'v2.7 web' in tts and 'B2 PRO 18,744 MP3' in tts)
    adj11 = [c for c in C11 if c['tts'] != c['text']]
    check('static.wave11.spoken_only.0', len(adj11) == 0, len(adj11))
    check('static.wave11.spoken_no_slash', not any(re.search(r'[/()]', c['tts']) for c in C11),
          [c['file_id'] for c in C11 if re.search(r'[/()]', c['tts'])][:5])
    adj10 = [c for c in C10 if c['tts'] != c['text']]
    check('static.wave10.spoken_only.4.kept', len(adj10) == 4 and all(b2map['map'].get(c['key']) == c['file_id'] for c in adj10), len(adj10))
    des = open(os.path.join(REPO, 'data-es.js'), encoding='utf-8').read()
    check('static.wave8.display_text_unchanged', all(t in des for t in ['Estoy muy aburrido/a.', '¿Estás seguro/a?', 'Estoy muy agradecido/a.']))
    check('static.wave9.display_text_unchanged', all(t in des for t in ['Estoy enfermo/a.', '¿Sigues enfadado/a?', 'Soy alérgico/a a los frutos secos.'])
          and all(t in open(os.path.join(REPO, 'data-fr.js'), encoding='utf-8').read() for t in ['Je suis désolé(e).', 'Tu es très beau/belle quand tu souris.'])
          and all(t in open(os.path.join(REPO, 'data-pt.js'), encoding='utf-8').read() for t in ['Estou perdido/a.', 'Fui atacado/a.']))
    check('static.wave10.display_text_unchanged', all(t in open(os.path.join(REPO, 'data-es.js'), encoding='utf-8').read() for t in ['Soy alérgico/a a la penicilina.'])
          and all(t in open(os.path.join(REPO, 'data-fr.js'), encoding='utf-8').read() for t in ['Je me suis coupé(e).', 'Je suis tombé(e).'])
          and all(t in open(os.path.join(REPO, 'data-pt.js'), encoding='utf-8').read() for t in ['Sou alérgico/a à penicilina.']))
    # ── PRO 상황멘트 100%: every non-free situation line's key has audio (local 182 + B2 18,744) ──
    try:
        import quickjs as _qjs
        qctx = _qjs.Context(); qctx.eval('var window = {}; var document = {};')
        for l in ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'):
            qctx.eval(open(os.path.join(REPO, 'data-%s.js' % l), encoding='utf-8').read())
        allk = set(b2map['map'])
        for nm in ('MALPOP_AUDIO_MAP', 'MALPOP_AUDIO_SAMPLE_MAP'):
            mm = re.search(r'window\.' + nm + r'\s*=\s*(\{.*?\n  \});', tts, re.S)
            qctx.eval('var __m = ' + mm.group(1) + ';')
            allk |= set(json.loads(qctx.eval('JSON.stringify(__m)')))
        def _clean(raw):
            return re.sub(r'\s+', ' ', re.sub(r'[\U0001F000-\U0001FAFF\u2190-\u27BF\uFE0F]', ' ', str(raw))).strip()
        pro = unmapped = 0
        for l in ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'):
            d = json.loads(qctx.eval("JSON.stringify(window.MALPOP_DATA['%s'])" % l))
            for x in d['lines']:
                if x.get('free'): continue
                pro += 1
                if ('%s|%s' % (d['tts'], _clean(x['text']))) not in allk: unmapped += 1
        check('static.pro.situations_100pct.mapped', pro == 12970 and unmapped == 0, (pro, unmapped))
        check('static.local_map.182', len(allk) == 18926, len(allk))
    except Exception as e:  # noqa
        check('static.pro.situations_100pct.mapped', False, repr(e)[:200])
    check('static.index.cachebust', VER in idx)
    check('static.no_mp3_in_repo_b2', not os.path.exists(os.path.join(REPO, 'audio/b2')))
    # ── fr typo fix (wave 5 finish: idx 124·126·128) ───────────────────────
    fr_fixed3 = [("Une tisane, s'il vous plaît.", 'sit-fr-0124', '윈 띠잔, 실 부 플레.'),
                 ("Une limonade, s'il vous plaît.", 'sit-fr-0126', '윈 리모나드, 실 부 플레.'),
                 ("Une eau gazeuse, s'il vous plaît.", 'sit-fr-0128', '윈 노 가즈즈, 실 부 플레.')]
    fr_fixed7 = [("Un café décaféiné, s'il vous plaît.", 'sit-fr-0122'), ("Un thé au lait, s'il vous plaît.", 'sit-fr-0123'),
                 ("Un café noisette, s'il vous plaît.", 'sit-fr-0125'), ("Un smoothie à la fraise, s'il vous plaît.", 'sit-fr-0127'),
                 ("Un macchiato, s'il vous plaît.", 'sit-fr-0129'), ("Un thé glacé, s'il vous plaît.", 'sit-fr-0130'),
                 ("Un café serré, s'il vous plaît.", 'sit-fr-0131')]
    check('static.fr.no_double_article', 'Un un ' not in dfr and 'Un une ' not in dfr and 'Un un ' not in tts
          and 'Un une ' not in tts and not any(('Un un ' in k or 'Un une ' in k) for k in b2map['map']))
    okfr3 = all(('"text": %s, "phonetic_ko": %s' % (json.dumps(t, ensure_ascii=False), json.dumps(ph, ensure_ascii=False))) in dfr
                and b2map['map'].get('fr-FR|' + t) == fid for t, fid, ph in fr_fixed3)
    check('static.fr.typo_fixed.3.new', okfr3,
          [t for t, _, _ in fr_fixed3 if b2map['map'].get('fr-FR|' + t) is None])
    okfr7 = all(('"text": %s' % json.dumps(t, ensure_ascii=False)) in dfr and b2map['map'].get('fr-FR|' + t) == fid
                for t, fid in fr_fixed7)
    check('static.fr.typo_fixed.7.kept', okfr7, [t for t, _ in fr_fixed7 if b2map['map'].get('fr-FR|' + t) is None])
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
        if rel == 'privacy.html':
            if not os.path.exists(os.path.join(REPO, rel)) or gh(os.path.join(REPO, rel)) != h:
                bad_meta.append(rel)
    check('static.privacy.html.same', not bad_meta, bad_meta)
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
            check('b2.list.objects.18744', len(objs) == 18744, len(objs))
            bad_sz = []
            for c in C11:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C10:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK10, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C9:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK9, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C8:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK8, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C7:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK7, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C6:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK6, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C5:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK5, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C4:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK4, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C3:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK3, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C2:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK2, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C1:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK1, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            check('b2.list.sizes.match.18744', not bad_sz, bad_sz[:10])
            check('b2.list.fr3.resynth.9984', all(objs.get('kr/audio/b2/%s.mp3' % f) == 9984
                                                   for f in ('sit-fr-0124', 'sit-fr-0126', 'sit-fr-0128')))
            total = sum(objs.values())
            check('b2.list.bytes.%d' % B2_TOTAL_BYTES, total == B2_TOTAL_BYTES, total)
        except Exception as e:  # noqa
            check('b2.list.error', False, repr(e)[:200])

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8835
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
            pg.wait_for_timeout(700)
            pg.locator('#ctabs .ctab[data-lang=\"%s\"]' % lang).click()
            pg.wait_for_timeout(500)

        def ensure_card(pg, i):
            for _ in range(64):
                if pg.locator('#packScroll .line-card[data-i=\"%d\"]' % i).count():
                    return True
                if not pg.locator('#packScroll .more-btn').count():
                    return False
                pg.locator('#packScroll .more-btn').click()
                pg.wait_for_timeout(300)
            return pg.locator('#packScroll .line-card[data-i=\"%d\"]' % i).count() > 0

        def ensure_pat_card(pg, i):
            for _ in range(60):
                if pg.locator('#patScroll .line-card[data-i=\"%d\"]' % i).count():
                    return True
                if not pg.locator('#patScroll .more-btn').count():
                    return False
                pg.locator('#patScroll .more-btn').click()
                pg.wait_for_timeout(300)
            return pg.locator('#patScroll .line-card[data-i=\"%d\"]' % i).count() > 0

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
                pg.locator('#patLangTabs .ctab[data-lang=\"%s\"]' % lang).click()
                pg.wait_for_timeout(500)

        if not LIVE:
            # ── C1) guest · English situation screen ────────────────────────
            ctx, pg = new_page({'width': 390, 'height': 844})
            open_pack(pg, 'en')
            check('c.guest.pro_locked', pg.evaluate("() => window.APP_IS_PRO !== true"))
            check('c.guest.locked_cards', pg.locator('#packScroll .line-card.locked').count() > 0)
            check('c.guest.no_무료', '무료' not in pg.locator('#viewPack').inner_text())
            ctx.close()

            # ── C2) VIP · wave-7 situation (en 514 / ja 508) + slow 0.75x ──
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            check('c.vip.pro_state', vpg.evaluate('() => window.APP_IS_PRO === true'))
            check('c.vip.locked=0', vpg.locator('#packScroll .line-card.locked').count() == 0)
            byid = {c['file_id']: c for c in C1 + C2 + C3 + C4 + C5 + C6 + C7 + C8 + C9 + C10 + C11}
            en1299 = byid['sit-en-1299']
            en1182 = byid['sit-en-1182']
            en1181 = byid['sit-en-1181']
            en982 = byid['sit-en-0982']
            en981 = byid['sit-en-0981']
            en616 = byid['sit-en-0616']
            en514 = byid['sit-en-0514']
            en413 = byid['sit-en-0413']
            en312 = byid['sit-en-0312']
            en210 = byid['sit-en-0210']
            en105 = byid['sit-en-0105']
            en54 = byid['sit-en-0054']
            en3 = byid['sit-en-0003']
            check('c.map.wave7.sit-en-0514=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en514['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave8.sit-en-0616=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en616['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave9.sit-en-0780=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps('I speak three languages: English, sarcasm, and the language of menus.', ensure_ascii=False)) == 'b2')
            check('c.map.wave9.sit-en-0981=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en981['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave9.es.display=b2', vpg.evaluate("() => MalPopTTS.source('es-ES', %s)" % json.dumps('Estoy enfermo/a.', ensure_ascii=False)) == 'b2')
            check('c.map.wave9.fr.display=b2', vpg.evaluate("() => MalPopTTS.source('fr-FR', %s)" % json.dumps('Je suis désolé(e).', ensure_ascii=False)) == 'b2')
            check('c.map.wave9.pt.display=b2', vpg.evaluate("() => MalPopTTS.source('pt-BR', %s)" % json.dumps('Fui atacado/a.', ensure_ascii=False)) == 'b2')
            check('c.map.wave9.th=b2', vpg.evaluate("() => MalPopTTS.source('th-TH', %s)" % json.dumps(byid['sit-th-0971']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.sit-en-1182=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en1182['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.sit-en-1299=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en1299['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.zh-1299=b2', vpg.evaluate("() => MalPopTTS.source('zh-CN', %s)" % json.dumps(byid['sit-zh-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.ja-1299=b2', vpg.evaluate("() => MalPopTTS.source('ja-JP', %s)" % json.dumps(byid['sit-ja-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.es-1299=b2', vpg.evaluate("() => MalPopTTS.source('es-ES', %s)" % json.dumps(byid['sit-es-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.vi-1299=b2', vpg.evaluate("() => MalPopTTS.source('vi-VN', %s)" % json.dumps(byid['sit-vi-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.th-1299=b2', vpg.evaluate("() => MalPopTTS.source('th-TH', %s)" % json.dumps(byid['sit-th-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.fr-1299=b2', vpg.evaluate("() => MalPopTTS.source('fr-FR', %s)" % json.dumps(byid['sit-fr-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.de-1299=b2', vpg.evaluate("() => MalPopTTS.source('de-DE', %s)" % json.dumps(byid['sit-de-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.id-1299=b2', vpg.evaluate("() => MalPopTTS.source('id-ID', %s)" % json.dumps(byid['sit-id-1299']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave11.pt-1299=b2', vpg.evaluate("() => MalPopTTS.source('pt-BR', %s)" % json.dumps(byid['sit-pt-1299']['text'], ensure_ascii=False)) == 'b2')
            for fid in ('sit-en-1181', 'sit-en-0982', 'sit-ja-1172', 'sit-th-1171', 'sit-zh-1169', 'sit-vi-1170', 'sit-fr-1182', 'sit-de-1179', 'sit-id-1169', 'sit-pt-1176'):
                check('c.map.wave10.kept.' + fid, vpg.evaluate("() => MalPopTTS.source('%s', %s)" % (byid[fid]['tts_lang'], json.dumps(byid[fid]['text'], ensure_ascii=False))) == 'b2')
            check('c.map.wave10.sit-en-1181=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en1181['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave10.es.display=b2', vpg.evaluate("() => MalPopTTS.source('es-ES', %s)" % json.dumps('Soy alérgico/a a la penicilina.', ensure_ascii=False)) == 'b2')
            check('c.map.wave10.fr.display=b2', vpg.evaluate("() => MalPopTTS.source('fr-FR', %s)" % json.dumps('Je me suis coupé(e).', ensure_ascii=False)) == 'b2')
            check('c.map.wave10.pt.display=b2', vpg.evaluate("() => MalPopTTS.source('pt-BR', %s)" % json.dumps('Sou alérgico/a à penicilina.', ensure_ascii=False)) == 'b2')
            check('c.map.wave10.th=b2', vpg.evaluate("() => MalPopTTS.source('th-TH', %s)" % json.dumps(byid['sit-th-1171']['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave6.sit-en-0413=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en413['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave5.sit-en-0312=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en312['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave4.sit-en-0210=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en210['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave3.sit-en-0105=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en105['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave2.sit-en-0054=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en54['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave1.sit-en-0003=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en3['text'], ensure_ascii=False)) == 'b2')
            check('c.map.local.sample-first', vpg.evaluate("() => MalPopTTS.source('en-US', 'Hi there! Where to?')") == 'local')
            check('c.map.wave5.pattern=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps('Could you wrap the leftovers up for me?', ensure_ascii=False)) == 'b2')
            check('c.map.wave6.pattern=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps('How do you say this in English?', ensure_ascii=False)) == 'b2')
            check('c.map.wave7.pattern=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps('Let\'s touch base about the schedule tomorrow.', ensure_ascii=False)) == 'b2')
            check('c.map.wave8.pattern=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps("I didn't realize you were waiting.", ensure_ascii=False)) == 'b2')
            check('c.map.wave8.pattern.last=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps('I really value our relationship.', ensure_ascii=False)) == 'b2')
            check('c.map.wave8.gendered.display=b2', vpg.evaluate("() => MalPopTTS.source('es-ES', %s)" % json.dumps('Estoy muy aburrido/a.', ensure_ascii=False)) == 'b2')
            # fr typo finish (wave 5): the 3 renamed display texts resolve to the re-synthesized B2 clips
            check('c.fr.une.tisane=b2', vpg.evaluate("() => MalPopTTS.source('fr-FR', %s)" % json.dumps("Une tisane, s'il vous plaît.", ensure_ascii=False)) == 'b2')
            check('c.fr.une.limonade=b2', vpg.evaluate("() => MalPopTTS.source('fr-FR', %s)" % json.dumps("Une limonade, s'il vous plaît.", ensure_ascii=False)) == 'b2')
            check('c.fr.une.eau.gazeuse=b2', vpg.evaluate("() => MalPopTTS.source('fr-FR', %s)" % json.dumps("Une eau gazeuse, s'il vous plaît.", ensure_ascii=False)) == 'b2')
            check('c.fr.w4.fixed.sit-fr-0122=b2',
                  vpg.evaluate("() => MalPopTTS.source('fr-FR', %s)" % json.dumps("Un café décaféiné, s'il vous plaît.", ensure_ascii=False)) == 'b2')
            fr3 = vpg.evaluate("() => [124,126,128].map(i => ({t: window.MALPOP_DATA.fr.lines[i].text, p: window.MALPOP_DATA.fr.lines[i].phonetic_ko}))")
            check('c.fr.display.text.fixed3', all(not x['t'].startswith('Un une ') and x['t'].startswith('Une ') and x['p'].startswith('윈 ') for x in fr3), fr3)
            ensure_card(vpg, 1299)
            c1 = play(vpg, '#packScroll .line-card[data-i=\"1299\"] .act.listen')
            check('c.play.en.sit-en-1299.b2.1.0x', c1 and c1['src'].endswith('/kr/audio/b2/sit-en-1299.mp3') and abs(c1['rate'] - 1.0) < 1e-6, c1)
            vpg.wait_for_timeout(250)
            vpg.locator('#packScroll .line-card[data-i=\"1299\"] .act.slow').click()
            vpg.wait_for_timeout(200)
            c2 = play(vpg, '#packScroll .line-card[data-i=\"1299\"] .act.listen')
            check('c.play.en.sit-en-1299.b2.0.75x', c2 and c2['src'].endswith('/kr/audio/b2/sit-en-1299.mp3') and abs(c2['rate'] - 0.75) < 1e-6, c2)
            vpg.wait_for_timeout(150)
            vpg.locator('#packScroll .line-card[data-i=\"1299\"] .act.slow').click()
            vpg.wait_for_timeout(150)
            check('c.text.en.sit-en-1299', 'All my travel photos disappeared.' in vpg.locator('#packScroll .line-card[data-i=\"1299\"]').inner_text())
            ensure_card(vpg, 1182)
            c9p = play(vpg, '#packScroll .line-card[data-i=\"1182\"] .act.listen')
            check('c.play.en.sit-en-1182.b2', c9p and c9p['src'].endswith('/kr/audio/b2/sit-en-1182.mp3'), c9p)
            vpg.wait_for_timeout(150)
            vpg.locator('#ctabs .ctab[data-lang=\"ja\"]').click()
            vpg.wait_for_timeout(500)
            ensure_card(vpg, 1299)
            c3 = play(vpg, '#packScroll .line-card[data-i=\"1299\"] .act.listen')
            check('c.play.ja.sit-ja-1299.b2', c3 and c3['src'].endswith('/kr/audio/b2/sit-ja-1299.mp3'), c3)
            vpg.wait_for_timeout(150)
            vpg.locator('#ctabs .ctab[data-lang=\"es\"]').click()
            vpg.wait_for_timeout(500)
            ensure_card(vpg, 1299)
            escard = vpg.locator('#packScroll .line-card[data-i=\"1299\"]').inner_text()
            check('c.es.card1299.display', 'Han desaparecido todas mis fotos del viaje.' in escard, escard.replace('\n', ' | ')[:120])
            c5 = play(vpg, '#packScroll .line-card[data-i=\"1299\"] .act.listen')
            check('c.play.es.sit-es-1299.b2', c5 and c5['src'].endswith('/kr/audio/b2/sit-es-1299.mp3'), c5)
            vpg.wait_for_timeout(150)
            vpg.locator('#ctabs .ctab[data-lang=\"fr\"]').click()
            vpg.wait_for_timeout(500)
            ensure_card(vpg, 124)
            frcard = vpg.locator('#packScroll .line-card[data-i=\"124\"]').inner_text()
            check('c.fr.card124.text', 'Une tisane' in frcard and 'Un une' not in frcard, frcard.replace('\n', ' | ')[:120])
            c4 = play(vpg, '#packScroll .line-card[data-i=\"124\"] .act.listen')
            check('c.play.fr.sit-fr-0124.b2', c4 and c4['src'].endswith('/kr/audio/b2/sit-fr-0124.mp3'), c4)
            vpg.wait_for_timeout(150)
            ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            vpg.screenshot(path=os.path.join(SHOTS, 'm-01-sit-wave11.png'))
            vctx.close()

            # ── C3) VIP · wave-7 pattern example (en #232 → pat-en-232-ex1) ──
            pctx, ppg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(ppg, 'en')
            ensure_pat_card(ppg, 282)
            check('c.pat.card282_visible', ppg.locator('#patScroll .line-card[data-i=\"282\"]').count() > 0)
            check('c.pat.card282_not_locked', ppg.locator('#patScroll .line-card[data-i=\"282\"].locked').count() == 0)
            p1 = play(ppg, '#patScroll .line-card[data-i=\"282\"] .pat-listen')
            check('c.play.pat-en-283-ex1.b2', p1 and p1['src'].endswith('/kr/audio/b2/pat-en-283-ex1.mp3'), p1)
            ppg.wait_for_timeout(150)
            p2 = None
            for _ in range(60):
                ppg.wait_for_timeout(150)
                calls = ppg.evaluate("() => window.__audioPlayCalls")
                if calls and calls[-1]['src'].endswith('/kr/audio/b2/pat-en-283-ex2.mp3'):
                    p2 = calls[-1]; break
            check('c.play.pat-en-283-ex2.b2', p2 and p2['src'].endswith('/kr/audio/b2/pat-en-283-ex2.mp3'), p2)
            ppg.screenshot(path=os.path.join(SHOTS, 'm-02-pat-wave8.png'))
            pctx.close()

            # ── C4) desktop 1280 ────────────────────────────────────────────
            dctx, dpg = new_page({'width': 1280, 'height': 900}, mobile=False,
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(dpg, 'ja')
            ensure_pat_card(dpg, 282)
            d1 = play(dpg, '#patScroll .line-card[data-i=\"282\"] .pat-listen')
            check('d.play.ja.pat-ja-283-ex1.b2', d1 and d1['src'].endswith('/kr/audio/b2/pat-ja-283-ex1.mp3'), d1)
            ovd = dpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.overflow.1280=0', ovd['sw'] <= ovd['iw'], ovd)
            dpg.screenshot(path=os.path.join(SHOTS, 'd-01-pat-wave8.png'))
            dctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        else:
            # ── D) LIVE: new bundle + 2 real <audio> plays (no route fulfil) ──
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            facts = vpg.evaluate("""() => ({
                scripts: Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('tts.js') === 0),
                b2: Object.keys(window.MalPopTTS.b2Map || {}).length,
                total: Object.keys(MalPopTTS.audioMap || {}).length,
                w9: window.MalPopTTS.source('es-ES', 'Estoy enfermo/a.'),
                w9th: window.MalPopTTS.source('th-TH', 'ผมเพิ่งถูกหลอก'),
                w10es: window.MalPopTTS.source('es-ES', 'Soy alérgico/a a la penicilina.'),
                w10fr: window.MalPopTTS.source('fr-FR', 'Je me suis coupé(e).'),
                w10pt: window.MalPopTTS.source('pt-BR', 'Sou alérgico/a à penicilina.'),
                w10th: window.MalPopTTS.source('th-TH', 'ดังอย่างเดียว ไม่มีคนรับ'),
                w10en: window.MalPopTTS.source('en-US', 'Could you order a taxi for me?'),
                w11en: window.MalPopTTS.source('en-US', 'All my travel photos disappeared.'),
                w11ja: window.MalPopTTS.source('ja-JP', '旅行の写真が全部消えました。'),
                w11th: window.MalPopTTS.source('th-TH', 'รูปท่องเที่ยวของผมหายหมดเลย'),
                w11zh: window.MalPopTTS.source('zh-CN', '我的旅行照片全没了。'),
                w11es: window.MalPopTTS.source('es-ES', 'Han desaparecido todas mis fotos del viaje.'),
                fr: window.MalPopTTS.source('fr-FR', "Une tisane, s'il vous plaît."),
                fr2: window.MalPopTTS.source('fr-FR', "Un café décaféiné, s'il vous plaît."),
                pro: window.APP_IS_PRO === true })""")
            result['live_facts'] = facts
            check('d.live.script', facts['scripts'] == [VER], facts['scripts'])
            check('d.live.b2map.18744', facts['b2'] == 18744 and facts['total'] == 18926, (facts['b2'], facts['total']))
            check('d.live.wave9.es=b2', facts['w9'] == 'b2', facts['w9'])
            check('d.live.wave9.th=b2', facts['w9th'] == 'b2', facts['w9th'])
            check('d.live.wave10.es=b2', facts['w10es'] == 'b2', facts['w10es'])
            check('d.live.wave10.fr=b2', facts['w10fr'] == 'b2', facts['w10fr'])
            check('d.live.wave10.pt=b2', facts['w10pt'] == 'b2', facts['w10pt'])
            check('d.live.wave10.th=b2', facts['w10th'] == 'b2', facts['w10th'])
            check('d.live.wave10.en=b2', facts['w10en'] == 'b2', facts['w10en'])
            check('d.live.wave11.en=b2', facts['w11en'] == 'b2', facts['w11en'])
            check('d.live.wave11.ja=b2', facts['w11ja'] == 'b2', facts['w11ja'])
            check('d.live.wave11.th=b2', facts['w11th'] == 'b2', facts['w11th'])
            check('d.live.wave11.zh=b2', facts['w11zh'] == 'b2', facts['w11zh'])
            check('d.live.wave11.es=b2', facts['w11es'] == 'b2', facts['w11es'])
            check('d.live.fr.une.tisane=b2', facts['fr'] == 'b2', facts['fr'])
            check('d.live.fr.w4fixed.still=b2', facts['fr2'] == 'b2', facts['fr2'])
            ensure_card(vpg, 1299)
            l1 = play(vpg, '#packScroll .line-card[data-i=\"1299\"] .act.listen', wait_n=80)
            check('d.live.play.sit-en-1299.b2', l1 and l1['src'].endswith('/kr/audio/b2/sit-en-1299.mp3'), l1)
            vpg.wait_for_timeout(600)
            vctx.close()

            pctx, ppg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(ppg, 'en')
            ensure_pat_card(ppg, 282)
            l2 = play(ppg, '#patScroll .line-card[data-i=\"282\"] .pat-listen', wait_n=80)
            check('d.live.play.pat-en-283-ex1.b2', l2 and l2['src'].endswith('/kr/audio/b2/pat-en-283-ex1.mp3'), l2)
            ov = ppg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.live.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            ppg.wait_for_timeout(400)
            pctx.close()
            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        browser.close()

    if proc: proc.terminate()

    # ── E) LIVE only: a few real B2 Range GETs (Class B — free, tiny bytes) ──
    if LIVE and HEAD_SAMPLE > 0:
        import urllib.request
        byid = {c['file_id']: c for c in C1 + C2 + C3 + C4 + C5 + C6 + C7 + C8 + C9 + C10 + C11}
        ids_order = ['sit-en-1299', 'sit-zh-1299', 'sit-ja-1299', 'sit-th-1299', 'sit-es-1299', 'sit-en-1182', 'pat-de-284-ex1', 'pat-en-283-ex1']
        sample = [byid[i] for i in ids_order if i in byid][:HEAD_SAMPLE]
        if HEAD_SAMPLE > 4:
            sample = sample + [byid['sit-en-0105'], byid['sit-en-0003']][:HEAD_SAMPLE - len(sample)]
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
                    if c['file_id'] == 'sit-fr-0124' and not cr.endswith('/9984'):
                        bad.append(('sit-fr-0124 content-range', cr))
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
