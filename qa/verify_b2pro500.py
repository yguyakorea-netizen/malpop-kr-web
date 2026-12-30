#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ kr.malpop.com — Backblaze B2 PRO MP3 +500 QA (LOCAL by default, --live against kr.malpop.com)

Checks
  A. static: tts.js B2 map 500 keys / MALPOP_AUDIO_MAP 682 / audio/b2_map.json 500 / index.html cache-bust
     every B2 key resolves to https://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/<id>.mp3
     local layers untouched (audio/sample 150 · assets/audio/free 32 hashes in work-kr-b2-500/legacy_sha256_before.txt)
  B. 상황(situation) screen, English: PRO card #04 (sit-en-0003) plays the B2 stream (1.0x), 🐢 0.75x rate,
     local card keeps audio/sample, sticky Pro gating for guests
  C. VIP (Pro) context: B2 card unlocked and playing, another language (ja) B2 card playing
  D. console/pageerrors 0, horizontal overflow 0 (390 / 1280)
  E. LIVE only: real HTTP 200 + audio/mpeg for a few B2 URLs (spends Class B — run only when the download cap allows)

B2 audio bytes are served from the work folder in LOCAL mode (route fulfil) so the QA itself never
downloads from Backblaze.

usage: python3 qa/verify_b2pro500.py [--live] [--shots DIR] [--out FILE] [--head-sample 3]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-b2-500')
LIVE = '--live' in sys.argv
SHOTS = os.path.join(WORK, 'qa_shots_live' if LIVE else 'qa_shots_local')
OUT = os.path.join(WORK, 'qa_live_result.json' if LIVE else 'qa_local_result.json')
HEAD_SAMPLE = 3
for i, a in enumerate(sys.argv):
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--head-sample' and i + 1 < len(sys.argv): HEAD_SAMPLE = int(sys.argv[i + 1])

B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
CLIPS = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']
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
    ids = set(c['file_id'] for c in CLIPS)
    check('static.clips.500', len(CLIPS) == 500 and len(ids) == 500)
    check('static.b2map.json.500', b2map['count'] == 500 and len(b2map['map']) == 500 and set(b2map['map'].values()) == ids,
          (b2map['count'], len(b2map['map'])))
    check('static.b2map.url.prefix', b2map['url'] == B2_BASE + 'audio/b2/<id>.mp3', b2map['url'])
    check('static.tts.b2_markers', all(k in tts for k in ['MALPOP_AUDIO_B2_BASE', 'MALPOP_AUDIO_B2_DIR', 'MALPOP_AUDIO_B2_MAP',
                                                          "'" + B2_BASE + "'", "audio/b2/"]))
    n_inline = len(re.findall(r'"(?:en-US|zh-CN|ja-JP|es-ES|vi-VN|th-TH|fr-FR|de-DE|id-ID|pt-BR)\|[^"]+": "sit-', tts))
    check('static.tts.inline_keys.500', n_inline == 500, n_inline)
    check('static.index.cachebust', 'tts.js?v=20261230b2pro500' in idx)
    check('static.no_mp3_in_repo_b2', not os.path.exists(os.path.join(REPO, 'audio/b2')))
    # legacy local MP3 unchanged (hash manifest taken before this batch)
    man = os.path.join(WORK, 'legacy_sha256_before.txt')
    bad_hash = []
    if os.path.exists(man):
        for line in open(man, encoding='utf-8'):
            h, rel = line.strip().split(None, 1)
            p = os.path.join(REPO, rel)
            if not os.path.exists(p) or gh(p) != h:
                bad_hash.append(rel)
    check('static.legacy_local_mp3.582.same', os.path.exists(man) and not bad_hash, bad_hash[:5])
    check('static.privacy.html', os.path.exists(os.path.join(REPO, 'privacy.html')))
    check('static.vipPass', 'id="vipPass"' in idx)
    check('static.index.no_무료', '무료' not in idx)

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8831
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
                # never touch the real bucket from the QA: serve the local mp3 bytes for every B2 URL
                pg.route('**://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/*.mp3',
                         lambda route: route.fulfill(path=os.path.join(WORK, 'out', route.request.url.rsplit('/', 1)[-1]),
                                                     content_type='audio/mpeg'))
            return ctx, pg

        def open_pack(pg, lang):
            pg.goto(base, wait_until='load')
            pg.wait_for_timeout(700)
            pg.evaluate("() => window.__malpop.openPack()")
            pg.wait_for_timeout(700)
            pg.locator('#ctabs .ctab[data-lang="%s"]' % lang).click()
            pg.wait_for_timeout(500)

        def ensure_card(pg, i):
            """render more pages until the card with data-i exists"""
            for _ in range(8):
                if pg.locator('#packScroll .line-card[data-i="%d"]' % i).count():
                    return True
                if not pg.locator('#packScroll .more-btn').count():
                    return False
                pg.locator('#packScroll .more-btn').click()
                pg.wait_for_timeout(350)
            return pg.locator('#packScroll .line-card[data-i="%d"]' % i).count() > 0

        def play(pg, sel):
            n0 = pg.evaluate("() => window.__audioPlayCalls.length")
            pg.locator(sel).click()
            for _ in range(40):
                pg.wait_for_timeout(150)
                calls = pg.evaluate("() => window.__audioPlayCalls.slice(%d)" % n0)
                if calls:
                    return calls[-1]
            return None

        # ── B) guest · English situation screen ────────────────────────────
        ctx, pg = new_page({'width': 390, 'height': 844})
        open_pack(pg, 'en')
        check('b.pro.guest_locked', pg.evaluate("() => window.APP_IS_PRO !== true"))
        check('b.screen.cards', pg.locator('#packScroll .line-card').count() > 0, pg.locator('#packScroll .line-card').count())
        check('b.screen.locked_cards', pg.locator('#packScroll .line-card.locked').count() > 0)
        check('b.screen.no_무료', '무료' not in pg.locator('#viewPack').inner_text())
        # first free card (local/없음) and first PRO card exist in DOM order
        free_txt = pg.evaluate("() => { const c = document.querySelector('#packScroll .line-card:not(.locked)'); return c ? c.querySelector('.lc-en, .lc-zh, .lc-jp') .textContent : ''; }")
        ctx.close()

        # ── C) VIP · B2 playback (en #04 / ja #04 / slow) ──────────────────
        vctx, vpg = new_page({'width': 390, 'height': 844},
                             init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
        open_pack(vpg, 'en')
        check('c.pro.state', vpg.evaluate('() => window.APP_IS_PRO === true'))
        check('c.pro.locked=0', vpg.locator('#packScroll .line-card.locked').count() == 0)
        src_en = vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(CLIPS[0]['text'], ensure_ascii=False))
        check('c.map.en.sit-en-0003=b2', src_en == 'b2', src_en)
        ensure_card(vpg, 3)
        c1 = play(vpg, '#packScroll .line-card[data-i="3"] .act.listen')
        check('c.play.en.sit-en-0003.b2.1.0x',
              c1 and c1['src'].endswith('/kr/audio/b2/sit-en-0003.mp3') and abs(c1['rate'] - 1.0) < 1e-6, c1)
        vpg.wait_for_timeout(300)
        # slow toggle → 0.75x via MalPopTTS (same B2 clip)
        ensure_card(vpg, 4)
        vpg.locator('#packScroll .line-card[data-i="4"] .act.slow').click()
        vpg.wait_for_timeout(200)
        c2 = play(vpg, '#packScroll .line-card[data-i="4"] .act.listen')
        check('c.play.en.sit-en-0004.b2.0.75x',
              c2 and c2['src'].endswith('/kr/audio/b2/sit-en-0004.mp3') and abs(c2['rate'] - 0.75) < 1e-6, c2)
        ensure_card(vpg, 4)
        vpg.locator('#packScroll .line-card[data-i="4"] .act.slow').click()
        vpg.wait_for_timeout(150)
        # another language (ja) → country voice ja-JP clip
        vpg.locator('#ctabs .ctab[data-lang="ja"]').click()
        vpg.wait_for_timeout(500)
        ja_idx = [c['idx'] for c in CLIPS if c['lang'] == 'ja'][0]
        src_ja = vpg.evaluate("() => MalPopTTS.source('ja-JP', %s)" % json.dumps([c for c in CLIPS if c['lang'] == 'ja'][0]['text'], ensure_ascii=False))
        check('c.map.ja=b2', src_ja == 'b2', src_ja)
        ensure_card(vpg, ja_idx)
        c3 = play(vpg, '#packScroll .line-card[data-i="%d"] .act.listen' % ja_idx)
        check('c.play.ja.sit-ja-0003.b2', c3 and c3['src'].endswith('/kr/audio/b2/sit-ja-0003.mp3'), c3)
        vpg.wait_for_timeout(200)
        # Thai / Chinese quick pass
        for lang, tts_l, fid in [('zh', 'zh-CN', 'sit-zh-0004'), ('th', 'th-TH', 'sit-th-0015'), ('vi', 'vi-VN', 'sit-vi-0004')]:
            vpg.locator('#ctabs .ctab[data-lang="%s"]' % lang).click()
            vpg.wait_for_timeout(400)
            idx = [c['idx'] for c in CLIPS if c['file_id'] == fid][0]
            ensure_card(vpg, idx)
            cc = play(vpg, '#packScroll .line-card[data-i="%d"] .act.listen' % idx)
            check('c.play.%s.%s.b2' % (lang, fid), cc and cc['src'].endswith('/kr/audio/b2/%s.mp3' % fid), cc)
            vpg.wait_for_timeout(150)
        # local layer untouched: a 맛보기 sample card still plays repo audio
        check('c.map.local.sample-first',
              vpg.evaluate("() => MalPopTTS.source('en-US', 'Hi there! Where to?')") == 'local')
        # overflow / errors
        ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
        check('c.overflow.390=0', ov['sw'] <= ov['iw'], ov)
        vpg.screenshot(path=os.path.join(SHOTS, 'm-01-b2-play.png'), full_page=False)
        vctx.close()

        # ── D) desktop 1280 ───────────────────────────────────────────────
        dctx, dpg = new_page({'width': 1280, 'height': 900}, mobile=False,
                             init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
        open_pack(dpg, 'en')
        ovd = dpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
        check('d.overflow.1280=0', ovd['sw'] <= ovd['iw'], ovd)
        ensure_card(dpg, 5)
        c4 = play(dpg, '#packScroll .line-card[data-i="5"] .act.listen')
        check('d.play.en.sit-en-0005.b2', c4 and c4['src'].endswith('/kr/audio/b2/sit-en-0005.mp3'), c4)
        dpg.screenshot(path=os.path.join(SHOTS, 'd-01-b2-play.png'))
        dctx.close()

        check('z.console.errors=0', len(result['console']) == 0, result['console'][:3])
        check('z.pageerrors=0', len(result['pageerrors']) == 0, result['pageerrors'][:3])
        browser.close()

    if proc: proc.terminate()

    # ── E) LIVE only: a few real B2 GETs (Class B) ───────────────────────
    if LIVE and HEAD_SAMPLE > 0:
        import urllib.request
        sample = CLIPS[:: max(1, len(CLIPS) // HEAD_SAMPLE)][:HEAD_SAMPLE]
        bad = []
        for c in sample:
            try:
                req = urllib.request.Request(c['url'], headers={'Range': 'bytes=0-1023', 'Origin': 'https://kr.malpop.com'})
                with urllib.request.urlopen(req, timeout=20) as r:
                    if r.status not in (200, 206) or not r.headers.get('Content-Type', '').startswith('audio/mpeg'):
                        bad.append((c['file_id'], r.status, r.headers.get('Content-Type')))
                    acao = r.headers.get('Access-Control-Allow-Origin')
                    if 'kr.malpop.com' not in (acao or ''):
                        bad.append((c['file_id'], 'cors', acao))
            except Exception as e:  # noqa
                bad.append((c['file_id'], 'ERR', str(e)[:100]))
            time.sleep(0.2)
        check('e.live.b2_sample.%d' % len(sample), not bad, bad)

    passed = sum(1 for k in result['order'] if result['checks'][k]['ok'])
    result['passed'], result['total'] = passed, len(result['order'])
    json.dump(result, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n%d/%d PASS -> %s' % (passed, len(result['order']), OUT))
    if result['failed']:
        print('FAILED:', result['failed'])


if __name__ == '__main__':
    main()
