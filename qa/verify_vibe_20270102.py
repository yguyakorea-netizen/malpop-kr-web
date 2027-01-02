#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🌡️ kr.malpop.com 말투 슬라이더(Vibe) 10개 언어 300문장 QA (2027-01-02)

  A. static — data-vibe-10lang.js: 100세트(10개 언어 × 10세트) × 3단계 = 300문장
     · 맛보기 = 언어별 첫 3세트(30세트·90문장) / PRO 70세트(210문장) · id vb-<lang>-NN · audio vb-<lang>-NN-<cas|pol|for>.mp3
     · target/pron/ko/note 전부 채움 · 300문장 중복 0 · zh 4성조 화살표(→↗∨↘) 90/90 · vi 6성조 화살표(↘↗∨∿↓) 90/90
     · 300/300 키가 tts.js MALPOP_AUDIO_B2_MAP == audio/b2_map.json 에 있고 id 도 일치
     · index.html: vibe-slider.css · data-vibe-10lang.js · vibe-slider-ui.js · smalltalk.js 훅 · pwReason 'vibe'
     · 기존 기능(문화·금기 20 · 롤플레이 · 톤 슬라이더 · 홈 배너 · 성조 v1.3) 보존
  B. Playwright LOCAL / --live https://kr.malpop.com/
     · 상황(viewPack) 10개 언어 탭 각각 → #vibeSliderCard 가 #packScroll 첫 자식
     · en/ja/zh/vi: 1→2→3단계 전환 · zh·vi 성조 화살표 · 슬라이더(range) input 즉시 전환
     · 🔊 1.0x / 🐢 0.8x <audio id=vbAudio> B2 URL·재생속도(1 / 0.8)
     · 잠긴 세트(4~10) 흐림 + 🔒 → paywall(vibe 문구) / VIP 열림 → 잠금 해제 + PRO 세트 재생
     · 💘 플러팅 탭 → 카드 없음 · 다시 언어 탭 → 복귀 · 상황 필터(☕ 카페) 후에도 카드 유지
     · 390×844 · 360×800 · 320×700 · 1280×800 가로 넘침 0 · 콘솔 에러 0
  C. --live: 재생된 B2 URL range GET → 206 + Content-Type audio/mpeg + 1024B

usage: python3 qa/verify_vibe_20270102.py [--live] [--out FILE] [--shots DIR]
"""
import json, os, re, socket, subprocess, sys, time, unicodedata, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
LIVE = '--live' in sys.argv
OUT = os.path.join(REPO, 'qa', 'out', 'vibe_live_20270102.json' if LIVE else 'vibe_local_20270102.json')
SHOTS = os.path.join(REPO, 'qa', 'out', 'vibe_shots_live' if LIVE else 'vibe_shots_local')
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]

B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/'
LANGS10 = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt']
TTS = {'en': 'en-US', 'zh': 'zh-CN', 'ja': 'ja-JP', 'es': 'es-ES', 'vi': 'vi-VN',
       'th': 'th-TH', 'fr': 'fr-FR', 'de': 'de-DE', 'id': 'id-ID', 'pt': 'pt-BR'}
ZH_ARROWS = '→↗∨↘'
VI_ARROWS = '↘↗∨∿↓'
BANNED = ['duolingo', '듀오링고', 'siwonschool', 'papago', '시원스쿨', '파파고']
PORT = 8795
HOOK = """
  window.__lastAudio = null; window.__audioPlay = [];
  (function(){ var orig = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function(){
    window.__lastAudio = this; window.__audioPlay.push({ src: String(this.src || ''), rate: Number(this.playbackRate || 1) });
    return orig.apply(this, arguments); }; })();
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


def main():
    os.makedirs(SHOTS, exist_ok=True)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    res = {'live': LIVE, 'checks': {}, 'order': [], 'failed': [], 'console': [], 'pageerrors': [], 'bad_responses': [], 'facts': {}}

    def check(name, cond, detail=None):
        ok = bool(cond)
        res['checks'][name] = {'ok': ok, 'detail': None if detail is None else str(detail)[:300]}
        res['order'].append(name)
        if not ok: res['failed'].append(name)
        print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  :: ' + str(detail)[:200]), flush=True)
        return ok

    # ── A) static ──
    idx = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    ui = open(os.path.join(REPO, 'vibe-slider-ui.js'), encoding='utf-8').read()
    css = open(os.path.join(REPO, 'vibe-slider.css'), encoding='utf-8').read()
    data_s = open(os.path.join(REPO, 'data-vibe-10lang.js'), encoding='utf-8').read()
    tts = open(os.path.join(REPO, 'tts.js'), encoding='utf-8').read()
    st = open(os.path.join(REPO, 'smalltalk.js'), encoding='utf-8').read()
    b2map = json.load(open(os.path.join(REPO, 'audio/b2_map.json'), encoding='utf-8'))

    import quickjs
    ctx = quickjs.Context(); ctx.eval('var window = {};')
    ctx.eval(data_s)
    D = json.loads(ctx.eval('JSON.stringify(window.MALPOP_KR_VIBE)'))
    items = D['items']
    check('static.counts.100sets_300sentences', D['count'] == 100 and D['sentences'] == 300 and len(items) == 100, (D['count'], len(items)))
    check('static.langs10_x_10sets', [l['id'] for l in D['langs']] == LANGS10
          and all(sum(1 for it in items if it['lang'] == l) == 10 for l in LANGS10))
    check('static.cats10', [c['id'] for c in D['categories']] == ['greeting', 'cafe', 'request', 'apology', 'thanks', 'smalltalk', 'work', 'phone', 'dating', 'conflict'])
    check('static.stages3', [s['id'] for s in D['stages']] == ['casual', 'polite', 'formal']
          and [s['name'] for s in D['stages']] == ['친구/캐주얼', '공손/일상', '격식/비즈니스']
          and [s['no'] for s in D['stages']] == ['1단계', '2단계', '3단계'])
    check('static.levels_300', sum(len(it['levels']) for it in items) == 300
          and all([lv['lv'] for lv in it['levels']] == ['casual', 'polite', 'formal'] for it in items))
    check('static.sample_first3_per_lang', all((it['tier'] == 'sample') == (it['rank'] <= 3) for it in items)
          and sum(1 for it in items if it['tier'] == 'sample') == 30 and sum(1 for it in items if it['tier'] == 'pro') == 70)
    check('static.ids', all(it['id'] == 'vb-%s-%02d' % (it['lang'], it['rank']) for it in items)
          and len(set(it['id'] for it in items)) == 100)
    check('static.audio_ids', all(lv['f'] == '%s-%s.mp3' % (it['id'], lv['lv'][:3]) for it in items for lv in it['levels'])
          and len(set(lv['f'] for it in items for lv in it['levels'])) == 300)
    check('static.audio_base', D['audioBase'] == B2_BASE and D['audioDir'] == 'audio/b2/')
    check('static.fields_filled', all(lv['target'].strip() and lv['pron'].strip() and lv['ko'].strip() and lv['note'].strip() for it in items for lv in it['levels']))
    targets = [lv['target'] for it in items for lv in it['levels']]
    check('static.targets_unique_300', len(set(targets)) == 300)

    zh = [lv for it in items if it['lang'] == 'zh' for lv in it['levels']]
    vi = [lv for it in items if it['lang'] == 'vi' for lv in it['levels']]
    check('static.zh_arrows_30', len(zh) == 30 and all(any(ch in lv['pron'] for ch in ZH_ARROWS) for lv in zh)
          and not any(ch.isdigit() for lv in zh for ch in lv['pron']), sum(1 for lv in zh if any(ch in lv['pron'] for ch in ZH_ARROWS)))
    check('static.vi_arrows_30', len(vi) == 30 and all(any(ch in lv['pron'] for ch in VI_ARROWS) for lv in vi)
          and not any(ch.isdigit() for lv in vi for ch in lv['pron']), sum(1 for lv in vi if any(ch in lv['pron'] for ch in VI_ARROWS)))
    check('static.pron_no_digits', not any(ch.isdigit() for lv in (lv for it in items for lv in it['levels']) if lv['pron'] for ch in lv['pron']))
    check('static.pron_lang_specific', all(not re.search(r'[\u4e00-\u9fff\u3040-\u30ff]', lv['pron']) for it in items if it['lang'] in ('en', 'es', 'vi', 'th') for lv in it['levels']))

    # B2 map (tts.js) — 300 keys present with matching ids
    a = tts.find('window.MALPOP_AUDIO_B2_MAP = {'); b = tts.find('};', a)
    pairs = re.findall(r'^\s*("(?:[^"\\]|\\.)*")\s*:\s*"([^"]*)"', tts[a:b], re.M)
    kmap = {json.loads(k): v for k, v in pairs}
    bad = []
    for it in items:
        for lv in it['levels']:
            key = '%s|%s' % (TTS[it['lang']], lv['target'])
            fid = lv['f'][:-4]
            if kmap.get(key) != fid: bad.append((it['id'], lv['lv']))
            if b2map['map'].get(key) != fid: bad.append(('b2map', it['id'], lv['lv']))
    check('static.b2map_300_keys_match', not bad and len(kmap) == 31867 and len(b2map['map']) == 31867, (len(bad), bad[:3], len(kmap)))
    check('static.b2map_meta', b2map['count'] == 31867 and b2map['kinds'].get('vibe') == 300 and b2map['waves'].get('wave27', {}).get('count') == 300
          and all(b2map['perLang'][l] == 30 + (b2map['perLang'][l] - 30) for l in LANGS10))
    check('static.b2map_vb_ids_300', sum(1 for v in b2map['map'].values() if v.startswith('vb-')) == 300)

    check('static.index_hooks', all(x in idx for x in ['vibe-slider.css?v=20270102vibe1', 'data-vibe-10lang.js?v=20270102vibe1',
                                                        'vibe-slider-ui.js?v=20270102vibe1', "pwReason === 'vibe'", '원어민 AI MP3 31,867개',
                                                        'tts.js?v=20270102b2pro31867', 'smalltalk.js?v=20270102vibe1']))
    check('static.smalltalk_hook', "window.__malpopVibe && typeof window.__malpopVibe.onPackRender === 'function'" in st
          and "window.__malpopVibe.onPackRender(c, packFlirt, packSituation)" in st)
    check('static.ui_api', all(x in ui for x in ['window.__malpopVibe', 'onPackRender', 'openPaywall(\'vibe\')', 'vbAudio', '0.8']))
    check('static.css_tokens', all(x in css for x in ['.vb-card', '.vb-range', '.vb-stop', '.vb-stage', '.vb-lock', 'var(--ink)', 'var(--coral-d)', 'overflow-x:auto']))
    check('static.css_overflow_y_hidden', '.vb-cats{' in css.replace(' ', '') and 'overflow-y:hidden' in css.replace(' ', ''))
    idx_low = (data_s + ui + css + idx[idx.find("pwReason === 'vibe'"):idx.find("pwReason === 'vibe'") + 420]).lower()
    hits = [w for w in BANNED if w in idx_low]
    check('static.no_brand_names', not hits, hits)
    check('static.no_onvia_trading', 'ONVIA TRADING' not in idx and 'ONVIA TRADING' not in ui and 'ONVIA TRADING' not in data_s)

    # regressions preserved
    check('static.regression_kept', all(x in idx for x in ['roleplay.css?v=20270102roleplay', 'taboos-ui.js?v=20270102tones12',
                                                           'tone-slider-ui.js?v=1.1.0', 'malpop-phonetic.min.js?v=20270102v13',
                                                           'id="packSticky"', 'id="packToTop"', 'id="roleplayMount"', 'id="taboosMount"']))
    check('static.regression_banners', all(x in idx for x in ['id="viewHome"', 'vocabBanner', 'songsMount']) and 'hxMore' in open(os.path.join(REPO, 'hermes.js'), encoding='utf-8').read())
    check('static.home_no_vibe_banner', 'vibeBanner' not in idx and 'vibeBanner' not in ui and 'vibeBanner' not in st)
    check('static.no_new_audio_files_in_repo', not os.path.isdir(os.path.join(REPO, 'audio/b2')) and not any(f.startswith('vb-') for f in os.listdir(os.path.join(REPO, 'audio', 'sample'))))
    check('static.no_promise_lifetime', '평생' not in data_s and '평생' not in css)

    # ── B) Playwright ──
    from playwright.sync_api import sync_playwright
    srv = None
    url = 'https://kr.malpop.com/?qa=vibe20270102' if LIVE else 'http://127.0.0.1:%d/index.html?qa=vibe20270102' % PORT
    if not LIVE:
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                               cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        wait_port(PORT)

    played = []
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-dev-shm-usage'])
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', is_mobile=True, has_touch=True, device_scale_factor=2)
            ctx.add_init_script(HOOK)
            page = ctx.new_page()
            page.on('console', lambda m: res['console'].append({'type': m.type, 'text': m.text[:200]}) if m.type == 'error' else None)
            page.on('pageerror', lambda e: res['pageerrors'].append(str(e)[:200]))
            page.on('response', lambda r: res['bad_responses'].append((r.status, r.url[:140])) if r.status >= 400 and 'favicon' not in r.url else None)
            page.on('response', lambda r: played.append((r.url, r.status)) if ('vb-' in r.url and r.url.endswith('.mp3')) else None)
            page.goto(url, wait_until='domcontentloaded', timeout=60000)
            page.wait_for_timeout(1200)

            # 홈: 말투 카드 없음(첫 화면 복잡도 +0)
            check('pw.home.no_vibe_card', page.evaluate("() => !document.getElementById('vibeSliderCard')"))
            page.screenshot(path=os.path.join(SHOTS, 'vibe_home_390.png'))

            # 상황 열기
            page.evaluate('() => window.openPack()')
            page.wait_for_timeout(900)
            first = page.evaluate("""() => { const sc = document.getElementById('packScroll'); const c = document.getElementById('vibeSliderCard');
              return { card: !!c, first: sc && sc.firstElementChild && sc.firstElementChild.id, st: window.__malpopVibe.getState() }; }""")
            check('pw.pack.card_first_child', first['card'] and first['first'] == 'vibeSliderCard', first)
            check('pw.pack.default_en_polite', first['st']['lang'] == 'en' and first['st']['setId'] == 'vb-en-01' and first['st']['stageId'] == 'polite' and not first['st']['locked'], first['st'])

            def card_facts(sel_lang=None):
                return page.evaluate("""() => { const c = document.getElementById('vibeSliderCard'); if (!c) return null;
                  const q = (s) => c.querySelector(s); const g = (id) => document.getElementById(id);
                  return { lang: g('vbLangTag').textContent, pos: g('vbSetPos').textContent, scene: g('vbScene').textContent,
                    tag: g('vbStageTag').textContent, target: g('vbTarget').textContent, pron: g('vbPron').textContent,
                    ko: g('vbKo').textContent, note: g('vbNote').textContent, tlang: g('vbTarget').getAttribute('lang'),
                    cls: c.className, pos_: c.getAttribute('data-vb-stage'), set_: c.getAttribute('data-vb-set'), tier: c.getAttribute('data-vb-tier'),
                    stops: [...c.querySelectorAll('.vb-stop')].map(b => b.textContent.trim().replace(/\\s+/g, ' ')),
                    active: (q('.vb-stop.on') || {}).textContent ? q('.vb-stop.on').textContent.replace(/\\s+/g, ' ').trim() : '',
                    range: g('vbRange').value, cats: [...c.querySelectorAll('.vb-cat')].length,
                    lockShown: !g('vbLock').hidden, state: window.__malpopVibe.getState() }; }""")

            f = card_facts()
            exp = [it for it in items if it['id'] == 'vb-en-01'][0]['levels'][1]
            check('pw.en.polite_text', f['target'] == exp['target'] and f['pron'] == exp['pron'] and exp['ko'] in f['ko'] and f['note'] == exp['note']
                  and f['tlang'] == 'en-US' and f['range'] == '1' and f['cats'] == 10, f['target'][:50])
            fits = page.evaluate("""() => [...document.querySelectorAll('#vbStops .vb-stop *')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className + ':' + e.textContent)""")
            check('pw.stops_text_fit', fits == [], fits)
            check('pw.stops_labels', f['stops'] == ['1단계친구/캐주얼편하게 · 반말', '2단계공손/일상예의 바르게', '3단계격식/비즈니스공식 자리 · 직장'], f['stops'])

            # 1단계 칩 클릭 → casual
            page.click('#vbStops .vb-stop[data-vb-lv="0"]'); page.wait_for_timeout(300)
            f0 = card_facts(); exp0 = [it for it in items if it['id'] == 'vb-en-01'][0]['levels'][0]
            check('pw.en.stage1_casual', f0['target'] == exp0['target'] and f0['pron'] == exp0['pron'] and f0['range'] == '0' and '친구/캐주얼' in f0['tag'], f0['target'][:60])
            # 3단계 칩 클릭 → formal
            page.click('#vbStops .vb-stop[data-vb-lv="2"]'); page.wait_for_timeout(300)
            f2 = card_facts(); exp2 = [it for it in items if it['id'] == 'vb-en-01'][0]['levels'][2]
            check('pw.en.stage3_formal', f2['target'] == exp2['target'] and f2['pron'] == exp2['pron'] and f2['range'] == '2' and '격식/비즈니스' in f2['tag'], f2['target'][:60])
            # 슬라이더(range) 직접 → 2단계
            page.evaluate("""() => { const r = document.getElementById('vbRange'); r.value = '1'; r.dispatchEvent(new Event('input', { bubbles: true })); }""")
            page.wait_for_timeout(300)
            f1 = card_facts()
            check('pw.en.range_input_switch', f1['target'] == exp['target'] and f1['range'] == '1' and '공손/일상' in f1['tag'], f1['target'][:50])

            # 🔊 1.0x B2 재생
            page.evaluate('() => { window.__audioPlay = []; window.__lastAudio = null; }')
            page.click('#vbStage .vb-play-1x'); page.wait_for_timeout(600)
            aud = page.evaluate("() => { const a = document.getElementById('vbAudio'); return a ? { src: a.src, rate: a.playbackRate, t: a.currentTime, paused: a.paused, err: a.error ? a.error.code : null } : null; }")
            check('pw.en.play_1x_b2_url', aud and aud['src'] == B2_BASE + 'vb-en-01-pol.mp3' and abs(aud['rate'] - 1.0) < 0.001, aud)
            playing = False
            for _ in range(20):
                page.wait_for_timeout(200)
                st_ = page.evaluate("() => { const a = document.getElementById('vbAudio'); return { t: a.currentTime, paused: a.paused, err: a.error ? a.error.code : null, btn: !!document.querySelector('.vb-play.is-playing') }; }")
                if st_['t'] > 0.05: playing = True; break
            check('pw.en.play_1x_advances', playing and not st_['err'] and st_['btn'], st_)
            # 0.8x
            page.evaluate('() => { window.__audioPlay = []; }')
            page.click('#vbStage .vb-play-08'); page.wait_for_timeout(500)
            aud8 = page.evaluate("() => { const a = document.getElementById('vbAudio'); return { src: a.src, rate: a.playbackRate, paused: a.paused, err: a.error ? a.error.code : null }; }")
            check('pw.en.play_08_rate', aud8 and aud8['src'] == B2_BASE + 'vb-en-01-pol.mp3' and abs(aud8['rate'] - 0.8) < 0.001 and not aud8['paused'] and not aud8['err'], aud8)
            page.evaluate("() => window.__malpopVibe.stop()")

            # ja
            page.click('#ctabs .ctab[data-lang="ja"]'); page.wait_for_timeout(700)
            fj = card_facts(); expj = [it for it in items if it['id'] == 'vb-ja-01'][0]['levels'][fj['state']['stage']]
            check('pw.ja.lang_switch', fj and fj['lang'].endswith('일본어') and fj['target'] == expj['target'] and fj['tlang'] == 'ja-JP' and fj['state']['lang'] == 'ja', fj['target'][:40])
            page.click('#vbStops .vb-stop[data-vb-lv="0"]'); page.wait_for_timeout(250)
            fj0 = card_facts(); expj0 = [it for it in items if it['id'] == 'vb-ja-01'][0]['levels'][0]
            check('pw.ja.stage1', fj0['target'] == expj0['target'], fj0['target'][:40])
            page.click('#vbStops .vb-stop[data-vb-lv="2"]'); page.wait_for_timeout(250)
            fj2 = card_facts(); expj2 = [it for it in items if it['id'] == 'vb-ja-01'][0]['levels'][2]
            check('pw.ja.stage3', fj2['target'] == expj2['target'], fj2['target'][:40])
            page.screenshot(path=os.path.join(SHOTS, 'vibe_ja_stage3_390.png'))

            # zh (성조 화살표)
            page.click('#ctabs .ctab[data-lang="zh"]'); page.wait_for_timeout(700)
            fz = card_facts(); expz = [it for it in items if it['id'] == 'vb-zh-01'][0]['levels'][fz['state']['stage']]
            check('pw.zh.pron_arrows', fz and fz['state']['lang'] == 'zh' and fz['target'] == expz['target'] and fz['pron'] == expz['pron']
                  and any(ch in fz['pron'] for ch in ZH_ARROWS) and fz['tlang'] == 'zh-CN', fz['pron'][:60])
            page.click('#vbStops .vb-stop[data-vb-lv="0"]'); page.wait_for_timeout(250)
            fz0 = card_facts(); expz0 = [it for it in items if it['id'] == 'vb-zh-01'][0]['levels'][0]
            check('pw.zh.stage1_arrows', fz0['target'] == expz0['target'] and fz0['pron'] == expz0['pron'] and any(ch in fz0['pron'] for ch in ZH_ARROWS), fz0['pron'][:60])
            page.click('#vbStops .vb-stop[data-vb-lv="2"]'); page.wait_for_timeout(250)
            fz2 = card_facts(); expz2 = [it for it in items if it['id'] == 'vb-zh-01'][0]['levels'][2]
            check('pw.zh.stage3_arrows', fz2['target'] == expz2['target'] and fz2['pron'] == expz2['pron'] and any(ch in fz2['pron'] for ch in ZH_ARROWS), fz2['pron'][:60])
            page.screenshot(path=os.path.join(SHOTS, 'vibe_zh_stage3_390.png'))

            # vi (성조 화살표)
            page.click('#ctabs .ctab[data-lang="vi"]'); page.wait_for_timeout(700)
            fv = card_facts(); expv = [it for it in items if it['id'] == 'vb-vi-01'][0]['levels'][fv['state']['stage']]
            check('pw.vi.pron_arrows', fv and fv['state']['lang'] == 'vi' and fv['target'] == expv['target'] and fv['pron'] == expv['pron']
                  and any(ch in fv['pron'] for ch in VI_ARROWS) and fv['tlang'] == 'vi-VN', fv['pron'][:60])
            page.click('#vbStops .vb-stop[data-vb-lv="0"]'); page.wait_for_timeout(250)
            fv0 = card_facts(); expv0 = [it for it in items if it['id'] == 'vb-vi-01'][0]['levels'][0]
            check('pw.vi.stage1_arrows', fv0['target'] == expv0['target'] and fv0['pron'] == expv0['pron'] and any(ch in fv0['pron'] for ch in VI_ARROWS), fv0['pron'][:60])
            page.click('#vbStops .vb-stop[data-vb-lv="2"]'); page.wait_for_timeout(250)
            fv2 = card_facts(); expv2 = [it for it in items if it['id'] == 'vb-vi-01'][0]['levels'][2]
            check('pw.vi.stage3_arrows', fv2['target'] == expv2['target'] and fv2['pron'] == expv2['pron'] and any(ch in fv2['pron'] for ch in VI_ARROWS), fv2['pron'][:60])
            page.screenshot(path=os.path.join(SHOTS, 'vibe_vi_stage3_390.png'))
            page.evaluate('() => { document.getElementById("vibeSliderCard").scrollIntoView({block: "start"}); window.scrollBy(0, -70); }')
            page.wait_for_timeout(300)
            page.screenshot(path=os.path.join(SHOTS, 'vibe_vi_card_390.png'))

            # 잠긴 세트(4번째 = 사과) → is-locked · 클릭 → paywall
            page.click('#ctabs .ctab[data-lang="en"]'); page.wait_for_timeout(600)
            page.click('#vbCatRail .vb-cat[data-vb-set="3"]'); page.wait_for_timeout(300)
            fl = card_facts()
            check('pw.locked_set_blur', fl['state']['setIdx'] == 3 and fl['tier'] == 'pro' and 'is-locked' in fl['cls'] and fl['lockShown']
                  and fl['target'] == [it for it in items if it['id'] == 'vb-en-04'][0]['levels'][fl['state']['stage']]['target'], fl['cls'])
            page.screenshot(path=os.path.join(SHOTS, 'vibe_en_locked_390.png'))
            page.click('#vbLockBtn'); page.wait_for_timeout(350)
            pw = page.evaluate("() => ({ open: !document.getElementById('paywall').hidden, title: document.getElementById('pwTitle').textContent, sub: document.querySelector('#paywall .pw-sub') ? document.querySelector('#paywall .pw-sub').textContent : '' })")
            check('pw.locked_paywall_vibe', pw['open'] and '말투 슬라이더' in pw['title'] and '300문장' in pw['title'], pw['title'])
            page.click('#pwClose'); page.wait_for_timeout(250)

            # 잠긴 세트에서 재생 버튼 → paywall (actions hidden 이므로 evaluate click)
            page.evaluate("() => { const b = document.querySelector('#vbStage .vb-play-1x'); if (b) b.click(); }"); page.wait_for_timeout(350)
            pw2 = page.evaluate("() => !document.getElementById('paywall').hidden")
            check('pw.locked_play_opens_paywall', pw2)
            page.click('#pwClose'); page.wait_for_timeout(200)

            # 다른 세트(샘플 2번째) → 다시 열림
            page.click('#vbCatRail .vb-cat[data-vb-set="1"]'); page.wait_for_timeout(300)
            fs2 = card_facts()
            check('pw.sample_set2_open', fs2['state']['setIdx'] == 1 and fs2['tier'] == 'sample' and 'is-locked' not in fs2['cls'] and not fs2['lockShown']
                  and fs2['target'] == [it for it in items if it['id'] == 'vb-en-02'][0]['levels'][fs2['state']['stage']]['target'], fs2['state'])
            page.screenshot(path=os.path.join(SHOTS, 'vibe_en_sample2_390.png'))

            # 상황 필터(☕ 카페) → 카드 유지
            page.click('#moodTabs .mtab'); page.wait_for_timeout(300)
            page.evaluate("() => { const r = document.querySelectorAll('#moodTabs .mtab'); for (const b of r) { if (b.textContent.includes('카페')) { b.click(); break; } } }")
            page.wait_for_timeout(500)
            fm = card_facts()
            check('pw.mood_filter_keeps_card', fm is not None and fm['state']['setIdx'] == 1 and fm['state']['setId'] == 'vb-en-02', fm and fm['state'])
            # 전체로 복귀
            page.evaluate("() => { for (const b of document.querySelectorAll('#moodTabs .mtab')) { if (b.textContent.trim().startsWith('전체')) { b.click(); break; } } }")
            page.wait_for_timeout(400)

            # 플러팅 탭 → 카드 없음 · 다시 영어 탭 → 카드 복귀
            page.click('#ctabs .ctab[data-lang="flirt"]'); page.wait_for_timeout(500)
            no_card = page.evaluate("() => !document.getElementById('vibeSliderCard')")
            check('pw.flirt_tab_no_card', no_card)
            page.click('#ctabs .ctab[data-lang="en"]'); page.wait_for_timeout(500)
            back = card_facts()
            check('pw.back_to_en_card_returns', back is not None and back['state']['lang'] == 'en' and back['state']['setIdx'] == 1, back and back['state'])

            # 10개 언어 전환 전수 — 각 언어 카드 target == 데이터 · 카드 1개
            lang_ok = {}
            for l in LANGS10:
                page.click('#ctabs .ctab[data-lang="%s"]' % l); page.wait_for_timeout(420)
                fx = page.evaluate("""(l) => { const c = document.getElementById('vibeSliderCard'); if (!c) return null;
                    return { lang: window.__malpopVibe.getState().lang, setId: window.__malpopVibe.getState().setId, stage: window.__malpopVibe.getState().stage,
                             target: document.getElementById('vbTarget').textContent, pron: document.getElementById('vbPron').textContent,
                             tlang: document.getElementById('vbTarget').getAttribute('lang'), n: document.querySelectorAll('#packScroll #vibeSliderCard').length,
                             swipe: document.documentElement.scrollWidth <= innerWidth + 1 }; }""", l)
                stg = fx['stage'] if fx else 1
                cand = [it for it in items if fx and it['id'] == fx['setId']]
                ok = bool(fx) and fx['lang'] == l and fx['setId'].startswith('vb-%s-' % l) and fx['n'] == 1 and fx['tlang'] == TTS[l] and fx['swipe'] and len(cand) == 1
                if ok:
                    lv = cand[0]['levels'][stg]
                    ok = fx['target'] == lv['target'] and fx['pron'] == lv['pron']
                lang_ok[l] = ok
            check('pw.10langs_switch_card_matches', all(lang_ok.values()), lang_ok)

            # overflow — 390 (mobile) 끝, 360/320/1280 따로
            ov = page.evaluate("""() => { const c = document.getElementById('vibeSliderCard'); const r = c.getBoundingClientRect();
              const rail = c.querySelector('.vb-cats');
              const bad = [...c.querySelectorAll('*')].filter(e => rail && rail.contains(e) ? false : (() => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1); })()).length;
              const rb = rail.getBoundingClientRect();
              const railOk = rb.left >= r.left - 1 && rb.right <= r.right + 1;
              return { doc: document.documentElement.scrollWidth - innerWidth, card: bad, railOk, w: Math.round(r.width), h: Math.round(r.height) }; }""")
            check('pw.390.overflow0', ov['doc'] <= 1 and ov['card'] == 0 and ov.get('railOk', True), ov)
            res['facts']['card_390'] = ov

            # scroll: 카드 세로 길이 · 스크롤 시 sticky 숨김 유지
            sc_ok = page.evaluate("""async () => { window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 120));
              const before = document.getElementById('packSticky').classList.contains('is-hidden');
              window.scrollTo(0, 900); await new Promise(r => setTimeout(r, 400));
              const after = document.getElementById('packSticky').classList.contains('is-hidden');
              const top = document.getElementById('packToTop').classList.contains('show');
              window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 300));
              return { before, after, top }; }""")
            check('pw.scroll_ux_kept', (not sc_ok['before']) and sc_ok['after'] and sc_ok['top'], sc_ok)
            page.evaluate("() => window.__malpopVibe.stop()")
            ctx.close()

            # VIP 열림(localStorage malpop_kr_vip_v1=1) → 잠금 해제 + PRO 세트 B2 재생
            ctx2 = br.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', is_mobile=True, has_touch=True, device_scale_factor=2)
            ctx2.add_init_script(HOOK)
            if not LIVE:
                ctx2.add_init_script("try { localStorage.setItem('malpop_kr_vip_v1','1'); } catch(e) {}")
            else:
                ctx2.add_init_script("try { localStorage.setItem('malpop_kr_vip_v1','1'); } catch(e) {}")
            pg2 = ctx2.new_page()
            pg2.on('response', lambda r: played.append((r.url, r.status)) if ('vb-' in r.url and r.url.endswith('.mp3')) else None)
            pg2.goto(url, wait_until='domcontentloaded', timeout=60000)
            pg2.wait_for_timeout(1100)
            pg2.evaluate('() => window.openPack()'); pg2.wait_for_timeout(800)
            vip = pg2.evaluate("""() => { const s = window.__malpopVibe.getState(); const c = document.getElementById('vibeSliderCard');
              const locks = c.querySelectorAll('.vb-cat-lock').length; return { pro: s.pro, locks }; }""")
            check('pw.vip.pro_flag_and_no_locks', vip['pro'] and vip['locks'] == 0, vip)
            # choose de (another lang), set 10 (pro), formal, play
            pg2.click('#ctabs .ctab[data-lang="de"]'); pg2.wait_for_timeout(600)
            pg2.click('#vbCatRail .vb-cat[data-vb-set="9"]'); pg2.wait_for_timeout(300)
            pg2.click('#vbStops .vb-stop[data-vb-lv="2"]'); pg2.wait_for_timeout(300)
            pf = pg2.evaluate("""() => ({ st: window.__malpopVibe.getState(), target: document.getElementById('vbTarget').textContent,
              pron: document.getElementById('vbPron').textContent, cls: document.getElementById('vibeSliderCard').className })""")
            exp_de = [it for it in items if it['id'] == 'vb-de-10'][0]['levels'][2]
            check('pw.vip.pro_set10_formal', pf['st']['setIdx'] == 9 and pf['st']['tier'] == 'pro' and not pf['st']['locked'] and pf['target'] == exp_de['target'] and pf['pron'] == exp_de['pron'], pf['target'][:50])
            pg2.evaluate('() => { window.__audioPlay = []; }')
            pg2.click('#vbStage .vb-play-1x'); pg2.wait_for_timeout(800)
            a2 = None
            for _ in range(20):
                pg2.wait_for_timeout(200)
                a2 = pg2.evaluate("() => { const a = document.getElementById('vbAudio'); return a ? { src: a.src, t: a.currentTime, paused: a.paused, err: a.error ? a.error.code : null, rate: a.playbackRate } : null; }")
                if a2 and a2['t'] > 0.05: break
            check('pw.vip.pro_b2_play', a2 and a2['src'] == B2_BASE + 'vb-de-10-for.mp3' and a2['t'] > 0.05 and not a2['err'], a2)
            pg2.screenshot(path=os.path.join(SHOTS, 'vibe_vip_de_pro_390.png'))
            pg2.evaluate('() => window.__malpopVibe.stop()')
            ctx2.close()

            # wide 1280 · 360 · 320 overflow
            for vp in ({'width': 1280, 'height': 800}, {'width': 360, 'height': 800}, {'width': 320, 'height': 700}):
                cx = br.new_context(viewport=vp, locale='ko-KR', device_scale_factor=1)
                pgx = cx.new_page()
                pgx.goto(url, wait_until='domcontentloaded', timeout=60000)
                pgx.wait_for_timeout(900)
                pgx.evaluate('() => window.openPack()'); pgx.wait_for_timeout(700)
                ovx = pgx.evaluate("""() => { const c = document.getElementById('vibeSliderCard'); if (!c) return null; const r = c.getBoundingClientRect();
                  const rail = c.querySelector('.vb-cats');
                  const bad = [...c.querySelectorAll('*')].filter(e => rail && rail.contains(e) ? false : (() => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1); })()).length;
                  const rb = rail.getBoundingClientRect(); const railOk = rb.left >= r.left - 1 && rb.right <= r.right + 1;
                  return { doc: document.documentElement.scrollWidth - innerWidth, card: bad, railOk, w: Math.round(r.width), h: Math.round(r.height),
                           cols: getComputedStyle(document.getElementById('packScroll')).gridTemplateColumns }; }""")
                tag = '%dx%d' % (vp['width'], vp['height'])
                check('pw.%s.overflow0' % tag, ovx and ovx['doc'] <= 1 and ovx['card'] == 0 and ovx.get('railOk', True), ovx)
                res['facts']['card_' + tag] = ovx
                if vp['width'] == 1280:
                    pgx.screenshot(path=os.path.join(SHOTS, 'vibe_1280.png'))
                cx.close()

            check('pw.console.errors.0', not res['console'], res['console'][:3])
            check('pw.pageerrors.0', not res['pageerrors'], res['pageerrors'][:3])
            check('pw.http.bad_responses.0', not res['bad_responses'], res['bad_responses'][:3])
            br.close()
    finally:
        if srv is not None:
            try: srv.terminate()
            except Exception: pass

    # mp3 responses observed (Playwright network) — live/local B2 모두 200/206
    mp3 = sorted(set((u, s) for u, s in played if 'f004.backblazeb2.com' in u))
    res['facts']['played_mp3'] = mp3[:10]
    check('pw.b2_mp3_responses_200_206', len(mp3) >= 2 and all(s in (200, 206) for _, s in mp3), mp3[:4])

    # ── C) B2 Range GET 206 (3개 언어 샘플) ──
    rr = []
    for fid in ('vb-en-01-pol', 'vb-zh-01-pol', 'vb-vi-01-pol', 'vb-de-10-for'):
        try:
            req = urllib.request.Request(B2_BASE + fid + '.mp3', headers={'Range': 'bytes=0-1023'})
            with urllib.request.urlopen(req, timeout=30) as r:
                rr.append({'id': fid, 'status': r.status, 'ctype': r.headers.get('Content-Type'), 'len': len(r.read())})
        except Exception as e:
            rr.append({'id': fid, 'error': repr(e)[:120]})
    res['facts']['b2_range'] = rr
    check('b2.range.206.x4', all(x.get('status') == 206 and x.get('ctype') == 'audio/mpeg' and x.get('len') == 1024 for x in rr), rr)

    passed = sum(1 for v in res['checks'].values() if v['ok'])
    total = len(res['checks'])
    res['passed'] = passed; res['total'] = total; res['ok'] = passed == total
    json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('RESULT %d/%d %s -> %s' % (passed, total, 'PASS' if passed == total else 'FAIL', OUT))
    if not res['ok']:
        print('FAILED:', res['failed'])


if __name__ == '__main__':
    main()
