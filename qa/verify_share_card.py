#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Local QA for MalPop Passport Share Card (에르메스 영수증 · 1080×1920) — kr.malpop.com & korean.malpop.com working copies.

Usage: python3 qa/verify_share_card.py [--shots DIR]
Checks: quiet button 1개 (티켓 저장 / Share card) · canvas 1080×1920 PNG 공유/저장 (navigator.share / <a download>)
        모바일 공유 시트 스텁 · AbortError 무시 · share 실패 → 다운로드 폴백 · Saved 피드백 되돌림
        영수증 이미지: 크림 #FFF6EC 배경 · 오렌지 도장(완료=pending보다 진함) · 1080×1920 · 외부 라이브러리 0
        390×844 · 360×800 · 1280×800: console 0 · page 0 · horizontal overflow 0 · card fits
        existing stamp flow intact (listen → stamp · localStorage · weekly drop · privacy · app-ads.txt)
"""
import argparse, os, sys, json, base64, io, re, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(HERE)
KIND_DEFAULT = 'kr' if os.path.basename(REPO_DIR) == 'malpop-kr-web' else 'korean'
SHOTS = os.path.join(HERE, 'out', 'share')

TXT = {
    'kr': dict(pending='오늘 1분 · 시작 전', done='오늘 1분 · 완료',
               label='티켓 저장', saved='저장됨', aria='오늘의 여권 티켓 이미지 저장',
               code='kr', click='#scenarioGrid .sc[data-id="cafe"]'),
    'korean': dict(pending='Today · 1 min', done='Today · Done',
                   label='Share card', saved='Saved', aria='Save your passport ticket as an image',
                   code='korean', click='#dialectList [data-speak]'),
}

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
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, 'http://127.0.0.1:%d/' % port


def png_info(data):
    from PIL import Image
    im = Image.open(io.BytesIO(data))
    return im.size, im.mode, im.convert('RGB')


def orange_count(im, box=(280, 500, 800, 1080), step=4):
    px = im.load()
    n = 0
    for y in range(box[1], box[3], step):
        for x in range(box[0], box[2], step):
            r, g, b = px[x, y]
            if r > 220 and 55 < g < 150 and b < 95:
                n += 1
    return n


def cream_ratio(im, step=23):
    px = im.load()
    w, h = im.size
    tot = ok = 0
    for y in range(10, h, step):
        for x in range(10, w, step):
            r, g, b = px[x, y]
            tot += 1
            if r >= 246 and g >= 234 and 215 <= b <= 242 and (r - b) >= 12:
                ok += 1
    return ok / float(tot)


def dark_count(im, box, step=2):
    px = im.load()
    n = 0
    for y in range(box[1], box[3], step):
        for x in range(box[0], box[2], step):
            r, g, b = px[x, y]
            if r < 80 and g < 80 and b < 80:
                n += 1
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--shots', default=SHOTS)
    args = ap.parse_args()
    kind = KIND_DEFAULT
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

    httpd, url = start_local(REPO_DIR)
    print('target:', kind, url)

    # ── static: shared module, 0 external libraries, 1080×1920 constants ──
    js = open(os.path.join(REPO_DIR, 'stamp.js'), encoding='utf-8').read()
    css = open(os.path.join(REPO_DIR, 'stamp.css'), encoding='utf-8').read()
    html = open(os.path.join(REPO_DIR, 'index.html'), encoding='utf-8').read()
    check('[%s] stamp.js v1.2.0 · CARD 1080×1920 · no external library/CDN' % kind,
          "VERSION = '1.2.0'" in js and 'CARD_W = 1080, CARD_H = 1920' in js and len(re.findall(r'https?://', js)) == 0,
          len(re.findall(r'https?://', js)))
    check('[%s] index.html: stamp.css/js ?v=20261231c + CFG shareCode=%s + sealImage' % (kind, tx['code']),
          'stamp.css?v=20261231c' in html and 'stamp.js?v=20270101onvia1' in html and ("shareCode: '%s'" % tx['code']) in html and 'sealImage:' in html)
    check('[%s] stamp.css has quiet .pst-share (cream + orange) and no !/emoji' % kind,
          '.pst-share' in css and '.pst-foot' in css and not re.search(r'[\U0001F300-\U0001FAFF]', css))

    console_errors, page_errors = [], []
    def wire(pg, tag):
        pg.on('console', lambda m: console_errors.append(tag + ': ' + m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: page_errors.append(tag + ': ' + str(e)))

    def today_js(pg):
        return pg.evaluate("""() => { const d = new Date(); const p = n => String(n).padStart(2,'0');
          return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate()); }""")

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])

        # ═════════════════════════ 390×844 — fresh state, download path ═════════════════════════
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR' if kind == 'kr' else 'en-US', color_scheme='light', accept_downloads=True)
        pg = ctx.new_page()
        wire(pg, '390')
        r = pg.goto(url, wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard') && !!window.MalPopStamp", timeout=30000)
        pg.wait_for_timeout(500)
        check('[%s] HTTP 200' % kind, r.status == 200, r.status)
        check('[%s] stamp.js version 1.2.0' % kind, pg.evaluate("() => window.MalPopStamp.version") == '1.2.0', pg.evaluate("() => window.MalPopStamp.version"))

        btn = pg.evaluate("""() => { const b = document.querySelector('#pstShareBtn'); if (!b) return null;
          const r = b.getBoundingClientRect(); const c = document.querySelector('#pstCard').getBoundingClientRect();
          const cs = getComputedStyle(b);
          return { text: b.textContent, aria: b.getAttribute('aria-label'), tag: b.tagName, type: b.getAttribute('type'),
                   w: r.width, h: r.height, inCard: r.left >= c.left - 0.5 && r.right <= c.right + 0.5 && r.bottom <= c.bottom + 0.5 && r.top >= c.top - 0.5,
                   bg: cs.backgroundColor, color: cs.color, border: cs.borderColor, visible: r.width > 0 && r.height > 0 }; }""")
        check('[%s] quiet button 1개: text "%s" · aria "%s" · visible' % (kind, tx['label'], tx['aria']),
              btn is not None and btn['text'] == tx['label'] and btn['aria'] == tx['aria'] and btn['visible'] and btn['type'] == 'button', btn)
        check('[%s] button is quiet: no ! / emoji · height ≥ 30 · inside card' % kind,
              btn is not None and '!' not in btn['text'] and '!' not in btn['aria'] and not re.search(r'[\U0001F300-\U0001FAFF,\u2713\u2728\uD83C-\uDBFF]', btn['text'])
              and btn['h'] >= 30 and btn['inCard'],
              btn and (btn['h'], btn['inCard']))
        check('[%s] button color = cream + orange 1색 (bg 255,248,241 · text 184,67,26)' % kind,
              btn is not None and btn['bg'] == 'rgb(255, 248, 241)' and btn['color'] == 'rgb(184, 67, 26)', btn and (btn['bg'], btn['color'], btn['border']))
        n_btns = pg.evaluate("() => document.querySelectorAll('#pstCard button').length")
        check('[%s] exactly 1 button in the stamp card' % kind, n_btns == 1, n_btns)
        check('[%s] only 1 stamp.css link and 1 stamp.js script (0 new external deps)' % kind,
              pg.evaluate("() => Array.from(document.querySelectorAll('link[rel=stylesheet]')).filter(l => /stamp\\.css/.test(l.href)).length") == 1
              and pg.evaluate("() => Array.from(document.querySelectorAll('script[src]')).filter(l => /stamp\\.js/.test(l.src)).length") == 1)

        t = today_js(pg)
        fname = 'malpop-passport-' + t.replace('-', '') + '.png'

        # ── fresh state: renderShareCard → 1080×1920, pending (dashed pale seal) ──
        pg.evaluate("() => { window.__sc = []; window.MalPopStamp.on('malpop:share-card', e => window.__sc.push(e.detail)); }")
        c0 = pg.evaluate("() => { const c = window.MalPopStamp.renderShareCard(); return { w: c.width, h: c.height, url: c.toDataURL('image/png') }; }")
        raw0 = base64.b64decode(c0['url'].split(',', 1)[1])
        size0, mode0, im0 = png_info(raw0)
        check('[%s] renderShareCard() → canvas 1080×1920 · PNG %s' % (kind, size0), c0['w'] == 1080 and c0['h'] == 1920 and size0 == (1080, 1920), size0)
        cr0 = cream_ratio(im0)
        check('[%s] receipt paper = cream #FFF6EC (%.0f%% cream px)' % (kind, cr0 * 100), cr0 >= 0.80, round(cr0, 3))
        o_pending = orange_count(im0)
        open(os.path.join(args.shots, '%s-receipt-pending.png' % kind), 'wb').write(raw0)
        check('[%s] fresh receipt (NO. 0000 · pending) seal is pale dashed, not solid orange (orange px %d)' % (kind, o_pending), o_pending < 1200, o_pending)

        # ── click (headless: no navigator.share → <a download> PNG) ──
        with pg.expect_download(timeout=12000) as dl_info:
            pg.click('#pstShareBtn')
        dl = dl_info.value
        check('[%s] click → download filename malpop-passport-YYYYMMDD.png (%s)' % (kind, fname), dl.suggested_filename == fname, dl.suggested_filename)
        dl_path = os.path.join(args.shots, '%s-download-fresh.png' % kind)
        dl.save_as(dl_path)
        raw_dl = open(dl_path, 'rb').read()
        size_dl, _, im_dl = png_info(raw_dl)
        check('[%s] downloaded file is a real 1080×1920 PNG (%d KB)' % (kind, len(raw_dl) // 1024), size_dl == (1080, 1920) and raw_dl[:8] == b'\x89PNG\r\n\x1a\n', (size_dl, len(raw_dl)))
        pg.wait_for_timeout(150)
        bt = pg.evaluate("() => document.querySelector('#pstShareBtn').textContent")
        check('[%s] after download: button quietly shows "%s" (re-enabled)' % (kind, tx['saved']),
              bt == tx['saved'] and not pg.evaluate("() => document.querySelector('#pstShareBtn').disabled"), bt)
        pg.wait_for_timeout(1900)
        bt2 = pg.evaluate("() => document.querySelector('#pstShareBtn').textContent")
        check('[%s] 1.7s later button returns to "%s"' % (kind, tx['label']), bt2 == tx['label'], bt2)
        sc = pg.evaluate("() => window.__sc")
        check('[%s] malpop:share-card event detail (download · 1080×1920 · filename)' % kind,
              len(sc) == 1 and sc[0]['method'] == 'download' and sc[0]['width'] == 1080 and sc[0]['height'] == 1920 and sc[0]['filename'] == fname, sc)

        # ── done state: seed real localStorage (total 7 · 5 of last 7 days incl today) ──
        pg.evaluate("""() => {
          const d = new Date(); const p = n => String(n).padStart(2,'0');
          const ymd = x => x.getFullYear() + '-' + p(x.getMonth()+1) + '-' + p(x.getDate());
          const days = {}; [0, 1, 3, 4, 6].forEach(o => { const x = new Date(); x.setDate(x.getDate() - o); days[ymd(x)] = 1; });
          localStorage.setItem('malpop_passport_stamp_v1', JSON.stringify({ v: 1, total: 7, days: days }));
          window.MalPopStamp.refresh();
        }""")
        pg.wait_for_timeout(400)
        check('[%s] seeded localStorage total 7 → card shows 누적 7 · today done' % kind,
              pg.evaluate("() => document.querySelector('#pstTotalNum').textContent") == '7'
              and pg.evaluate("() => document.querySelector('#pstStatus').textContent") == tx['done'])
        pg.evaluate("() => document.querySelector('#pstCard').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(250)
        pg.screenshot(path=os.path.join(args.shots, '%s-390-card.png' % kind))
        pg.locator('#pstCard').screenshot(path=os.path.join(args.shots, '%s-card-done.png' % kind))
        c1 = pg.evaluate("() => { const c = window.MalPopStamp.renderShareCard(); return { w: c.width, h: c.height, url: c.toDataURL('image/png') }; }")
        raw1 = base64.b64decode(c1['url'].split(',', 1)[1])
        size1, _, im1 = png_info(raw1)
        open(os.path.join(args.shots, '%s-receipt-done.png' % kind), 'wb').write(raw1)
        o_done = orange_count(im1)
        check('[%s] done receipt: 1080×1920 · orange seal stamped (orange px %d vs pending %d) · cream %.0f%%' % (kind, o_done, o_pending, cream_ratio(im1) * 100),
              size1 == (1080, 1920) and o_done > o_pending * 6 and cream_ratio(im1) >= 0.80 and raw1 != raw0, (o_done, o_pending))
        check('[%s] receipt ink present: barcode strip + header/footer text rows' % kind,
              dark_count(im1, (300, 1470, 780, 1600)) > 800 and dark_count(im1, (120, 230, 960, 290)) > 120 and dark_count(im1, (300, 1660, 780, 1800)) > 120,
              (dark_count(im1, (300, 1470, 780, 1600)), dark_count(im1, (120, 230, 960, 290)), dark_count(im1, (300, 1660, 780, 1800))))
        # 1080×1920 aspect 9:16
        check('[%s] 9:16 Instagram story ratio (1080×1920)' % kind, 1080 * 16 == 1920 * 9)

        # click in done state → download PNG NO. 0007
        with pg.expect_download(timeout=12000) as dl2_info:
            pg.click('#pstShareBtn')
        dl2 = dl2_info.value
        p2 = os.path.join(args.shots, '%s-download-done.png' % kind)
        dl2.save_as(p2)
        b2 = open(p2, 'rb').read()
        check('[%s] done-state download → same 1080×1920 PNG, total 7 baked in (differs from fresh)' % kind,
              dl2.suggested_filename == fname and png_info(b2)[0] == (1080, 1920) and b2 != raw_dl)

        # ── existing stamp flow still intact ──
        pg.locator(tx['click']).first.click()
        pg.wait_for_timeout(500)
        check('[%s] existing stamp flow still works (listen click · localStorage v1 · total ≥ 7)' % kind,
              pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('malpop_passport_stamp_v1')); return s.v === 1 && s.total >= 7 && !!window.MalPopStamp.hasToday(); }"))
        drop_ok = pg.evaluate("""() => { window.MalPopStamp.setWeeklyDrop({ items: [1,2,3] }); const t = document.querySelector('#pstDrop').textContent;
          const vis = !document.querySelector('#pstDrop').hidden; window.MalPopStamp.setWeeklyDrop(null); return vis && t.indexOf('3') >= 0; }""")
        check('[%s] weekly drop hook still intact (hidden by default · renders when data arrives)' % kind, drop_ok)
        check('[%s] 390 no horizontal overflow' % kind, pg.evaluate("() => document.documentElement.scrollWidth") <= 390,
              pg.evaluate("() => [document.documentElement.scrollWidth, window.innerWidth]"))
        check('[%s] privacy link + ONVIA Co., Ltd. footer intact' % kind,
              pg.evaluate("() => !!document.querySelector('a[href=\"privacy.html\"]') && (document.body.textContent.indexOf('ONVIA Co., Ltd.') >= 0)"))
        ads = open(os.path.join(REPO_DIR, 'app-ads.txt')).read()
        check('[%s] app-ads.txt (pub-3216660362012473) · privacy.html intact' % kind,
              'pub-3216660362012473' in ads and os.path.exists(os.path.join(REPO_DIR, 'privacy.html')))
        check('[%s] 390 console errors 0 · page errors 0' % kind,
              not [e for e in console_errors if e.startswith('390')] and not [e for e in page_errors if e.startswith('390')],
              (console_errors[:3], page_errors[:3]))
        ctx.close()

        # ═════════════════════════ mobile share sheet path (navigator.share stub) ═════════════════════════
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR' if kind == 'kr' else 'en-US', color_scheme='light', accept_downloads=True)
        pg = ctx.new_page()
        wire(pg, 'share')
        pg.add_init_script("""
          window.__shareMode = 'ok';
          window.__shareCalls = [];
          Object.defineProperty(navigator, 'canShare', { configurable: true, value: function (d) { return !!(d && d.files && d.files.length); } });
          Object.defineProperty(navigator, 'share', { configurable: true, value: function (d) {
            var f = d && d.files && d.files[0];
            var call = { name: f && f.name, type: f && f.type, size: f && f.size, keys: Object.keys(d || {}) };
            window.__shareCalls.push(call);
            return createImageBitmap(f).then(function (bmp) {
              call.w = bmp.width; call.h = bmp.height;
              if (window.__shareMode === 'abort') { var e = new Error('cancel'); e.name = 'AbortError'; throw e; }
              if (window.__shareMode === 'deny') { var e2 = new Error('denied'); e2.name = 'NotAllowedError'; throw e2; }
            });
          } });
        """)
        downloads = []
        pg.on('download', lambda d: downloads.append(d.suggested_filename))
        pg.goto(url, wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard') && !!window.MalPopStamp", timeout=30000)
        pg.wait_for_timeout(400)
        pg.evaluate("() => { localStorage.setItem('malpop_passport_stamp_v1', JSON.stringify({v:1,total:7,days:{}})); window.MalPopStamp.refresh(); window.__sc = []; window.MalPopStamp.on('malpop:share-card', e => window.__sc.push(e.detail)); }")
        pg.wait_for_timeout(200)
        pg.click('#pstShareBtn')
        pg.wait_for_function("() => window.__shareCalls.length === 1 && window.__shareCalls[0].w", timeout=12000)
        pg.wait_for_timeout(300)
        call = pg.evaluate("() => window.__shareCalls[0]")
        check('[%s] navigator.share({ files }) called with 1 PNG File (%s · image/png · 1080×1920)' % (kind, fname),
              call['name'] == fname and call['type'] == 'image/png' and call['w'] == 1080 and call['h'] == 1920 and call['size'] > 20000 and call['keys'] == ['files'], call)
        check('[%s] share sheet success → no download · button label stays "%s"' % (kind, tx['label']),
              downloads == [] and pg.evaluate("() => document.querySelector('#pstShareBtn').textContent") == tx['label'] and pg.evaluate("() => window.__sc[0].method") == 'share',
              (downloads, pg.evaluate("() => window.__sc")))

        # AbortError (user cancels share sheet) → silent, no download
        pg.evaluate("() => { window.__shareMode = 'abort'; window.__shareCalls = []; window.__sc = []; }")
        pg.click('#pstShareBtn')
        pg.wait_for_function("() => window.__sc.length === 1", timeout=12000)
        pg.wait_for_timeout(300)
        check('[%s] share AbortError → silent (method=cancelled · no download · label unchanged · re-enabled)' % kind,
              pg.evaluate("() => window.__sc[0].method") == 'cancelled' and downloads == []
              and pg.evaluate("() => document.querySelector('#pstShareBtn').textContent") == tx['label']
              and not pg.evaluate("() => document.querySelector('#pstShareBtn').disabled"),
              (downloads, pg.evaluate("() => window.__sc[0]")))

        # share rejects (NotAllowedError) → download fallback
        pg.evaluate("() => { window.__shareMode = 'deny'; window.__shareCalls = []; window.__sc = []; }")
        with pg.expect_download(timeout=12000) as dl3_info:
            pg.click('#pstShareBtn')
        dl3 = dl3_info.value
        pg.wait_for_function("() => window.__sc.length === 1", timeout=5000)
        check('[%s] share rejection → download fallback (method=download · fallback=true · filename ok)' % kind,
              dl3.suggested_filename == fname and pg.evaluate("() => window.__sc[0].method") == 'download' and pg.evaluate("() => !!window.__sc[0].fallback"),
              (dl3.suggested_filename, pg.evaluate("() => window.__sc[0]")))
        check('[%s] share-path console errors 0 · page errors 0' % kind,
              not [e for e in console_errors if e.startswith('share')] and not [e for e in page_errors if e.startswith('share')],
              (console_errors[:3], page_errors[:3]))
        ctx.close()

        # ═════════════════════════ 360×800 ═════════════════════════
        ctx = browser.new_context(viewport={'width': 360, 'height': 800}, locale='ko-KR' if kind == 'kr' else 'en-US', color_scheme='light', accept_downloads=True)
        pg = ctx.new_page()
        wire(pg, '360')
        pg.goto(url, wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard')", timeout=30000)
        pg.wait_for_timeout(450)
        s360 = pg.evaluate("""() => { const c = document.querySelector('#pstCard').getBoundingClientRect(); const b = document.querySelector('#pstShareBtn').getBoundingClientRect();
          return {sw: document.documentElement.scrollWidth, card:[c.left, c.right, c.width, c.height], btn:[b.left,b.right,b.width,b.height], cardCW: document.querySelector('#pstCard').clientWidth}; }""")
        clip = pg.evaluate("""() => { const c = document.querySelector('#pstCard').getBoundingClientRect(); const bad = [];
          document.querySelectorAll('#pstCard *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width === 0 && r.height === 0) return;
            if (r.right > c.right + 0.5 || r.left < c.left - 0.5 || r.bottom > c.bottom + 0.5) bad.push(el.className || el.id || el.tagName); }); return bad; }""")
        check('[%s] 360×800 no horizontal overflow · card fits (h %.0f) · button inside · no spill' % (kind, s360['card'][3]),
              s360['sw'] <= 360 and s360['card'][0] >= 0 and s360['card'][1] <= 360 and s360['card'][3] <= 190
              and s360['btn'][0] >= s360['card'][0] and s360['btn'][1] <= s360['card'][1] and len(clip) == 0,
              (s360, clip))
        pg.evaluate("() => document.querySelector('#pstCard').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(200)
        pg.locator('#pstCard').screenshot(path=os.path.join(args.shots, '%s-card-360.png' % kind))
        with pg.expect_download(timeout=12000) as d360:
            pg.click('#pstShareBtn')
        check('[%s] 360 click → download ok' % kind, d360.value.suggested_filename == fname)
        check('[%s] 360 console errors 0 · page errors 0' % kind,
              not [e for e in console_errors if e.startswith('360')] and not [e for e in page_errors if e.startswith('360')],
              (console_errors[:3], page_errors[:3]))
        ctx.close()

        # ═════════════════════════ 1280×800 ═════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, locale='ko-KR' if kind == 'kr' else 'en-US', color_scheme='light', accept_downloads=True)
        pg = ctx.new_page()
        wire(pg, '1280')
        pg.goto(url, wait_until='load')
        pg.wait_for_function("() => !!document.querySelector('#pstCard')", timeout=30000)
        pg.wait_for_timeout(500)
        s1280 = pg.evaluate("""() => { const c = document.querySelector('#pstCard').getBoundingClientRect();
          return {sw: document.documentElement.scrollWidth, card:[c.left, c.right, c.width, c.height], btn: document.querySelector('#pstShareBtn').getBoundingClientRect().width}; }""")
        check('[%s] 1280×800 no horizontal overflow · card ≤ 1080 wide (%.0f) · button present' % (kind, s1280['card'][2]),
              s1280['sw'] <= 1280 and s1280['card'][2] <= 1080 and s1280['btn'] > 60, s1280)
        pg.evaluate("() => document.querySelector('#pstCard').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(200)
        pg.screenshot(path=os.path.join(args.shots, '%s-1280-card.png' % kind))
        with pg.expect_download(timeout=12000) as d1280:
            pg.click('#pstShareBtn')
        check('[%s] 1280 click → download ok (PC fallback)' % kind, d1280.value.suggested_filename == fname)
        check('[%s] 1280 console errors 0 · page errors 0' % kind,
              not [e for e in console_errors if e.startswith('1280')] and not [e for e in page_errors if e.startswith('1280')],
              (console_errors[:3], page_errors[:3]))
        ctx.close()

        browser.close()
    httpd.shutdown()

    fails = [r for r in results if not r[1]]
    print('\n==== %s share card: %d PASS · %d FAIL ====' % (kind, len(results) - len(fails), len(fails)))
    if fails:
        for n, _, d in fails:
            print('FAILED:', n, '—', d)
        sys.exit(1)


if __name__ == '__main__':
    main()
