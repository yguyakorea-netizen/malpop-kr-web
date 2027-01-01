#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ kr.malpop.com — Backblaze B2 PRO MP3 25차 피날레 (+517 → 31,531 · 단어장 5,000 100% 완주 — 단어 323 + 예문 194)

  A. static: tts.js MALPOP_AUDIO_B2_MAP 31,531 keys (sit 13,857 + pat 5,930 + drama 570 + humor 486 + tone 287 +
     connectors 196 + mistakes 182 + business 190 + travelkit 24 + vocab 9,809)
     / MALPOP_AUDIO_MAP = 182 + 31,531 = 31,713 · audio/b2_map.json 31,531 (wave1 500 + … + wave24 1,000 + wave25 517)
     index.html tts.js?v=20270102b2pro31531 + #heroTrust 원어민 AI MP3 31,531개
     wave-25 clips (work-kr-b2-wave25/clips.json) 517 unique keys+ids · vocab only — 단어 323 + 예문 194 ·
       10개 언어 라운드로빈 · voc-<lang>-NNN / -ex · 24차 커서에서 이어서 잔여 0
       (en voc-en-468~500 / ex 476~500 … pt voc-pt-467~500 / ex 483~500)
     disjoint from wave 1..24 + local 182 · 단어장 단어 5,000 + 예문 4,986 mapped (잔여 0 + 0 = 0 — 100% 완주)
     previous pools intact: 눈치·온도 300/300 · 연결어 220/220 · 교정 200/200 · 비즈니스 200/200 · 여행 키트 30/30 ·
       상황멘트 PRO 12,970 + 추가팩 1,000 · 패턴 예문 6,000
     legacy local MP3 612 sha256 identical · privacy.html/hermes.css/hermes.js · vipPass · 무료 0 · no MP3 added to the repo
  B. Backblaze B2 via S3 ListObjectsV2 (Class C only): prefix kr/audio/b2/ vocab objects = exactly 31,531 · sizes match ·
     341,358,816 B (335,748,528 + 5,610,288; prefix 전체 + tab-kr 20 = 341,570,448) · foreign tab-kr-*.mp3 (another task) separated (skip with --skip-b2)
  C. Playwright LOCAL (B2 audio bytes served from work out/ via route fulfil — zero B2 downloads):
     guest locked · VIP: wave-24 anchor b2 · wave-25: vocab en voc-en-476 «letter» word→ex «He wrote a long letter to her.» ·
     zh voc-zh-480 「联系方式」 word→ex «当您到达时请与我联系。» · fr voc-fr-489 «exprès» · pt voc-pt-494 «até agora» ·
     wave-24 UI anchor voc-en-426 «director» · desktop 1280 en voc-en-494 «so far» · console 0 · overflow 0
  D. --live: against https://kr.malpop.com/ — new tts.js loaded (v=20270102b2pro31531) · b2Map 31,531 · total 31,713 ·
     real <audio> playback of voc-en-476 word→ex + voc-zh-480 + voc-fr-489 · 0 console errors · 0 [object Object]
  E. --head-sample N (with --live): N real B2 Range GETs (default 4) → 200/206 + audio/mpeg + CORS

usage: python3 qa/verify_b2pro31531.py [--live] [--skip-b2] [--head-sample 4] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-b2-wave25')
WORK24 = os.path.join(ROOT, 'work-kr-b2-wave24')
WORK23 = os.path.join(ROOT, 'work-kr-b2-wave23')
WORK22 = os.path.join(ROOT, 'work-kr-b2-wave22')
WORK21 = os.path.join(ROOT, 'work-kr-b2-wave21')
WORK20 = os.path.join(ROOT, 'work-kr-b2-wave20')
WORK19 = os.path.join(ROOT, 'work-kr-b2-wave19')
WORK18 = os.path.join(ROOT, 'work-kr-boost-20270102')
WORK17 = os.path.join(ROOT, 'work-kr-b2-wave17')
WORK16 = os.path.join(ROOT, 'work-kr-b2-wave16')
WORK15 = os.path.join(ROOT, 'work-kr-b2-wave15')
WORK14 = os.path.join(ROOT, 'work-kr-b2-wave14')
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

VER = 'tts.js?v=20270102b2pro31531'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
LANGS10 = ('en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt')
C25 = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']       # wave 25 finale · 517
C24 = json.load(open(os.path.join(WORK24, 'clips.json'), encoding='utf-8'))['clips']     # wave 24 · 1,000
C23 = json.load(open(os.path.join(WORK23, 'clips.json'), encoding='utf-8'))['clips']     # wave 23 · 1,000
C22 = json.load(open(os.path.join(WORK22, 'clips.json'), encoding='utf-8'))['clips']     # wave 22 · 1,000
C21 = json.load(open(os.path.join(WORK21, 'clips.json'), encoding='utf-8'))['clips']     # wave 21 · 1,000
C20 = json.load(open(os.path.join(WORK20, 'clips.json'), encoding='utf-8'))['clips']     # wave 20 · 1,000
C19 = json.load(open(os.path.join(WORK19, 'clips.json'), encoding='utf-8'))['clips']     # wave 19 · 1,000
C18 = json.load(open(os.path.join(WORK18, 'clips.json'), encoding='utf-8'))['clips']     # wave 18 boost · 270
C17 = json.load(open(os.path.join(WORK17, 'clips.json'), encoding='utf-8'))['clips']     # wave 17 · 1,000
C16 = json.load(open(os.path.join(WORK16, 'clips.json'), encoding='utf-8'))['clips']     # wave 16 · 1,000
C15 = json.load(open(os.path.join(WORK15, 'clips.json'), encoding='utf-8'))['clips']     # wave 15 · 1,000
C14 = json.load(open(os.path.join(WORK14, 'clips.json'), encoding='utf-8'))['clips']     # wave 14 · 1,000
C13 = json.load(open(os.path.join(WORK13, 'clips.json'), encoding='utf-8'))['clips']     # wave 13 · 1,000
C12 = json.load(open(os.path.join(WORK12, 'clips.json'), encoding='utf-8'))['clips']     # wave 12 · 1,000
C11 = json.load(open(os.path.join(WORK11, 'clips.json'), encoding='utf-8'))['clips']     # wave 11 · 1,244
C10 = json.load(open(os.path.join(WORK10, 'clips.json'), encoding='utf-8'))['clips']     # wave 10 · 2,000
C9 = json.load(open(os.path.join(WORK9, 'clips.json'), encoding='utf-8'))['clips']       # wave 9 · 2,000
C8 = json.load(open(os.path.join(WORK8, 'clips.json'), encoding='utf-8'))['clips']       # wave 8 · 2,000
C7 = json.load(open(os.path.join(WORK7, 'clips.json'), encoding='utf-8'))['clips']       # wave 7 · 2,000
C6 = json.load(open(os.path.join(WORK6, 'clips.json'), encoding='utf-8'))['clips']       # wave 6 · 2,000
C5 = json.load(open(os.path.join(WORK5, 'clips.json'), encoding='utf-8'))['clips']       # wave 5 · 2,000
C4 = json.load(open(os.path.join(WORK4, 'clips.json'), encoding='utf-8'))['clips']       # wave 4 · 2,000
C3 = json.load(open(os.path.join(WORK3, 'clips.json'), encoding='utf-8'))['clips']       # wave 3 · 2,000
C2 = json.load(open(os.path.join(WORK2, 'clips.json'), encoding='utf-8'))['clips']       # wave 2 · 1,000
C1 = json.load(open(os.path.join(WORK1, 'clips.json'), encoding='utf-8'))['clips']       # wave 1 · 500
B2_TOTAL_BYTES = 341358816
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


ALL_WD = (WORK, WORK24, WORK23, WORK22, WORK21, WORK20, WORK19, WORK18, WORK17, WORK16, WORK15, WORK14, WORK13, WORK12, WORK11, WORK10, WORK9, WORK8,
          WORK7, WORK6, WORK5, WORK4, WORK3, WORK2, WORK1)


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
             ('9', C9), ('10', C10), ('11', C11), ('12', C12), ('13', C13), ('14', C14), ('15', C15),
             ('16', C16), ('17', C17), ('18', C18), ('19', C19), ('20', C20), ('21', C21), ('22', C22), ('23', C23), ('24', C24), ('25', C25))
    ids = {n: set(c['file_id'] for c in C) for n, C in waves}
    keys = {n: set(c['key'] for c in C) for n, C in waves}
    prev = [n for n in ids if n != '25']
    check('static.wave25.clips.517', len(C25) == 517 and len(ids['25']) == 517 and len(keys['25']) == 517,
          (len(C25), len(ids['25']), len(keys['25'])))
    check('static.wave25.disjoint.wave1-24', not any(ids['25'] & ids[n] or keys['25'] & keys[n] for n in prev))
    comp = {k: sum(1 for c in C25 if c['variant'] == k) for k in ('word', 'ex')}
    check('static.wave25.composition', comp == {'word': 323, 'ex': 194}
          and all(c['kind'] == 'vocab' for c in C25)
          and sum(1 for c in C25 if c['kind'] == 'vocab') == 517, comp)
    want25 = {'en': 58, 'zh': 51, 'ja': 52, 'es': 48, 'vi': 57, 'th': 47, 'fr': 49, 'de': 47, 'id': 56, 'pt': 52}
    got25 = {l: sum(1 for c in C25 if c['lang'] == l) for l in LANGS10}
    check('static.wave25.per_lang', got25 == want25, got25)
    pv = {l: (sum(1 for c in C25 if c['lang'] == l and c['variant'] == 'word'),
              sum(1 for c in C25 if c['lang'] == l and c['variant'] == 'ex')) for l in LANGS10}
    check('static.wave25.per_lang_variant.323+194', pv == {'en': (33, 25), 'zh': (30, 21), 'ja': (32, 20), 'es': (33, 15), 'vi': (34, 23),
                                                           'th': (26, 21), 'fr': (34, 15), 'de': (33, 14), 'id': (34, 22), 'pt': (34, 18)}, pv)

    w25 = [c for c in C25 if c['variant'] == 'word']
    e25 = [c for c in C25 if c['variant'] == 'ex']
    check('static.wave25.words.323', len(w25) == 323 and w25[0]['file_id'] == 'voc-en-468' and w25[-1]['file_id'] == 'voc-pt-500'
          and all(re.match(r'^voc-[a-z]{2}-\d{3}$', c['file_id']) for c in w25), (len(w25), w25[0]['file_id'], w25[-1]['file_id']))
    check('static.wave25.ex.194', len(e25) == 194 and e25[0]['file_id'] == 'voc-en-476-ex' and e25[-1]['file_id'] == 'voc-en-500-ex'
          and all(re.match(r'^voc-[a-z]{2}-\d{3}-ex$', c['file_id']) for c in e25), (len(e25), e25[0]['file_id'], e25[-1]['file_id']))
    check('static.wave25.order.roundrobin', C25[0]['file_id'] == 'voc-en-468' and C25[-1]['file_id'] == 'voc-pt-500'
          and [c['file_id'] for c in C25[:10]] == ['voc-en-468', 'voc-zh-471', 'voc-ja-469', 'voc-es-468', 'voc-vi-467',
                                                    'voc-th-473', 'voc-fr-467', 'voc-de-468', 'voc-id-467', 'voc-pt-467']
          and [c['file_id'] for c in C25[10:20]] == ['voc-en-476-ex', 'voc-zh-480-ex', 'voc-ja-481-ex', 'voc-es-486-ex',
                                                      'voc-vi-478-ex', 'voc-th-480-ex', 'voc-fr-486-ex', 'voc-de-487-ex',
                                                      'voc-id-479-ex', 'voc-pt-483-ex'],
          (C25[0]['file_id'], C25[-1]['file_id']))
    check('static.wave25.tts_lang', all(c['tts_lang'] == {'en': 'en-US', 'zh': 'zh-CN', 'ja': 'ja-JP', 'es': 'es-ES', 'vi': 'vi-VN',
                                                           'th': 'th-TH', 'fr': 'fr-FR', 'de': 'de-DE', 'id': 'id-ID',
                                                           'pt': 'pt-BR'}[c['lang']] for c in C25))
    check('static.wave25.key_text', all(c['key'] == '%s|%s' % (c['tts_lang'], c['text']) for c in C25)
          and all(c['tts'] == c['text'] for c in C25), sum(1 for c in C25 if c['tts'] != c['text']))
    check('static.wave25.spoken_no_slash', not any(re.search(r'[/()]', c['tts']) for c in C25),
          [c['file_id'] for c in C25 if re.search(r'[/()]', c['tts'])][:5])

    check('static.b2map.json.31531', b2map['count'] == 31531 and len(b2map['map']) == 31531
          and set(b2map['map'].values()) == set().union(*[ids[n] for n in ids]),
          (b2map['count'], len(b2map['map'])))
    check('static.b2map.waves', all(b2map.get('waves', {}).get('wave%d' % n, {}).get('count') == c
                                    for n, c in ((1, 500), (2, 1000), (3, 2000), (4, 2000), (5, 2000), (6, 2000),
                                                 (7, 2000), (8, 2000), (9, 2000), (10, 2000), (11, 1244), (12, 1000),
                                                 (13, 1000), (14, 1000), (15, 1000), (16, 1000), (17, 1000),
                                                 (18, 270), (19, 1000), (20, 1000), (21, 1000), (22, 1000), (23, 1000), (24, 1000), (25, 517))),
          b2map.get('waves', {}).keys())
    wv = b2map.get('waves', {}).get('wave25', {})
    check('static.b2map.wave25.meta', (wv.get('word'), wv.get('ex'), wv.get('vocab')) == (323, 194, 517), wv)
    check('static.b2map.perLang', b2map.get('perLang') == {'en': 3672, 'zh': 3098, 'ja': 3095, 'es': 3086, 'vi': 3108,
                                                           'th': 3093, 'fr': 3090, 'de': 3085, 'id': 3110, 'pt': 3094},
          b2map.get('perLang'))
    check('static.b2map.kinds', b2map.get('kinds') == {'situation': 13857, 'pattern': 5930, 'drama': 570, 'humor': 486,
                                                       'tone': 287, 'connectors': 196, 'mistakes': 182, 'business': 190,
                                                       'travelkit': 24, 'vocab': 9809}, b2map.get('kinds'))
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
    check('static.tts.inline_keys.31531',
          (n_sit, n_pat, n_dr, n_hum, n_tone, n_cn, n_mk, n_bp, n_tk, n_vc) == (13857, 5930, 570, 486, 287, 196, 182, 190, 24, 9809),
          (n_sit, n_pat, n_dr, n_hum, n_tone, n_cn, n_mk, n_bp, n_tk, n_vc))
    check('static.tts.v4.1.header', 'v4.1 web' in tts and 'B2 PRO 31,531 MP3' in tts)
    check('static.index.cachebust', VER in idx)
    check('static.index.heroTrust.31531', '원어민 AI MP3 31,531개 · by ONVIA' in idx
          and '원어민 AI MP3 31,014개' not in idx)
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
        check('static.connectors.100pack.100pct', len(ck) == 220 and ckm == 220, (len(ck), ckm))
        # mistakes 200/200
        mk = set('%s|%s' % (TTS[x['lang']], _clean(x['right'])) for x in _j('window.MALPOP_MISTAKES.items'))
        mkm = sum(1 for k in mk if k in allk)
        check('static.mistakes.200of200', len(mk) == 200 and mkm == 200, (len(mk), mkm))
        # business 200/200 (wave-18 boost)
        bp = set('%s|%s' % (TTS[x['lang']], _clean(x['text'])) for x in _j('window.MALPOP_BUSINESS_PACK.items'))
        bpm = sum(1 for k in bp if k in allk)
        check('static.business.200of200', len(bp) == 200 and bpm == 200, (len(bp), bpm))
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
        check('static.vocab.mapped.100pct', (len(vw), vwm, len(ve), vem) == (5000, 5000, 4986, 4986),
              (len(vw), vwm, len(ve), vem))
        check('static.vocab.remaining.0', (len(vw) - vwm, len(ve) - vem) == (0, 0),
              (len(vw) - vwm, len(ve) - vem))
        # wave-23 clips all resolve to their own ids
        bad24 = [c['file_id'] for c in C25 if b2map['map'].get(c['key']) != c['file_id']]
        check('static.wave25.map.resolves', not bad24, bad24[:5])
        # previous pools intact
        pro = unmapped = 0
        for l in LANGS10:
            d = _j("window.MALPOP_DATA['%s']" % l)
            for x in d['lines']:
                if x.get('free'): continue
                pro += 1
                if ('%s|%s' % (d['tts'], _clean(x['text']))) not in allk: unmapped += 1
        check('static.pro.situations_100pct.mapped', pro == 12970 and unmapped == 0, (pro, unmapped))
        ext = _j('window.MALPOP_SIT_EXT790')
        ext_total = ext_mapped = 0
        for l in LANGS10:
            for x in ext['lines'][l]:
                ext_total += 1
                if ('%s|%s' % (TTS[l], _clean(x['text']))) in allk: ext_mapped += 1
        check('static.situations_ext.1000of1000', ext_total == 1000 and ext_mapped == 1000, (ext_total, ext_mapped))
        pat_total = pat_unmapped = 0
        for l in LANGS10:
            d = _j("window.MALPOP_DATA['%s']" % l)
            for p in _j("window.MALPOP_PATTERNS['%s']" % l):
                for ex in p['examples']:
                    pat_total += 1
                    if ('%s|%s' % (d['tts'], _clean(ex['text']))) not in allk: pat_unmapped += 1
        check('static.pattern_examples_6000.100pct', pat_total == 6000 and pat_unmapped == 0, (pat_total, pat_unmapped))
        check('static.local_map.31713', len(allk) == 31713, len(allk))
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
            vocab_keys = set(b2map['map'].values())
            foreign = {k: v for k, v in objs.items() if k.rsplit('/', 1)[-1][:-4] not in vocab_keys}
            vocab_objs = {k: v for k, v in objs.items() if k not in foreign}
            result['b2_foreign'] = {'n': len(foreign), 'bytes': sum(foreign.values()),
                                    'keys': sorted(foreign)[:25],
                                    'note': 'kr/audio/b2/tab-kr-*.mp3 — 별도 작업(문화·금기 카드 kr)의 객체. 단어장 waves 합계에서 분리.'}
            check('b2.list.vocab_objects.31531', len(vocab_objs) == 31531, (len(vocab_objs), len(foreign)))
            check('b2.list.foreign.tab_kr', all(re.match(r'^kr/audio/b2/tab-kr-\d{2}\.mp3$', k) for k in foreign),
                  sorted(foreign)[:5])
            bad_sz = []
            for C, wd in ((C25, WORK), (C24, WORK24), (C23, WORK23), (C22, WORK22), (C21, WORK21), (C20, WORK20), (C19, WORK19), (C18, WORK18), (C17, WORK17), (C16, WORK16), (C15, WORK15),
                          (C14, WORK14), (C13, WORK13), (C12, WORK12), (C11, WORK11), (C10, WORK10), (C9, WORK9), (C8, WORK8),
                          (C7, WORK7), (C6, WORK6), (C5, WORK5), (C4, WORK4), (C3, WORK3), (C2, WORK2), (C1, WORK1)):
                for c in C:
                    if objs.get(c['b2_key']) != os.path.getsize(os.path.join(wd, 'out', c['file_id'] + '.mp3')):
                        bad_sz.append(c['file_id'])
            check('b2.list.sizes.match.31531', not bad_sz, bad_sz[:10])
            vtotal = sum(vocab_objs.values())
            check('b2.list.bytes.%d' % B2_TOTAL_BYTES, vtotal == B2_TOTAL_BYTES, vtotal)
        except Exception as e:  # noqa
            check('b2.list.error', False, repr(e)[:200])

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8839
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

        def play(pg, sel, want=None, wait_n=90):
            n0 = pg.evaluate("() => window.__audioPlayCalls.length")
            pg.locator(sel).first.click()
            for _ in range(wait_n):
                pg.wait_for_timeout(150)
                calls = pg.evaluate("() => window.__audioPlayCalls.slice(%d)" % n0)
                if calls:
                    if want is None:
                        return calls[0]
                    for x in calls:
                        if x['src'].endswith(want):
                            return x
            return None

        def wait_play(pg, want, wait_n=90):
            for _ in range(wait_n):
                pg.wait_for_timeout(150)
                calls = pg.evaluate("() => window.__audioPlayCalls.slice(-3)")
                hit = [x for x in calls if x['src'].endswith(want)]
                if hit:
                    return hit[-1]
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

        def open_vocab(pg, lang='en', cat=None):
            goto_home(pg)
            pg.evaluate("() => window.__malpopVocab.openVocab()")
            pg.wait_for_timeout(2200)
            pg.locator('#vocabLangTabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(800)
            if cat:
                pg.locator('#vocabCatTabs .mtab[data-cat="%s"]' % cat).click()
                pg.wait_for_timeout(700)

        byid = {}
        for C in (C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23, C24, C25):
            for c in C:
                byid[c['file_id']] = c

        if not LIVE:
            # ── C1) guest · vocab screen locked ─────────────────────────────
            ctx, pg = new_page({'width': 390, 'height': 844})
            open_vocab(pg, 'en')
            check('c.guest.pro_locked', pg.evaluate("() => window.APP_IS_PRO !== true"))
            check('c.guest.locked_cards', pg.locator('#vocabScroll .voc-card.locked').count() > 0)
            check('c.guest.no_무료', '무료' not in pg.locator('#viewVocab').inner_text())
            ctx.close()

            # ── C2) VIP · map sources ───────────────────────────────────────
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            check('c.vip.pro_state', vpg.evaluate('() => window.APP_IS_PRO === true'))
            check('c.vip.locked=0', vpg.locator('#packScroll .line-card.locked').count() == 0)
            for fid in ('voc-en-476', 'voc-en-476-ex', 'voc-zh-480', 'voc-zh-480-ex', 'voc-fr-489', 'voc-fr-489-ex',
                        'voc-pt-494', 'voc-pt-494-ex', 'voc-en-500', 'voc-pt-500', 'voc-zh-500-ex', 'voc-de-494',
                        'voc-vi-500', 'voc-th-489-ex'):
                c = byid[fid]
                check('c.map.wave25.%s=b2' % fid, vpg.evaluate("() => MalPopTTS.source(%s, %s)" % (
                    json.dumps(c['tts_lang']), json.dumps(c['text'], ensure_ascii=False))) == 'b2')
            check('c.map.local.sample-first', vpg.evaluate("() => MalPopTTS.source('en-US', 'Hi there! Where to?')") == 'local')
            check('c.map.wave24.anchor=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(byid['voc-en-426']['text'], ensure_ascii=False)) == 'b2')
            vctx.close()

            # ── C3) VIP · vocab en voc-en-476 «letter» word → ex «He wrote a long letter to her.»
            tctx, tpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(tpg, 'en', '연애·관계')
            check('c.voc.card.en-476', tpg.locator('#vocabScroll .voc-card[data-i="475"]').count() == 1)
            t1 = play(tpg, '#vocabScroll .voc-card[data-i="475"] .voc-listen', want='/kr/audio/b2/voc-en-476.mp3')
            check('c.play.voc.voc-en-476.word.b2', t1 and t1['src'].endswith('/kr/audio/b2/voc-en-476.mp3'), t1)
            ex = wait_play(tpg, '/kr/audio/b2/voc-en-476-ex.mp3')
            check('c.play.voc.voc-en-476.ex.b2', ex and ex['src'].endswith('/kr/audio/b2/voc-en-476-ex.mp3'), ex)
            ovt = tpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.vocab.overflow.390=0', ovt['sw'] <= ovt['iw'], ovt)
            tpg.screenshot(path=os.path.join(SHOTS, 'm-01-vocab-en476-wave25.png'))
            tctx.close()

            # ── C4) VIP · vocab zh voc-zh-480 「联系方式」 · fr voc-fr-489 «exprès» · pt voc-pt-494 «até agora»
            cctx, cpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(cpg, 'zh', '연애·관계')
            check('c.voc.card.zh-480', cpg.locator('#vocabScroll .voc-card[data-i="479"]').count() == 1)
            z1 = play(cpg, '#vocabScroll .voc-card[data-i="479"] .voc-listen', want='/kr/audio/b2/voc-zh-480.mp3')
            check('c.play.voc.voc-zh-480.word.b2', z1 and z1['src'].endswith('/kr/audio/b2/voc-zh-480.mp3'), z1)
            zex = wait_play(cpg, '/kr/audio/b2/voc-zh-480-ex.mp3')
            check('c.play.voc.voc-zh-480.ex.b2', zex and zex['src'].endswith('/kr/audio/b2/voc-zh-480-ex.mp3'), zex)
            open_vocab(cpg, 'fr', '속담·관용')
            check('c.voc.card.fr-489', cpg.locator('#vocabScroll .voc-card[data-i="488"]').count() == 1)
            f1 = play(cpg, '#vocabScroll .voc-card[data-i="488"] .voc-listen', want='/kr/audio/b2/voc-fr-489.mp3')
            check('c.play.voc.voc-fr-489.word.b2', f1 and f1['src'].endswith('/kr/audio/b2/voc-fr-489.mp3'), f1)
            open_vocab(cpg, 'pt', '속담·관용')
            check('c.voc.card.pt-494', cpg.locator('#vocabScroll .voc-card[data-i="493"]').count() == 1)
            v1 = play(cpg, '#vocabScroll .voc-card[data-i="493"] .voc-listen', want='/kr/audio/b2/voc-pt-494.mp3')
            check('c.play.voc.voc-pt-494.word.b2', v1 and v1['src'].endswith('/kr/audio/b2/voc-pt-494.mp3'), v1)
            ovc = cpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.vocfr.overflow.390=0', ovc['sw'] <= ovc['iw'], ovc)
            cpg.screenshot(path=os.path.join(SHOTS, 'm-02-vocab-pt494-wave25.png'))
            cctx.close()

            # ── C5) VIP · previous wave anchor in UI: voc-en-426 «director» (문화·엔터)
            pctx, ppg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(ppg, 'en', '문화·엔터')
            check('c.voc.card.en-426.prev', ppg.locator('#vocabScroll .voc-card[data-i="425"]').count() == 1)
            p1 = play(ppg, '#vocabScroll .voc-card[data-i="425"] .voc-listen', want='/kr/audio/b2/voc-en-426.mp3')
            check('c.play.voc.voc-en-426.prev.b2', p1 and p1['src'].endswith('/kr/audio/b2/voc-en-426.mp3'), p1)
            pctx.close()

            # ── C6) desktop 1280 ────────────────────────────────────────────
            wctx, wpg = new_page({'width': 1280, 'height': 900}, mobile=False,
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(wpg, 'en', '속담·관용')
            w1 = play(wpg, '#vocabScroll .voc-card[data-i="493"] .voc-listen', want='/kr/audio/b2/voc-en-494.mp3')
            check('d.desktop.play.voc-en-494.b2', w1 and w1['src'].endswith('/kr/audio/b2/voc-en-494.mp3'), w1)
            ovw = wpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.overflow.1280=0', ovw['sw'] <= ovw['iw'], ovw)
            wpg.screenshot(path=os.path.join(SHOTS, 'd-01-vocab-en494-wave25.png'))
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
                w25en: window.MalPopTTS.source('en-US', %s),
                w25enex: window.MalPopTTS.source('en-US', %s),
                w25zh: window.MalPopTTS.source('zh-CN', %s),
                w25fr: window.MalPopTTS.source('fr-FR', %s),
                w25ptex: window.MalPopTTS.source('pt-BR', %s),
                w24anchor: window.MalPopTTS.source('en-US', %s),
                heroTrust: (document.getElementById('heroTrust') || {}).textContent || '',
                pro: window.APP_IS_PRO === true,
                objobj: (document.body.innerText.match(/\\[object Object\\]/g) || []).length })""" % (
                json.dumps(byid['voc-en-476']['text'], ensure_ascii=False),
                json.dumps(byid['voc-en-476-ex']['text'], ensure_ascii=False),
                json.dumps(byid['voc-zh-480']['text'], ensure_ascii=False),
                json.dumps(byid['voc-fr-489']['text'], ensure_ascii=False),
                json.dumps(byid['voc-pt-494-ex']['text'], ensure_ascii=False),
                json.dumps(byid['voc-en-426']['text'], ensure_ascii=False)))
            result['live_facts'] = facts
            check('d.live.script', facts['scripts'] == [VER], facts['scripts'])
            check('d.live.b2map.31531', facts['b2'] == 31531 and facts['total'] == 31713, (facts['b2'], facts['total']))
            for k in ('w25en', 'w25enex', 'w25zh', 'w25fr', 'w25ptex', 'w24anchor'):
                check('d.live.%s=b2' % k, facts[k] == 'b2', facts[k])
            check('d.live.heroTrust.31531', '원어민 AI MP3 31,531개' in facts['heroTrust'] and '24,270개 검색' in facts['heroTrust'], facts['heroTrust'][:80])
            check('d.live.objectobject.0', facts['objobj'] == 0, facts['objobj'])
            ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.live.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            vctx.close()

            # LIVE en voc-en-476 «letter» word → ex «He wrote a long letter to her.» (real audio)
            tctx, tpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(tpg, 'en', '연애·관계')
            l0 = play(tpg, '#vocabScroll .voc-card[data-i="475"] .voc-listen', want='/kr/audio/b2/voc-en-476.mp3', wait_n=120)
            check('d.live.play.voc-en-476.word.b2', l0 and l0['src'].endswith('/kr/audio/b2/voc-en-476.mp3'), l0)
            lex = wait_play(tpg, '/kr/audio/b2/voc-en-476-ex.mp3', wait_n=120)
            check('d.live.play.voc-en-476.ex.b2', lex and lex['src'].endswith('/kr/audio/b2/voc-en-476-ex.mp3'), lex)
            tpg.wait_for_timeout(300)
            tctx.close()

            # LIVE zh voc-zh-480 「联系方式」 (real audio)
            cctx, cpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(cpg, 'zh', '연애·관계')
            l1 = play(cpg, '#vocabScroll .voc-card[data-i="479"] .voc-listen', want='/kr/audio/b2/voc-zh-480.mp3', wait_n=120)
            check('d.live.play.voc-zh-480.b2', l1 and l1['src'].endswith('/kr/audio/b2/voc-zh-480.mp3'), l1)
            cpg.wait_for_timeout(300)
            cctx.close()

            # LIVE fr voc-fr-489 «exprès» (real audio)
            mctx, mpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_vocab(mpg, 'fr', '속담·관용')
            l2 = play(mpg, '#vocabScroll .voc-card[data-i="488"] .voc-listen', want='/kr/audio/b2/voc-fr-489.mp3', wait_n=120)
            check('d.live.play.voc-fr-489.b2', l2 and l2['src'].endswith('/kr/audio/b2/voc-fr-489.mp3'), l2)
            mpg.wait_for_timeout(300)
            mctx.close()

            check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
            check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        browser.close()

    if proc: proc.terminate()

    # ── E) LIVE only: real B2 Range GETs ────────────────────────────────────
    if LIVE and HEAD_SAMPLE > 0:
        import urllib.request
        ids_order = ['voc-en-476', 'voc-en-476-ex', 'voc-zh-480', 'voc-fr-489', 'voc-en-500', 'voc-pt-500']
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
