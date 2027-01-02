#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🚇 kr.malpop.com Commute 10 QA (2027-01-02) — 10분 연속 오디오 + 오프라인 팩 + 9:16 스토리 카드

  A. static — commute.js / commute.css / index.html 계약
     · Cache API 'malpop-kr-offline-v1' · Service Worker 없음 · 하루 600초 · 2.6초 텀 · 0.8x
     · 10개 언어(en·zh·ja·es·vi·th·fr·de·id·pt) · 북마크 malpop_saved_v1 · zh 4성조/vi 6성조 화살표 반영
     · 무료/free 단어 0 · index.html 진입 행 #cmEntryMount · paywall 'commute' · 뒤로가기 훅
  B. Playwright LOCAL / --live https://kr.malpop.com/ (390×844)
     · 홈 진입 행(54px 네이비) → 시트(테마 4종 20·20·20·0) → 언어 칩 10개
     · 오프라인 저장 20/20 → 기내(offline) 재생 OK(blob URL · OFFLINE 배지 · Media Session)
     · 1.0x → 따라 말하기 텀 → 0.8x(playbackRate 0.8) · 다른 오디오 재생 시 일시정지
     · 스토리 카드 1080×1920 (en·zh·vi) · zh →↗∨↘ / vi ↘↗∨∿↓ · 잠금 카드 제외
     · 언어 탭 동기화 · 하루 600초 소진 → paywall('commute') · 콘솔 0 · 오버플로 0
     · 회귀: WHY 히어로·퀴즈·단어장·학습곡·말투 슬라이더·패턴 등 기존 모듈 무손상

usage: python3 qa/verify_commute10_20270102.py [--live] [--out FILE] [--shots DIR]
"""
import json, os, re, socket, subprocess, sys, time, base64, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
LIVE = '--live' in sys.argv
OUT = os.path.join(REPO, 'qa', 'out', 'commute10_live_20270102.json' if LIVE else 'commute10_local_20270102.json')
SHOTS = os.path.join(REPO, 'qa', 'out', 'commute10_shots_live' if LIVE else 'commute10_shots_local')
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]

LANGS10 = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt']
TTS = {'en': 'en-US', 'zh': 'zh-CN', 'ja': 'ja-JP', 'es': 'es-ES', 'vi': 'vi-VN',
       'th': 'th-TH', 'fr': 'fr-FR', 'de': 'de-DE', 'id': 'id-ID', 'pt': 'pt-BR'}
ZH_ARROWS = '→↗∨↘'
VI_ARROWS = '↘↗∨∿↓'
BANNED = ['무료', 'free', 'Free', 'FREE']
PORT = 8797
HOOK = """
  window.__audioPlay = [];
  (function(){ var orig = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function(){
    window.__audioPlay.push({ src: String(this.src || ''), rate: Number(this.playbackRate || 1) });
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
        res['checks'][name] = {'ok': ok, 'detail': None if detail is None else str(detail)[:400]}
        res['order'].append(name)
        if not ok: res['failed'].append(name)
        print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  :: ' + str(detail)[:220]), flush=True)
        return ok

    # ── A) static ──
    idx = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    js = open(os.path.join(REPO, 'commute.js'), encoding='utf-8').read()
    css = open(os.path.join(REPO, 'commute.css'), encoding='utf-8').read()
    check('static.commute_js_css', len(js) > 20000 and len(css) > 3000, (len(js), len(css)))
    check('static.index_links', 'commute.css?v=20270102cm1' in idx and 'commute.js?v=20270102cm1' in idx
          and 'id="cmEntryMount"' in idx)
    check('static.index_order', idx.find('id="cmEntryMount"') < idx.find('id="superQuestMount"')
          and idx.find('commute.js?v=20270102cm1') > idx.find('hermes.js'))
    check('static.paywall_commute', "pwReason === 'commute'" in idx and 'Commute 10, Pro로 무제한' in idx)
    check('static.back_hook', "MalPopCommute.onBack" in idx)
    check('static.cache_name', "'malpop-kr-offline-v1'" in js and 'caches.open(CACHE_NAME)' in js)
    check('static.no_service_worker', 'serviceWorker' not in js and 'navigator.serviceWorker' not in js)
    check('static.ls_keys', all(k in js for k in ["'malpop_kr_offline_meta_v1'", "'malpop_kr_commute_daily_v1'", "'malpop_kr_commute_theme_v1'", "'malpop_kr_commute_lang_v1'", "'malpop_saved_v1'"]))
    check('static.timers', 'SESSION_SEC = 600' in js and 'GAP_MS = 2600' in js and "cm.phase === 2 ? 0.8 : 1" in js)
    check('static.langs10', all(("'%s'" % l) in js for l in LANGS10) and "ORDER = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt']" in js)
    check('static.themes4', all(("id: '%s'" % t) in js for t in ['airport', 'cafe', 'daily', 'fav']) and 'MAX_LINES = 20' in js)
    check('static.tone_arrows', "toNative('zh'" in js and "toneify('vi'" in js and '→↗∨↘' in js and '↘↗∨∿↓' in js)
    check('static.mediasession', 'mediaSession' in js and 'MediaMetadata' in js and 'setPositionState' in js and 'setActionHandler' in js)
    check('static.story_brand', "kr.malpop.com" in js and 'by ONVIA' in js and '1080' in js and '1920' in js)
    ui_part = js[js.find('var UI = {'):js.find('/* ───────── small helpers')]
    check('static.no_free_word', not any(w in ui_part for w in BANNED) and not any(w in css for w in ['무료']), [w for w in BANNED if w in ui_part])
    check('static.media_hooks', 'MalPopTTS.speak' in js and "addEventListener('play'" in js and 'onOtherAudio' in js)
    check('static.share_icon_attr', "setAttribute('data-cm-share', '1')" in js and 'MutationObserver' in js and "classList.contains('locked')" in js)
    check('static.css_slim_row', '.cm-entry-btn' in css and 'min-height: 54px' in css and '#15243F' in css and '#C9412B' in css)
    check('static.css_below_nav', 'var(--nav-h)' in css and 'body.hf-on .cm-bar' in css)

    # ── B) Playwright ──
    from playwright.sync_api import sync_playwright
    srv = None
    if LIVE:
        url = 'https://kr.malpop.com/'
    else:
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                               cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        wait_port(PORT)
        url = 'http://127.0.0.1:%d/index.html' % PORT
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-dev-shm-usage'])
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', is_mobile=True, has_touch=True, device_scale_factor=2)
            ctx.add_init_script(HOOK)
            if not LIVE:
                # local origin is not kr.malpop.com — B2 only allows the live origin, so add the CORS header in local QA
                def b2route(route, request):
                    try:
                        resp = route.fetch()
                        h = dict(resp.headers); h['access-control-allow-origin'] = '*'; h.pop('access-control-allow-credentials', None)
                        route.fulfill(response=resp, headers=h)
                    except Exception:
                        route.abort()
                ctx.route('https://f004.backblazeb2.com/**', b2route)
            pg = ctx.new_page()
            pg.on('console', lambda m: res['console'].append({'type': m.type, 'text': m.text[:240]}) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: res['pageerrors'].append(str(e)[:240]))
            pg.on('response', lambda r: res['bad_responses'].append((r.status, r.url[:140])) if r.status >= 400 and 'favicon' not in r.url else None)
            pg.goto(url, wait_until='domcontentloaded', timeout=60000)
            pg.wait_for_timeout(2600)

            # 1) home entry
            h = pg.evaluate("""() => ({ api: !!window.MalPopCommute, btn: !!document.getElementById('cmEntryBtn'),
                title: (document.getElementById('cmEntryTitle') || {}).textContent, sub: (document.getElementById('cmEntrySub') || {}).textContent,
                rect: (() => { const r = document.getElementById('cmEntryBtn').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })(),
                ov: document.documentElement.scrollWidth - window.innerWidth, pro: window.APP_IS_PRO,
                sw: (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) ? true : false })""")
            res['facts']['home'] = h
            check('pw.home.entry', h['api'] and h['btn'] and 'Commute 10' in h['title'] and h['rect'][1] >= 50 and h['rect'][0] > 300, h)
            check('pw.home.overflow0', h['ov'] == 0, h['ov'])
            pg.screenshot(path=os.path.join(SHOTS, 'home_390.png'))

            # 2) sheet
            pg.click('#cmEntryBtn')
            for _ in range(40):
                th = pg.evaluate('() => window.MalPopCommute.state().themes')
                if len(th) >= 4: break
                pg.wait_for_timeout(300)
            pg.wait_for_timeout(300)
            st = pg.evaluate('() => window.MalPopCommute.state()')
            res['facts']['sheetThemes'] = st['themes']
            check('pw.sheet.open', st['sheetHidden'] is False)
            check('pw.sheet.themes_20_20_20_0', st['themes'].get('en:airport') == 20 and st['themes'].get('en:cafe') == 20 and st['themes'].get('en:daily') == 20 and st['themes'].get('en:fav') == 0, st['themes'])
            langs = pg.evaluate("() => [...document.querySelectorAll('#cmLangs .cm-lang')].map(b => b.getAttribute('data-cm-lang'))")
            check('pw.sheet.lang_chips10', langs == LANGS10, langs)
            sheet_txt = pg.evaluate("() => document.getElementById('cmSheet').innerText")
            check('pw.sheet.no_banned_words', not any(w in sheet_txt for w in BANNED), [w for w in BANNED if w in sheet_txt])
            check('pw.sheet.overflow0', pg.evaluate('() => document.documentElement.scrollWidth - window.innerWidth') == 0)
            pg.screenshot(path=os.path.join(SHOTS, 'sheet_en_390.png'))

            # 3) language chips → zh / vi themes
            pg.click('[data-cm-lang="zh"]'); pg.wait_for_timeout(700)
            thz = pg.evaluate('() => window.MalPopCommute.state().themes')
            check('pw.sheet.zh_themes', thz.get('zh:airport') == 20 and thz.get('zh:cafe') == 20 and thz.get('zh:daily') == 20, thz)
            pg.screenshot(path=os.path.join(SHOTS, 'sheet_zh_390.png'))
            pg.click('[data-cm-lang="en"]'); pg.wait_for_timeout(600)

            # 4) offline save (en:airport)
            pg.click('[data-cm-save="airport"]')
            for _ in range(140):
                m = pg.evaluate('() => window.MalPopCommute.state().meta')
                if 'en:airport' in m: break
                pg.wait_for_timeout(400)
            m = pg.evaluate('() => window.MalPopCommute.state().meta')
            cc = pg.evaluate('() => window.MalPopCommute._cacheCount()')
            meta_a = m.get('en:airport', {})
            res['facts']['saved'] = {k: {kk: vv for kk, vv in v.items() if kk != 'urls'} for k, v in m.items()}
            res['facts']['cacheCount'] = cc
            res['facts']['sampleUrls'] = (meta_a.get('urls') or [])[:2]
            check('pw.offline.saved20', meta_a.get('count') == 20 and meta_a.get('bytes', 0) > 50000, {'count': meta_a.get('count'), 'bytes': meta_a.get('bytes')})
            check('pw.offline.cache_has_20', cc >= 20, cc)
            check('pw.offline.meta_urls_b2', all(('.mp3' in u) for u in (meta_a.get('urls') or [])), (meta_a.get('urls') or [])[:1])
            saved_txt = pg.evaluate("() => document.getElementById('cmThemes').innerText")
            check('pw.offline.saved_row_ui', ('저장됨' in saved_txt) and ('삭제' in saved_txt))
            pg.screenshot(path=os.path.join(SHOTS, 'sheet_saved_390.png'))

            # 5) airplane mode → play from cache
            ctx.set_offline(True)
            pg.wait_for_timeout(200)
            pg.evaluate('() => { window.__audioPlay = []; window.MalPopCommute.startTheme("airport"); }')
            pg.wait_for_timeout(5200)
            st = pg.evaluate('() => window.MalPopCommute.state()')
            res['facts']['offline'] = {k: st.get(k) for k in ['playing', 'idx', 'phase', 'elapsed', 'srcOffline', 'failStreak', 'total', 'lang', 'themeId', 'dur']}
            res['facts']['offlineCur'] = st.get('cur')
            res['facts']['media'] = st.get('media')
            check('pw.offline.play_ok', st['playing'] is True and st['failStreak'] == 0 and st['srcOffline'] is True and st['total'] == 20, res['facts']['offline'])
            check('pw.offline.bar_offline_badge', '오프라인' in (st.get('barText') or ''), (st.get('barText') or '')[:80])
            plays = pg.evaluate('() => window.__audioPlay.slice(0, 6)')
            res['facts']['plays'] = [{'blob': p['src'].startswith('blob:'), 'rate': p['rate']} for p in plays]
            check('pw.offline.blob_urls', len(plays) >= 1 and all(p['src'].startswith('blob:') for p in plays), [p['src'][:30] for p in plays])
            # wait for the slow phase (0.8x) of the same line
            saw_slow = False
            for _ in range(20):
                pg.wait_for_timeout(500)
                s2 = pg.evaluate('() => ({ st: window.MalPopCommute.state().phase, plays: window.__audioPlay.slice(0, 8) })')
                if any(abs(pp['rate'] - 0.8) < 0.01 for pp in s2['plays']): saw_slow = True; break
            res['facts']['rateSequence'] = [pp['rate'] for pp in pg.evaluate('() => window.__audioPlay.slice(0, 6)')]
            check('pw.offline.rate_1x_then_0_8x', saw_slow, res['facts']['rateSequence'])
            md = st.get('media') or {}
            check('pw.media.session_meta', md.get('album') == 'Commute 10' and md.get('title') == (st.get('cur') or {}).get('say') and md.get('state') == 'playing', md)
            pg.screenshot(path=os.path.join(SHOTS, 'player_offline_390.png'))

            # 6) story card from the player (still offline — local canvas)
            pg.click('#cmShareCur'); pg.wait_for_timeout(900)
            sh = pg.evaluate('() => { const s = window.MalPopCommute.state(); return { hidden: s.shareHidden, info: s.shareInfo, canvas: s.shareCanvas, blob: s.shareBlob }; }')
            check('pw.story.player_modal', sh['hidden'] is False and sh['canvas'] == [1080, 1920] and sh['blob'] is True, sh['info'])
            data = pg.evaluate("() => { const c = window.MalPopCommute._canvas(); return c ? c.toDataURL('image/png') : ''; }")
            if data: open(os.path.join(SHOTS, 'story_en.png'), 'wb').write(base64.b64decode(data.split(',')[1]))
            check('pw.story.en_png', len(data) > 50000, len(data))
            pg.screenshot(path=os.path.join(SHOTS, 'story_modal_en_390.png'))
            pg.click('#cmShareClose'); pg.wait_for_timeout(250)
            ctx.set_offline(False); pg.wait_for_timeout(300)

            # 7) other audio pauses Commute (MalPopTTS.speak)
            pg.evaluate("() => { window.MalPopTTS.speak({ text: 'Hello there', lang: 'en-US', rate: 1 }); }")
            pg.wait_for_timeout(500)
            paused = pg.evaluate('() => { const s = window.MalPopCommute.state(); return { playing: s.playing, elapsed: s.elapsed }; }')
            check('pw.player.other_audio_pauses', paused['playing'] is False, paused)
            pg.click('#cmClose'); pg.wait_for_timeout(300)
            check('pw.player.close_bar', pg.evaluate('() => window.MalPopCommute.state().barHidden') is True)

            # 8) language tab sync (pack zh tab → home → entry opens zh)
            pg.evaluate('() => window.openPack()'); pg.wait_for_timeout(900)
            pg.click('#ctabs .ctab[data-lang="zh"]'); pg.wait_for_timeout(500)
            pg.evaluate('() => window.showHome()'); pg.wait_for_timeout(400)
            pg.click('#cmEntryBtn'); pg.wait_for_timeout(900)
            st = pg.evaluate('() => window.MalPopCommute.state()')
            check('pw.lang.follows_tab_zh', st['uiLang'] == 'zh', st['uiLang'])
            check('pw.lang.zh_20_20_20', st['themes'].get('zh:airport') == 20 and st['themes'].get('zh:cafe') == 20 and st['themes'].get('zh:daily') == 20, st['themes'])
            pg.click('#cmSheetClose'); pg.wait_for_timeout(300)

            # 9) pack cards: share icons only on unlocked cards · zh story arrows
            res['facts']['cards'] = {}
            for lang in ['en', 'zh', 'vi']:
                pg.evaluate('() => window.openPack()'); pg.wait_for_timeout(800)
                pg.click('#ctabs .ctab[data-lang="%s"]' % lang); pg.wait_for_timeout(700)
                c = pg.evaluate("""() => { const cards = [...document.querySelectorAll('#packScroll article.line-card')];
                    const unl = cards.filter(x => !x.classList.contains('locked')); const lk = cards.filter(x => x.classList.contains('locked'));
                    return { total: cards.length, unl: unl.length, lk: lk.length,
                             unlWith: unl.filter(x => x.querySelector('[data-cm-share]')).length,
                             lkWith: lk.filter(x => x.querySelector('[data-cm-share]')).length,
                             ov: document.documentElement.scrollWidth - window.innerWidth }; }""")
                res['facts']['cards'][lang] = c
                check('pw.cards.%s.icons_only_unlocked' % lang, c['unl'] >= 1 and c['unlWith'] == c['unl'] and c['lkWith'] == 0 and c['ov'] == 0, c)
                # pick the unlocked card with the richest pronunciation for the story shot
                clicked = pg.evaluate("""(lang) => {
                    const unl = [...document.querySelectorAll('#packScroll article.line-card:not(.locked)')];
                    let best = null, bestScore = -1;
                    for (const c of unl) { const info = window.MalPopCommute.extract(c); if (!info) continue;
                      let score = (info.phon || '').length;
                      if (lang === 'vi') score += [...(info.phon || '')].filter(ch => '↘↗∨∿↓'.includes(ch)).length * 4;
                      if (lang === 'zh') score += [...(info.phon || '')].filter(ch => '→↗∨↘'.includes(ch)).length * 4;
                      if (score > bestScore) { bestScore = score; best = c; } }
                    if (!best) return null;
                    best.scrollIntoView({ block: 'center' }); best.querySelector('[data-cm-share]').click(); return true;
                }""", lang)
                pg.wait_for_timeout(900)
                sh = pg.evaluate('() => { const s = window.MalPopCommute.state(); return { hidden: s.shareHidden, info: s.shareInfo, canvas: s.shareCanvas, blob: s.shareBlob }; }')
                res['facts']['share_' + lang] = sh['info']
                check('pw.story.%s_modal' % lang, clicked and sh['hidden'] is False and sh['canvas'] == [1080, 1920] and sh['blob'] is True, sh['info'])
                data = pg.evaluate("() => { const c = window.MalPopCommute._canvas(); return c ? c.toDataURL('image/png') : ''; }")
                if data: open(os.path.join(SHOTS, 'story_%s.png' % lang), 'wb').write(base64.b64decode(data.split(',')[1]))
                check('pw.story.%s_png' % lang, len(data) > 50000, len(data))
                pg.screenshot(path=os.path.join(SHOTS, 'share_%s_390.png' % lang))
                pg.click('#cmShareClose'); pg.wait_for_timeout(250)
                # card screenshot (scroll back to first unlocked card)
                pg.evaluate("() => { const el = document.querySelector('#packScroll article.line-card:not(.locked)'); if (el) el.scrollIntoView({ block: 'start' }); }")
                pg.wait_for_timeout(400)
                pg.evaluate("() => window.scrollBy(0, -70)")
                pg.wait_for_timeout(250)
                pg.screenshot(path=os.path.join(SHOTS, 'cards_%s_390.png' % lang))
            zh_info = res['facts'].get('share_zh') or {}
            vi_info = res['facts'].get('share_vi') or {}
            check('pw.story.zh_tone_arrows', any(ch in (zh_info.get('phon') or '') for ch in ZH_ARROWS) and not any(ch.isdigit() for ch in (zh_info.get('phon') or '')), zh_info.get('phon'))
            check('pw.story.vi_tone_arrows', any(ch in (vi_info.get('phon') or '') for ch in VI_ARROWS) and not any(ch.isdigit() for ch in (vi_info.get('phon') or '')), vi_info.get('phon'))
            check('pw.story.en_phon_ok', (res['facts'].get('share_en') or {}).get('text') and '영어' == (res['facts'].get('share_en') or {}).get('langName'), res['facts'].get('share_en'))

            # 10) vi 6-tone glyph render check (ngã ∿) via openShare — canvas blob + 1080×1920
            tone6 = pg.evaluate("""() => { const D = window.MALPOP_DATA.vi; const P = window.MalPopPhonetic;
                for (const l of D.lines) { const t = P.toneify('vi', l.text, l.phonetic_ko) || ''; if (t.indexOf('∿') >= 0 && t.indexOf('↗') >= 0) return { text: l.text, phon: t, ko: l.ko, tag: l.tag }; }
                return null; }""")
            res['facts']['vi_tone6'] = tone6
            if tone6:
                pg.evaluate("(t) => window.MalPopCommute.openShare({ text: t.text, phon: t.phon, mean: t.ko, langName: '베트남어', tag: t.tag, langId: 'vi' })", tone6)
                pg.wait_for_timeout(800)
                data6 = pg.evaluate("() => { const c = window.MalPopCommute._canvas(); return c ? c.toDataURL('image/png') : ''; }")
                if data6: open(os.path.join(SHOTS, 'story_vi_tone6.png'), 'wb').write(base64.b64decode(data6.split(',')[1]))
                check('pw.story.vi_tone6_canvas', len(data6) > 50000 and '∿' in tone6['phon'], tone6['phon'][:60])
                pg.click('#cmShareClose'); pg.wait_for_timeout(200)

            # 11) daily 600 s gate → openPaywall('commute')
            pg.evaluate("""() => { const d = new Date(); const p = n => n < 10 ? '0' + n : '' + n;
                localStorage.setItem('malpop_kr_commute_daily_v1', JSON.stringify({ date: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()), sec: 600 })); }""")
            pg.evaluate('() => { window.showHome(); }'); pg.wait_for_timeout(300)
            pg.click('#cmEntryBtn'); pg.wait_for_timeout(700)
            pg.click('[data-cm-play="cafe"]'); pg.wait_for_timeout(900)
            gate = pg.evaluate("""() => ({ paywall: !document.getElementById('paywall').hidden, title: document.getElementById('pwTitle').textContent,
                sub: document.getElementById('pwSub').textContent, limited: window.MalPopCommute.state().limited, playing: window.MalPopCommute.state().playing })""")
            res['facts']['gate'] = gate
            check('pw.gate.daily600_paywall', gate['paywall'] and 'Commute 10' in gate['title'] and gate['limited'] is True and gate['playing'] is False, gate['title'])
            pg.screenshot(path=os.path.join(SHOTS, 'gate_390.png'))
            pg.click('#pwClose'); pg.wait_for_timeout(300)
            pg.evaluate("() => { try { localStorage.removeItem('malpop_kr_commute_daily_v1'); localStorage.removeItem('malpop_kr_offline_meta_v1'); } catch (e) {} }")

            # 12) regression — existing modules still fine
            pg.evaluate('() => window.showHome()'); pg.wait_for_timeout(500)
            reg = pg.evaluate("""() => ({ why: !!document.getElementById('whyTry'), quiz: !!document.getElementById('quizBanner'), vocab: !!document.getElementById('vocabBanner'),
                songs: !!document.getElementById('songsMount'), stamp: !!document.getElementById('sqStamp') || !!document.querySelector('#superQuestMount *, [id*=stamp i]'),
                taboos: !!document.getElementById('taboosBanner') || !!document.querySelector('[id*=taboo]'), ov: document.documentElement.scrollWidth - window.innerWidth })""")
            res['facts']['regHome'] = reg
            check('pw.reg.home_intact', reg['why'] and reg['quiz'] and reg['vocab'] and reg['ov'] == 0, reg)
            pg.evaluate('() => window.openPack()'); pg.wait_for_timeout(900)
            regp = pg.evaluate("""() => ({ vibe: !!document.getElementById('vibeSliderCard'), cards: document.querySelectorAll('#packScroll article.line-card').length,
                ov: document.documentElement.scrollWidth - window.innerWidth })""")
            check('pw.reg.pack_vibe_intact', regp['vibe'] and regp['cards'] >= 30 and regp['ov'] == 0, regp)
            pg.evaluate('() => { window.showHome(); window.__malpopPatterns.openPatterns(); }'); pg.wait_for_timeout(1300)
            check('pw.reg.patterns_open', pg.evaluate("() => !document.getElementById('viewPatterns').hidden && document.querySelectorAll('#viewPatterns .pat-card').length > 0"))
            pat = pg.evaluate("() => { const u = [...document.querySelectorAll('#viewPatterns .pat-card:not(.locked)')]; return { n: u.length, with: u.filter(c => c.querySelector('[data-cm-share]')).length, lk: document.querySelectorAll('#viewPatterns .pat-card.locked [data-cm-share]').length }; }")
            res['facts']['patShare'] = pat
            check('pw.reg.patterns_share_icons', pat['n'] >= 1 and pat['with'] == pat['n'] and pat['lk'] == 0, pat)
            pg.evaluate('() => { window.showHome(); window.__malpopSaved.openSaved(); }'); pg.wait_for_timeout(500)
            check('pw.reg.saved_open', pg.evaluate("() => !document.getElementById('viewSaved').hidden"))

            # 13) no service worker registered by the site
            swreg = pg.evaluate("() => (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) ? navigator.serviceWorker.getRegistrations().then(r => r.length) : Promise.resolve(-1)")
            res['facts']['swRegs'] = swreg
            check('pw.no_service_worker_registered', swreg == 0, swreg)

            check('pw.console_errors0', len(res['console']) == 0, res['console'][:3])
            check('pw.pageerrors0', len(res['pageerrors']) == 0, res['pageerrors'][:3])
            check('pw.bad_responses0', len(res['bad_responses']) == 0, res['bad_responses'][:3])

            ctx.close()

            # 14) other widths — home/sheet/bar overflow 0
            for w, hgt in [(360, 800), (320, 700), (1280, 800)]:
                c2 = br.new_context(viewport={'width': w, 'height': hgt}, locale='ko-KR', is_mobile=(w < 900), has_touch=(w < 900), device_scale_factor=2)
                if not LIVE:
                    c2.route('https://f004.backblazeb2.com/**', lambda route, request: route.abort())
                pg2 = c2.new_page()
                pg2.goto(url, wait_until='domcontentloaded', timeout=60000); pg2.wait_for_timeout(2200)
                o1 = pg2.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
                pg2.click('#cmEntryBtn'); pg2.wait_for_timeout(1200)
                o2 = pg2.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
                pg2.screenshot(path=os.path.join(SHOTS, 'sheet_%d.png' % w))
                pg2.click('[data-cm-play="cafe"]'); pg2.wait_for_timeout(1200)
                o3 = pg2.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
                fit = pg2.evaluate("""() => { const k = document.getElementById('cmBarKicker'); return [k.scrollWidth <= k.clientWidth + 1, [...document.querySelectorAll('#cmBar .cm-btn2')].every(b => b.scrollWidth <= b.clientWidth + 1)]; }""")
                check('pw.width%d.overflow0' % w, o1 == 0 and o2 == 0 and o3 == 0 and all(fit), (o1, o2, o3, fit))
                if w == 1280: pg2.screenshot(path=os.path.join(SHOTS, 'player_1280.png'))
                c2.close()
            br.close()
    finally:
        if srv: srv.terminate()

    res['failed_count'] = len(res['failed'])
    res['pass_count'] = sum(1 for k in res['checks'] if res['checks'][k]['ok'])
    json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n== %s  PASS %d / %d  FAIL %d  (%s)' % ('LIVE' if LIVE else 'LOCAL', res['pass_count'], len(res['checks']), res['failed_count'], OUT))
    if res['failed']:
        print('FAILED:', res['failed'])
    return 0 if res['failed_count'] == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
