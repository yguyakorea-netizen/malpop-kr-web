#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ kr.malpop.com — Backblaze B2 PRO MP3 3차 (+2,000 → 3,500) QA

  A. static: tts.js MALPOP_AUDIO_B2_MAP 3,500 keys (sit 2,000 + pat 1,500) / MALPOP_AUDIO_MAP 3,682
     audio/b2_map.json 3,500 (wave1 500 + wave2 1,000 + wave3 2,000) / index.html tts.js?v=20261230b2pro3500
     wave-3 clips (work-kr-b2-wave3-2000/clips.json) 2,000 unique keys+ids, disjoint from wave 1 (500) +
     wave 2 (1,000) + local 182
     legacy local MP3 612 sha256 unchanged (work-kr-b2-wave3-2000/legacy_sha256_before.txt) · privacy.html ·
     vipPass · 무료 0 · no MP3 added to the repo (audio/b2/ absent)
  B. Backblaze B2 via S3 ListObjectsV2 (Class C only — no per-file HEAD loop):
     prefix kr/audio/b2/ = exactly 3,500 objects · every wave-1/2/3 id exists · size == local out mp3
     (skip with --skip-b2)
  C. Playwright LOCAL (B2 audio bytes served from work out/ via route fulfil — zero B2 downloads):
     guest locked · VIP: wave-1 anchor still B2 · wave-2 anchor still B2 · wave-3 situation sit-en-0105
     plays (1.0x) and 🐢 0.75x · sit-ja-0103 plays · wave-3 pattern pat-en-029 (card index 28) plays
     example 1 → example 2 from B2 · desktop 1280 pat-ja-029-ex1 · local layer first · console 0 · overflow 0
  D. --live: against https://kr.malpop.com/ — new tts.js loaded (v=20261230b2pro3500) · b2Map 3,500 ·
     real <audio> playback of sit-en-0105 (situation) + pat-en-029-ex1 (pattern) · 0 console errors
  E. --head-sample N (with --live): N real B2 Range GETs (default 3) → 200/206 + audio/mpeg + CORS

usage: python3 qa/verify_b2pro3500.py [--live] [--skip-b2] [--head-sample 3] [--out FILE] [--shots DIR]
"""
import hashlib, json, os, re, socket, subprocess, sys, time

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ROOT = '/workspace'
WORK = os.path.join(ROOT, 'work-kr-b2-wave3-2000')
WORK2 = os.path.join(ROOT, 'work-kr-b2-1000')
WORK1 = os.path.join(ROOT, 'work-kr-b2-500')
LIVE = '--live' in sys.argv
SKIP_B2 = '--skip-b2' in sys.argv
SHOTS = os.path.join(WORK, 'qa_shots_live' if LIVE else 'qa_shots_local')
OUT = os.path.join(WORK, 'qa_live_result.json' if LIVE else 'qa_local_result.json')
HEAD_SAMPLE = 3
for i, a in enumerate(sys.argv):
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--head-sample' and i + 1 < len(sys.argv): HEAD_SAMPLE = int(sys.argv[i + 1])

VER = 'tts.js?v=20261230b2pro3500'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/'
C3 = json.load(open(os.path.join(WORK, 'clips.json'), encoding='utf-8'))['clips']       # wave 3 · 2,000
C2 = json.load(open(os.path.join(WORK2, 'clips.json'), encoding='utf-8'))['clips']      # wave 2 · 1,000
C1 = json.load(open(os.path.join(WORK1, 'clips.json'), encoding='utf-8'))['clips']      # wave 1 · 500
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
    for w in (WORK, WORK2, WORK1):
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
    ids3 = set(c['file_id'] for c in C3)
    keys3 = set(c['key'] for c in C3)
    ids2 = set(c['file_id'] for c in C2)
    keys2 = set(c['key'] for c in C2)
    ids1 = set(c['file_id'] for c in C1)
    keys1 = set(c['key'] for c in C1)
    check('static.wave3.clips.2000', len(C3) == 2000 and len(ids3) == 2000 and len(keys3) == 2000,
          (len(C3), len(ids3), len(keys3)))
    check('static.wave3.disjoint.wave1.wave2', not (ids3 & ids1) and not (keys3 & keys1)
          and not (ids3 & ids2) and not (keys3 & keys2))
    check('static.b2map.json.3500', b2map['count'] == 3500 and len(b2map['map']) == 3500
          and set(b2map['map'].values()) == ids1 | ids2 | ids3,
          (b2map['count'], len(b2map['map'])))
    check('static.b2map.waves', b2map.get('waves', {}).get('wave1', {}).get('count') == 500
          and b2map.get('waves', {}).get('wave2', {}).get('count') == 1000
          and b2map.get('waves', {}).get('wave3', {}).get('count') == 2000, b2map.get('waves', {}).keys())
    check('static.b2map.url.prefix', b2map['url'] == B2_BASE + 'audio/b2/<id>.mp3', b2map['url'])
    check('static.tts.b2_markers', all(k in tts for k in ['MALPOP_AUDIO_B2_BASE', 'MALPOP_AUDIO_B2_DIR', 'MALPOP_AUDIO_B2_MAP',
                                                          "'" + B2_BASE + "'", "audio/b2/"]))
    n_sit = len(re.findall(r'^\s+"(?:en-US|zh-CN|ja-JP|es-ES|vi-VN|th-TH|fr-FR|de-DE|id-ID|pt-BR)\|[^"]+": "sit-[a-z]{2}-\d{4}",?$', tts, re.M))
    n_pat = len(re.findall(r'^\s+"(?:en-US|zh-CN|ja-JP|es-ES|vi-VN|th-TH|fr-FR|de-DE|id-ID|pt-BR)\|[^"]+": "pat-[a-z]{2}-\d{3}-ex[12]",?$', tts, re.M))
    check('static.tts.inline_keys.3500', n_sit == 2000 and n_pat == 1500, (n_sit, n_pat))
    check('static.tts.v1.9.header', 'v1.9 web' in tts and 'B2 PRO 3,500 MP3' in tts)
    check('static.index.cachebust', VER in idx)
    check('static.no_mp3_in_repo_b2', not os.path.exists(os.path.join(REPO, 'audio/b2')))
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
            check('b2.list.objects.3500', len(objs) == 3500, len(objs))
            bad_sz = []
            for c in C3:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C2:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK2, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            for c in C1:
                if objs.get(c['b2_key']) != os.path.getsize(os.path.join(WORK1, 'out', c['file_id'] + '.mp3')):
                    bad_sz.append(c['file_id'])
            check('b2.list.sizes.match.3500', not bad_sz, bad_sz[:10])
            total = sum(objs.values())
            check('b2.list.bytes.36693456', total == 36693456, total)
        except Exception as e:  # noqa
            check('b2.list.error', False, repr(e)[:200])

    base = 'https://kr.malpop.com/'
    proc = None
    if not LIVE:
        port = 8832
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
            for _ in range(12):
                if pg.locator('#packScroll .line-card[data-i="%d"]' % i).count():
                    return True
                if not pg.locator('#packScroll .more-btn').count():
                    return False
                pg.locator('#packScroll .more-btn').click()
                pg.wait_for_timeout(350)
            return pg.locator('#packScroll .line-card[data-i="%d"]' % i).count() > 0

        def ensure_pat_card(pg, i):
            for _ in range(12):
                if pg.locator('#patScroll .line-card[data-i="%d"]' % i).count():
                    return True
                if not pg.locator('#patScroll .more-btn').count():
                    return False
                pg.locator('#patScroll .more-btn').click()
                pg.wait_for_timeout(350)
            return pg.locator('#patScroll .line-card[data-i="%d"]' % i).count() > 0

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
                pg.locator('#patLangTabs .ctab[data-lang="%s"]' % lang).click()
                pg.wait_for_timeout(500)

        if not LIVE:
            # ── C1) guest · English situation screen ────────────────────────
            ctx, pg = new_page({'width': 390, 'height': 844})
            open_pack(pg, 'en')
            check('c.guest.pro_locked', pg.evaluate("() => window.APP_IS_PRO !== true"))
            check('c.guest.locked_cards', pg.locator('#packScroll .line-card.locked').count() > 0)
            check('c.guest.no_무료', '무료' not in pg.locator('#viewPack').inner_text())
            ctx.close()

            # ── C2) VIP · wave-3 situation (en 105 / ja 103) + slow 0.75x ──
            vctx, vpg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_pack(vpg, 'en')
            check('c.vip.pro_state', vpg.evaluate('() => window.APP_IS_PRO === true'))
            check('c.vip.locked=0', vpg.locator('#packScroll .line-card.locked').count() == 0)
            en105 = [c for c in C3 if c['file_id'] == 'sit-en-0105'][0]
            en54 = [c for c in C2 if c['file_id'] == 'sit-en-0054'][0]
            en3 = [c for c in C1 if c['file_id'] == 'sit-en-0003'][0]
            check('c.map.wave3.sit-en-0105=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en105['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave2.sit-en-0054=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en54['text'], ensure_ascii=False)) == 'b2')
            check('c.map.wave1.sit-en-0003=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps(en3['text'], ensure_ascii=False)) == 'b2')
            check('c.map.local.sample-first', vpg.evaluate("() => MalPopTTS.source('en-US', 'Hi there! Where to?')") == 'local')
            check('c.map.wave3.pattern=b2', vpg.evaluate("() => MalPopTTS.source('en-US', %s)" % json.dumps('Can I pay by card?', ensure_ascii=False)) == 'b2')
            ensure_card(vpg, 105)
            c1 = play(vpg, '#packScroll .line-card[data-i="105"] .act.listen')
            check('c.play.en.sit-en-0105.b2.1.0x', c1 and c1['src'].endswith('/kr/audio/b2/sit-en-0105.mp3') and abs(c1['rate'] - 1.0) < 1e-6, c1)
            vpg.wait_for_timeout(250)
            vpg.locator('#packScroll .line-card[data-i="105"] .act.slow').click()
            vpg.wait_for_timeout(200)
            c2 = play(vpg, '#packScroll .line-card[data-i="105"] .act.listen')
            check('c.play.en.sit-en-0105.b2.0.75x', c2 and c2['src'].endswith('/kr/audio/b2/sit-en-0105.mp3') and abs(c2['rate'] - 0.75) < 1e-6, c2)
            vpg.wait_for_timeout(150)
            vpg.locator('#packScroll .line-card[data-i="105"] .act.slow').click()
            vpg.wait_for_timeout(150)
            vpg.locator('#ctabs .ctab[data-lang="ja"]').click()
            vpg.wait_for_timeout(500)
            ensure_card(vpg, 103)
            c3 = play(vpg, '#packScroll .line-card[data-i="103"] .act.listen')
            check('c.play.ja.sit-ja-0103.b2', c3 and c3['src'].endswith('/kr/audio/b2/sit-ja-0103.mp3'), c3)
            vpg.wait_for_timeout(150)
            ov = vpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('c.overflow.390=0', ov['sw'] <= ov['iw'], ov)
            vpg.screenshot(path=os.path.join(SHOTS, 'm-01-sit-wave3.png'))
            vctx.close()

            # ── C3) VIP · wave-3 pattern example (en #29 → pat-en-029-ex1) ──
            pctx, ppg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(ppg, 'en')
            ensure_pat_card(ppg, 28)
            check('c.pat.card28_visible', ppg.locator('#patScroll .line-card[data-i="28"]').count() > 0)
            check('c.pat.card28_not_locked', ppg.locator('#patScroll .line-card[data-i="28"].locked').count() == 0)
            p1 = play(ppg, '#patScroll .line-card[data-i="28"] .pat-listen')
            check('c.play.pat-en-029-ex1.b2', p1 and p1['src'].endswith('/kr/audio/b2/pat-en-029-ex1.mp3'), p1)
            ppg.wait_for_timeout(150)
            # wait for the second example to be played after the first finishes (3 s max)
            p2 = None
            for _ in range(40):
                ppg.wait_for_timeout(150)
                calls = ppg.evaluate("() => window.__audioPlayCalls")
                if calls and calls[-1]['src'].endswith('/kr/audio/b2/pat-en-029-ex2.mp3'):
                    p2 = calls[-1]; break
            check('c.play.pat-en-029-ex2.b2', p2 and p2['src'].endswith('/kr/audio/b2/pat-en-029-ex2.mp3'), p2)
            ppg.screenshot(path=os.path.join(SHOTS, 'm-02-pat-wave3.png'))
            pctx.close()

            # ── C4) desktop 1280 ────────────────────────────────────────────
            dctx, dpg = new_page({'width': 1280, 'height': 900}, mobile=False,
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(dpg, 'ja')
            ensure_pat_card(dpg, 28)
            d1 = play(dpg, '#patScroll .line-card[data-i="28"] .pat-listen')
            check('d.play.ja.pat-ja-029-ex1.b2', d1 and d1['src'].endswith('/kr/audio/b2/pat-ja-029-ex1.mp3'), d1)
            ovd = dpg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            check('d.overflow.1280=0', ovd['sw'] <= ovd['iw'], ovd)
            dpg.screenshot(path=os.path.join(SHOTS, 'd-01-pat-wave3.png'))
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
                pro: window.APP_IS_PRO === true })""")
            result['live_facts'] = facts
            check('d.live.script', facts['scripts'] == [VER], facts['scripts'])
            check('d.live.b2map.3500', facts['b2'] == 3500 and facts['total'] == 3682, (facts['b2'], facts['total']))
            ensure_card(vpg, 105)
            l1 = play(vpg, '#packScroll .line-card[data-i="105"] .act.listen', wait_n=80)
            check('d.live.play.sit-en-0105.b2', l1 and l1['src'].endswith('/kr/audio/b2/sit-en-0105.mp3'), l1)
            vpg.wait_for_timeout(600)
            vctx.close()

            pctx, ppg = new_page({'width': 390, 'height': 844},
                                 init="try { localStorage.setItem('malpop_kr_vip_v1', '1'); } catch (e) {}")
            open_patterns(ppg, 'en')
            ensure_pat_card(ppg, 28)
            l2 = play(ppg, '#patScroll .line-card[data-i="28"] .pat-listen', wait_n=80)
            check('d.live.play.pat-en-029-ex1.b2', l2 and l2['src'].endswith('/kr/audio/b2/pat-en-029-ex1.mp3'), l2)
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
        head = [c for c in C3 if c['file_id'] in ('sit-zh-0103', 'pat-de-029-ex1')] + [c for c in C2 if c['file_id'] == 'sit-en-0054'] + [c for c in C1 if c['file_id'] == 'sit-en-0003']
        sample = head[:HEAD_SAMPLE]
        bad, rows = [], []
        for c in sample:
            try:
                req = urllib.request.Request(c['url'], headers={'Range': 'bytes=0-1023', 'Origin': 'https://kr.malpop.com'})
                with urllib.request.urlopen(req, timeout=20) as r:
                    ct = r.headers.get('Content-Type', ''); acao = r.headers.get('Access-Control-Allow-Origin')
                    rows.append({'id': c['file_id'], 'status': r.status, 'ct': ct, 'acao': acao,
                                 'clen': r.headers.get('Content-Range') or r.headers.get('Content-Length')})
                    if r.status not in (200, 206) or not ct.startswith('audio/mpeg') or 'kr.malpop.com' not in (acao or ''):
                        bad.append((c['file_id'], r.status, ct, acao))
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
