#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""👑 MalPop Chairman VIP pass QA — kr.malpop.com (malpop-kr-web)

Opening https://kr.malpop.com/?vip=<TOKEN> or #vip=<TOKEN> unlocks every Pro item on THIS device only
(writes localStorage malpop_kr_vip_v1 = '1' → window.APP_IS_PRO = true → all modules open, paywall off).

Checks (local Playwright by default · --live runs the same checks against https://kr.malpop.com/):
  A. Guest, no token          → APP_IS_PRO false · locked cards still render on every screen (regular visitors unchanged)
  B. ?vip=<TOKEN>             → APP_IS_PRO true · localStorage VIP record · token gone from address bar · 0 locked on every screen
  C. Reload without token     → stays unlocked (localStorage, this device only)
  D. #vip=<TOKEN>             → unlocked · hash stripped
  E. ?vip=wrong-token         → nothing unlocked · secret still stripped
  F. ?keep=1&vip=<TOKEN>#sec  → other query/hash kept · unlocked
  G. Pro home state: '👑 무제한' · Pro pill 'VIP 열림' · paywall stays closed (toast instead)
  H. Console / page errors 0

The token is NEVER stored in this repo — pass it in the env var MALPOP_VIP_TOKEN.
Usage: MALPOP_VIP_TOKEN=<token> python3 qa/verify_vip.py [--live]
"""
import argparse, functools, http.server, os, socketserver, sys, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LIVE = 'https://kr.malpop.com/'

# screen → (open call, locked selector, settle ms)
SCREENS = [
    ('vocab',      'window.__malpopVocab.openVocab()',            '.voc-card.locked', 1500),
    ('patterns',   'window.__malpopPatterns.openPatterns()',      '.pat-card.locked', 900),
    ('smalltalk',  'window.__malpop.openPack()',                  '#viewPack .line-card.locked', 900),
    ('business',   'window.__malpopBusiness.openBusinessPack()',  '.bp-card.locked', 900),
    ('tone',       'window.__malpopTone.openTone()',              '.ts-card.locked', 900),
    ('mistakes',   'window.__malpopMistakes.openMistakes()',      '.mk-card.locked', 900),
    ('connectors', 'window.__malpopConnectors.openConnectors()',  '.cn-card.locked', 1500),
    ('drama',      'window.__malpopDrama.openDrama()',            '.dr-card.locked', 1500),
    ('tonequiz',   'window.__malpopToneQuiz.open()',              '#tqLocked', 900),
    ('travelkit',  'window.__malpopTravelKit.openTravelKit()',    '.tk-locked', 900),
]

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:260]) if detail != '' else ''))
    return ok


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)

    class TS(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    srv = TS(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


def load_playwright():
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = libdir + (':' + cur if cur else '')
            break
    from playwright.sync_api import sync_playwright
    return sync_playwright


def run(live=False, token=''):
    sync_playwright = load_playwright()
    srv = None
    if live:
        base = LIVE
    else:
        srv, port = start_server()
        base = 'http://127.0.0.1:%d/index.html' % port

    errors = []

    idx_src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    appsrc = ''
    for fn in os.listdir(ROOT):
        if fn.endswith('.js'):
            appsrc += open(os.path.join(ROOT, fn), encoding='utf-8', errors='ignore').read()
    check('repo: index.html carries the VIP pass bootstrap (id="vipPass") with the SHA-256 digest', 'id="vipPass"' in idx_src and 'be1abe52fc9a6fb5c47601b64fd18938aa7525a67919aa77b9894645ca09b349' in idx_src, '')
    check('repo: plaintext token absent from all site source (index.html + *.js)', token not in idx_src and token not in appsrc, '')

    def new_ctx(b):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.on('console', lambda m: errors.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)[:300]))
        return ctx, pg

    def settle(pg):
        pg.wait_for_function('() => document.readyState === "complete" && window.__malpop && window.__malpopVocab && window.__malpopPatterns && window.__malpopTone && window.__malpopDrama && window.__malpopToneQuiz', timeout=15000)
        pg.wait_for_timeout(1200)

    def pro_state(pg):
        return pg.evaluate('() => window.APP_IS_PRO === true')

    def stored(pg):
        return pg.evaluate("() => { try { return localStorage.getItem('malpop_kr_vip_v1'); } catch (e) { return null; } }")

    def scan(pg):
        out = {}
        for name, call, sel, wait in SCREENS:
            try:
                pg.evaluate('() => { try { ' + call + '; } catch (e) {} }')
                pg.wait_for_timeout(wait)
                out[name] = pg.evaluate('(s) => document.querySelectorAll(s).length', sel)
            except Exception as e:
                out[name] = 'ERR ' + str(e)[:40]
        return out

    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        # ── A. Guest (no token) — Pro stays locked ──
        ctx, pg = new_ctx(b)
        pg.goto(base)
        settle(pg)
        a_pro = pro_state(pg)
        a_ls = stored(pg)
        a_scan = scan(pg)
        check('A. Guest (no ?vip) — APP_IS_PRO stays false (Pro LOCKED)', a_pro is False and not a_ls, {'pro': a_pro, 'ls': a_ls})
        check('A. Guest — locked cards still render on all 10 screens (regular visitor version unchanged)', all(isinstance(v, int) and v > 0 for v in a_scan.values()), a_scan)
        ctx.close()

        # ── B. ?vip=<TOKEN> → unlocked · token stripped · localStorage written ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '?vip=' + token)
        settle(pg)
        b_pro = pro_state(pg)
        b_ls = stored(pg)
        b_url = pg.url
        check('B. ?vip=<TOKEN> — APP_IS_PRO true · Pro unlocked on this device', b_pro is True, {'pro': b_pro})
        check('B. ?vip=<TOKEN> — localStorage malpop_kr_vip_v1 = 1', b_ls == '1', b_ls)
        check('B. ?vip=<TOKEN> — token stripped from the address bar (history.replaceState)', ('vip=' not in b_url) and (token not in b_url), b_url)

        # ── G. Pro home state + paywall guard ──
        g_home = pg.evaluate("() => ({ rem: document.getElementById('remainTxt').textContent, pill: document.getElementById('homeProBtn').textContent.replace(/\\s+/g, ' ').trim() })")
        pg.locator('#homeProBtn').click()
        pg.wait_for_timeout(350)
        g_pw = pg.evaluate("() => document.getElementById('paywall').hidden")
        check('G. Pro home: remainTxt shows 👑 무제한 · Pro pill shows VIP 열림', '무제한' in g_home['rem'] and 'VIP' in g_home['pill'], g_home)
        check('G. Pro: tapping the Pro pill does NOT open the paywall (toast instead)', g_pw is True, {'paywall_hidden': g_pw})

        b_scan = scan(pg)
        check('B. ?vip=<TOKEN> — 0 locked cards on all 10 screens', all(v == 0 for v in b_scan.values()), b_scan)

        # ── C. Reload without token → stays unlocked ──
        pg.goto(base)
        settle(pg)
        c_pro = pro_state(pg)
        c_scan = scan(pg)
        check('C. Reload without token — stays unlocked (localStorage, this device only)', c_pro is True and all(v == 0 for v in c_scan.values()), {'pro': c_pro, 'locked': c_scan})
        ctx.close()

        # ── D. #vip=<TOKEN> → unlocked · hash stripped ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '#vip=' + token)
        settle(pg)
        d_pro = pro_state(pg)
        d_url = pg.url
        check('D. #vip=<TOKEN> — unlocked · hash stripped', d_pro is True and ('vip' not in d_url) and (token not in d_url), d_url)
        ctx.close()

        # ── E. Wrong token → nothing unlocked · secret still stripped ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '?vip=wrong-token-000000000000')
        settle(pg)
        e_pro = pro_state(pg)
        e_url = pg.url
        e_scan = scan(pg)
        check('E. ?vip=wrong-token — nothing unlocked · token stripped', e_pro is False and ('vip' not in e_url) and all(isinstance(v, int) and v > 0 for v in e_scan.values()), {'pro': e_pro, 'url': e_url, 'locked': e_scan})
        ctx.close()

        # ── F. Other query + hash kept ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '?keep=1&vip=' + token + '#sec')
        settle(pg)
        f_pro = pro_state(pg)
        f_url = pg.url
        check('F. ?keep=1&vip=<TOKEN>#sec — unlocked · other params kept · token stripped', f_pro is True and ('keep=1' in f_url) and ('#sec' in f_url) and ('vip' not in f_url) and (token not in f_url), f_url)
        ctx.close()

        # ── H. Console / page errors ──
        check('H. Console errors 0 · page errors 0 (all contexts)', len(errors) == 0, errors[:4])
        b.close()

    if srv:
        srv.shutdown()

    fails = [r for r in results if not r[1]]
    print('\n%d/%d PASS' % (len(results) - len(fails), len(results)))
    return len(fails) == 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', action='store_true')
    a = ap.parse_args()
    tok = os.environ.get('MALPOP_VIP_TOKEN', '').strip()
    if not tok:
        print('Set MALPOP_VIP_TOKEN (the VIP token is never stored in this repo).')
        sys.exit(2)
    ok = run(live=a.live, token=tok)
    sys.exit(0 if ok else 1)
