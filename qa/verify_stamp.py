#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Local QA for 말팝 여권 스탬프 (Daily Passport Stamp) — kr.malpop.com & korean.malpop.com working copies.

Usage: python3 qa/verify_stamp.py [--kind kr] [--shots DIR]
Checks: initial 0 stamps → listen click → today's stamp 1 (localStorage) → reload keeps it → 2nd listen no dup
        390×844 · 360×800 · 1280×800: 0 console errors · 0 page errors · 0 horizontal overflow · card fits
        existing features intact (header · tabs · quest · footer · privacy · app-ads.txt · tab-polish)
"""
import argparse, os, sys, json, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(HERE)
KIND_DEFAULT = 'kr'
SHOTS = os.path.join(HERE, 'out', 'stamp')
REPOS = {KIND_DEFAULT: REPO_DIR}

results = []
def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail != '' else ''))
    return ok


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_local(repo):
    handler = functools.partial(Quiet, directory=repo)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, 'http://127.0.0.1:%d/' % port


TXT = {
    'kr': dict(pending='오늘 1분 · 시작 전', done='오늘 1분 · 완료', title='말팝 여권 스탬프', total='누적',
               click='#scenarioGrid .sc[data-id="cafe"]', click2='#scenarioGrid .sc[data-id="airport"]'),
    'korean': dict(pending='Today · 1 min', done='Today · Done', title='Passport Stamp', total='Total',
                   click='#dialectList [data-speak]', click2='#dialectList [data-speak]'),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--kind', default=KIND_DEFAULT)
    ap.add_argument('--shots', default=SHOTS)
    args = ap.parse_args()
    kind = args.kind
    repo = REPOS[kind]
    tx = TXT[kind]
    os.makedirs(args.shots, exist_ok=True)
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = libdir + (':' + cur if cur else '')
            break
    from playwright.sync_api import sync_playwright

    httpd, url = start_local(repo)
    print('target:', kind, url)

    console_errors, page_errors = [], []

    def wire(pg, tag):
        pg.on('console', lambda m: console_errors.append(tag + ': ' + m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: page_errors.append(tag + ': ' + str(e)))

    def card_state(pg):
        return pg.evaluate("""() => {
          const c = document.querySelector('#pstCard');
          if (!c) return null;
          const r = c.getBoundingClientRect();
          const sec = document.querySelector('#pstCard');
          return {
            total: document.querySelector('#pstTotalNum').textContent,
            totalLbl: document.querySelector('#pstTotalLbl').textContent,
            title: document.querySelector('#pstTitle').textContent,
            status: document.querySelector('#pstStatus').textContent,
            statusDone: document.querySelector('#pstStatus').classList.contains('is-done'),
            hint: document.querySelector('#pstHint').textContent,
            isDone: c.classList.contains('is-done'),
            eyebrow: document.querySelector('#pstEyebrow').textContent,
            sealDate: document.querySelector('#pstSealDate').textContent,
            sealAria: document.querySelector('#pstSeal').getAttribute('aria-label'),
            days: Array.from(document.querySelectorAll('#pstWeek .pst-day')).map(d => d.classList.contains('is-on')),
            dayLabels: Array.from(document.querySelectorAll('#pstWeek .pst-day small')).map(d => d.textContent),
            todayIdx: Array.from(document.querySelectorAll('#pstWeek .pst-day')).findIndex(d => d.classList.contains('is-today')),
            cardW: sec.scrollWidth, cardCW: sec.clientWidth,
            rect: {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height},
            iw: window.innerWidth,
            sw: document.documentElement.scrollWidth,
            hostMargin: document.querySelector('#stampMount').style.margin,
            dropHidden: document.querySelector('#pstDrop').hidden,
            aboveQuiz: (function(){
              const q = document.querySelector('.quiz-banner');
              if (!q) return null;
              return !!(c.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING);
            })()
          };
        }""")

    def ls(pg):
        return pg.evaluate("() => localStorage.getItem('malpop_passport_stamp_v1')")

    def today_js(pg):
        return pg.evaluate("""() => { const d = new Date(); const p = n => String(n).padStart(2,'0');
          return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate()); }""")

    def overflow(pg):
        return pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])

        # ═══════════════════════════════ 390×844 — full flow ═══════════════════════════════
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR' if kind == 'kr' else 'en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, '390')
        r = pg.goto(url, wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard') && !!window.MalPopStamp", timeout=20000)
        pg.wait_for_timeout(500)
        check('[%s] HTTP 200' % kind, r.status == 200, r.status)
        check('[%s] stamp module loaded (window.MalPopStamp v1.2.0)' % kind, pg.evaluate("() => window.MalPopStamp.version") == '1.2.0', pg.evaluate("() => window.MalPopStamp.version"))
        check('[%s] css wired with cache buster' % kind,
              pg.evaluate("() => Array.from(document.querySelectorAll('link[rel=stylesheet]')).some(l => /stamp\\.css\\?v=/.test(l.getAttribute('href')||''))"),
              pg.evaluate("() => Array.from(document.querySelectorAll('link[rel=stylesheet]')).map(l => l.getAttribute('href'))"))
        check('[%s] script wired with cache buster' % kind,
              pg.evaluate("() => Array.from(document.querySelectorAll('script[src]')).some(l => /stamp\\.js\\?v=/.test(l.getAttribute('src')||''))"))

        s0 = card_state(pg)
        check('[%s] card mounted (#pstCard)' % kind, s0 is not None, s0 and s0['title'])
        check('[%s] initial: 0 stamps · pending status' % kind,
              s0['total'] == '0' and s0['status'] == tx['pending'] and s0['isDone'] is False and s0['statusDone'] is False,
              (s0['total'], s0['status']))
        check('[%s] initial: localStorage empty' % kind, ls(pg) is None, ls(pg))
        check('[%s] 7 day dots · none stamped · today rightmost' % kind,
              len(s0['days']) == 7 and not any(s0['days']) and s0['todayIdx'] == 6, (s0['days'], s0['todayIdx'], s0['dayLabels']))
        check('[%s] title/eyebrow/total label localized' % kind,
              s0['title'] == tx['title'] and s0['totalLbl'] == tx['total'] and s0['eyebrow'] == 'MALPOP · PASSPORT',
              (s0['eyebrow'], s0['title'], s0['totalLbl']))
        t = today_js(pg)
        check('[%s] seal shows today M·D' % kind, s0['sealDate'] == str(int(t[5:7])) + '·' + str(int(t[8:10])), s0['sealDate'])
        check('[%s] stamp card sits above quiz banner' % kind, s0['aboveQuiz'] is True, s0['aboveQuiz'])

        pg.screenshot(path=os.path.join(args.shots, '%s-390-before.png' % kind))
        pg.locator('#pstCard').screenshot(path=os.path.join(args.shots, '%s-card-before.png' % kind))

        # ── listen → today's stamp ──
        pg.locator(tx['click']).first.click()
        pg.wait_for_function("() => window.MalPopStamp && window.MalPopStamp.hasToday()", timeout=8000)
        pg.wait_for_timeout(650)
        s1 = card_state(pg)
        check('[%s] listen click → stamp today (total 1 · done)' % kind,
              s1['total'] == '1' and s1['status'] == tx['done'] and s1['isDone'] is True and s1['statusDone'] is True,
              (s1['total'], s1['status'], s1['isDone']))
        check('[%s] 7-day dots: today filled (●) others empty (○)' % kind,
              s1['days'] == [False, False, False, False, False, False, True], s1['days'])
        raw = ls(pg)
        ok_ls = False
        try:
            j = json.loads(raw or '{}')
            ok_ls = j.get('v') == 1 and j.get('total') == 1 and j.get('days', {}).get(t) == 1 and len(j.get('days', {})) == 1
        except Exception:
            pass
        check('[%s] localStorage malpop_passport_stamp_v1 saved (v1 · total 1 · today)' % kind, ok_ls, raw)
        pg.screenshot(path=os.path.join(args.shots, '%s-390-after.png' % kind))
        if kind == 'kr':
            pg.locator('#backBtn').click()
            pg.wait_for_timeout(450)
            pg.screenshot(path=os.path.join(args.shots, '%s-390-after.png' % kind))
        pg.locator('#pstCard').screenshot(path=os.path.join(args.shots, '%s-card-after.png' % kind))

        # ── second listen on same day → no duplicate ──
        pg.locator(tx['click2']).first.click()
        pg.wait_for_timeout(1300)
        s2 = card_state(pg)
        check('[%s] 2nd listen same day → still 1 stamp (no duplicate)' % kind,
              s2['total'] == '1' and sum(1 for d in s2['days'] if d) == 1, (s2['total'], s2['days']))

        # ── reload → persists ──
        if kind == 'kr':
            pg.goto(url, wait_until='load')
        else:
            pg.reload(wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard')", timeout=20000)
        pg.wait_for_timeout(400)
        s3 = card_state(pg)
        check('[%s] reload → stamp persists (total 1 · done · today dot)' % kind,
              s3['total'] == '1' and s3['status'] == tx['done'] and s3['isDone'] is True and s3['days'][6] is True,
              (s3['total'], s3['status'], s3['days']))

        # ── existing features intact ──
        if kind == 'kr':
            intact = pg.evaluate("""() => ({
              brand: !!document.querySelector('.top .brand'),
              pro: !!document.querySelector('#homeProBtn'),
              quest: !!document.querySelector('#superQuestMount .sq-card'),
              quiz: !!document.querySelector('#quizBanner'),
              vocab: !!document.querySelector('#vocabBanner'),
              nav: document.querySelectorAll('.nav button').length,
              privacy: !!document.querySelector('a[href="privacy.html"]'),
              footer: (document.querySelector('.webpreview-copy') || {}).textContent || '',
              tts: typeof window.MalPopTTS === 'object' && typeof window.MalPopTTS.speak === 'function',
              questState: !!(window.__malpopQuest && window.__malpopQuest.getState),
              hasH1: !!document.querySelector('.hero h1')
            })""")
            check('[%s] header/hero/quest/quiz/vocab/nav intact' % kind,
                  intact['brand'] and intact['pro'] and intact['quest'] and intact['quiz'] and intact['vocab'] and intact['nav'] == 5 and intact['hasH1'],
                  {k: intact[k] for k in ('brand','pro','quest','quiz','vocab','nav','hasH1')})
            check('[%s] privacy link + ONVIA Co., Ltd. footer intact' % kind,
                  intact['privacy'] and 'ONVIA Co., Ltd.' in intact['footer'], intact['footer'][:80])
            check('[%s] MalPopTTS + super-quest intact' % kind, intact['tts'] and intact['questState'], (intact['tts'], intact['questState']))
        else:
            intact = pg.evaluate("""() => ({
              brand: !!document.querySelector('.top .brand-name'),
              pro: !!document.querySelector('#proTopBtn'),
              quest: !!document.querySelector('#questBar .quest-top'),
              tabs: document.querySelectorAll('.mode-tab').length,
              polished: document.querySelectorAll('.mode-tab .tab-lbl').length,
              quiz: !!document.querySelector('#quizBanner'),
              vocab: !!document.querySelector('#vocabBanner'),
              kit: !!document.querySelector('#kitBanner'),
              privacy: !!document.querySelector('a[href="privacy.html"]'),
              footer: (document.querySelector('.foot') || {}).textContent || '',
              tts: typeof window.MalPopTTS === 'object' && typeof window.MalPopTTS.speak === 'function',
              langBtns: document.querySelectorAll('.lang-btn').length
            })""")
            check('[%s] header/hero/quest/quiz/vocab/kit intact' % kind,
                  intact['brand'] and intact['pro'] and intact['quest'] and intact['quiz'] and intact['vocab'] and intact['kit'] and intact['langBtns'] == 10,
                  {k: intact[k] for k in ('brand','pro','quest','quiz','vocab','kit','langBtns')})
            check('[%s] 17 tabs · tab-polish spans intact (tab-polish.js)' % kind,
                  intact['tabs'] == 17 and intact['polished'] >= 16, (intact['tabs'], intact['polished']))
            check('[%s] privacy link + ONVIA Co., Ltd. footer intact' % kind,
                  intact['privacy'] and 'ONVIA Co., Ltd.' in intact['footer'], intact['footer'][:80])
        check('[%s] app-ads.txt present (ONVIA TRADING) & privacy.html reachable' % kind,
              os.path.exists(os.path.join(repo, 'app-ads.txt')) and 'ONVIA TRADING' in open(os.path.join(repo, 'app-ads.txt')).read().upper().replace('  ', ' ')
              or ('pub-3216660362012473' in open(os.path.join(repo, 'app-ads.txt')).read()),
              open(os.path.join(repo, 'app-ads.txt')).read().strip())

        o390 = overflow(pg)
        check('[%s] 390×844 no horizontal overflow' % kind, o390['sw'] <= 390, o390)
        check('[%s] 390×844 card fits inside viewport' % kind,
              s3['cardW'] <= s3['cardCW'] and s3['rect']['r'] <= 390 and s3['rect']['l'] >= 0,
              (s3['cardW'], s3['cardCW'], s3['rect']))

        # ── api / hooks ──
        api = pg.evaluate("""() => ({
          keys: Object.keys(window.MalPopStamp).sort(),
          last7: window.MalPopStamp.last7().length,
          total: window.MalPopStamp.total(),
          dropHidden: document.querySelector('#pstDrop').hidden,
          cfgUrl: window.MalPopStamp.cfg().weeklyDropUrl
        })""")
        check('[%s] public API + weekly drop hook slot present (hidden until url set)' % kind,
              api['last7'] == 7 and api['total'] == 1 and api['dropHidden'] is True and api['cfgUrl'] is None and 'setWeeklyDrop' in api['keys'] and 'stampToday' in api['keys'],
              api)
        pg.evaluate("() => window.MalPopStamp.setWeeklyDrop({ items: [1,2,3] })")
        pg.wait_for_timeout(100)
        drop = pg.evaluate("() => ({hidden: document.querySelector('#pstDrop').hidden, txt: document.querySelector('#pstDrop').textContent})")
        check('[%s] weekly drop hook renders one quiet line when data arrives' % kind,
              drop['hidden'] is False and '3' in drop['txt'], drop)
        pg.evaluate("() => window.MalPopStamp.setWeeklyDrop(null)")
        drop2 = pg.evaluate("() => document.querySelector('#pstDrop').hidden")
        check('[%s] weekly drop hidden again when cleared' % kind, drop2 is True, drop2)

        # noise-free console on 390 flow
        check('[%s] 390×844 console errors 0' % kind, not [e for e in console_errors if e.startswith('390')], console_errors)
        check('[%s] 390×844 page errors 0' % kind, not [e for e in page_errors if e.startswith('390')], page_errors)
        ctx.close()

        # ═══════════════════════════════ 360×800 ═══════════════════════════════
        ctx = browser.new_context(viewport={'width': 360, 'height': 800}, locale='ko-KR' if kind == 'kr' else 'en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, '360')
        pg.goto(url, wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard')", timeout=20000)
        pg.wait_for_timeout(450)
        pg.evaluate("() => { try { localStorage.removeItem('malpop_passport_stamp_v1'); } catch(e){} window.MalPopStamp.refresh(); }")
        pg.wait_for_timeout(150)
        s = card_state(pg)
        check('[%s] 360×800 no horizontal overflow' % kind, s['sw'] <= 360, (s['sw'], s['iw']))
        check('[%s] 360×800 card fits (no clip/overflow)' % kind,
              s['cardW'] <= s['cardCW'] and s['rect']['r'] <= 360 and s['rect']['l'] >= 0 and s['rect']['h'] <= 190,
              (s['cardW'], s['cardCW'], s['rect']))
        # text truncation check: week dots inside card
        clip = pg.evaluate("""() => {
          const c = document.querySelector('#pstCard').getBoundingClientRect();
          const bad = [];
          document.querySelectorAll('#pstCard *').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return;
            if (r.right > c.right + 0.5 || r.left < c.left - 0.5) bad.push(el.className || el.id || el.tagName);
          });
          return bad;
        }""")
        check('[%s] 360×800 no card child spills outside card' % kind, len(clip) == 0, clip)
        pg.screenshot(path=os.path.join(args.shots, '%s-360-before.png' % kind))
        pg.locator(tx['click']).first.click()
        pg.wait_for_function("() => window.MalPopStamp && window.MalPopStamp.hasToday()", timeout=8000)
        pg.wait_for_timeout(600)
        pg.screenshot(path=os.path.join(args.shots, '%s-360-after.png' % kind))
        if kind == 'kr':
            pg.locator('#backBtn').click()
            pg.wait_for_timeout(450)
            pg.screenshot(path=os.path.join(args.shots, '%s-360-after.png' % kind))
        pg.locator('#pstCard').screenshot(path=os.path.join(args.shots, '%s-360-card-after.png' % kind))
        o = overflow(pg)
        check('[%s] 360×800 no overflow after stamp' % kind, o['sw'] <= 360, o)
        check('[%s] 360×800 console errors 0' % kind, not [e for e in console_errors if e.startswith('360')], console_errors)
        check('[%s] 360×800 page errors 0' % kind, not [e for e in page_errors if e.startswith('360')], page_errors)
        ctx.close()

        # ═══════════════════════════════ 1280×800 ═══════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, locale='ko-KR' if kind == 'kr' else 'en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, '1280')
        pg.goto(url, wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard')", timeout=20000)
        pg.wait_for_timeout(450)
        s = card_state(pg)
        check('[%s] 1280×800 no horizontal overflow' % kind, s['sw'] <= 1280, (s['sw'], s['iw']))
        check('[%s] 1280×800 card fits its column' % kind,
              s['cardW'] <= s['cardCW'] and s['rect']['w'] <= 1080, (s['cardW'], s['cardCW'], s['rect']))
        pg.screenshot(path=os.path.join(args.shots, '%s-1280.png' % kind))
        pg.locator(tx['click']).first.click()
        pg.wait_for_function("() => window.MalPopStamp && window.MalPopStamp.hasToday()", timeout=8000)
        pg.wait_for_timeout(600)
        pg.screenshot(path=os.path.join(args.shots, '%s-1280-after.png' % kind))
        check('[%s] 1280×800 console errors 0' % kind, not [e for e in console_errors if e.startswith('1280')], console_errors)
        check('[%s] 1280×800 page errors 0' % kind, not [e for e in page_errors if e.startswith('1280')], page_errors)
        ctx.close()

        browser.close()
    httpd.shutdown()

    fails = [r for r in results if not r[1]]
    print('\n==== %s: %d PASS · %d FAIL ====' % (kind, len(results) - len(fails), len(fails)))
    if fails:
        for n, _, d in fails:
            print('FAILED:', n, '—', d)
        sys.exit(1)


if __name__ == '__main__':
    main()
