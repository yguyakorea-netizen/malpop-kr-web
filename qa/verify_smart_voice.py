#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop KR (kr.malpop.com) — Smart voice QA (Playwright local + --live).

Checks tts.js pickVoice scoring + once-per-session no-voice notice (MP3 maps untouched):
  A. quality mix       — eSpeak / plain / Google / Microsoft Natural (fr-FR) → Natural picked, engine 'web'
  B. 11-locale matrix  — en-US · zh-CN · ja-JP · es-ES · vi-VN · th-TH · fr-FR · de-DE · id-ID · pt-BR · ko-KR:
                         exact locale matched for every learning language, Google beats eSpeak
  B3. Natural matrix   — Microsoft * Online (Natural) beats Google for all 11 locales
  C. prefix fallback   — de-CH → de-DE · es-419 → es-ES
  D. empty voices []   — speak() resolves reason 'no-voice'; notifyFailure shows toast once per session; 2nd quiet
  E. wrong language    — only en-US voices, speak ko-KR → toast once (notifyNoVoice), utterance voice = null
  F. voiceschanged     — voices arrive later → next speak picks smart voice
  G. normal load       — no console/page errors, 24,000 meta intact, MP3 maps intact (150 sample + 32 free), MP3 engine plays
  --live : same D/E against https://kr.malpop.com/ + tts.js ??voiceQuality proof + screenshot
"""
import argparse, functools, http.server, json, os, re, socketserver, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SITE = 'kr'
LIVE = 'https://kr.malpop.com/'
HERO_TOTAL = '24,000'
NO_VOICE_MSG = '음성이 없어요'
LIVE_SHOT = '/workspace/downloads/malpop-smart-voice-kr-live-2026-12-30.png'
LOCALES = ['en-US', 'zh-CN', 'ja-JP', 'es-ES', 'vi-VN', 'th-TH', 'fr-FR', 'de-DE', 'id-ID', 'pt-BR', 'ko-KR']
TEST_TEXT = '테스트용 문장입니다'
MP3_TEXT = 'Hi there! Welcome to Sunny Café What can I get for you today?'

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:300]) if detail != '' else ''))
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


FAKE_TTS = r'''
(() => {
  if (window.__FAKE_TTS_INSTALLED) return;
  window.__FAKE_TTS_INSTALLED = true;
  window.__ttsLog = [];
  window.__toastLog = [];
  if (!window.__FAKE_TTS_CFG) window.__FAKE_TTS_CFG = { voices: [] };
  const listeners = { voiceschanged: [] };
  function FakeUtterance(text) { this.text = text; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null; }
  const fake = {
    speaking: false, pending: false, paused: false,
    getVoices: function () { return (window.__FAKE_TTS_CFG.voices || []).slice(); },
    speak: function (u) {
      window.__ttsLog.push({ text: String(u.text), lang: u.lang, voice: u.voice ? u.voice.name : null, voiceLang: u.voice ? u.voice.lang : null });
      setTimeout(function () { try { if (typeof u.onend === 'function') u.onend({}); } catch (e) {} }, 20);
    },
    cancel: function () {}, pause: function () {}, resume: function () {},
    addEventListener: function (t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    removeEventListener: function (t, fn) { var a = listeners[t] || []; var i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); }
  };
  window.__setVoices = function (vs) {
    window.__FAKE_TTS_CFG.voices = vs;
    (listeners.voiceschanged || []).forEach(function (fn) { try { fn(); } catch (e) {} });
  };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: function () { return fake; } });
  window.SpeechSynthesisUtterance = FakeUtterance;
  window.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('toast');
    if (!el) return;
    var last = null;
    function snap() {
      if (el.classList.contains('show')) {
        var t = el.textContent || '';
        if (t !== last) { last = t; window.__toastLog.push(t); }
      } else { last = null; }
    }
    new MutationObserver(snap).observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
  });
})();
'''


def ctx_with_fake(b, voices, viewport=(390, 844)):
    ctx = b.new_context(viewport={'width': viewport[0], 'height': viewport[1]})
    ctx.add_init_script("window.__FAKE_TTS_CFG = " + json.dumps({'voices': voices}) + ";")
    ctx.add_init_script(FAKE_TTS)
    pg = ctx.new_page()
    cerr, perr = [], []
    pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: perr.append(str(e)))
    return ctx, pg, cerr, perr


SPEAK_JS = """(args) => window.MalPopTTS.speak(args).then(function (res) {
  if (res && !res.ok && !res.interrupted) window.MalPopTTS.notifyFailure(res);
  return res || null;
})"""


def speak(pg, lang, text=TEST_TEXT):
    return pg.evaluate(SPEAK_JS, {'text': text, 'lang': lang, 'rate': 1.0})


def run(live=False, report_name='report-smart-voice.txt'):
    os.makedirs(OUTDIR, exist_ok=True)
    os.makedirs('/workspace/downloads', exist_ok=True)
    sync_playwright = load_playwright()
    srv = None
    if live:
        base = LIVE + '?v=20261230v2'
    else:
        srv, port = start_server()
        base = 'http://127.0.0.1:%d/index.html' % port
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])

            # ── A. quality mix (fr-FR) ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [
                {'name': 'eSpeak NG 1.51 fr', 'lang': 'fr-FR', 'localService': True, 'default': True},
                {'name': 'Microsoft Paul - French (France)', 'lang': 'fr-FR', 'localService': True},
                {'name': 'Google français', 'lang': 'fr-FR', 'localService': False},
                {'name': 'Microsoft Denise Online (Natural) - French (France)', 'lang': 'fr-FR', 'localService': False},
                {'name': 'Samantha', 'lang': 'en-US', 'localService': True},
            ])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            res = speak(pg, 'fr-FR')
            log = pg.evaluate('() => window.__ttsLog')
            exp = 'Microsoft Denise Online (Natural) - French (France)'
            check('A1 quality mix → Natural Online fr-FR picked', bool(log) and log[-1]['voice'] == exp, log[-1] if log else None)
            check('A2 speak result web engine ok', bool(res) and res.get('ok') is True and res.get('engine') == 'web', res)
            check('A3 no toast when a voice exists', pg.evaluate('() => window.__toastLog.length') == 0, pg.evaluate('() => window.__toastLog'))
            check('A4 console/page errors 0', not cerr and not perr, (cerr[:2], perr[:2]))
            ctx.close()

            # ── B. 11-locale matrix: Google beats eSpeak, exact locale for every learning language ──
            voices = []
            for i, loc in enumerate(LOCALES):
                voices.append({'name': 'eSpeak NG ' + loc, 'lang': loc, 'localService': True, 'default': i == 0})
                voices.append({'name': 'Google ' + loc, 'lang': loc, 'localService': False})
            ctx, pg, cerr, perr = ctx_with_fake(b, voices)
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            gotB = pg.evaluate("(L) => L.map(function (l) { var v = window.MalPopTTS.pickVoiceFor(l); return { lang: l, name: v ? v.name : null, vlang: v ? v.lang : null }; })", LOCALES)
            okB = all(g['name'] == 'Google ' + g['lang'] and g['vlang'] == g['lang'] for g in gotB)
            check('B1 11 locales: exact locale + Google beats eSpeak', okB, [g for g in gotB if g['name'] != 'Google ' + g['lang']])
            # B2 Natural beats Google everywhere
            voices2 = []
            for i, loc in enumerate(LOCALES):
                voices2.append({'name': 'Google ' + loc, 'lang': loc, 'localService': False})
                voices2.append({'name': 'Microsoft X Online (Natural) - ' + loc, 'lang': loc, 'localService': False})
            pg.evaluate("(vs) => window.__setVoices(vs)", voices2)
            gotB2 = pg.evaluate("(L) => L.map(function (l) { var v = window.MalPopTTS.pickVoiceFor(l); return { lang: l, name: v ? v.name : null, vlang: v ? v.lang : null }; })", LOCALES)
            okB2 = all(g['name'] == 'Microsoft X Online (Natural) - ' + g['lang'] for g in gotB2)
            check('B2 11 locales: Natural beats Google', okB2, [g for g in gotB2 if g['name'] != 'Microsoft X Online (Natural) - ' + g['lang']])
            check('B3 console/page errors 0', not cerr and not perr, (cerr[:2], perr[:2]))
            ctx.close()

            # ── C. same-language prefix fallback (de-CH → de-DE · es-419 → es-ES) ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [
                {'name': 'Google Deutsch', 'lang': 'de-DE', 'localService': False},
                {'name': 'Google español', 'lang': 'es-ES', 'localService': False},
                {'name': 'Google español de Estados Unidos', 'lang': 'es-US', 'localService': False},
            ])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            gotC = pg.evaluate("() => ({ dech: (window.MalPopTTS.pickVoiceFor('de-CH') || {}).name || null, es419: (window.MalPopTTS.pickVoiceFor('es-419') || {}).name || null, ja: window.MalPopTTS.pickVoiceFor('ja-JP') || null })")
            check('C1 de-CH falls back to de-DE (same-language prefix)', gotC['dech'] == 'Google Deutsch', gotC['dech'])
            check('C2 es-419 falls back to es-ES (preferred region)', gotC['es419'] == 'Google español', gotC['es419'])
            check('C3 ja-JP with no ja voice → null (chosen = none)', gotC['ja'] is None, gotC['ja'])
            ctx.close()

            # ── D. empty voices [] → reason no-voice → toast once per session ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [])
            dialogs = []
            pg.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            res = speak(pg, 'ko-KR')
            tlogs = pg.evaluate('() => window.__toastLog')
            check('D1 empty voices → reason no-voice', bool(res) and res.get('reason') == 'no-voice' and res.get('ok') is not True, res)
            check('D2 no-voice toast shown once', len(tlogs) == 1 and NO_VOICE_MSG in tlogs[0], tlogs)
            check('D3 no alert() dialog', not dialogs, dialogs)
            pg.wait_for_timeout(2900)   # toast hides after 2600 ms
            speak(pg, 'ko-KR')
            tlogs2 = pg.evaluate('() => window.__toastLog')
            check('D4 2nd speak → no repeat toast (session once)', tlogs2 == tlogs and len(tlogs2) == 1, tlogs2)
            check('D5 console/page errors 0', not cerr and not perr, (cerr[:2], perr[:2]))
            ctx.close()

            # ── E. wrong language only (en-US) → speak ko-KR → toast once, utterance voice null ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [
                {'name': 'Google US English', 'lang': 'en-US', 'localService': False},
                {'name': 'Samantha', 'lang': 'en-US', 'localService': True},
            ])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            res = speak(pg, 'ko-KR')
            tlogs = pg.evaluate('() => window.__toastLog')
            log = pg.evaluate('() => window.__ttsLog')
            check('E1 only en-US voices → no-voice toast once', len(tlogs) == 1 and NO_VOICE_MSG in tlogs[0], tlogs)
            check('E2 wrong language → no mismatched voice attached (voice null)', bool(log) and log[-1]['voice'] is None, log[-1] if log else None)
            pg.wait_for_timeout(2900)
            speak(pg, 'ko-KR')
            check('E3 2nd speak → still only 1 toast', pg.evaluate('() => window.__toastLog') == tlogs, pg.evaluate('() => window.__toastLog'))
            ctx.close()

            # ── F. voices arrive after load → next speak picks smart voice ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            res = speak(pg, 'es-ES')
            check('F1 before voices: reason no-voice', bool(res) and res.get('reason') == 'no-voice', res)
            pg.evaluate("(vs) => window.__setVoices(vs)", [
                {'name': 'eSpeak NG es', 'lang': 'es-ES', 'localService': True},
                {'name': 'Google español', 'lang': 'es-ES', 'localService': False},
            ])
            pg.wait_for_timeout(150)
            res2 = speak(pg, 'es-ES')
            log = pg.evaluate('() => window.__ttsLog')
            check('F2 after voices arrive → smart voice picked', bool(log) and log[-1]['voice'] == 'Google español' and bool(res2) and res2.get('ok') is True, (log[-1] if log else None, res2))
            ctx.close()

            # ── G. normal load — no errors, meta intact, MP3 maps intact + MP3 engine plays ──
            ctx = b.new_context(viewport={'width': 390, 'height': 844})
            pg = ctx.new_page()
            cerr, perr = [], []
            pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: perr.append(str(e)))
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(1500)
            meta = pg.evaluate("() => Array.from(document.querySelectorAll('meta')).map(m => m.content || '').join(' ')")
            check('G1 %s meta intact' % HERO_TOTAL, HERO_TOTAL in meta, HERO_TOTAL in meta)
            maps = pg.evaluate("() => ({ sample: Object.keys(window.MalPopTTS.sampleMap || {}).length, free: Object.keys(window.MalPopTTS.audioMap || {}).length, hasMp3: window.MalPopTTS.hasAudio('en-US', " + json.dumps(MP3_TEXT) + "), url: window.MalPopTTS.audioUrl('en-US', " + json.dumps(MP3_TEXT) + ") })")
            b2n = pg.evaluate("() => Object.keys(window.MALPOP_AUDIO_B2_MAP || {}).length")
            check('G2 MP3 maps intact (150 sample + 32 free = 182 local, + B2 layer)', maps['sample'] == 150 and maps['free'] == 182 + b2n and b2n in (0, 17500),
                  (maps['sample'], maps['free'], b2n))
            check('G3 MP3 url resolves for free-sample text', bool(maps['hasMp3']) and 'audio/sample/' in (maps['url'] or ''), maps['url'])
            res3 = pg.evaluate("(t) => window.MalPopTTS.speak({ text: t, lang: 'en-US', rate: 1 })", MP3_TEXT)
            check('G4 MP3-first engine plays (engine = audio)', bool(res3) and res3.get('engine') == 'audio' and res3.get('ok') is True, res3)
            check('G5 normal load → console errors 0', not cerr, cerr[:3])
            check('G6 normal load → page errors 0', not perr, perr[:3])
            if live:
                pg.screenshot(path=LIVE_SHOT, full_page=False)
                check('G7 live evidence screenshot saved', os.path.exists(LIVE_SHOT), LIVE_SHOT)
            ctx.close()

            if live:
                c2 = b.new_context()
                p2 = c2.new_page()
                p2.goto(LIVE + 'tts.js?v=20261230v2', wait_until='load')
                txt = p2.evaluate('() => document.body.innerText')
                check('L1 live tts.js has smart voice picker', 'voiceQuality' in txt and 'pickVoice' in txt, len(txt))
                c2.close()

            b.close()
    finally:
        if srv:
            srv.shutdown()

    ok = sum(1 for _, o, _ in results if o)
    tot = len(results)
    head = 'MalPop %s · smart voice %s QA — %d/%d PASS · %s' % (SITE, 'LIVE' if live else 'LOCAL', ok, tot, time.strftime('%Y-%m-%d %H:%M:%S'))
    lines = [head, ''] + [('PASS ' if o else 'FAIL ') + n + ((' — ' + str(dt)[:300]) if dt != '' else '') for n, o, dt in results]
    open(os.path.join(OUTDIR, report_name), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n' + head)
    return ok == tot, ok, tot


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', action='store_true')
    ap.add_argument('--report', default=None)
    a = ap.parse_args()
    good, ok, n = run(live=a.live, report_name=a.report or ('report-smart-voice-live.txt' if a.live else 'report-smart-voice.txt'))
    sys.exit(0 if good else 1)
