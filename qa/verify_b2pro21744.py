#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ kr.malpop.com — Backblaze B2 PRO MP3 14차 (+1,000 → 21,744 · 눈치·온도 100% + 연결어·교정·비즈니스·여행 키트 100% + 단어장 292)

  A. static: tts.js MALPOP_AUDIO_B2_MAP 21,744 keys (sit 13,647 + pat 5,930 + drama 570 + humor 486 + tone 287 +
     connectors 196 + mistakes 182 + business 130 + travelkit 24 + vocab 292)
     / MALPOP_AUDIO_MAP = 182 + 21,744 = 21,926 · audio/b2_map.json 21,744 (wave1 500 + … + wave13 1,000 + wave14 1,000)
     index.html tts.js?v=20270101b2pro21744
     wave-14 clips (work-kr-b2-wave14/clips.json) 1,000 unique keys+ids ·
       tone 176 (fr 26·de 30·vi 30·th 30·id 30·pt 30 · kr-fr-02-polite~kr-pt-10-formal) +
       connectors 196 (cn-NNN / -casual / -ex) + mistakes 182 (mk-<lang>-NN) + business 130 (biz-<lang>-NNN) +
       travelkit 24 (tk-<lang>-pN) + vocab 292 (voc-<lang>-NNN / -ex · 단어 150 + 예문 142)
     disjoint from wave 1..13 + local 182 · 눈치·온도 300/300 · 연결어 220/220 · 교정 200/200 · 비즈니스 140/140 ·
     여행 키트 30/30 · 단어장 단어 177 + 예문 292
     legacy local MP3 612 sha256 unchanged · privacy.html/hermes.css/hermes.js · vipPass · 무료 0 · no MP3 added to the repo
  B. Backblaze B2 via S3 ListObjectsV2 (Class C only): prefix kr/audio/b2/ = exactly 21,744 objects · sizes match · 250,292,304 B
     (skip with --skip-b2)
  C. Playwright LOCAL (B2 audio bytes served from work out/ via route fulfil — zero B2 downloads):
     guest locked · VIP: wave-13 anchor b2 · wave-14: tone fr kr-fr-02 polite→formal→casual · connectors cn-002 main+ex ·
     mistakes mk-en-02 · business biz-en-002 · travel kit tk-en-p1 · vocab voc-en-003 · console 0 · overflow 0
  D. --live: against https://kr.malpop.com/ — new tts.js loaded (v=20270101b2pro21744) · b2Map 21,744 · total 21,926 ·
     real <audio> playback of tone-fr-02-polite + cn-002 + mk-en-02 + voc-en-003 · 0 console errors · 0 [object Object]
  E. --head-sample N (with --live): N real B2 Range GETs (default 4) → 200/206 + audio/mpeg + CORS

usage: python3 qa/verify_b2pro21744.py [--live] [--skip-b2] [--head-sample 4] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-b2-wave14')
WORK13 = os.path.join(ROOT, 'work-kr-b2-wave13')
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

VER = 'tts.js?v=20270101b2pro21744'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
LANGS10 = ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt')
C14 = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']        # wave 14 · 1,000
C13 = json.load(open(os.path.join(WORK13, 'clips.json'), encoding='utf-8'))['clips']      # wave 13 · 1,000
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
B2_TOTAL_BYTES = 250292304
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


ALL_WD = (WORK, WORK13, WORK12, WORK11, WORK10, WORK9, WORK8, WORK7, WORK6, WORK5, WORK4, WORK3, WORK2, WORK1)


def find_out(fid):
    for w in ALL_WD:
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
             ('9', C9), ('10', C10), ('11', C11), ('12', C12), ('13', C13), ('14', C14))
    ids = {n: set(c['file_id'] for c in C) for n, C in waves}
    keys = {n: set(c['key'] for c in C) for n, C in waves}
    prev = [n for n in ids if n != '14']
    check('static.wave14.clips.1000', len(C14) == 1000 and len(ids['14']) == 1000 and len(keys['14']) == 1000,
          (len(C14), len(ids['14']), len(keys['14'])))
    check('static.wave14.disjoint.wave1-13', not any(ids['14'] & ids[n] or keys['14'] & keys[n] for n in prev))
    comp = {k: sum(1 for c in C14 if c['kind'] == k) for k in ('tone', 'connectors', 'mistakes', 'business', 'travelkit', 'vocab')}
    check('static.wave14.composition', comp == {'tone': 176, 'connectors': 196, 'mistakes': 182, 'business': 130,
                                                 'travelkit': 24, 'vocab': 292}, comp)
    want14 = {'en': 98, 'zh': 90, 'ja': 90, 'es': 78, 'vi': 109, 'th': 108, 'fr': 105, 'de': 107, 'id': 107, 'pt': 108}
    got14 = {l: sum(1 for c in C14 if c['lang'] == l) for l in want14}
    check('static.wave14.per_lang', got14 == want14, got14)

    tn14 = [c for c in C14 if c['kind'] == 'tone']
    check('static.wave14.tone.176', len(tn14) == 176 and tn14[0]['file_id'] == 'tone-fr-02-polite' and tn14[-1]['file_id'] == 'tone-pt-10-formal'
          and all(re.match(r'^tone-[a-z]{2}-\d{2}-(casual|polite|formal)$', c['file_id']) for c in tn14)
          and {k: sum(1 for c in tn14 if c['lang'] == k) for k in ('fr', 'de', 'vi', 'th', 'id', 'pt')} ==
          {'fr': 26, 'de': 30, 'vi': 30, 'th': 30, 'id': 30, 'pt': 30}
          and {k: sum(1 for c in tn14 if c['stage'] == k) for k in ('casual', 'polite', 'formal')} ==
          {'casual': 58, 'polite': 59, 'formal': 59},
          (len(tn14), tn14[0]['file_id'], tn14[-1]['file_id']))
    cn14 = [c for c in C14 if c['kind'] == 'connectors']
    check('static.wave14.connectors.196', len(cn14) == 196 and cn14[0]['file_id'] == 'cn-001-ex' and cn14[-1]['file_id'] == 'cn-100-ex'
          and all(re.match(r'^cn-\d{3}(-casual|-ex)?$', c['file_id']) for c in cn14)
          and {k: sum(1 for c in cn14 if c['variant'] == k) for k in ('main', 'casual', 'ex')} == {'main': 84, 'casual': 20, 'ex': 92}
          and all(c['tts_lang'] == {'en': 'en-US', 'zh': 'zh-CN', 'ja': 'ja-JP', 'es': 'es-ES', 'vi': 'vi-VN', 'th': 'th-TH',
                                    'fr': 'fr-FR', 'de': 'de-DE', 'id': 'id-ID', 'pt': 'pt-BR'}[c['lang']] for c in cn14),
          (len(cn14), cn14[0]['file_id'], cn14[-1]['file_id']))
    mk14 = [c for c in C14 if c['kind'] == 'mistakes']
    check('static.wave14.mistakes.182', len(mk14) == 182 and mk14[0]['file_id'] == 'mk-en-02' and mk14[-1]['file_id'] == 'mk-pt-20'
          and all(re.match(r'^mk-[a-z]{2}-\d{2}$', c['file_id']) for c in mk14)
          and {k: sum(1 for c in mk14 if c['category'] == k) for k in ('literal', 'nuance', 'politeness', 'vocab')} ==
          {'literal': 41, 'nuance': 49, 'politeness': 49, 'vocab': 43},
          (len(mk14), mk14[0]['file_id'], mk14[-1]['file_id']))
    bp14 = [c for c in C14 if c['kind'] == 'business']
    check('static.wave14.business.130', len(bp14) == 130 and bp14[0]['file_id'] == 'biz-en-002' and bp14[-1]['file_id'] == 'biz-pt-010'
          and all(re.match(r'^biz-[a-z]{2}-\d{3}$', c['file_id']) for c in bp14)
          and {k: sum(1 for c in bp14 if c['category'] == k) for k in ('email', 'meeting', 'smalltalk', 'decline')} ==
          {'email': 26, 'meeting': 35, 'smalltalk': 34, 'decline': 35},
          (len(bp14), bp14[0]['file_id'], bp14[-1]['file_id']))
    tk14 = [c for c in C14 if c['kind'] == 'travelkit']
    check('static.wave14.travelkit.24', len(tk14) == 24 and tk14[0]['file_id'] == 'tk-en-p1' and tk14[-1]['file_id'] == 'tk-pt-p3'
          and all(re.match(r'^tk-[a-z]{2}-p[1-3]$', c['file_id']) for c in tk14)
          and {k: sum(1 for c in tk14 if c['lang'] == k) for k in LANGS10} ==
          {'en': 3, 'ja': 3, 'zh': 1, 'es': 3, 'fr': 3, 'de': 2, 'vi': 2, 'th': 3, 'id': 1, 'pt': 3},
          (len(tk14), tk14[0]['file_id'], tk14[-1]['file_id']))
    vc14 = [c for c in C14 if c['kind'] == 'vocab']
    check('static.wave14.vocab.292', len(vc14) == 292 and vc14[0]['file_id'] == 'voc-en-003' and vc14[-1]['file_id'] == 'voc-zh-018-ex'
          and all(re.match(r'^voc-[a-z]{2}-\d{3}(-ex)?$', c['file_id']) for c in vc14)
          and {k: sum(1 for c in vc14 if c['variant'] == k) for k in ('word', 'ex')} == {'word': 150, 'ex': 142}
          and {k: sum(1 for c in vc14 if c['lang'] == k) for k in LANGS10} ==
          {'en': 30, 'zh': 30, 'ja': 29, 'es': 29, 'vi': 29, 'th': 29, 'fr': 29, 'de': 29, 'id': 29, 'pt': 29},
          (len(vc14), vc14[0]['file_id'], vc14[-1]['file_id']))
    adj14 = sorted([c for c in C14 if c['tts'] != c['text']], key=lambda c: c['file_id'])
    check('static.wave14.spoken_overrides.39', len(adj14) == 39, len(adj14))
    check('static.wave14.spoken_no_slash', not any(re.search(r'[/()]', c['tts']) for c in C14),
          [c['file_id'] for c in C14 if re.search(r'[/()]', c['tts'])][:5])
    _adjmap = {c['file_id']: c['tts'] for c in adj14}
    _want = {'tone-id-01-formal': 'Selamat pagi, nama saya Minsu Park. Senang sekali dapat berkenalan dengan Bapak atau Ibu.',
             'cn-090': 'Xin lỗi anh chị.', 'mk-th-17': 'ค่ะ', 'mk-vi-06': 'Rất vui được gặp anh chị',
             'tk-th-p1': 'สวัสดีค่ะ', 'biz-th-002': 'ขอเลื่อนประชุมเป็นบ่ายวันศุกร์ได้ไหมค่ะ'}
    check('static.wave14.spoken_examples', all(_adjmap.get(k) == v for k, v in _want.items()),
          [(k, _adjmap.get(k)) for k in _want])
    # display data untouched (still has the slash forms)
    check('static.wave14.display_data_unchanged',
          'Bapak/Ibu' in open(os.path.join(REPO, 'tone-slider-data.js'), encoding='utf-8').read()
          and 'ครับ/ค่ะ' in open(os.path.join(REPO, 'business-pack-data.js'), encoding='utf-8').read()
          and 'Permisi' in open(os.path.join(REPO, 'travel-kit-data.js'), encoding='utf-8').read())

    check('static.b2map.json.21744', b2map['count'] == 21744 and len(b2map['map']) == 21744
          and set(b2map['map'].values()) == set().union(*[ids[n] for n in ids]),
          (b2map['count'], len(b2map['map'])))
    check('static.b2map.waves', all(b2map.get('waves', {}).get('wave%d' % n, {}).get('count') == c
                                    for n, c in ((1, 500), (2, 1000), (3, 2000), (4, 2000), (5, 2000), (6, 2000),
                                                 (7, 2000), (8, 2000), (9, 2000), (10, 2000), (11, 1244), (12, 1000),
                                                 (13, 1000), (14, 1000))),
          b2map.get('waves', {}).keys())
    w14 = b2map.get('waves', {}).get('wave14', {})
    check('static.b2map.wave14.meta', (w14.get('tone'), w14.get('connectors'), w14.get('mistakes'), w14.get('business'),
                                        w14.get('travelkit'), w14.get('vocab')) == (176, 196, 182, 130, 24, 292), w14)
    check('static.b2map.perLang', b2map.get('perLang') == {'en': 2693, 'zh': 2126, 'ja': 2122, 'es': 2108, 'vi': 2122,
                                                           'th': 2116, 'fr': 2112, 'de': 2108, 'id': 2125, 'pt': 2112},
          b2map.get('perLang'))
    check('static.b2map.kinds', b2map.get('kinds') == {'situation': 13647, 'pattern': 5930, 'drama': 570, 'humor': 486,
                                                       'tone': 287, 'connectors': 196, 'mistakes': 182, 'business': 130,
                                                       'travelkit': 24, 'vocab': 292}, b2map.get('kinds'))
    check('static.b2map.url.prefix', b2map['url'] == B2_BASE + 'audio/b2/<id>.mp3', b2map['url'])
    check('static.tts.b2_markers', all(k in tts for k in ['MALPOP_AUDIO_B2_BASE', 'MALPOP_AUDIO_B2_DIR', 'MALPOP_AUDIO_B2_MAP',
                                                          "'" + B2_BASE + "'", "audio/b2/"]))
    n_sit = len(re.findall(r'^\s+".*": "sit-[a-z]{2}-\d{4}",?$', tts, re.M))
    n_pat = len(re.findall(r'^\s+".*": "pat-[a-z]{2}-\d{3}-ex[12]",?$', tts, re.M))
    n_dr = len(re.findall(r'^\s+".*": "dr-\d{3}",?$', tts, re.M))
    n_hum = len(re.findall(r'^\s+".*": "hum-[a-z]{2}-\d{2}",?$', tts, re.M))
    n_tone = len(re.findall(r'^\s+".*": "tone-[a-z]{2}-\d{2}-(?:casual|polite|formal)",?$', tts, re.M))
    n_cn = len(re.findall(r'^\s+".*": "cn-\d{3}(?:-casual|-ex)?",?$', tts, re.M))
    n_mk = len(re.findall(r'^\s+".*": "mk-[a-z]{2}-\d{2}",?$', tts, re.M))
    n_bp = len(re.findall(r'^\s+".*": "biz-[a-z]{2}-\d{3}",?$', tts, re.M))
    n_tk = len(re.findall(r'^\s+".*": "tk-[a-z]{2}-p[1-3]",?$', tts, re.M))
    n_vc = len(re.findall(r'^\s+".*": "voc-[a-z]{2}-\d{3}(?:-ex)?",?$', tts, re.M))
    check('static.tts.inline_keys.21744',
          (n_sit, n_pat, n_dr, n_hum, n_tone, n_cn, n_mk, n_bp, n_tk, n_vc) == (13647, 5930, 570, 486, 287, 196, 182, 130, 24, 292),
          (n_sit, n_pat, n_dr, n_hum, n_tone, n_cn, n_mk, n_bp, n_tk, n_vc))
    check('static.tts.v3.0.header', 'v3.0 web' in tts and 'B2 PRO 21,744 MP3' in tts)
    check('static.index.cachebust', VER in idx)
    check('static.no_mp3_in_repo_b2', not os.path.exists(os.path.join(REPO, 'audio/b2')))

    # ── coverage ─────────────────────────────────────────────────────────────
    try:
        import quickjs as _qjs
        qctx = _qjs.Context(); qctx.eval('var window = {}; var document = {};')
        for l in LANGS10:
            qctx.eval(open(os.path.join(REPO, 'data-%s.js' % l), encoding='utf-8').read())
            qctx.eval(open(os.path.join(REPO, 'patterns-%s.js' % l), encoding='utf-8').read())
        for f in ('data-situations-ext790.js', 'data-us-drama-600.js', 'culture-humor-data.js', 'tone-slider-data.js',
                  'data-connectors-100.js', 'mistakes-data.js', 'business-pack-data.js', 'travel-kit-data.js',
                  'vocab-data.js', 'data-vocab-ext3k.js'):
            qctx.eval(open(os.path.join(REPO, f), encoding='utf-8').read())
        allk = set(b2map['map'])
        for nm in ('MALPOP_AUDIO_MAP', 'MALPOP_AUDIO_SAMPLE_MAP'):
            mm = re.search(r'window\.' + nm + r'\s*=\s*(\{.*?\n  \});', tts, re.S)
            qctx.eval('var __m = ' + mm.group(1) + ';')
            allk |= set(json.loads(qctx.eval('JSON.stringify(__m)')))

        def _clean(raw):
            return re.sub(r'\s+', ' ', re.sub(r'[\U0001F000-\U0001FAFF\u2190-\u27BF\uFE0F]', ' ', str(raw))).strip()

        def _j(e):
            return json.loads(qctx.eval('JSON.stringify(%s)' % e))

        TTS = {l: _j("window.MALPOP_DATA['%s']['tts']" % l) for l in LANGS10}
        # tone 300/300
        tn_total = tn_mapped = 0
        for s in _j('window.MALPOP_KR_TONE.items'):
            for st in ('casual', 'polite', 'formal'):
                tn_total += 1
                if ('%s|%s' % (TTS[s['lang']], _clean(s[st]['text']))) in allk: tn_mapped += 1
        check('static.tone.300of300', tn_total == 300 and tn_mapped == 300, (tn_total, tn_mapped))
        # connectors 220/220
        ck = set()
        for it in _j('window.MALPOP_KR_CONNECTORS.items'):
            tl = TTS[it['lang']]
            ts = [it['text']] + ([it['casual']['text']] if it.get('casual') else []) + ([it['polite']['text']] if it.get('polite') else []) + [it['ex']['text']]
            for t in ts:
                ck.add('%s|%s' % (tl, _clean(t)))
        ckm = sum(1 for k in ck if k in allk)
        check('static.connectors.220of220', len(ck) == 220 and ckm == 220, (len(ck), ckm))
        # mistakes 200/200
        mk = set('%s|%s' % (TTS[x['lang']], _clean(x['right'])) for x in _j('window.MALPOP_MISTAKES.items'))
        mkm = sum(1 for k in mk if k in allk)
        check('static.mistakes.200of200', len(mk) == 200 and mkm == 200, (len(mk), mkm))
        # business 140/140
        bp = set('%s|%s' % (TTS[x['lang']], _clean(x['text'])) for x in _j('window.MALPOP_BUSINESS_PACK.items'))
        bpm = sum(1 for k in bp if k in allk)
        check('static.business.140of140', len(bp) == 140 and bpm == 140, (len(bp), bpm))
        # travel kit 30/30
        tks = set()
        for c in _j('window.MALPOP_TRAVEL_KIT.countries'):
            for ph in c['one_line_phrases']:
                tks.add('%s|%s' % (c['tts'], _clean(ph['text'])))
        tkm = sum(1 for k in tks if k in allk)
        check('static.travelkit.30of30', len(tks) == 30 and tkm == 30, (len(tks), tkm))
        # vocab word / ex mapped counts
        vo = _j('window.MALPOP_VOCAB'); ex3 = _j('window.MALPOP_VOCAB_EXT3K')
        vw = set(); ve = set()
        for l in LANGS10:
            tl = TTS[l]
            for it in list(vo[l]) + list(ex3['data'][l]):
                vw.add('%s|%s' % (tl, _clean(it['text'])))
                if it.get('ex'):
                    ve.add('%s|%s' % (tl, _clean(it['ex'])))
        vwm = sum(1 for k in vw if k in allk); vem = sum(1 for k in ve if k in allk)
        check('static.vocab.mapped', (len(vw), vwm, len(ve), vem) == (5000, 177, 4986, 292),
              (len(vw), vwm, len(ve), vem))
        # previous pools intact
        pro = unmapped = 0
        for l in LANGS10:
            d = _j("window.MALPOP_DATA['%s']" % l)
            for x in d['lines']:
                if x.get('free'): continue
                pro += 1
                if ('%s|%s' % (d['tts'], _clean(x['text']))) not in allk: unmapped += 1
        check('static.pro.situations_100pct.mapped', pro == 12970 and unmapped == 0, (pro, unmapped))
        pat_total = pat_unmapped = 0
        for l in LANGS10:
            d = _j("window.MALPOP_DATA['%s']" % l)
            for p in _j("window.MALPOP_PATTERNS['%s']" % l):
                for ex in p['examples']:
                    pat_total += 1
                    if ('%s|%s' % (d['tts'], _clean(ex['text']))) not in allk: pat_unmapped += 1
        check('static.pattern_examples_6000.100pct', pat_total == 6000 and pat_unmapped == 0, (pat_total, pat_unmapped))
        check('static.local_map.21926', len(allk) == 21926, len(allk))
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
            check('b2.list.objects.21744', len(objs) == 21744, len(objs))
            bad_sz = []
            for C, wd in ((C14, WORK), (C13, WORK13), (C12, WORK12), (C11, WORK11), (C10, WORK10), (C9, WORK9),
                          (C8, WORK8), (C7, WORK7), (C6, WORK6), (C5, WORK5), (C4, WORK4), (C3, WORK3), (C2, WORK2), (C1, WORK1)):
                for c in C:
                    if objs.get(c['b2_key']) != os.path.getsize(os.path.join(wd, 'out', c['file_id'] + '.mp3')):
                        bad_sz.append(c['file_id'])
            check('b2.list.sizes.match.21744', not bad_sz, bad_sz[:10])
            total = sum(objs.values())
            check('b2.list.bytes.%d' % B2_TOTAL_BYTES, total == B2_TOTAL_BYTES, total)
        except Exception as e:  # noqa
            check('b2.list.error', False, repr(e)[:200])

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8838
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
            pg.locator(sel).first.click()
            for _ in range(wait_n):
                pg.wait_for_timeout(150)
                calls = pg.evaluate("() => window.__audioPlayCalls.slice(%d)" % n0)
                if calls:
                    return calls[-1]
            return None

        def goto_home(pg):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)

        def open_pack(pg, lang='en'):
            goto_home(pg)
            pg.evaluate("() => window.__malpop.openPack()")
            pg.wait_for_timeout(900)
            pg.locator('#ctabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(500)

        def open_tone(pg, lang='en'):
            goto_home(pg)
            pg.evaluate("() => window.__malpopTone.openTone()")
            pg.wait_for_timeout(900)
            pg.locator('#tsLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(600)

        def open_connectors(pg, lang='en'):
            goto_home(pg)
            pg.evaluate("() => window.__malpopConnectors.openConnectors()")
            pg.wait_for_timeout(1200)
            pg.locator('#cnLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(600)

        def open_mistakes(pg, lang='en'):
            goto_home(pg)
            pg.evaluate("() => window.__malpopMistakes.openMistakes()")
            pg.wait_for_timeout(900)
            pg.locator('#mkLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(600)

        def open_business(pg, lang='en'):
            goto_home(pg)
            pg.evaluate("() => window.__malpopBusiness.openBusinessPack()")
            pg.wait_for_timeout(900)
            pg.locator('#bpLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(600)

        def open_travelkit(pg, lang='en'):
            goto_home(pg)
            pg.evaluate("() => window.__malpopTravelKit.openTravelKit()")
            pg.wait_for_timeout(900)
            pg.locator('#tkTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(600)

        def open_vocab(pg, lang='en'):
            goto_home(pg)
            pg.evaluate("() => window.__malpopVocab.openVocab()")
            pg.wait_for_timeout(2200)
            pg.locator('#vocabLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(700)

        byid = {}
        for C in (C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14):
            for c in C:
                byid[c['file_id']] = c

        if not LIVE:
            # ── C1) guest · English situation screen ────────────────────────
            ctx, pg = new_page({'width': 390, 'height': 844})
            open_pack(pg, 'en')
            check('c.guest.pro_locked', pg.evaluate("() => window.APP_IS_PRO !== true"))
            check('c.guest.locked_cards', pg.locator('#packScroll .line-card.locked').count() > 0)
            check('c.guest.no_무료', '무료' not in pg.locator('#viewPack').inner_text())
            ctx.close()

            # ── C2) VIP · map sources ───────────────────────────────────────
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            check('c.vip.pro_state', vpg.evaluate('() => window.APP_IS_PRO === true'))
            check('c.vip.locked=0', vpg.locator('#packScroll .line-card.locked').count() == 0)
            for fid in ('tone-fr-02-polite', 'tone-pt-10-formal', 'cn-002', 'cn-002-ex', 'mk-en-02', 'biz-en-002',
                        'tk-en-p1', 'voc-en-003', 'voc-zh-018-ex'):
                c = byid[fid]
                check('c.map.wave14.%s=b2' % fid, vpg.evaluate("() => MalPopTTS.source(%s, %s)" % (
                    json.dumps(c['tts_lang']), json.dumps(c['text'], ensure_ascii=False))) == 'b2')
            check('c.map.local.sample-first', vpg.evaluate("() => MalPopTTS.source('en-US', 'Hi there! Where to?')") == 'local')
            check('c.map.wave13.anchor=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['dr-178']['text'], ensure_ascii=False)) == 'b2')
            vctx.close()

            # ── C3) VIP · tone fr kr-fr-02 polite / formal / casual ─────────
            tctx, tpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_tone(tpg, 'fr')
            check('c.tone.card.kr-fr-02', tpg.locator('#tsScroll .ts-card[data-id="kr-fr-02"]').count() == 1)
            t1 = play(tpg, '#tsScroll .ts-card[data-id="kr-fr-02"] .ts-listen')
            check('c.play.tone.tone-fr-02-polite.b2(default)', t1 and t1['src'].endswith('/kr/audio/b2/tone-fr-02-polite.mp3'), t1)
            tpg.locator('#tsScroll .ts-card[data-id="kr-fr-02"] .ts-stage-btn[data-stage="2"]').click()
            tpg.wait_for_timeout(300)
            t2 = play(tpg, '#tsScroll .ts-card[data-id="kr-fr-02"] .ts-listen')
            check('c.play.tone.tone-fr-02-formal.b2', t2 and t2['src'].endswith('/kr/audio/b2/tone-fr-02-formal.mp3'), t2)
            tpg.locator('#tsScroll .ts-card[data-id="kr-fr-02"] .ts-stage-btn[data-stage="0"]').click()
            tpg.wait_for_timeout(300)
            t3 = play(tpg, '#tsScroll .ts-card[data-id="kr-fr-02"] .ts-listen')
            check('c.play.tone.tone-fr-02-casual.b2', t3 and t3['src'].endswith('/kr/audio/b2/tone-fr-02-casual.mp3'), t3)
            tpg.locator('#tsLangTabs .ctab[data-lang="pt"]').click()
            tpg.wait_for_timeout(600)
            t4 = play(tpg, '#tsScroll .ts-card[data-id="kr-pt-10"] .ts-listen')
            check('c.play.tone.tone-pt-10-polite.b2', t4 and t4['src'].endswith('/kr/audio/b2/tone-pt-10-polite.mp3'), t4)
            ovt = tpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.tone.overflow.390=0', ovt['sw'] <= ovt['iw'], ovt)
            tpg.screenshot(path=os.path.join(SHOTS, 'm-01-tone-fr02-wave14.png'))
            tctx.close()

            # ── C4) VIP · connectors cn-002 / cn-100 ───────────────────────
            cctx, cpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_connectors(cpg, 'en')
            check('c.cn.card.cn-002', cpg.locator('#cnScroll .cn-card[data-id="cn-002"]').count() == 1)
            c1 = play(cpg, '#cnScroll .cn-card[data-id="cn-002"] .cn-listen[data-say="main"]')
            check('c.play.cn.cn-002.b2', c1 and c1['src'].endswith('/kr/audio/b2/cn-002.mp3'), c1)
            cpg.wait_for_timeout(200)
            cpg.locator('#cnLangTabs .ctab[data-lang="pt"]').click()
            cpg.wait_for_timeout(600)
            c4 = play(cpg, '#cnScroll .cn-card[data-id="cn-100"] .cn-listen[data-say="polite"]')
            check('c.play.cn.cn-100.b2', c4 and c4['src'].endswith('/kr/audio/b2/cn-100.mp3'), c4)
            ovc = cpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.connectors.overflow.390=0', ovc['sw'] <= ovc['iw'], ovc)
            cpg.screenshot(path=os.path.join(SHOTS, 'm-02-connectors-wave14.png'))
            cctx.close()

            # ── C5) VIP · mistakes mk-en-02 · business biz-en-002 ──────────
            mctx, mpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_mistakes(mpg, 'en')
            check('c.mk.card.mk-en-02', mpg.locator('#mkScroll .mk-card[data-id="mk-en-02"]').count() == 1)
            m1 = play(mpg, '#mkScroll .mk-card[data-id="mk-en-02"] .mk-listen')
            check('c.play.mk.mk-en-02.b2', m1 and m1['src'].endswith('/kr/audio/b2/mk-en-02.mp3'), m1)
            open_business(mpg, 'en')
            check('c.bp.card.biz-en-002', mpg.locator('#bpScroll .bp-card[data-id="biz-en-002"]').count() == 1)
            m2 = play(mpg, '#bpScroll .bp-card[data-id="biz-en-002"] .bp-listen')
            check('c.play.bp.biz-en-002.b2', m2 and m2['src'].endswith('/kr/audio/b2/biz-en-002.mp3'), m2)
            mctx.close()

            # ── C6) VIP · travel kit tk-en-p1 · vocab voc-en-003 ───────────
            kctx, kpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_travelkit(kpg, 'en')
            check('c.tk.phrase.count', kpg.locator('#tkScroll .tk-phrase').count() == 3, kpg.locator('#tkScroll .tk-phrase').count())
            k1 = play(kpg, '#tkScroll .tk-phrase .tk-listen')
            check('c.play.tk.tk-en-p1.b2', k1 and k1['src'].endswith('/kr/audio/b2/tk-en-p1.mp3'), k1)
            open_vocab(kpg, 'en')
            check('c.voc.card.2', kpg.locator('#vocabScroll .voc-card[data-i="2"]').count() == 1)
            k2 = play(kpg, '#vocabScroll .voc-card[data-i="2"] .voc-listen')
            check('c.play.voc.voc-en-003.b2', k2 and k2['src'].endswith('/kr/audio/b2/voc-en-003.mp3'), k2)
            kctx.close()

            # ── C7) desktop 1280 ────────────────────────────────────────────
            wctx, wpg = new_page({'width': 1280, 'height': 900}, mobile=False,
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_connectors(wpg, 'en')
            w1 = play(wpg, '#cnScroll .cn-card[data-id="cn-002"] .cn-listen[data-say="main"]')
            check('d.desktop.play.cn-002.b2', w1 and w1['src'].endswith('/kr/audio/b2/cn-002.mp3'), w1)
            ovw = wpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.overflow.1280=0', ovw['sw'] <= ovw['iw'], ovw)
            wpg.screenshot(path=os.path.join(SHOTS, 'd-01-connectors-wave14.png'))
            wctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        else:
            # ── D) LIVE: new bundle + real <audio> plays ────────────────────
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            goto_home(vpg)
            facts = vpg.evaluate("""() => ({
                scripts: Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('tts.js') === 0),
                b2: Object.keys(window.MalPopTTS.b2Map || {}).length,
                total: Object.keys(MalPopTTS.audioMap || {}).length,
                w14tone: window.MalPopTTS.source('fr-FR', %s),
                w14cn: window.MalPopTTS.source('en-US', %s),
                w14mk: window.MalPopTTS.source('en-US', %s),
                w14biz: window.MalPopTTS.source('en-US', %s),
                w14tk: window.MalPopTTS.source('en-US', %s),
                w14voc: window.MalPopTTS.source('en-US', %s),
                w13anchor: window.MalPopTTS.source('en-US', %s),
                pro: window.APP_IS_PRO === true,
                objobj: (document.body.innerText.match(/\\[object Object\\]/g) || []).length })""" % (
                json.dumps(byid['tone-fr-02-polite']['text'], ensure_ascii=False),
                json.dumps(byid['cn-002']['text'], ensure_ascii=False),
                json.dumps(byid['mk-en-02']['text'], ensure_ascii=False),
                json.dumps(byid['biz-en-002']['text'], ensure_ascii=False),
                json.dumps(byid['tk-en-p1']['text'], ensure_ascii=False),
                json.dumps(byid['voc-en-003']['text'], ensure_ascii=False),
                json.dumps(byid['dr-178']['text'], ensure_ascii=False)))
            result['live_facts'] = facts
            check('d.live.script', facts['scripts'] == [VER], facts['scripts'])
            check('d.live.b2map.21744', facts['b2'] == 21744 and facts['total'] == 21926, (facts['b2'], facts['total']))
            for k in ('w14tone', 'w14cn', 'w14mk', 'w14biz', 'w14tk', 'w14voc', 'w13anchor'):
                check('d.live.%s=b2' % k, facts[k] == 'b2', facts[k])
            check('d.live.objectobject.0', facts['objobj'] == 0, facts['objobj'])
            ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.live.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            vctx.close()

            # LIVE tone fr kr-fr-02 polite (real audio)
            tctx, tpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_tone(tpg, 'fr')
            l0 = play(tpg, '#tsScroll .ts-card[data-id="kr-fr-02"] .ts-listen', wait_n=90)
            check('d.live.play.tone-fr-02-polite.b2', l0 and l0['src'].endswith('/kr/audio/b2/tone-fr-02-polite.mp3'), l0)
            tpg.wait_for_timeout(300)
            tctx.close()

            # LIVE connectors cn-002 (real audio)
            cctx, cpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_connectors(cpg, 'en')
            l1 = play(cpg, '#cnScroll .cn-card[data-id="cn-002"] .cn-listen[data-say="main"]', wait_n=90)
            check('d.live.play.cn-002.b2', l1 and l1['src'].endswith('/kr/audio/b2/cn-002.mp3'), l1)
            cpg.wait_for_timeout(300)
            cctx.close()

            # LIVE mistakes mk-en-02 (real audio)
            mctx, mpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_mistakes(mpg, 'en')
            l2 = play(mpg, '#mkScroll .mk-card[data-id="mk-en-02"] .mk-listen', wait_n=90)
            check('d.live.play.mk-en-02.b2', l2 and l2['src'].endswith('/kr/audio/b2/mk-en-02.mp3'), l2)
            mpg.wait_for_timeout(300)
            mctx.close()

            # LIVE vocab voc-en-003 (real audio)
            vctx, vpg2 = new_page({'width': 390, 'height': 844},
                                  init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(vpg2, 'en')
            l3 = play(vpg2, '#vocabScroll .voc-card[data-i="2"] .voc-listen', wait_n=90)
            check('d.live.play.voc-en-003.b2', l3 and l3['src'].endswith('/kr/audio/b2/voc-en-003.mp3'), l3)
            vpg2.wait_for_timeout(300)
            vctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        browser.close()

    if proc: proc.terminate()

    # ── E) LIVE only: real B2 Range GETs ────────────────────────────────────
    if LIVE and HEAD_SAMPLE > 0:
        import urllib.request
        ids_order = ['tone-fr-02-polite', 'cn-002', 'mk-en-02', 'voc-en-003', 'biz-en-002', 'tk-en-p1']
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
