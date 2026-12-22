/*!
 * LODGIFY - Year-end promo 2026: top bar + exit pop-up (US, Canada, France)
 *
 *   <script src="https://YOUR-HOST/ye-2026.js" defer></script>
 *
 * WHO SEES IT   US IP + English page | CA IP + English page | FR IP + French page
 * WHEN          From Mon 28 Dec 2026 08:00 CET. Ends Thu 31 Dec 23:59:59
 *               Pacific (US, CA) or Paris time (FR). Then it removes itself.
 * TOP BAR       All devices. Sits in the page flow, so it pushes the hero down;
 *               the fixed nav is moved down with it. Stays closed for 7 days.
 * EXIT POP-UP   Desktop only (992px+ with a mouse). On phones its HTML, CSS and
 *               images are never added to the page. Shows once per session, and
 *               not on the promo page it links to.
 *
 * ARTWORK       Hosted in Webflow assets; URLs are in CONFIG.artwork.
 *
 * QA            ?ldpreview=1  ignore the start date
 *               ?ldday=30     pretend it is noon on 28, 29, 30 or 31 Dec (moves the
 *                             ball and the countdown; no ldpreview needed)
 *               ?ldgeo=US     pretend to be in a country (US, CA, FR, GB...)
 *               ?ldexit=1     open the pop-up straight away
 *               ?ldreset=1    forget earlier dismissals and the cached country
 *               e.g. /fr/?ldpreview=1&ldgeo=FR&ldreset=1
 */
(function () {
  'use strict';
  if (window.__ldgYe2026) return;
  window.__ldgYe2026 = true;

  /* ===================== 1. CONFIG ===================== */
  var CONFIG = {
    start: '2026-12-28T08:00:00+01:00',

    // Hosted in Webflow assets. Photos must stay 1360 x 800 (17:10): the ball
    // drop in the US/CA pop-up is positioned against the photo.
    artwork: {
      naPhoto: 'https://cdn.prod.website-files.com/6a0183d56ceb2deec6fd2e8c/6b2a989252bb11ba138bb5c1_9f05f203-f2cc-4ac8-95ee-5860416a97a3.webp',   // US + CA
      frPhoto: 'https://cdn.prod.website-files.com/6a0183d56ceb2deec6fd2e8c/6b2a4900a3a987a94fbaf50a_a8139810fc2a1797932299-year-end-popup-photo-fr.avif',
      ball: 'https://cdn.prod.website-files.com/6a0183d56ceb2deec6fd2e8c/6b2a9624d62fe3685daa4ae5_9c4a6b83-cc99-457d-b402-85b6fce04ed9.webp'
    },

    navSelector: '.nav_component',   // falls back to auto-detection
    bodyPadding: 5,                  // lodgify.com's <body> padding, in px
    barDismissDays: 7,
    popupMedia: '(min-width: 992px) and (hover: hover) and (pointer: fine)',
    popupArmDelay: 3000,             // ms before exit intent can fire
    exitMargin: 8,                   // px from the top that counts as leaving

    barKey: 'ldg-ye2026-bar',
    popupKey: 'ldg-ye2026-popup',
    geoKey: 'geo_country',           // shared with the snippet already on site
    geoTTL: 864e5,
    geoTimeout: 2500
  };

  /* ===================== 2. MARKETS ===================== */
  var TERMS = 'https://use.lodgify.com/hubfs/Promo%20TCs/Limited_Time_Welcome_Offer_TC.pdf';

  // US and Canada are identical apart from the last chip.
  function english(flag, where) {
    return {
      lang: 'en', scene: 'na',
      end: '2026-12-31T23:59:59-08:00',
      code: 'BYE2026',
      barUrl: 'https://www.lodgify.com/year-end-promo/',
      popupUrl: 'https://www.lodgify.com/year-end-promo/',
      label: '50% off before the ball drops',
      barText: '50% off Lodgify before the ball drops',
      cta: 'Claim 50% off',
      title: '50% off before<br>the ball&nbsp;drops',
      sub: 'Start 2027 with your rentals on autopilot, at half the price.',
      fine: 'Use code {code} at checkout.<br>For annual Professional and Ultimate plans only. {terms}.',
      terms: 'T&amp;Cs apply',
      endsIn: 'Offer ends in',
      ends: 'Ends <b>Thu, December 31</b><br>11:59 PM PT',
      units: ['Days', 'Hours', 'Mins', 'Secs'],
      reviews: '<b>4.8/5</b> from 5,000+ reviews',
      hosts: 'Built for vacation rental hosts <b>' + where + '</b>', flag: flag,
      copy: 'Copy coupon code', copied: 'Copied!', copyFail: 'Copy failed',
      close: 'Close', dismiss: 'Dismiss offer'
    };
  }

  var MARKETS = {
    US: english('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 3v18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><g fill="currentColor"><rect x="4.6" y="4" width="16.4" height="1.6"/><rect x="4.6" y="7.2" width="16.4" height="1.6"/><rect x="4.6" y="10.4" width="16.4" height="1.6"/><rect x="4.6" y="13.6" width="16.4" height="1.6"/><rect x="4.6" y="4" width="7.6" height="5.4"/></g><g fill="#1B1D16"><circle cx="6.5" cy="5.4" r=".52"/><circle cx="8.4" cy="5.4" r=".52"/><circle cx="10.3" cy="5.4" r=".52"/><circle cx="7.4" cy="7.3" r=".52"/><circle cx="9.4" cy="7.3" r=".52"/></g><rect x="4.6" y="4" width="16.4" height="11.2" fill="none" stroke="currentColor" stroke-width=".9"/></svg>', 'in the US'),
    CA: english('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 3v18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><g fill="currentColor"><rect x="4.6" y="4" width="4.1" height="11.2"/><rect x="16.9" y="4" width="4.1" height="11.2"/><g transform="translate(8.12 5.22) scale(.386)"><path d="M 12.00 1.50 L 13.60 5.20 L 16.00 4.40 L 15.20 8.00 L 19.60 6.60 L 18.00 9.80 L 22.20 10.40 L 17.70 13.10 L 19.80 16.40 L 13.70 15.20 L 13.70 21.20 L 10.30 21.20 L 10.30 15.20 L 4.20 16.40 L 6.30 13.10 L 1.80 10.40 L 6.00 9.80 L 4.40 6.60 L 8.80 8.00 L 8.00 4.40 L 10.40 5.20 L 12.00 1.50 Z"/></g></g><rect x="4.6" y="4" width="16.4" height="11.2" fill="none" stroke="currentColor" stroke-width=".9"/></svg>', 'in Canada'),
    FR: {
      lang: 'fr', scene: 'fr',
      end: '2026-12-31T23:59:59+01:00',
      code: 'ADIEU2026',
      barUrl: 'https://www.lodgify.com/fr/promo-reveillon/',
      popupUrl: 'https://www.lodgify.com/fr/promo-reveillon/',
      label: '-50 % avant les 12 coups de minuit',
      barText: '-50&nbsp;% sur Lodgify + Swikly offert avant minuit',
      cta: "Profitez de l'offre",
      title: '-50&nbsp;% avant<br>les 12 coups de&nbsp;minuit',
      sub: "Commencez 2027 avec une gestion plus légère, à moitié prix. Et Swikly Premium vous est offert jusqu'en décembre 2027.",
      fine: "Utilisez le code {code} lors du paiement Lodgify.<br>Valable uniquement pour les plans Professional et Ultimate annuels ou bisannuels. Swikly Premium offert jusqu'au 04/12/2027 aux nouveaux clients basés en France. {terms}.",
      terms: 'Voir conditions',
      endsIn: 'Prend fin dans',
      ends: "Jusqu'au <b>jeudi 31 décembre</b><br>à 23h59 (heure de Paris)",
      units: ['Jours', 'Heures', 'Min', 'Sec'],
      reviews: '<b>4,8/5</b> sur plus de 5&nbsp;000 avis',
      hosts: 'Pensé pour les hôtes <b>en France</b>', flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 3v18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="4.6" y="4" width="5.47" height="11.2" fill="currentColor"/><rect x="15.53" y="4" width="5.47" height="11.2" fill="currentColor" opacity=".45"/><rect x="4.6" y="4" width="16.4" height="11.2" fill="none" stroke="currentColor" stroke-width=".9"/></svg>',
      copy: 'Copier le code', copied: 'Copié !', copyFail: 'Échec de la copie',
      close: 'Fermer', dismiss: "Masquer l'offre"
    }
  };

  /* ===================== 3. GATES (cheapest first) ===================== */
  var qs = new URLSearchParams(window.location.search);

  function store(area, key, val) {
    try {
      var s = window[area];
      if (val === undefined) return s.getItem(key);
      if (val === null) s.removeItem(key); else s.setItem(key, val);
    } catch (e) {}
    return null;
  }

  if (qs.get('ldreset') === '1') {
    store('localStorage', CONFIG.barKey, null);
    store('sessionStorage', CONFIG.popupKey, null);
    store('localStorage', CONFIG.geoKey, null);
  }

  var testDay = /^(28|29|30|31)$/.test(qs.get('ldday') || '') ? Number(qs.get('ldday')) : 0;

  var lastEnd = Math.max.apply(null, Object.keys(MARKETS).map(function (k) { return Date.parse(MARKETS[k].end); }));
  if (Date.now() >= lastEnd) return;
  if (Date.now() < Date.parse(CONFIG.start) && qs.get('ldpreview') !== '1' && !testDay) return;

  function pageLang() {
    var l = document.documentElement.getAttribute('lang') || window.location.pathname.split('/')[1] || '';
    l = l.toLowerCase().split('-')[0];
    return l;
  }
  var lang = pageLang();
  if (lang !== 'en' && lang !== 'fr') return;      // no country lookup needed

  function country(done) {
    var forced = (qs.get('ldgeo') || '').toUpperCase();
    if (forced) return done(forced);
    try {
      var c = JSON.parse(store('localStorage', CONFIG.geoKey) || 'null');
      if (c && c.c && Date.now() - c.t < CONFIG.geoTTL) return done(c.c);
    } catch (e) {}
    var ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, CONFIG.geoTimeout);
    fetch('https://www.cloudflare.com/cdn-cgi/trace', ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        clearTimeout(t);
        var hit = txt.match(/loc=([A-Z]{2})/);
        if (!hit) return;
        store('localStorage', CONFIG.geoKey, JSON.stringify({ c: hit[1], t: Date.now() }));
        done(hit[1]);
      })
      .catch(function () { clearTimeout(t); });    // unknown country: show nothing
  }

  /* ===================== 4. STYLES ===================== */
  var CSS_BAR = `.ldg{--ldg-yellow:#FFF65B;--ldg-yellow-deep:#F2E627;--ldg-ink:#141313;--ldg-white:#FFFFFF; --ldg-display:"RL Aqva","ITC Avant Garde Gothic",Jost,"Helvetica Neue",Arial,sans-serif; --ldg-body:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; --ldg-copy:Gtmaru,"GT Maru",Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
.ldg *,.ldg *::before,.ldg *::after{box-sizing:border-box}
.ldg{font-family:var(--ldg-body);letter-spacing:-.2px;-webkit-font-smoothing:antialiased}
.ldg-hide{display:none !important}
.ldg :focus-visible{outline:3px solid var(--ldg-yellow);outline-offset:3px;border-radius:6px}
.ldg :where(h2,p,a,button,span,b,strong,div){font-family:inherit;font-size:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;text-transform:inherit;text-align:inherit}
.ldg :where(h2,p){margin:0;padding:0}
.ldg :where(button){min-width:0;min-height:0;margin:0;padding:0;box-shadow:none}
.ldg :where(a){text-decoration:underline;background-image:none}
.ldg :where(svg){display:block;max-width:none;overflow:visible}
.ldg{line-height:normal;text-align:left;text-transform:none}
@keyframes ldgPop{ 0%{transform:scale(.82);opacity:.35} 55%{transform:scale(1.06);opacity:1} 100%{transform:scale(1);opacity:1} }
.ldg-count{display:flex;align-items:flex-start;gap:8px}
.ldg-count__unit{display:flex;flex-direction:column;align-items:center;min-width:56px; padding:9px 8px 8px;border-radius:14px;background:rgba(255,246,91,.13); box-shadow:inset 0 0 0 1px rgba(255,246,91,.24)}
.ldg-count__num{font-family:var(--ldg-display);font-size:27px;font-weight:700;line-height:1; letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--ldg-yellow)}
.ldg-count__lab{margin-top:5px;font-size:9px;font-weight:600;letter-spacing:.12em; text-transform:uppercase;color:rgba(255,255,255,.68)}
.ldg-code{color:var(--ldg-yellow);font-weight:700;letter-spacing:.02em}
.ldg-bar{position:relative;width:100%;background:var(--ldg-yellow);color:var(--ldg-ink)}
.ldg-bar__in{position:relative;max-width:1400px;margin:0 auto;min-height:64px; display:flex;align-items:center;justify-content:center;gap:26px;padding:8px 56px;flex-wrap:wrap}
.ldg-bar__tag{display:inline-flex;align-items:center;gap:8px;flex:0 0 auto; padding:8px 16px 8px 13px;border-radius:999px;background:var(--ldg-ink);color:var(--ldg-yellow); font-family:var(--ldg-display);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.ldg-bar__tag svg{width:14px;height:14px}
.ldg-bar__tag--copy{border:0;margin:0;cursor:pointer;-webkit-appearance:none;appearance:none; line-height:1.2;transition:background-color .18s ease,transform .18s ease}
.ldg-bar__tag--copy:hover{background:#34372c}
.ldg-bar__tag--copy:active{transform:scale(.97)}
.ldg-bar__tag--copy:focus-visible{outline:2px solid var(--ldg-ink);outline-offset:2px}
.ldg-bar__tag--copy svg{width:15px;height:15px;opacity:.85}
.ldg-bar__tagtxt{display:inline-grid}
.ldg-bar__idle,.ldg-bar__flash{grid-area:1/1;text-align:center}
.ldg-bar__flash{visibility:hidden}
.ldg-bar__tag--copy.is-copied .ldg-bar__idle{visibility:hidden}
.ldg-bar__tag--copy.is-copied .ldg-bar__flash{visibility:visible;animation:ldgPop .42s cubic-bezier(.2,1.5,.35,1)}
.ldg-bar__mcode{display:none}
.ldg-bar__msg{font-family:var(--ldg-copy);font-size:16px;line-height:1.35;margin:0;color:var(--ldg-ink)}
.ldg-bar__msg strong{font-size:18px;font-weight:700}
.ldg-bar__msg .ldg-code{font-weight:700;color:var(--ldg-ink)}
.ldg-bar__msg a{color:var(--ldg-ink);opacity:.7;font-size:14px}
.ldg-bar__cta{display:inline-flex;align-items:center;gap:9px;flex:0 0 auto; font-size:16px;font-weight:600;color:var(--ldg-ink);text-decoration:none;white-space:nowrap}
.ldg-bar__cta span{border-bottom:1.5px solid transparent;transition:border-color .15s}
.ldg-bar__cta:hover span{border-bottom-color:var(--ldg-ink)}
.ldg-bar__arrow{width:26px;height:26px;border-radius:50%;background:var(--ldg-ink); display:grid;place-items:center;flex:0 0 auto}
.ldg-bar__arrow svg{width:13px;height:13px;color:var(--ldg-yellow)}
.ldg-bar .ldg-count{gap:5px}
.ldg-bar .ldg-count__unit{min-width:36px;padding:0;background:none;box-shadow:none}
.ldg-bar .ldg-count__num{font-size:21px;color:var(--ldg-ink)}
.ldg-bar .ldg-count__lab{font-size:9px;margin-top:3px;color:rgba(20,19,19,.62)}
.ldg-bar__sep{font-family:var(--ldg-display);font-size:19px;font-weight:700;opacity:.35; line-height:1.1;color:var(--ldg-ink)}
.ldg-bar__close{position:absolute;top:50%;right:16px;transform:translateY(-50%); width:26px;height:26px;border:0;border-radius:50%;cursor:pointer; background:rgba(20,19,19,.12);color:var(--ldg-ink);display:grid;place-items:center}
.ldg-bar__close:hover{background:rgba(20,19,19,.22)}
.ldg-bar__close svg{width:12px;height:12px}
@media (max-width:1120px){ .ldg-bar__in{gap:14px;padding:12px 48px} .ldg-bar__msg{font-size:14px;text-align:center} .ldg-bar__msg strong{font-size:15px} }
@media (max-width:620px){ .ldg-bar__in{padding:11px 44px 11px 16px;gap:10px;justify-content:flex-start} .ldg-bar .ldg-count,.ldg-bar__tag{display:none} .ldg-bar__mcode{display:inline} .ldg-bar__msg{font-size:13.5px;text-align:left;flex:1 1 auto} .ldg-bar__cta{font-size:14px} .ldg-bar__cta span{display:none} }
@media (max-width:620px){.ldg-bar .ldg-bar__in{flex-wrap:nowrap}.ldg-bar .ldg-bar__cta .ldg-bar__arrow{display:grid}}
#ldgYeBar{position:relative;z-index:1001;width:auto;margin:calc(var(--ldg-bleed,0px)*-1) calc(var(--ldg-bleed,0px)*-1) var(--ldg-bleed,0px)}`;

  // Everything below is only injected on desktop.
  var CSS_POPUP = `.ldg-btn{ display:inline-flex;align-items:center;justify-content:center;gap:10px; padding:17px 30px;border:0;border-radius:999px;cursor:pointer;white-space:nowrap; font-family:var(--ldg-body);font-size:17px;font-weight:600;letter-spacing:-.2px; text-decoration:none;color:var(--ldg-ink);background:var(--ldg-yellow); }
.ldg-round{ border-radius:50%;background:var(--ldg-yellow);color:var(--ldg-ink); display:grid;place-items:center;flex:0 0 auto;text-decoration:none; }
.ldg-round svg{width:20px;height:20px}
.ldg-swap{ --ldg-rs:58px; position:relative;display:inline-flex;align-items:center; padding-right:var(--ldg-rs); }
.ldg-swap .ldg-btn{position:relative;z-index:2}
.ldg-swap .ldg-round{ position:absolute;right:0;top:50%;transform:translateY(-50%);z-index:1; width:var(--ldg-rs);height:var(--ldg-rs); }
@media (hover:hover) and (pointer:fine){ .ldg-swap .ldg-btn{ transition:transform .42s cubic-bezier(.62,.04,.31,1),background-color .2s ease,box-shadow .2s ease; } .ldg-swap .ldg-round{ transition:right .42s cubic-bezier(.62,.04,.31,1),background-color .2s ease,box-shadow .2s ease; } .ldg-swap:hover .ldg-btn,.ldg-swap:focus-within .ldg-btn{transform:translateX(var(--ldg-rs))} .ldg-swap:hover .ldg-round,.ldg-swap:focus-within .ldg-round{right:calc(100% - var(--ldg-rs))} .ldg-swap:hover .ldg-btn,.ldg-swap:hover .ldg-round{ background:var(--ldg-yellow-deep);box-shadow:0 12px 26px rgba(0,0,0,.3); } }
.ldg-coupon{ display:inline-flex;align-items:stretch;border-radius:14px;overflow:hidden; background:rgba(255,255,255,.1);backdrop-filter:blur(6px); box-shadow:inset 0 0 0 1.5px rgba(255,246,91,.5); }
.ldg-coupon__label{ display:flex;align-items:center;padding:0 14px;font-size:10px;font-weight:600; letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72); }
.ldg-coupon__code{ display:flex;align-items:center;justify-content:center;gap:9px;padding:13px 17px;cursor:pointer; border:0;border-left:1.5px dashed rgba(255,246,91,.5);background:transparent; font-family:var(--ldg-display);font-size:19px;font-weight:700;letter-spacing:.06em; color:var(--ldg-yellow);transition:background-color .18s ease,transform .18s ease; }
.ldg-coupon__code:hover{background:rgba(255,246,91,.14)}
.ldg-coupon__code svg{width:14px;height:14px;opacity:.75}
.ldg-coupon__code.is-copied{background:rgba(255,246,91,.22)}
.ldg-coupon__code.is-copied [data-ldg-copy-label]{animation:ldgPop .42s cubic-bezier(.2,1.5,.35,1)}
.ldg-timer{ position:absolute;z-index:5;display:flex;align-items:center;gap:20px; padding:15px 30px 15px 24px;border-radius:20px; background:rgba(14,16,12,.62);backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,.14); }
.ldg-timer__lab{display:flex;align-items:center;gap:10px;flex:0 0 auto; font-family:var(--ldg-display);font-size:12px;font-weight:700;letter-spacing:.16em; text-transform:uppercase;color:var(--ldg-white)}
.ldg-timer__lab svg{width:20px;height:20px;flex:0 0 auto}
.ldg-timer__rule{width:1px;height:34px;background:rgba(255,255,255,.16);flex:0 0 auto}
.ldg-timer__ends{margin:0;font-size:13px;line-height:1.35;color:rgba(255,255,255,.7);flex:0 0 auto}
.ldg-timer__ends b{color:var(--ldg-white);font-weight:600}
.ldg-timer__stack{display:flex;flex-direction:column;gap:8px;margin-left:auto;flex:0 0 auto}
.ldg-chip{display:flex;align-items:center;gap:10px;white-space:nowrap; font-size:13.5px;line-height:1.2;color:rgba(255,255,255,.75)}
.ldg-chip__ico{width:22px;display:flex;justify-content:center;flex:0 0 auto}
.ldg-chip__ico svg{width:20px;height:20px;color:var(--ldg-yellow)}
.ldg-chip b{color:var(--ldg-white);font-weight:600}
.ldg-modal__box{ position:relative;width:100%;max-width:980px; margin-inline:auto;min-height:548px;overflow:hidden; border-radius:28px;background:#1B1D16;color:var(--ldg-white); box-shadow:0 40px 90px rgba(0,0,0,.5);isolation:isolate; }
.ldg-modal__bg{ position:absolute;inset:0;z-index:0; background-image:var(--ldg-photo);background-size:cover;background-position:80% 35%; }
.ldg-modal--panel .ldg-modal__bg{filter:blur(12px) brightness(.72) saturate(1.05);transform:scale(1.24)}
.ldg-modal__panel{ position:absolute;top:0;bottom:0;right:0;left:auto;width:auto; aspect-ratio:var(--ldg-panel-ar,3 / 2);z-index:1;pointer-events:none;display:none; background-image:var(--ldg-photo);background-repeat:no-repeat; background-size:cover;background-position:center; -webkit-mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.55) 9%,#000 22%); mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.55) 9%,#000 22%); }
.ldg-modal--panel .ldg-modal__panel{display:block}
.ldg-modal__scrim{ position:absolute;inset:0;z-index:2; background: linear-gradient(96deg,rgba(10,12,8,.9) 0%,rgba(10,12,8,.76) 30%,rgba(10,12,8,.42) 55%,rgba(10,12,8,.08) 80%,rgba(10,12,8,0) 100%), linear-gradient(180deg,rgba(10,12,8,0) 55%,rgba(10,12,8,.55) 100%); }
.ldg-modal--panel .ldg-modal__scrim{ background: linear-gradient(96deg,rgba(10,12,8,.6) 0%,rgba(10,12,8,.46) 34%,rgba(10,12,8,.22) 60%,rgba(10,12,8,0) 84%), linear-gradient(180deg,rgba(10,12,8,0) 55%,rgba(10,12,8,.5) 100%); }
.ldg-modal__logo{position:absolute;z-index:5;top:34px;left:44px}
.ldg-modal__logo svg{height:28px;width:auto;color:var(--ldg-yellow)}
.ldg-modal__in{position:relative;z-index:4;max-width:600px;padding:104px 0 0 44px}
.ldg-modal__h{font-family:var(--ldg-display);font-weight:700;text-transform:uppercase; font-size:clamp(32px,3.7vw,47px);line-height:1.0;letter-spacing:-.02em;margin:0; text-shadow:0 2px 18px rgba(0,0,0,.35)}
.ldg-modal__sub{margin:16px 0 0;max-width:33ch;font-size:16px;line-height:1.5; color:rgba(255,255,255,.84);text-shadow:0 1px 12px rgba(0,0,0,.4)}
.ldg-modal__sub b{color:var(--ldg-white);font-weight:600}
.ldg-modal__row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:26px}
.ldg-modal__fine{margin:16px 0 0;max-width:none;font-size:12px;line-height:1.6; color:rgba(255,255,255,.62);text-shadow:0 1px 10px rgba(0,0,0,.45)}
.ldg-modal__fine a{color:rgba(255,255,255,.78)}
.ldg-modal__close{ position:absolute;top:18px;right:18px;z-index:6; width:34px;height:34px;border:0;border-radius:50%;cursor:pointer; background:rgba(255,255,255,.16);color:var(--ldg-white);display:grid;place-items:center; backdrop-filter:blur(6px); }
.ldg-modal__close:hover{background:rgba(255,255,255,.3)}
.ldg-modal__close svg{width:14px;height:14px}
.ldg-modal__box .ldg-timer{left:20px;right:20px;bottom:18px}
.ldg-modal__box .ldg-timer__stack{padding-left:20px;border-left:1px solid rgba(255,255,255,.16)}
.ldg-modal__sub,.ldg-modal__fine,.ldg-modal__box .ldg-timer__ends,.ldg-modal__box .ldg-chip{ font-family:var(--ldg-copy)}`;
  var CSS_SCENE = {
    na: `.ldg-modal--panel.ldg-modal__box{--ldg-mx:0.812;--ldg-ar:1.70000;--ldg-y0:21.200;--ldg-dy:11.000;--ldg-ball-s:clamp(0, calc(3 - var(--ldg-dleft-preview, var(--ldg-dleft, 3))), 3);--ldg-drop-t:calc(1.1s + var(--ldg-ball-s) * .35s)}
.ldg-modal--panel .ldg-modal__scrim,.ldg-modal--panel .ldg-modal__panel{container-type:size}
.ldg-modal--panel .ldg-modal__panel::after{content:'';position:absolute;left:calc(var(--ldg-mx) * 100%);top:calc((var(--ldg-y0) + var(--ldg-ball-s) * var(--ldg-dy)) * 1%);width:7.6%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--ldg-ball) center/100% 100% no-repeat;filter:brightness(1.18);box-shadow:0 0 18px 4px rgba(255,226,160,.45),0 0 60px 18px rgba(255,210,140,.16);animation:ldgDrop var(--ldg-drop-t) cubic-bezier(.4,0,.2,1) .3s both,ldgGlow 2.6s ease-in-out 2.4s infinite}
.ldg-modal--panel .ldg-modal__scrim::before{content:'DEC 28\\A DEC 29\\A DEC 30\\A DEC 31';white-space:pre;position:absolute;right:calc(100cqh * var(--ldg-ar) * (1 - var(--ldg-mx)) + 1cqh);padding-right:10cqh;text-align:right;top:calc((var(--ldg-y0) - var(--ldg-dy) / 2) * 1cqh);line-height:calc(var(--ldg-dy) * 1cqh);font-family:var(--ldg-display);font-weight:700;font-size:clamp(10px,2.6cqh,15px);letter-spacing:.1em;color:#fff;text-shadow:0 1px 10px rgba(0,0,0,.65);background:repeating-linear-gradient(90deg,rgba(255,255,255,.6) 0 3px,transparent 3px 7px),repeating-linear-gradient(90deg,rgba(255,255,255,.6) 0 3px,transparent 3px 7px),repeating-linear-gradient(90deg,rgba(255,255,255,.6) 0 3px,transparent 3px 7px),repeating-linear-gradient(90deg,rgba(255,255,255,.6) 0 3px,transparent 3px 7px);background-size:8.6cqh 1px;background-repeat:no-repeat;background-position:100% calc(var(--ldg-dy) * 0.5 * 1cqh),100% calc(var(--ldg-dy) * 1.5 * 1cqh),100% calc(var(--ldg-dy) * 2.5 * 1cqh),100% calc(var(--ldg-dy) * 3.5 * 1cqh)}
.ldg-modal--panel .ldg-modal__scrim::after{counter-reset:ldgday calc(28 + var(--ldg-ball-s));content:'DEC ' counter(ldgday);position:absolute;right:calc(calc(100cqh * var(--ldg-ar) * (1 - var(--ldg-mx)) + 1cqh) + 10cqh);top:calc((var(--ldg-y0) + var(--ldg-ball-s) * var(--ldg-dy)) * 1cqh);transform:translateY(-50%);font-family:var(--ldg-display);font-weight:700;font-size:clamp(10px,2.6cqh,15px);line-height:1;letter-spacing:.1em;color:var(--ldg-yellow);text-shadow:0 0 14px rgba(255,246,91,.45),0 1px 10px rgba(0,0,0,.6);animation:ldgDay .45s ease-out calc(.3s + var(--ldg-drop-t)) both}
@keyframes ldgDrop{0%{top:calc((var(--ldg-y0) - var(--ldg-dy) * .25 * max(0, 1 - var(--ldg-ball-s))) * 1%)}100%{top:calc((var(--ldg-y0) + var(--ldg-ball-s) * var(--ldg-dy)) * 1%)}}
@keyframes ldgDay{0%{opacity:0}100%{opacity:1}}
@keyframes ldgGlow{0%,100%{box-shadow:0 0 18px 4px rgba(255,226,160,.45),0 0 60px 18px rgba(255,210,140,.16)}50%{box-shadow:0 0 26px 7px rgba(255,230,170,.65),0 0 80px 26px rgba(255,214,150,.24)}}
@media (prefers-reduced-motion:reduce){.ldg-modal--panel .ldg-modal__panel::after,.ldg-modal--panel .ldg-modal__scrim::after{animation:none}}`,
    fr: `.ldg-modal__bg{background-position:72% 40%}
.ldg-modal__in{max-width:680px}
.ldg-modal__h{font-size:clamp(30px,3.2vw,40px)}
.ldg-modal__sub{max-width:40ch}
.ldg-timer{gap:16px;padding:15px 22px 15px 20px}
.ldg-modal__box .ldg-timer{left:16px;right:16px;bottom:18px}
.ldg-modal--panel .ldg-modal__panel::before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 86% 13%,rgba(255,236,190,.55) 0,rgba(255,220,160,.18) 6%,rgba(255,220,160,0) 13%);mix-blend-mode:screen;opacity:0;animation:ldgSpark 3.2s ease-out .4s infinite both}
@keyframes ldgSpark{0%{opacity:0}12%{opacity:1}45%{opacity:.25}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.ldg-modal--panel .ldg-modal__panel::before{animation:none;opacity:0}}`
  };
  var CSS_POPUP_END = `.ldg-modal__box .ldg-count{gap:6px}
.ldg-modal__box .ldg-count__unit{min-width:46px;padding:7px 6px 6px;border-radius:12px}
.ldg-modal__box .ldg-count__num{font-size:22px}
.ldg-modal__box .ldg-count__lab{margin-top:4px;font-size:8px}
.ldg-modal__box .ldg-timer{gap:12px}
.ldg-modal__box .ldg-timer__ends{font-size:12px}
.ldg-modal__box .ldg-timer__stack{padding-left:16px;gap:7px}
.ldg-modal__box .ldg-chip{font-size:12px;gap:8px}
.ldg-modal__box .ldg-chip__ico{width:18px}
.ldg-modal__box .ldg-chip__ico svg{width:17px;height:17px}
.ldg-overlay{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;padding:24px;overflow:auto;background:rgba(10,12,8,.6);backdrop-filter:blur(3px)}
#ldgYeModal .ldg-modal__frame{display:block;width:100%;outline:none}
#ldgYeModal .ldg-modal__h{color:var(--ldg-white)}
@media (max-width:991px){#ldgYeModal{display:none!important}}`;

  function addCSS(id, css) {
    var s = document.createElement('style');
    s.id = id; s.textContent = css;
    document.head.appendChild(s);
  }

  /* ===================== 5. MARKUP ===================== */
  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0012.5 3H5.5A2.5 2.5 0 003 5.5v7A2.5 2.5 0 005.5 15"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 11h18"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 6.6L21.5 9l-5 4.7 1.4 7L12 17.3 6.1 20.7l1.4-7L2.5 9l6.9-.4z"/></svg>'
  };
  var LOGO = '<svg viewBox="0 0 71 19" fill="currentColor" role="img" aria-label="Lodgify"><path d="M61.4287 18.6361H65.2264L70.9221 5.08969H66.4792L65.3642 10.4143C65.2859 10.8246 64.8161 10.845 64.719 10.3955L63.5444 5.08969H59.0624C57.2035 5.08969 56.6162 4.52278 56.6162 3.68024C56.6162 2.8377 57.1048 2.34909 57.927 2.34909C58.8854 2.34909 59.3756 3.11333 59.4727 3.876H63.2312C62.6643 1.38909 60.8242 0 58.1807 0C55.2647 0 53.4434 1.70387 53.4434 4.30666V5.08969H51.3292V8.26097H53.4434V15.0733H57.2802V8.27976H61.2141L60.0208 6.73249L62.8006 14.1525C62.9572 14.544 62.9368 14.9747 62.7818 15.3865L61.4318 18.6361H61.4287ZM48.5275 4.58072C49.76 4.58072 50.6417 3.81649 50.6417 2.72025C50.6417 1.624 49.7615 0.859767 48.5275 0.859767C47.2934 0.859767 46.4133 1.624 46.4133 2.72025C46.4133 3.81649 47.2934 4.58072 48.5275 4.58072ZM46.6091 15.0733H50.4459V5.08969H46.6091V15.0733ZM40.0316 12.0587C38.8774 12.0587 38.0349 11.2365 38.0349 10.0823C38.0349 8.92811 38.8759 8.10436 40.0316 8.10436C41.1874 8.10436 42.0283 8.92654 42.0283 10.0823C42.0283 11.238 41.1874 12.0587 40.0316 12.0587ZM35.2363 18.6361H39.8954C43.3016 18.6361 45.7477 16.3841 45.7477 13.2144V5.08969H41.9109V5.5783C41.9109 5.73491 41.7355 5.73491 41.5789 5.65661C40.6393 5.18679 39.9549 4.93309 38.9949 4.93309C36.1368 4.93309 34.552 7.26338 34.552 10.0228C34.552 13.0766 36.3138 14.6818 38.702 14.6818C39.7983 14.6818 40.6205 14.3498 41.6384 13.761C41.8921 13.6044 42.0879 13.7422 41.9908 13.9771C41.5601 14.9559 40.6408 15.4648 39.1719 15.4648H35.2379V18.6361H35.2363ZM28.0904 12.0587C26.9362 12.0587 26.0937 11.2365 26.0937 10.0823C26.0937 8.92811 26.9347 8.10436 28.0904 8.10436C29.2462 8.10436 30.0871 8.92654 30.0871 10.0823C30.0871 11.238 29.2462 12.0587 28.0904 12.0587ZM27.0145 15.2299C28.0513 15.2299 28.698 14.8979 29.6768 14.2903C29.8522 14.1728 30.0683 14.212 29.9697 14.4657L29.716 15.0733H33.8065V1.3703H29.9697V5.57987C29.9697 5.73648 29.7943 5.73648 29.6377 5.65817C28.7763 5.20715 28.1108 4.93465 27.132 4.93465C24.4509 4.93465 22.6108 6.95174 22.6108 10.0447C22.6108 13.1377 24.4697 15.2315 27.0145 15.2315V15.2299ZM16.4233 12.0587C15.2691 12.0587 14.4265 11.2365 14.4265 10.0823C14.4265 8.92811 15.2675 8.10436 16.4233 8.10436C17.579 8.10436 18.42 8.92654 18.42 10.0823C18.42 11.238 17.579 12.0587 16.4233 12.0587ZM16.4233 15.2299C19.6525 15.2299 21.9045 13.1158 21.9045 10.0807C21.9045 7.0457 19.6541 4.93152 16.4233 4.93152C13.1925 4.93152 10.9421 7.0457 10.9421 10.0807C10.9421 13.1158 13.1925 15.2299 16.4233 15.2299ZM2.48534 15.0733H10.0807V7.77079L2.6623 12.2732C2.38824 12.4486 2.05624 12.1761 2.19248 11.8629L6.46 1.3703H0V12.588C0 14.0366 1.03673 15.0749 2.48534 15.0749V15.0733Z"/></svg>';

  function countHTML(M, sep) {
    return '<div class="ldg-count">' + ['days', 'hours', 'minutes', 'seconds'].map(function (u, i) {
      return '<div class="ldg-count__unit"><span class="ldg-count__num" data-unit="' + u + '">00</span>' +
             '<span class="ldg-count__lab">' + M.units[i] + '</span></div>';
    }).join(sep || '') + '</div>';
  }
  function copyAttrs(M) {
    return ' type="button" data-ldg-copy="' + M.code + '" aria-label="' + M.copy + ' ' + M.code + '"';
  }

  function barHTML(M) {
    return '<div class="ldg-bar__in">' +
      '<button class="ldg-bar__tag ldg-bar__tag--copy"' + copyAttrs(M) + '>' +
        '<span class="ldg-bar__tagtxt"><span class="ldg-bar__idle">Code: ' + M.code + '</span>' +
        '<span class="ldg-bar__flash" data-ldg-copy-label aria-hidden="true">' + M.code + '</span></span>' + ICON.copy +
      '</button>' +
      '<p class="ldg-bar__msg"><strong>' + M.barText + '</strong>' +
        '<span class="ldg-bar__mcode"> – <span class="ldg-code">' + M.code + '</span></span></p>' +
      '<a class="ldg-bar__cta" href="' + M.barUrl + '" aria-label="' + M.cta + '"><span>' + M.cta + '</span>' +
        '<span class="ldg-bar__arrow" aria-hidden="true">' + ICON.arrow + '</span></a>' +
      countHTML(M, '<span class="ldg-bar__sep" aria-hidden="true">:</span>') +
    '</div>' +
    '<button class="ldg-bar__close" type="button" aria-label="' + M.dismiss + '">' + ICON.close + '</button>';
  }

  function popupHTML(M) {
    var fine = M.fine
      .replace('{code}', '<b class="ldg-code">' + M.code + '</b>')
      .replace('{terms}', '<a href="' + TERMS + '" target="_blank" rel="noopener">' + M.terms + '</a>');
    return '<div class="ldg ldg-modal__frame" lang="' + M.lang + '"><div class="ldg-modal__box ldg-modal--panel">' +
      '<div class="ldg-modal__bg" aria-hidden="true"></div>' +
      '<div class="ldg-modal__panel" aria-hidden="true"></div>' +
      '<div class="ldg-modal__scrim" aria-hidden="true"></div>' +
      '<button class="ldg-modal__close" type="button" aria-label="' + M.close + '">' + ICON.close + '</button>' +
      '<div class="ldg-modal__logo">' + LOGO + '</div>' +
      '<div class="ldg-modal__in">' +
        '<h2 class="ldg-modal__h">' + M.title + '</h2>' +
        '<p class="ldg-modal__sub">' + M.sub + '</p>' +
        '<div class="ldg-modal__row">' +
          '<div class="ldg-swap"><a class="ldg-btn" href="' + M.popupUrl + '">' + M.cta + '</a>' +
            '<a class="ldg-round" href="' + M.popupUrl + '" tabindex="-1" aria-hidden="true">' + ICON.arrow + '</a></div>' +
          '<div class="ldg-coupon"><span class="ldg-coupon__label">Code</span>' +
            '<button class="ldg-coupon__code"' + copyAttrs(M) + '><span data-ldg-copy-label>' + M.code + '</span>' + ICON.copy + '</button></div>' +
        '</div>' +
        '<p class="ldg-modal__fine">' + fine + '</p>' +
      '</div>' +
      '<div class="ldg-timer">' +
        '<span class="ldg-timer__lab">' + ICON.cal + M.endsIn + '</span>' + countHTML(M) +
        '<span class="ldg-timer__rule" aria-hidden="true"></span>' +
        '<p class="ldg-timer__ends">' + M.ends + '</p>' +
        '<div class="ldg-timer__stack">' +
          '<span class="ldg-chip"><span class="ldg-chip__ico">' + ICON.star + '</span><span>' + M.reviews + '</span></span>' +
          '<span class="ldg-chip"><span class="ldg-chip__ico">' + M.flag + '</span><span>' + M.hosts + '</span></span>' +
        '</div>' +
      '</div>' +
    '</div></div>';
  }

  /* ===================== 6. NAV PUSH ===================== */
  // The bar pushes normal content down by itself. The fixed nav does not move,
  // so its `top` follows the bar's height and shrinks to 0 as the bar scrolls off.
  function findPinned(bar) {
    var nodes = [].slice.call(document.querySelectorAll(CONFIG.navSelector));
    if (!nodes.length && document.elementsFromPoint) {
      nodes = document.elementsFromPoint(Math.round(window.innerWidth / 2), 1);
    }
    return nodes.filter(function (el) {
      if (el === bar || bar.contains(el) || el === document.body || el === document.documentElement) return false;
      var cs = window.getComputedStyle(el);
      return (cs.position === 'fixed' || cs.position === 'sticky') && Math.abs(parseFloat(cs.top) || 0) <= 1;
    });
  }
  function pushNav(bar, pinned) {
    if (!pinned.length) return function () {};
    var prev = pinned.map(function (el) { return el.style.top; });
    var height = 0, frame = null;
    function apply() {
      frame = null;
      var top = Math.max(0, height - Math.max(0, window.scrollY));
      pinned.forEach(function (el) { el.style.top = top + 'px'; });
    }
    function schedule() { if (frame === null) frame = requestAnimationFrame(apply); }
    function measure() { height = bar.getBoundingClientRect().height; schedule(); }
    height = bar.getBoundingClientRect().height;
    apply();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    var ro = window.ResizeObserver ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(bar);
    return function () {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      if (ro) ro.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      pinned.forEach(function (el, i) { el.style.top = prev[i]; });
    };
  }

  /* ===================== 7. RUN ===================== */
  function run(M) {
    var END = Date.parse(M.end), roots = [], timer = null, bar = null, unpush = null, popup = null;
    // ?ldday: shift the clock to noon that day, in the market's own end time zone
    var skew = testDay ? END - (31 - testDay) * 864e5 - 432e5 - Date.now() : 0;
    function left() { return END - Date.now() - skew; }

    /* ---- top bar ---- */
    function closeBar() {
      if (!bar) return;
      if (unpush) unpush();
      bar.remove();
      roots.splice(roots.indexOf(bar), 1);
      bar = unpush = null;
    }
    if (!(Number(store('localStorage', CONFIG.barKey)) > Date.now())) {
      addCSS('ldg-ye-css', CSS_BAR);
      bar = document.createElement('div');
      bar.id = 'ldgYeBar';
      bar.className = 'ldg ldg-bar';
      bar.lang = M.lang;
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', M.label);
      bar.style.setProperty('--ldg-bleed', CONFIG.bodyPadding + 'px');
      bar.innerHTML = barHTML(M);
      wireCopy(bar, M);
      bar.querySelector('.ldg-bar__close').addEventListener('click', function () {
        store('localStorage', CONFIG.barKey, String(Date.now() + CONFIG.barDismissDays * 864e5));
        closeBar();
      });
      roots.push(bar);
      tick();
      document.body.insertBefore(bar, document.body.firstChild);
      unpush = pushNav(bar, findPinned(bar));
    }

    /* ---- exit pop-up, desktop only ---- */
    var photo = M.scene === 'na' ? CONFIG.artwork.naPhoto : CONFIG.artwork.frPhoto;
    var mq = window.matchMedia(CONFIG.popupMedia);
    function samePath(url) {
      var strip = function (p) { return p.replace(/\/+$/, ''); };
      return strip(new URL(url).pathname) === strip(window.location.pathname);
    }
    var force = qs.get('ldexit') === '1';
    if (!photo) console.warn('[ye-2026] Pop-up is off: CONFIG.artwork.naPhoto is empty');
    else if (mq.matches && (force || (!samePath(M.popupUrl) && store('sessionStorage', CONFIG.popupKey) !== '1'))) {
      if (force) openPopup();
      else setTimeout(arm, CONFIG.popupArmDelay);
    }

    function arm() {
      // fetch the artwork now, so the pop-up is complete when it opens
      new Image().src = photo;
      if (M.scene === 'na') new Image().src = CONFIG.artwork.ball;
      document.addEventListener('mouseout', onExit);
    }
    function onExit(e) {
      if (e.relatedTarget || e.clientY > CONFIG.exitMargin || !mq.matches) return;
      document.removeEventListener('mouseout', onExit);
      if (store('sessionStorage', CONFIG.popupKey) === '1' || left() <= 0) return;
      openPopup();
    }

    function openPopup() {
      store('sessionStorage', CONFIG.popupKey, '1');
      if (!document.getElementById('ldg-ye-css')) addCSS('ldg-ye-css', CSS_BAR);
      addCSS('ldg-ye-popup-css', CSS_POPUP + CSS_SCENE[M.scene] + CSS_POPUP_END);
      var last = document.activeElement;
      popup = document.createElement('div');
      popup.id = 'ldgYeModal';
      popup.className = 'ldg-overlay';
      popup.setAttribute('role', 'dialog');
      popup.setAttribute('aria-modal', 'true');
      popup.setAttribute('aria-label', M.label);
      popup.innerHTML = popupHTML(M);
      var frame = popup.firstChild;
      frame.style.setProperty('--ldg-photo', 'url("' + photo + '")');
      frame.style.setProperty('--ldg-panel-ar', '1360 / 800');
      if (M.scene === 'na') {
        frame.style.setProperty('--ldg-ball', 'url("' + CONFIG.artwork.ball + '")');
      }
      wireCopy(popup, M);
      roots.push(popup);
      tick();
      document.body.appendChild(popup);

      function close() {
        document.removeEventListener('keydown', onKey);
        popup.remove();
        roots.splice(roots.indexOf(popup), 1);
        popup = null;
        if (last && last.focus) last.focus({ preventScroll: true });
      }
      function onKey(e) {
        if (e.key === 'Escape') return close();
        if (e.key !== 'Tab') return;
        var f = popup.querySelectorAll('button, a[href]:not([tabindex="-1"])');
        var first = f[0], end = f[f.length - 1], a = document.activeElement;
        if (!popup.contains(a) || (e.shiftKey && (a === first || a === frame))) { e.preventDefault(); (e.shiftKey ? end : first).focus(); }
        else if (!e.shiftKey && a === end) { e.preventDefault(); first.focus(); }
      }
      popup.closePopup = close;
      popup.addEventListener('click', function (e) {
        if (e.target === popup || e.target.closest('.ldg-modal__close')) close();
      });
      document.addEventListener('keydown', onKey);
      frame.tabIndex = -1;
      frame.focus({ preventScroll: true });
    }

    /* ---- one countdown for both ---- */
    function tick() {
      var s = Math.floor(left() / 1000);
      if (s < 0) {
        clearInterval(timer);
        closeBar();
        if (popup) popup.closePopup();
        return;
      }
      var parts = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
      roots.forEach(function (root) {
        root.style.setProperty('--ldg-dleft', parts.days);   // drives the ball drop
        Object.keys(parts).forEach(function (u) {
          var el = root.querySelector('[data-unit="' + u + '"]');
          var v = (parts[u] < 10 ? '0' : '') + parts[u];
          if (el.textContent !== v) el.textContent = v;
        });
      });
    }
    timer = setInterval(tick, 1000);
  }

  /* ===================== 8. COUPON COPY ===================== */
  function wireCopy(root, M) {
    [].forEach.call(root.querySelectorAll('[data-ldg-copy]'), function (btn) {
      var label = btn.querySelector('[data-ldg-copy-label]'), aria = btn.getAttribute('aria-label'), t;
      function flash(msg) {
        clearTimeout(t);
        label.textContent = msg;
        btn.setAttribute('aria-label', msg);
        btn.classList.remove('is-copied');
        void btn.offsetWidth;
        btn.classList.add('is-copied');
        t = setTimeout(function () {
          label.textContent = M.code;
          btn.setAttribute('aria-label', aria);
          btn.classList.remove('is-copied');
        }, 1600);
      }
      btn.addEventListener('click', function () {
        if (!navigator.clipboard) return flash(M.copyFail);
        navigator.clipboard.writeText(M.code).then(function () { flash(M.copied); }, function () { flash(M.copyFail); });
      });
    });
  }

  /* ===================== 9. START ===================== */
  // Last on purpose: with a cached country this runs straight away.
  country(function (cc) {
    var M = Object.prototype.hasOwnProperty.call(MARKETS, cc) ? MARKETS[cc] : null;
    if (!M || M.lang !== lang || Date.now() >= Date.parse(M.end)) return;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { run(M); }, { once: true });
    } else { run(M); }
  });
})();
