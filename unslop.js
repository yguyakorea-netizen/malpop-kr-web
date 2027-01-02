/* ═════════════════════════════════════════════════════════════
   MalPop — unslop icon pass · 2027-01-02
   UI chrome emoji → 16–18px monochrome line SVG (currentColor, stroke 1.6)
   · home / header / banners / mode tabs / pills / cards / taboos / roleplay
   · content data (phrases, examples, flags) is never touched
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__malpopUnslop) return;
  window.__malpopUnslop = true;

  var P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    crown: '<path d="M3 8l4.5 4L12 6l4.5 6L21 8l-1.8 11H4.8L3 8Z"/>',
    plane: '<path d="M10.5 3.5a1.5 1.5 0 0 1 3 0v6l7.5 4.5v2l-7.5-2.3v4.3l2.3 1.8V21l-3.8-1.1-3.8 1.1v-1.2l2.3-1.8v-4.3L3 15.9v-2L10.5 9.5v-6Z"/>',
    heart: '<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 7.8 4 4 0 0 1 19 10.5C19 15.6 12 20 12 20Z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
    flame: '<path d="M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-2 1-3.5 2.5-5 .5 1.5 1.5 2 2.5 2 1.5-2 1-4 1-7Z"/>',
    sprout: '<path d="M12 21v-8"/><path d="M12 13c0-3-2-5-5-5 0 3 2 5 5 5Z"/><path d="M12 13c0-3 2-5 5-5 0 3-2 5-5 5Z"/>',
    gamepad: '<path d="M7 7h10a5 5 0 0 1 5 5v1a3.5 3.5 0 0 1-6.3 2.1L14.5 14h-5l-1.2 1.1A3.5 3.5 0 0 1 2 13v-1a5 5 0 0 1 5-5Z"/><path d="M8 10v3M6.5 11.5h3"/><circle cx="15.5" cy="10.8" r=".8" fill="currentColor" stroke="none"/><circle cx="17.6" cy="12.8" r=".8" fill="currentColor" stroke="none"/>',
    book: '<path d="M2 5h6.5A3.5 3.5 0 0 1 12 8.5V21a2.5 2.5 0 0 0-2.5-2.5H2V5Z"/><path d="M22 5h-6.5A3.5 3.5 0 0 0 12 8.5V21a2.5 2.5 0 0 1 2.5-2.5H22V5Z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    xcircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle cx="9" cy="9.5" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="9.5" r=".9" fill="currentColor" stroke="none"/>',
    masks: '<path d="M3 6c3 .9 6 .9 9 0v5.5a4.5 4.5 0 0 1-9 0V6Z"/><path d="M12 8c3 .9 6 .9 9 0v5.5a4.5 4.5 0 0 1-9 0V8Z"/><circle cx="6" cy="10" r=".8" fill="currentColor" stroke="none"/><circle cx="9" cy="10" r=".8" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r=".8" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r=".8" fill="currentColor" stroke="none"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    smartphone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    suitcase: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M8 8v12M16 8v12"/>',
    thermometer: '<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z"/><path d="M12 9v7"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    coffee: '<path d="M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M16 9h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M3 21h14"/>',
    bed: '<path d="M3 18V6"/><path d="M21 18v-4a3 3 0 0 0-3-3h-8v5"/><path d="M3 18h18"/><circle cx="7" cy="11.5" r="2"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    utensils: '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 10v11"/><path d="M16.5 3c-1.2 1.5-1.8 3-1.8 4.6 0 1.6.6 2.6 1.8 3.1V21"/>',
    car: '<path d="M5 16v-4l2-4h10l2 4v4"/><path d="M3 16h18"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
    hospital: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>',
    phone: '<path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5L16 13l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2Z"/>',
    play: '<path d="M8 5.5v13l11-6.5-11-6.5Z"/>',
    volume: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 9 4 6M21 9l-4 6"/>',
    slow: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    repeat: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M19 12a7 7 0 0 0-12-4.5L4 10"/><path d="M5 12a7 7 0 0 0 12 4.5L20 14"/>',
    shuffle: '<path d="M3 7h3l10 10h5"/><path d="M3 17h3l3-3"/><path d="m16 4 4 3-4 3"/><path d="m16 14 4 3-4 3"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4V3Z"/>',
    home: '<path d="M3 11 12 3l9 8"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
    layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    checkcircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16.2 9.5"/>',
    sparkle: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="M18.5 15.5v4M16.5 17.5h4"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.2h5.2c0-.9.4-1.7 1-2.2A6 6 0 0 0 12 3Z"/>',
    type: '<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
    building: '<path d="M4 21V6l6-3 6 3v15"/><path d="M16 10h4v11"/><path d="M2 21h20"/><path d="M8 9h.01M12 9h.01M8 13h.01M12 13h.01M8 17h.01M12 17h.01"/>',
    waves: '<path d="M2 9c2 0 2-1.5 4-1.5S8 9 10 9s2-1.5 4-1.5S16 9 18 9s2-1.5 4-1.5"/><path d="M2 15c2 0 2-1.5 4-1.5S8 15 10 15s2-1.5 4-1.5S16 15 18 15s2-1.5 4-1.5"/>',
    wheat: '<path d="M12 21v-9"/><path d="M12 12c-2 0-3.5-1.5-3.5-3.5C10.5 8.5 12 10 12 12Z"/><path d="M12 12c2 0 3.5-1.5 3.5-3.5C13.5 8.5 12 10 12 12Z"/><path d="M12 7c-1.5 0-2.5-1-2.5-2.5C11 4.5 12 5.5 12 7Z"/><path d="M12 7c1.5 0 2.5-1 2.5-2.5C13 4.5 12 5.5 12 7Z"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14H5Z"/><path d="M5 19c3-4 6-7 10-9"/>',
    citrus: '<circle cx="12" cy="13" r="7"/><path d="M12 6c0-2 1.5-3 3-3"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M11 12V4.5a1.5 1.5 0 0 1 3 0V12"/><path d="M14 12V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.6-2.2L3 15.5a1.5 1.5 0 0 1 2.3-1.9L8 16"/>',
    bowl: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M9 7c0-1 1-2 3-2s3 1 3 2"/><path d="M8 19h8"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
    headphone: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h4M7 14h10M15 9h2"/>',
    list: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="M9 11h6M9 15h6"/>',
    share: '<path d="M12 15V4"/><path d="m8 8 4-4 4 4"/><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>',
    ticket: '<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z"/><path d="M14 6v12"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    star: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3Z"/>',
    warning: '<path d="M12 4 2.5 20h19L12 4Z"/><path d="M12 10v4.5M12 17.5h.01"/>',
    chat: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H6a2 2 0 0 1-2-2V6Z"/>',
    arrowright: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    pause: '<path d="M8 5v14M16 5v14"/>'
  };

  /* emoji → [icon name, size] — UI chrome only (never content emoji) */
  var LEAF = {
    '\uD83D\uDD0D': ['search', 16], '\uD83D\uDD0E': ['search', 16],      /* 🔍 🔎 */
    '\uD83D\uDC51': ['crown', 18],                                        /* 👑 */
    '\u2708': ['plane', 16],                                              /* ✈ */
    '\uD83D\uDC95': ['heart', 16], '\uD83D\uDC98': ['heart', 18], '\u2764': ['heart', 16], '\uD83D\uDC96': ['heart', 16], /* 💕 💘 ❤ 💖 */
    '\uD83D\uDCBC': ['briefcase', 16],                                    /* 💼 */
    '\uD83D\uDD25': ['flame', 16],                                        /* 🔥 */
    '\uD83C\uDF31': ['sprout', 16],                                       /* 🌱 */
    '\uD83C\uDFAE': ['gamepad', 18],                                      /* 🎮 */
    '\uD83D\uDCDA': ['book', 18],                                         /* 📚 */
    '\uD83C\uDFB5': ['music', 18],                                        /* 🎵 */
    '\u274C': ['xcircle', 16],                                            /* ❌ */
    '\uD83D\uDE02': ['smile', 18],                                        /* 😂 */
    '\uD83E\uDD17': ['smile', 16],                                        /* 🤗 */
    '\uD83C\uDFAD': ['masks', 16],                                        /* 🎭 */
    '\uD83D\uDD17': ['link', 18],                                         /* 🔗 */
    '\uD83C\uDFAC': ['film', 18],                                         /* 🎬 */
    '\uD83D\uDCF1': ['smartphone', 18],                                   /* 📱 */
    '\uD83E\uDDF3': ['suitcase', 18],                                     /* 🧳 */
    '\uD83C\uDF21': ['thermometer', 16],                                  /* 🌡 */
    '\uD83D\uDEAB': ['ban', 16],                                          /* 🚫 */
    '\uD83D\uDC43': ['eye', 16],                                          /* 👃 */
    '\u2615': ['coffee', 18],                                             /* ☕ */
    '\uD83C\uDFE8': ['bed', 18],                                          /* 🏨 */
    '\uD83D\uDECD': ['bag', 18],                                          /* 🛍 */
    '\uD83C\uDF7D': ['utensils', 18],                                     /* 🍽 */
    '\uD83D\uDE95': ['car', 18],                                          /* 🚕 */
    '\uD83C\uDFE5': ['hospital', 18],                                     /* 🏥 */
    '\uD83D\uDCDE': ['phone', 18], '\u260E': ['phone', 16],               /* 📞 ☎ */
    '\uD83C\uDFAF': ['target', 16],                                       /* 🎯 */
    '\uD83D\uDDC2': ['layers', 18],                                       /* 🗂 */
    '\uD83D\uDD16': ['bookmark', 18],                                     /* 🔖 */
    '\uD83C\uDFE0': ['home', 18],                                         /* 🏠 */
    '\uD83D\uDD0A': ['volume', 16], '\uD83D\uDD14': ['volume', 16], '\uD83D\uDD08': ['volume', 16], /* 🔊 🔔 🔈 */
    '\uD83D\uDD07': ['mute', 16],                                         /* 🔇 */
    '\uD83D\uDC22': ['slow', 16],                                         /* 🐢 */
    '\u25B6': ['play', 16],                                               /* ▶ */
    '\uD83D\uDD01': ['repeat', 16],                                       /* 🔁 */
    '\uD83D\uDD04': ['refresh', 16],                                      /* 🔄 */
    '\uD83D\uDD12': ['lock', 16],                                         /* 🔒 */
    '\u2705': ['checkcircle', 16],                                        /* ✅ */
    '\u2713': ['check', 16], '\u2714': ['check', 16],                     /* ✓ ✔ */
    '\u2728': ['sparkle', 16],                                            /* ✨ */
    '\uD83D\uDCA1': ['bulb', 16],                                         /* 💡 */
    '\uD83D\uDD24': ['type', 16],                                         /* 🔤 */
    '\uD83C\uDFD9': ['building', 16],                                     /* 🏙 */
    '\uD83C\uDF0A': ['waves', 16],                                        /* 🌊 */
    '\uD83C\uDF3E': ['wheat', 16],                                        /* 🌾 */
    '\uD83C\uDF43': ['leaf', 16],                                         /* 🍃 */
    '\uD83C\uDF4A': ['citrus', 16],                                       /* 🍊 */
    '\uD83D\uDC4B': ['hand', 16],                                         /* 👋 */
    '\uD83C\uDF5C': ['bowl', 16],                                         /* 🍜 */
    '\uD83C\uDFA4': ['mic', 16], '\uD83C\uDF99': ['mic', 16],             /* 🎤 🎙 */
    '\uD83C\uDFA7': ['headphone', 16],                                    /* 🎧 */
    '\uD83D\uDDFA': ['map', 16],                                          /* 🗺 */
    '\uD83D\uDCCD': ['pin', 16],                                          /* 📍 */
    '\uD83D\uDCC7': ['card', 16],                                         /* 📇 */
    '\uD83D\uDCCB': ['list', 16],                                         /* 📋 */
    '\uD83D\uDCE4': ['share', 16],                                        /* 📤 */
    '\uD83C\uDF9F': ['ticket', 16],                                       /* 🎟 */
    '\u2B50': ['star', 16],                                               /* ⭐ */
    '\u26A0': ['warning', 16],                                            /* ⚠ */
    '\uD83D\uDD00': ['shuffle', 16],                                      /* 🔀 */
    '\uD83D\uDDD3': ['calendar', 16], '\uD83D\uDCC5': ['calendar', 16],   /* 🗓 📅 */
    '\uD83D\uDCAC': ['chat', 16], '\uD83D\uDDD3\uFE0F': ['chat', 16],     /* 💬 */
    '\uD83D\uDDE3': ['chat', 16],                                         /* 🗣 */
    '\uD83C\uDD98': ['warning', 16],                                      /* 🆘 */
    '\u23F1': ['clock', 16],                                              /* ⏱ */
    '\uD83D\uDD22': ['card', 16],                                        /* 🔢 */
    '\uD83E\uDDFE': ['ticket', 16],                                      /* 🧾 */
    '\uD83C\uDF89': ['sparkle', 16],                                     /* 🎉 */
    '\u2715': ['close', 16], '\u2716': ['close', 16],                   /* ✕ ✖ */
    '\u23F8': ['pause', 16], '\u23F8\uFE0F': ['pause', 16],             /* ⏸ */
    '\uD83D\uDE93': ['warning', 16],                                     /* 🚓 */
    '\uD83D\uDE91': ['hospital', 16],                                    /* 🚑 */
    '\uD83E\uDDED': ['map', 16],                                         /* 🧭 */
    '\u270B': ['hand', 16], '\uD83D\uDE4F': ['hand', 16], '\uD83D\uDE47': ['hand', 16], /* ✋ 🙏 🙇 */
    '\uD83D\uDC8C': ['chat', 16],                                        /* 💌 */
    '\uD83D\uDE87': ['car', 16], '\uD83D\uDE84': ['car', 16],          /* 🚇 🚄 */
    '\uD83C\uDFDD': ['map', 16],                                         /* 🏝 */
    '\uD83C\uDFEF': ['building', 16],                                    /* 🏯 */
    '\uD83D\uDC40': ['eye', 16]                                          /* 👀 */
  };

  /* strip FE0F so '✈️' and '✈' resolve to the same key */
  function base(ch) { return ch.replace(/\uFE0F/g, ''); }

  function svg(name, size, cls) {
    return '<svg class="ui-ico' + (size <= 16 ? ' ui-ico-sm' : '') + (cls ? ' ' + cls : '') +
      '" viewBox="0 0 24 24" width="' + size + '" height="' + size +
      '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (P[name] || '') + '</svg>';
  }

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var KEYS = Object.keys(LEAF).map(base).filter(function (v, i, a) { return a.indexOf(v) === i; })
    .sort(function (a, b) { return b.length - a.length; });
  var RE = new RegExp('(?:' + KEYS.map(escRe).join('|') + ')\\uFE0F?', 'g');

  /* pure-icon slots */
  var SLOTS = '.ni,.why-chip-ico,.why-play-ico,.qb-ico,.ico,.gs-emoji,.gs-fico,.gsearch-icon-btn span,.taboo-entry-ico,.speak-big,.tip-lock,.rp-badge-ico,.rp-pro-ico,.tb-pro-ico,.rp-ico,.rp-sheet-ico,.cat-ico,.emg-ico,.emg-call,.cmp-listen,.hg-bm-spk,.song-play-ico,.close,.gs-clear,.dr-search-clear,.tl-search-clear,.hf-ico';

  /* labels / buttons where a leading or inline emoji is an icon */
  var LABELS = '.why-chip,.why-play,.hx-streak,.mode-tab,.pill,.chip,.act,.tip-tag,.vibe,.more-btn,.list-meta,.free-chip,.pro-pill,.search-pill,.gsearch-btn,.chat-title b,.qb-txt b,.taboo-entry-txt b,.taboo-entry-badge,.taboo-hero-kicker,.taboo-hero-stats,.tb-hero-kicker,.tb-hero-stats,.tb-meta,.tb-tag,.tb-tier,.tb-play,.tb-pro-btn,.tb-pro-note,.tb-pro-note p,.pack-cta,.pack-cta h3,.pack-cta p,.tb-empty,.rp-tier,.rp-done,.rp-play,.rp-result-head,.rp-result-why,.rp-bubble-kicker,.rp-tip-tag,.rp-badge-title,.rp-badge-sub,.rp-pro-note,.rp-hero-kicker,.rp-hero-stats,.rp-hero-sub,.rp-lv,.rp-say-chip,.rp-step-label,.rp-hint,.rp-turns,.rp-mini-back,.rp-start,.rp-btn-ink,.rp-btn-line,.rp-opt-en,.rp-opt-ko,.rp-empty,.rp-meta,.tb-lock,.lock-row,.lock-veil,.kc-chip,.pat-tools-note,.phon-toggle,.save-btn,.done h3,.step-chip,[class*="kicker"],.pro-badge,.lock-ico,.cmp-chev,.pc-region,.pc-best-tag,.pc-sec-tag,.hm-tag,.lit-tag,.kf-chip,.kf-pep,.tone-vibe-tag,.tq-launch,.tone-view,.conn-guide-title,.rl-guide-title,.hg-comb-hint,.pack-cta,.tpb-ico,.wg-download,.wg-share,.ex-btn,.song-kicker,.wg-opt,.cn-hl-tag,.voc-song-kicker,.auto,.hf-play,.hf-step,.hf-ico';

  function innerLeaf(txt) {
    var t = base(txt.trim());
    return LEAF[t] || null;
  }

  function processSlot(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.childElementCount) return;
    var raw = (el.textContent || '').trim();
    if (!raw) return;
    var hit = innerLeaf(raw);
    if (!hit) return;
    var size = el.classList.contains('ico') || el.classList.contains('speak-big') || el.classList.contains('qb-ico') || el.classList.contains('ni') ? 18 : hit[1];
    el.innerHTML = svg(hit[0], size);
    el.classList.add('ui-ico-slot');
  }

  function processTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    var t = node.nodeValue;
    if (!t || t.length > 400) return;
    RE.lastIndex = 0;
    if (!RE.test(t)) return;
    RE.lastIndex = 0;
    var frag = document.createDocumentFragment();
    var last = 0, m, changed = false, pendingSpace = false;
    while ((m = RE.exec(t))) {
      var key = base(m[0]);
      var hit = LEAF[key];
      if (!hit) continue;
      var before = t.slice(last, m.index);
      if (pendingSpace && before.charAt(0) === ' ') before = before.slice(1);
      pendingSpace = false;
      if (before) frag.appendChild(document.createTextNode(before));
      var sp = document.createElement('span');
      sp.className = 'ui-ico-inline' + (hit[1] <= 16 ? ' ui-ico-sm' : '');
      sp.innerHTML = svg(hit[0], hit[1]);
      frag.appendChild(sp);
      last = m.index + m[0].length;
      changed = true;
      pendingSpace = true;
    }
    if (!changed) return;
    var tail = t.slice(last);
    if (pendingSpace && tail.charAt(0) === ' ') tail = tail.slice(1);
    if (tail) frag.appendChild(document.createTextNode(tail));
    node.parentNode.replaceChild(frag, node);
  }

  function walkText(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) processTextNode(nodes[i]);
  }

  function processRoot(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      var p = root.parentElement;
      if (p && p.closest && p.closest(LABELS)) processTextNode(root);
      return;
    }
    if (root.nodeType !== 1) return;
    if (root.matches(SLOTS)) processSlot(root);
    var slots = root.querySelectorAll(SLOTS);
    for (var i = 0; i < slots.length; i++) processSlot(slots[i]);
    if (root.closest && root.closest(LABELS)) walkText(root);
    var labels = root.querySelectorAll(LABELS);
    for (var j = 0; j < labels.length; j++) {
      if (labels[j].closest(SLOTS)) continue;
      walkText(labels[j]);
    }
  }

  var queue = [], queued = null;
  function enqueue(nodes) {
    for (var i = 0; i < nodes.length; i++) queue.push(nodes[i]);
    if (queued) return;
    queued = window.setTimeout(function () {
      queued = null;
      var q = queue; queue = [];
      for (var k = 0; k < q.length; k++) { try { processRoot(q[k]); } catch (e) {} }
    }, 50);
  }

  function init() {
    processRoot(document.body);
    try {
      if (window.MutationObserver) {
        var mo = new MutationObserver(function (records) {
          var batch = [];
          for (var i = 0; i < records.length; i++) {
            var r = records[i];
            if (r.type === 'childList') {
              for (var a = 0; a < r.addedNodes.length; a++) {
                var n = r.addedNodes[a];
                if (n.nodeType === 1 || n.nodeType === 3) batch.push(n);
              }
            } else if (r.type === 'characterData') {
              var t = r.target;
              if (t && t.parentElement && t.parentElement.closest && t.parentElement.closest(LABELS)) batch.push(t);
            }
          }
          if (batch.length) enqueue(batch);
        });
        mo.observe(document.body, { childList: true, subtree: true, characterData: true });
      }
    } catch (e) {}
    /* language switch / late renders */
    window.setTimeout(function () { processRoot(document.body); }, 400);
    window.setTimeout(function () { processRoot(document.body); }, 1500);
  }

  window.__malpopUnslopIco = svg;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
