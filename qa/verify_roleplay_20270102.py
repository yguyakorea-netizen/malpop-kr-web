#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🎭 kr.malpop.com 3턴 미니 롤플레이 10 QA (2027-01-02)

  A. static — data-roleplay-10.js: 10세트 · 3 맛보기(krp-01..03) / 7 PRO(krp-04..10)
     모든 say/opt 문장이 MALPOP_AUDIO_B2_MAP ('en-US|문장') 키와 같은 파일인지 · 오디오는 kr/audio/b2/<id>.mp3
     타사 브랜드명 0 · ONVIA TRADING 0 · 기존 기능(문화·금기 20 · 홈 배너 체인) 보존
     index.html: roleplay.css · roleplayMount · <script roleplay-ui.js> · pwReason 'roleplay' 분기
  B. Playwright LOCAL / --live https://kr.malpop.com/
     홈 배너 → #viewRoleplay · 카드 10(3 열림 / 7 잠금) · 잠긴 카드 → paywall(roleplay 문구)
     krp-01: 턴1(질문 1.0x/0.8x · <audio id=rpAudio> B2 URL·재생속도) → 턴2(2지선다) → 정답 → 턴3(반응+팁+🎭 3턴 완주 배지)
     localStorage malpop_roleplay_done_v1 · 오답 경로(why + 정답 문장) · 목록 완주 배지 · 390/360/1280 overflow 0 · 콘솔 에러 0
  C. --live: 재생된 B2 URL range GET → 200/206

usage: python3 qa/verify_roleplay_20270102.py [--live] [--out FILE] [--shots DIR]
"""
import json, os, re, socket, subprocess, sys, time, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
LIVE = '--live' in sys.argv
OUT = os.path.join(REPO, 'qa', 'out', 'roleplay_live_20270102.json' if LIVE else 'roleplay_local_20270102.json')
SHOTS = os.path.join(REPO, 'qa', 'out', 'roleplay_shots_live' if LIVE else 'roleplay_shots_local')
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]

B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/'
BANNED = ['duolingo', '듀오링고', 'siwonschool', 'papago', '시원스쿨', '파파고']
PORT = 8793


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
    res = {'live': LIVE, 'checks': {}, 'order': [], 'failed': [], 'console': [], 'pageerrors': []}

    def check(name, cond, detail=None):
        ok = bool(cond)
        res['checks'][name] = {'ok': ok, 'detail': None if detail is None else str(detail)[:300]}
        res['order'].append(name)
        if not ok: res['failed'].append(name)
        print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  :: ' + str(detail)[:200]))
        return ok

    # ── A) static ──
    idx = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    ui = open(os.path.join(REPO, 'roleplay-ui.js'), encoding='utf-8').read()
    data = open(os.path.join(REPO, 'data-roleplay-10.js'), encoding='utf-8').read()
    tts = open(os.path.join(REPO, 'tts.js'), encoding='utf-8').read()

    import quickjs
    ctx = quickjs.Context(); ctx.eval('var window = {};')
    ctx.eval(data)
    d = json.loads(ctx.eval('JSON.stringify(window.MALPOP_KR_ROLEPLAY)'))
    sets = d['sets']
    check('static.count_10', d['count'] == 10 and len(sets) == 10, len(sets))
    check('static.sample3_pro7', sum(1 for s in sets if s['tier'] == 'sample') == 3 and sum(1 for s in sets if s['tier'] == 'pro') == 7)
    check('static.sample_first3', all(sets[i]['tier'] == 'sample' for i in range(3)) and all(sets[i]['tier'] == 'pro' for i in range(3, 10)))
    check('static.ids', [s['id'] for s in sets] == ['krp-%02d' % i for i in range(1, 11)])

    # kr B2 map from tts.js: "en-US|text":"id"
    a = tts.find('var MALPOP_AUDIO_B2_MAP'); b = tts.find('};', a)
    body = tts[tts.find('{', a) + 1:b]
    pairs = re.findall(r'("(?:[^"\\]|\\.)*")\s*:\s*"([^"]*)"', body)
    kmap = {json.loads(k): v for k, v in pairs}
    check('static.tts_map_loaded', len(kmap) > 30000, len(kmap))
    bad = []
    for s in sets:
        if kmap.get('en-US|' + s['say']['text']) != s['say']['audio'].replace('.mp3', ''): bad.append((s['id'], 'say'))
        for o in s['opts']:
            if kmap.get('en-US|' + o['text']) != o['audio'].replace('.mp3', ''): bad.append((s['id'], o['text'][:30]))
    check('static.all_lines_in_b2_map', not bad, bad[:4])
    check('static.audio_base', d['audioBase'] == B2_BASE, d['audioBase'])
    check('static.opts_2_one_right', all(len(s['opts']) == 2 and sum(1 for o in s['opts'] if o['ok']) == 1 for s in sets))
    check('static.why_tip_react_filled', all((o.get('why') for o in s['opts'] if not o['ok']) and s['tip'] and s['react']['ok'] and s['react']['no'] for s in sets))

    low = (data + ui + idx[idx.find('pwReason === \'roleplay\''):idx.find('pwReason === \'roleplay\'') + 400]).lower() if 'pwReason' in idx else (data + ui).lower()
    hits = [w for w in BANNED if w in low]
    check('static.no_brand_names', not hits, hits)
    check('static.no_onvia_trading', 'ONVIA TRADING' not in idx and 'ONVIA TRADING' not in ui and 'ONVIA TRADING' not in data)
    check('static.index_hooks', all(x in idx for x in ['roleplay.css?v=20270102roleplay', 'id="roleplayMount"', 'roleplay-ui.js?v=20270102roleplay', "pwReason === 'roleplay'"]))
    check('static.ui_api', all(x in ui for x in ['window.__malpopRoleplay', 'ensureData', 'data-roleplay-10.js', 'openPaywall(\'roleplay\')', 'malpop_roleplay_done_v1']))
    check('static.regression_taboos_kept', all(x in idx for x in ['taboos.css?v=20270102taboos', 'taboos-ui.js?v=20270102taboos', 'id="taboosMount"']) and "pwReason === 'taboos'" in idx)
    check('static.regression_home_banners', all(x in idx for x in ['id="viewHome"', 'vocabBanner', 'songsMount']))
    check('static.no_new_audio_files', not any(f.startswith('rp-') for f in os.listdir(os.path.join(REPO, 'assets')) if f.endswith('.mp3')) and not os.path.isdir(os.path.join(REPO, 'audio', 'roleplay')))

    # ── B) Playwright ──
    from playwright.sync_api import sync_playwright
    srv = None
    url = 'https://kr.malpop.com/?qa=roleplay20270102'
    if not LIVE:
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                               cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        wait_port(PORT)
        url = 'http://127.0.0.1:%d/index.html?qa=roleplay20270102' % PORT

    played = []
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--no-sandbox'])
            ctx = br.new_context(viewport={'width': 390, 'height': 844})
            page = ctx.new_page()
            page.on('console', lambda m: res['console'].append({'type': m.type, 'text': m.text[:200]}) if m.type == 'error' else None)
            page.on('pageerror', lambda e: res['pageerrors'].append(str(e)[:200]))
            page.goto(url, wait_until='domcontentloaded', timeout=60000)
            page.wait_for_timeout(1800)

            check('pw.load_title', ('MalPop' in (page.title() or '')) or ('말팝' in (page.title() or '')), page.title())
            check('pw.home_visible', page.locator('#viewHome').is_visible())
            check('pw.home_banner', page.locator('#roleplayBanner').count() == 1 and page.locator('#roleplayBanner').is_visible())
            page.screenshot(path=os.path.join(SHOTS, '00_home_390.png'), full_page=False)

            page.locator('#roleplayBanner').click()
            page.wait_for_timeout(600)
            check('pw.view_open', page.locator('#viewRoleplay').is_visible() and page.locator('#viewHome').is_hidden())
            page.wait_for_selector('#rpList .rp-card', timeout=8000)
            check('pw.cards_10', page.locator('#rpList .rp-card').count() == 10, page.locator('#rpList .rp-card').count())
            check('pw.unlocked_3_locked_7', page.locator('#rpList .rp-card:not(.is-locked)').count() == 3 and page.locator('#rpList .rp-card.is-locked').count() == 7)
            check('pw.pro_note', page.locator('#rpProNote').is_visible())
            page.screenshot(path=os.path.join(SHOTS, '01_view_390.png'), full_page=False)

            # locked card → paywall
            page.locator('#rpList .rp-card.is-locked').first.click()
            page.wait_for_timeout(400)
            check('pw.paywall_opens', page.locator('#paywall').is_visible())
            pt = page.locator('#pwTitle').inner_text()
            check('pw.paywall_roleplay_copy', '롤플레이' in pt, pt)
            page.locator('#pwClose').click()
            page.wait_for_timeout(300)
            check('pw.paywall_closed', page.locator('#paywall').is_hidden())

            # krp-01 turn 1
            page.locator('#rpList [data-rp-start="krp-01"]').click()
            page.wait_for_timeout(400)
            check('pw.play_screen', page.locator('#rpPlay').is_visible() and '턴 1 / 3' in page.locator('.rp-step-label').inner_text())
            check('pw.turn1_say', 'For here or to go?' in page.locator('.rp-bubble-en').inner_text())
            check('pw.turn1_audio_btns', page.locator('#rpPlay [data-rp-play][data-rate="1"]').count() == 1 and page.locator('#rpPlay [data-rp-play][data-rate="0.8"]').count() == 1)
            page.locator('#rpPlay [data-rp-play][data-rate="1"]').click()
            page.wait_for_timeout(900)
            a1 = page.evaluate('window.__malpopRoleplay.audio()')
            check('pw.audio_src_b2', a1['src'].startswith(B2_BASE) and a1['src'].endswith('.mp3'), a1['src'])
            check('pw.audio_rate_1', abs(a1['rate'] - 1.0) < 0.01, a1['rate'])
            played.append(a1['src'])
            page.locator('#rpPlay [data-rp-play][data-rate="0.8"]').click()
            page.wait_for_timeout(700)
            a2 = page.evaluate('window.__malpopRoleplay.audio()')
            check('pw.audio_rate_08', abs(a2['rate'] - 0.8) < 0.01, a2['rate'])
            page.screenshot(path=os.path.join(SHOTS, '02_turn1_390.png'), full_page=False)

            # turn 2
            page.locator('#rpPlay [data-rp-next]').click()
            page.wait_for_timeout(300)
            check('pw.turn2_label', '턴 2 / 3' in page.locator('.rp-step-label').inner_text(), page.locator('.rp-step-label').inner_text())
            check('pw.turn2_two_opts', page.locator('#rpPlay .rp-opt').count() == 2)
            page.screenshot(path=os.path.join(SHOTS, '03_turn2_390.png'), full_page=False)
            # pick the natural one for krp-01: "Could I get this to go?"
            page.locator('#rpPlay .rp-opt', has_text='Could I get this to go?').click()
            page.wait_for_timeout(500)
            check('pw.turn3_label', '턴 3 / 3' in page.locator('.rp-step-label').inner_text())
            check('pw.turn3_ok', '완벽해요' in page.locator('.rp-result-head').inner_text(), page.locator('.rp-result-head').inner_text())
            check('pw.turn3_tip', page.locator('.rp-tip-text').count() == 1 and len(page.locator('.rp-tip-text').inner_text()) > 10)
            check('pw.badge_3turns', '3턴 완주' in page.locator('.rp-badge').inner_text())
            done_ls = page.evaluate('localStorage.getItem("malpop_roleplay_done_v1") || ""')
            check('pw.ls_done_krp01', 'krp-01' in (done_ls or ''), done_ls)
            page.screenshot(path=os.path.join(SHOTS, '04_turn3_390.png'), full_page=False)

            # next set button → krp-02 wrong pick path
            page.locator('#rpPlay [data-rp-open]').first.click()
            page.wait_for_timeout(400)
            check('pw.next_set_opens', 'krp-02' in json.dumps(page.evaluate('window.__malpopRoleplay.state()')), page.evaluate('window.__malpopRoleplay.state()'))
            page.locator('#rpPlay [data-rp-next]').click()
            page.wait_for_timeout(250)
            page.locator('#rpPlay .rp-opt', has_text='Could we get the check, please?').click()
            page.wait_for_timeout(400)
            check('pw.wrong_shows_why', page.locator('.rp-result-why').count() == 1 and page.locator('.rp-correct-line').count() == 1)
            page.screenshot(path=os.path.join(SHOTS, '05_wrong_390.png'), full_page=False)

            # back to list → done badge on krp-01 card
            page.locator('#rpPlay [data-rp-tolist]').click()
            page.wait_for_timeout(300)
            check('pw.back_to_list', page.locator('#rpListWrap').is_visible() and page.locator('#rpPlay').is_hidden())
            check('pw.card_done_badge', page.locator('#rpList .rp-done').count() >= 1, page.locator('#rpList .rp-done').count())

            # overflow at 3 widths (list + play screen)
            for w, h in ((390, 844), (360, 780), (1280, 900)):
                page.set_viewport_size({'width': w, 'height': h})
                page.wait_for_timeout(350)
                ov = page.evaluate('({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bsw: document.body.scrollWidth})')
                check('pw.overflow_list_%d' % w, ov['sw'] <= ov['cw'] + 1 and ov['bsw'] <= ov['cw'] + 1, ov)
            page.set_viewport_size({'width': 390, 'height': 844})
            page.locator('#rpList [data-rp-start="krp-03"]').click()
            page.wait_for_timeout(300)
            page.locator('#rpPlay [data-rp-next]').click()
            page.wait_for_timeout(200)
            for w, h in ((390, 844), (360, 780)):
                page.set_viewport_size({'width': w, 'height': h})
                page.wait_for_timeout(300)
                ov = page.evaluate('({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})')
                check('pw.overflow_play_%d' % w, ov['sw'] <= ov['cw'] + 1, ov)
            page.set_viewport_size({'width': 390, 'height': 844})
            page.locator('#rpToListBtn').click()
            page.wait_for_timeout(200)

            # back button → home
            page.locator('#rpBackBtn').click()
            page.wait_for_timeout(300)
            check('pw.back_to_home', page.locator('#viewHome').is_visible() and page.locator('#viewRoleplay').is_hidden())

            check('pw.console_errors_0', len(res['console']) == 0, res['console'][:3])
            check('pw.pageerrors_0', len(res['pageerrors']) == 0, res['pageerrors'][:3])
            br.close()
    finally:
        if srv is not None:
            srv.terminate()
            try: srv.wait(timeout=3)
            except Exception: pass

    if LIVE:
        for u in played[:4]:
            try:
                rq = urllib.request.Request(u, headers={'Range': 'bytes=0-1023'})
                with urllib.request.urlopen(rq, timeout=20) as r:
                    code = r.status; ct = r.headers.get('Content-Type', ''); b = r.read()
                check('b2.get_%s' % u.rsplit('/', 1)[-1], code in (200, 206) and len(b) > 0, (code, ct, len(b)))
            except Exception as e:
                check('b2.get_%s' % u.rsplit('/', 1)[-1], False, str(e)[:120])

    res['passed'] = len(res['order']) - len(res['failed'])
    res['total'] = len(res['order'])
    json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n== %d / %d passed → %s' % (res['passed'], res['total'], OUT))
    if res['failed']:
        print('FAILED:', res['failed'])
        sys.exit(1)


if __name__ == '__main__':
    main()
