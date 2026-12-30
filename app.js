/* ==========================================================================
   YUJIES SHOP — цифровые товары · Telegram Mini App
   Без зависимостей и сборки. На сайте нет корзины, цен и оплат:
   каждый товар оформляется в личном чате с админом (@webcodim).
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Настройки ---------- */
  const CFG = Object.assign(
    { adminUsername: 'webcodim', shopName: 'YUJIES SHOP' },
    window.YUJIES_CONFIG || {}
  );

  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  // Скрипт Telegram подключается и в обычном браузере, но initData при этом пустой.
  // Telegram-методы (openTelegramLink, BackButton, haptics) включаем только внутри Telegram.
  const IS_TELEGRAM = Boolean(tg && tg.initData);
  const REDUCED_MOTION = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  function adminUsername() {
    return String(CFG.adminUsername || '').trim().replace(/^@+/, '');
  }
  function shopTitle() {
    return String(CFG.shopName || 'YUJIES SHOP').trim() || 'YUJIES SHOP';
  }

  /* ---------- Каталог ---------- */
  const PRODUCTS = [
    {
      id: 'banner',
      num: '01',
      type: 'banner',
      kicker: 'Баннер',
      title: 'Баннер',
      tag: '1280×512',
      rgb: '200, 255, 46',
      cardDesc: 'Широкий баннер для профиля и чата. Твой ник — в фирменной графике YUJIES.',
      description: 'Баннер, который делает профиль заметнее. Широкий формат, тёмная подложка, фирменные акценты YUJIES и место под твой ник — выглядит дорого даже в маленьком превью.',
      features: [
        'Широкий формат для профиля и чата',
        'Твой ник в фирменной графике',
        'Детали, сроки и цену согласуем в ЛС'
      ],
      message: 'Хочу заказать баннер в YUJIES SHOP. Расскажи, что нужно для заказа и сколько это стоит.'
    },
    {
      id: 'avatar',
      num: '02',
      type: 'avatar',
      kicker: 'Аватарка',
      title: 'Аватарка',
      tag: '512×512',
      rgb: '58, 214, 255',
      cardDesc: 'Именная аватарка в стиле YUJIES: твой ник, фирменная графика и аккуратная подача.',
      description: 'Аватарка, которую хочется поставить сразу. Собираем её под твой ник и характер: фирменные цвета YUJIES, чистая композиция и никакого визуального шума.',
      features: [
        'Именная аватарка в стиле YUJIES',
        'Фирменные цвета и аккуратная композиция',
        'Детали, сроки и цену согласуем в ЛС'
      ],
      message: 'Хочу заказать аватарку в YUJIES SHOP. Расскажи, что нужно для заказа и сколько это стоит.'
    },
    {
      id: 'pass',
      num: '03',
      type: 'pass',
      kicker: 'Проходка',
      title: 'Проходка в клан',
      tag: 'В клан',
      rgb: '255, 122, 26',
      cardDesc: 'Разовый вход в клан. Админ подтвердит условия и всё оформит в личке.',
      description: 'Проходка в клан оформляется напрямую через админа: он расскажет об условиях, проверит детали и добавит тебя в состав. Никаких автоматических списаний — только личная договорённость.',
      features: [
        'Оформление напрямую у админа',
        'Условия входа обсуждаем в ЛС',
        'Доступ в клан после подтверждения'
      ],
      message: 'Хочу оформить проходку в клан через YUJIES SHOP. Расскажи, какие условия и что нужно от меня.'
    },
    {
      id: 'boost',
      num: '04',
      type: 'boost',
      kicker: 'Буст',
      title: 'Буст',
      tag: 'По запросу',
      rgb: '255, 61, 154',
      cardDesc: 'Нужен буст, прокачка или помощь с задачей? Опиши цель — обсудим объём, сроки и стоимость в ЛС.',
      description: '',
      features: [],
      message: ''
    }
  ];
  const PRODUCT_MAP = new Map(PRODUCTS.map(function (p) { return [p.id, p]; }));
  const SHELF_ORDER = ['banner', 'avatar', 'pass', 'boost'];

  /* ---------- DOM ---------- */
  const sheet = document.getElementById('sheet');
  const panel = document.getElementById('sheetPanel');
  const toastEl = document.getElementById('toast');
  const topbar = document.getElementById('topbar');
  const shelf = document.getElementById('shelf');

  /* ---------- Утилиты ---------- */
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function haptic(kind) {
    if (!IS_TELEGRAM || !tg.HapticFeedback) return;
    try {
      if (kind === 'success' || kind === 'error' || kind === 'warning') tg.HapticFeedback.notificationOccurred(kind);
      else tg.HapticFeedback.impactOccurred(kind || 'light');
    } catch (e) { /* не критично */ }
  }
  function dmUrl(text) {
    const admin = adminUsername();
    if (!admin) return '';
    const base = 'https://t.me/' + encodeURIComponent(admin);
    return text ? base + '?text=' + encodeURIComponent(text) : base;
  }
  function openLink(url) {
    if (!url) return;
    try {
      if (IS_TELEGRAM && /^https:\/\/t\.me\//i.test(url) && typeof tg.openTelegramLink === 'function') {
        tg.openTelegramLink(url);
        return;
      }
    } catch (e) { /* пробуем запасной способ */ }
    try {
      window.open(url, '_blank', 'noopener');
    } catch (e) { /* пусть пользователь откроет ссылку вручную */ }
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        // В некоторых webview запрос к буферу может «зависнуть» — не ждём дольше 700 мс.
        const ok = await Promise.race([
          navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; }),
          new Promise(function (resolve) { setTimeout(function () { resolve(false); }, 700); })
        ]);
        if (ok) return true;
      }
    } catch (e) { /* пробуем запасной способ */ }
    try {
      const host = sheet && sheet.open ? panel : document.body;
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
      host.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* ---------- SVG-арты товаров ---------- */
  let artSeq = 0;
  function nextUid(prefix) { artSeq += 1; return prefix + '-' + artSeq; }

  function artAvatar(uid) {
    const ring = uid + '-ring';
    return '' +
      '<div class="art art-avatar">' +
        '<div class="art-avatar__wrap">' +
          '<svg class="art-avatar__disc" viewBox="0 0 260 260" fill="none" aria-hidden="true">' +
            '<defs>' +
              '<radialGradient id="' + uid + '-bg" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(92 78) rotate(52) scale(170)">' +
                '<stop stop-color="#1d4258"/><stop offset=".52" stop-color="#0f1c2a"/><stop offset="1" stop-color="#070c13"/>' +
              '</radialGradient>' +
              '<linearGradient id="' + ring + '" x1="64" y1="42" x2="198" y2="222" gradientUnits="userSpaceOnUse">' +
                '<stop stop-color="#f2ffc4"/><stop offset=".35" stop-color="#c8ff2e"/><stop offset=".7" stop-color="#3ad6ff"/><stop offset="1" stop-color="#ff7a1a"/>' +
              '</linearGradient>' +
              '<pattern id="' + uid + '-grid" width="14" height="14" patternUnits="userSpaceOnUse">' +
                '<path d="M14 0H0V14" stroke="rgba(255,255,255,.05)" stroke-width="1"/>' +
              '</pattern>' +
            '</defs>' +
            '<circle cx="130" cy="130" r="121" stroke="rgba(58,214,255,.34)" stroke-dasharray="1 8" stroke-linecap="round"/>' +
            '<rect x="126" y="1" width="8" height="8" fill="#c8ff2e" transform="rotate(45 130 5)"/>' +
            '<rect x="126" y="251" width="8" height="8" fill="#3ad6ff" transform="rotate(45 130 255)"/>' +
            '<circle cx="130" cy="130" r="94" fill="url(#' + uid + '-bg)" stroke="url(#' + ring + ')" stroke-width="5"/>' +
            '<circle cx="130" cy="130" r="84" fill="url(#' + uid + '-grid)" stroke="rgba(200,255,46,.34)" stroke-width="1"/>' +
            '<circle cx="130" cy="130" r="76" stroke="rgba(58,214,255,.22)" stroke-dasharray="2 6"/>' +
            '<g stroke="url(#' + ring + ')" stroke-width="1.2" opacity=".55" stroke-linecap="round">' +
              '<path d="M130 39v14M97 46l6 13M163 46l-6 13M68 66l10 10M192 66l-10 10"/>' +
            '</g>' +
            '<path d="M130 68 181 98v62l-51 30-51-30V98l51-30Z" fill="rgba(6,11,18,.9)" stroke="url(#' + ring + ')" stroke-width="2.6"/>' +
            '<path d="M130 86 167 130 130 174 93 130 130 86Z" stroke="rgba(58,214,255,.5)" stroke-width="1.2"/>' +
            '<path d="M130 98 154 142h-48l24-44Z" fill="url(#' + ring + ')"/>' +
            '<path d="M130 136v28" stroke="url(#' + ring + ')" stroke-width="6.5" stroke-linecap="round"/>' +
            '<circle cx="130" cy="95" r="3.5" fill="#e9ffa6"/>' +
            '<g fill="none" stroke="rgba(242,255,196,.55)" stroke-width="1.3" stroke-linecap="round">' +
              '<path d="M52 88h9M56.5 83.5v9"/><path d="M199 172h9M203.5 167.5v9"/><path d="M188 56h7M191.5 52.5v7"/>' +
            '</g>' +
          '</svg>' +
          '<span class="art-avatar__check"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg></span>' +
          '<span class="art-avatar__star art-avatar__star--a"></span>' +
          '<span class="art-avatar__star art-avatar__star--b"></span>' +
          '<span class="art-avatar__star art-avatar__star--c"></span>' +
        '</div>' +
      '</div>';
  }

  function artBanner(uid) {
    return '' +
      '<div class="art art-banner">' +
        '<div class="art-banner__frame">' +
          '<svg viewBox="0 0 420 170" role="img" aria-label="Превью баннера YUJIES SHOP">' +
            '<defs>' +
              '<linearGradient id="' + uid + '-bg" x1="0" y1="0" x2="420" y2="170" gradientUnits="userSpaceOnUse">' +
                '<stop stop-color="#162232"/><stop offset=".55" stop-color="#0b111b"/><stop offset="1" stop-color="#1c140a"/>' +
              '</linearGradient>' +
              '<radialGradient id="' + uid + '-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(336 72) rotate(90) scale(128)">' +
                '<stop stop-color="rgba(200,255,46,.36)"/><stop offset=".5" stop-color="rgba(200,255,46,.1)"/><stop offset="1" stop-color="rgba(200,255,46,0)"/>' +
              '</radialGradient>' +
              '<radialGradient id="' + uid + '-ember" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(24 178) rotate(-38) scale(150)">' +
                '<stop stop-color="rgba(255,122,26,.34)"/><stop offset="1" stop-color="rgba(255,122,26,0)"/>' +
              '</radialGradient>' +
              '<linearGradient id="' + uid + '-gold" x1="28" y1="44" x2="336" y2="130" gradientUnits="userSpaceOnUse">' +
                '<stop stop-color="#f2ffc4"/><stop offset=".5" stop-color="#c8ff2e"/><stop offset="1" stop-color="#ff9a45"/>' +
              '</linearGradient>' +
              '<pattern id="' + uid + '-grid" width="21" height="21" patternUnits="userSpaceOnUse">' +
                '<path d="M21 0H0V21" stroke="rgba(255,255,255,.045)" stroke-width="1"/>' +
              '</pattern>' +
            '</defs>' +
            '<rect width="420" height="170" fill="url(#' + uid + '-bg)"/>' +
            '<rect width="420" height="170" fill="url(#' + uid + '-grid)"/>' +
            '<rect width="420" height="170" fill="url(#' + uid + '-glow)"/>' +
            '<rect width="420" height="170" fill="url(#' + uid + '-ember)"/>' +
            '<path d="M13 34V13h28M407 34V13h-28M13 136v21h28M407 136v21h-28" stroke="url(#' + uid + '-gold)" stroke-width="1.4" opacity=".6"/>' +
            '<g stroke="url(#' + uid + '-gold)" fill="none">' +
              '<circle cx="332" cy="84" r="54" opacity=".4" stroke-dasharray="2 6"/>' +
              '<circle cx="332" cy="84" r="68" opacity=".22"/>' +
              '<circle cx="332" cy="84" r="66" opacity=".4" stroke-dasharray="30 12"/>' +
              '<path d="M332 8v8M332 152v8M256 84h8M400 84h8M279 31l6 6M385 137l-6-6M385 31l-6 6M279 137l6-6" opacity=".6" stroke-linecap="round"/>' +
            '</g>' +
            '<text x="27" y="75" font-family="Unbounded, sans-serif" font-weight="800" font-size="31" letter-spacing="-.5" fill="url(#' + uid + '-gold)">YUJIES</text>' +
            '<rect x="174" y="50" width="52" height="22" rx="7" fill="#c8ff2e"/>' +
            '<text x="200" y="64.5" text-anchor="middle" font-family="\'JetBrains Mono\', monospace" font-weight="700" font-size="9.5" letter-spacing="1.4" fill="#0b1000">SHOP</text>' +
            '<text x="28" y="99" font-family="\'JetBrains Mono\', monospace" font-weight="500" font-size="7.4" letter-spacing="2.3" fill="#d7e0ea">ТВОЙ ПРОФИЛЬ · ТВОЙ СТИЛЬ</text>' +
            '<path d="M28 109h150" stroke="url(#' + uid + '-gold)" stroke-width="1" opacity=".6"/>' +
            '<text x="28" y="127" font-family="\'JetBrains Mono\', monospace" font-weight="500" font-size="6.9" letter-spacing="1.7" fill="#8b95a7">АВАТАРКА · БАННЕР · ПРОХОДКА · БУСТ</text>' +
            '<circle cx="332" cy="84" r="42" fill="#0a1019" stroke="url(#' + uid + '-gold)" stroke-width="2.4"/>' +
            '<path d="M332 48 362 66v36l-30 18-30-18V66l30-18Z" fill="rgba(6,11,18,.6)" stroke="rgba(200,255,46,.38)" stroke-width="1.2"/>' +
            '<path d="M332 60 346.5 86h-29L332 60Z" fill="url(#' + uid + '-gold)"/>' +
            '<path d="M332 82v20" stroke="#c8ff2e" stroke-width="4.4" stroke-linecap="round"/>' +
            '<rect x="349" y="119" width="48" height="17" rx="8.5" fill="rgba(7,10,15,.66)" stroke="rgba(200,255,46,.34)"/>' +
            '<text x="373" y="130.5" text-anchor="middle" font-family="\'JetBrains Mono\', monospace" font-weight="700" font-size="6.4" letter-spacing="1.2" fill="#c8ff2e">DIGITAL GOODS</text>' +
          '</svg>' +
          '<span class="art-banner__shine" aria-hidden="true"></span>' +
        '</div>' +
      '</div>';
  }

  function artPass() {
    return '' +
      '<div class="art art-pass">' +
        '<div class="pass-ticket">' +
          '<div class="pass-ticket__main">' +
            '<span class="pass-ticket__kicker">YUJIES SHOP · доступ</span>' +
            '<strong class="pass-ticket__title">Проходка<br>в клан</strong>' +
            '<div class="pass-ticket__bottom">' +
              '<span class="pass-ticket__barcode" aria-hidden="true"></span>' +
              '<span class="pass-ticket__num">№ 0007</span>' +
            '</div>' +
          '</div>' +
          '<div class="pass-ticket__stub" aria-hidden="true">' +
            '<svg viewBox="0 0 32 32" fill="none"><path d="M11 5h11v22H11" stroke="#1b0e04" stroke-width="2" stroke-linejoin="round"/><path d="M6 16h15m0 0-5-5m5 5-5 5" stroke="#1b0e04" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '<span class="pass-ticket__stub-text">clan<br>entry<br>pass</span>' +
            '<span class="pass-ticket__stub-dot">◆</span>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function artBoost(uid) {
    return '' +
      '<div class="art art-boost">' +
        '<span class="art-boost__streaks" aria-hidden="true"></span>' +
        '<span class="art-boost__word" aria-hidden="true">Буст</span>' +
        '<svg class="art-boost__bolt" viewBox="0 0 110 150" fill="none" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="' + uid + '-bolt" x1="28" y1="10" x2="86" y2="142" gradientUnits="userSpaceOnUse">' +
              '<stop stop-color="#ffe1ef"/><stop offset=".34" stop-color="#ff5aa5"/><stop offset=".72" stop-color="#ff6a3a"/><stop offset="1" stop-color="#d63d12"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<path d="M70 4 16 84h35l-12 62 64-86H63L70 4Z" fill="url(#' + uid + '-bolt)" stroke="#ffe1ef" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<path d="M70 4 63 61h38" stroke="#ffe1ef" stroke-width="1.2" opacity=".55"/>' +
          '<path d="M49 92 41 131" stroke="#a92c0a" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>' +
        '</svg>' +
        '<span class="art-boost__chip"><svg class="icon" aria-hidden="true"><use href="#i-chat"/></svg>Обсудим в ЛС</span>' +
      '</div>';
  }

  function artHTML(product, prefix) {
    const uid = nextUid(prefix || 'art');
    if (product.type === 'avatar') return artAvatar(uid);
    if (product.type === 'banner') return artBanner(uid);
    if (product.type === 'pass') return artPass();
    return artBoost(uid);
  }

  /* ---------- Заявки и переход в чат ---------- */
  function productMessage(p) {
    return 'Привет! Пишу из ' + shopTitle() + '.\n' + p.message;
  }
  function boostMessage(type, details) {
    return [
      'Привет! Пишу из ' + shopTitle() + '.',
      'Хочу обсудить буст.',
      '• Направление: ' + (type || 'Другое'),
      '• Задача: ' + (details || 'расскажу в чате')
    ].join('\n');
  }
  function startDm(text) {
    const admin = adminUsername();
    if (!admin) {
      showToast('Чат недоступен: в настройках не указан админ');
      return;
    }
    haptic('medium');
    const copied = copyText(text);
    openLink(dmUrl(text));
    copied.then(function (ok) {
      showToast(ok
        ? 'Текст заявки скопирован — вставь его в чат, если Telegram не подставил сам'
        : 'Открываем чат с @' + admin + ' — расскажи, что тебе нужно');
      if (ok) haptic('success');
    });
  }
  function buyProduct(id) {
    const p = PRODUCT_MAP.get(id);
    if (!p) return;
    startDm(productMessage(p));
  }

  /* ---------- Telegram WebApp ---------- */
  function applySafeAreas() {
    if (!IS_TELEGRAM || !tg) return;
    try {
      const safe = tg.safeAreaInset || {};
      const content = tg.contentSafeAreaInset || {};
      const top = Math.max(0, (Number(safe.top) || 0) + (Number(content.top) || 0));
      const bottom = Math.max(0, (Number(safe.bottom) || 0) + (Number(content.bottom) || 0));
      document.documentElement.style.setProperty('--tg-safe-top', top + 'px');
      document.documentElement.style.setProperty('--tg-safe-bottom', bottom + 'px');
    } catch (e) { /* старые версии Telegram */ }
  }
  function syncBackButton() {
    if (!IS_TELEGRAM || !tg || !tg.BackButton) return;
    try {
      if (sheet.open) tg.BackButton.show();
      else tg.BackButton.hide();
    } catch (e) { /* ignore */ }
  }
  function handleBackButton() {
    if (sheet.open) closeSheet();
  }
  function initTelegram() {
    if (!IS_TELEGRAM || !tg) return;
    try {
      tg.ready();
      tg.expand();
      if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#05070b');
      if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#05070b');
      if (typeof tg.setBottomBarColor === 'function') tg.setBottomBarColor('#05070b');
      if (typeof tg.disableVerticalSwipes === 'function') tg.disableVerticalSwipes();
      if (typeof tg.onEvent === 'function') {
        tg.onEvent('viewportChanged', applySafeAreas);
        tg.onEvent('safeAreaChanged', applySafeAreas);
        tg.onEvent('contentSafeAreaChanged', applySafeAreas);
      }
      if (tg.BackButton && typeof tg.BackButton.on === 'function') {
        tg.BackButton.on('backButtonClicked', handleBackButton);
      }
      applySafeAreas();
      syncBackButton();
    } catch (e) {
      console.warn('[YUJIES SHOP] Telegram WebApp:', e);
    }
  }

  /* ---------- Настройки: ссылки и упоминания админа ---------- */
  function syncConfig() {
    const admin = adminUsername();
    if (!admin) return;
    $$('a[data-dm]').forEach(function (a) { a.href = 'https://t.me/' + admin; });
    if (admin.toLowerCase() === 'webcodim') return;

    // Если админ изменён в config.js — заменяем видимые упоминания @webcodim.
    const re = /@webcodim/gi;
    const replace = '@' + admin;
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && re.test(node.nodeValue)) {
          re.lastIndex = 0;
          node.nodeValue = node.nodeValue.replace(re, replace);
        }
      }
      re.lastIndex = 0;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', String(meta.getAttribute('content') || '').replace(re, replace));
      const ns = document.querySelector('.noscript a');
      if (ns) { ns.href = 'https://t.me/' + admin; ns.textContent = replace; }
    } catch (e) { /* не критично */ }
  }

  /* ---------- Витрина ---------- */
  function productCardHTML(p) {
    const isBoost = p.type === 'boost';
    const admin = adminUsername();
    const via = isBoost ? 'Стоимость — <b>по запросу</b>' : 'Цена — <b>в ЛС</b>';
    const viaIcon = isBoost ? 'i-bolt' : 'i-chat';
    const label = isBoost
      ? 'Обсудить буст с админом' + (admin ? ' @' + admin : '')
      : 'Купить: ' + p.title + ' — написать админу' + (admin ? ' @' + admin : '');
    return '' +
      '<article class="card card--' + p.type + '" data-product="' + p.id + '">' +
        '<div class="card__top">' +
          '<span class="card__index"><b>' + esc(p.num) + '</b><i></i>' + esc(p.kicker) + '</span>' +
          '<span class="card__tag">' + esc(p.tag) + '</span>' +
        '</div>' +
        '<div class="card__art">' + artHTML(p, 'card') + '</div>' +
        '<div class="card__content">' +
          '<h3 class="card__title">' + esc(p.title) + '</h3>' +
          '<p class="card__desc">' + esc(p.cardDesc) + '</p>' +
        '</div>' +
        '<div class="card__foot">' +
          '<span class="card__via"><svg class="icon" aria-hidden="true"><use href="#' + viaIcon + '"/></svg><span>' + via + '</span></span>' +
          '<button class="card__btn" type="button" data-open-product="' + p.id + '" aria-label="' + esc(label) + '">' +
            (isBoost ? 'Обсудить' : 'Купить') +
            '<svg class="icon" aria-hidden="true"><use href="#' + (isBoost ? 'i-chat' : 'i-arrow-ur') + '"/></svg>' +
          '</button>' +
        '</div>' +
      '</article>';
  }
  function renderShelf() {
    if (!shelf) return;
    shelf.innerHTML = SHELF_ORDER.map(function (id) { return productCardHTML(PRODUCT_MAP.get(id)); }).join('');
  }

  /* ---------- Шторка ---------- */
  let sheetState = { type: null, productId: null };
  let lastFocus = null;
  let toastTimer = null;

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    const host = sheet && sheet.open ? panel : document.body;
    if (toastEl.parentNode !== host) host.appendChild(toastEl);
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 3400);
  }

  function closeButtonHTML() {
    return '<button class="sheet__close" type="button" data-action="close-sheet" aria-label="Закрыть"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>';
  }

  function sheetDetailHTML(p) {
    const admin = adminUsername();
    const primary = admin
      ? '<button class="btn btn--lime btn--wide" type="button" data-action="buy-product" data-id="' + p.id + '" data-autofocus>' +
          '<svg class="icon" aria-hidden="true"><use href="#i-send"/></svg> Купить у @' + esc(admin) +
        '</button>'
      : '<button class="btn btn--lime btn--wide" type="button" disabled>Админ пока не указан</button>';
    return '' +
      closeButtonHTML() +
      '<div class="sheet__visual sheet__visual--' + p.type + '" style="--sheet-rgb:' + p.rgb + '">' + artHTML(p, 'sheet') + '</div>' +
      '<div class="sheet__scroll">' +
        '<div class="sheet__kicker">' + esc(p.num) + ' · ' + esc(p.kicker) + '</div>' +
        '<h2 class="sheet__title" id="sheetTitle">' + esc(p.title) + '</h2>' +
        '<p class="sheet__text">' + esc(p.description) + '</p>' +
        '<ul class="sheet__features">' + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<div class="note-line">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-chat"/></svg>' +
          '<span><b>Оформление — в ЛС.</b> ' + (admin
            ? 'Напиши админу @' + esc(admin) + ': он подтвердит детали, назовёт цену и сроки.'
            : 'Укажите админа в настройках, чтобы открыть чат.') + '</span>' +
        '</div>' +
        '<div class="sheet__actions">' + primary + '</div>' +
        '<p class="sheet__hint">Откроется чат с <b>' + (admin ? '@' + esc(admin) : 'админом') + '</b>. Текст заявки скопируется в буфер — вставь его в чат, если Telegram не подставит сам.</p>' +
      '</div>';
  }

  function sheetBoostHTML() {
    const admin = adminUsername();
    const p = PRODUCT_MAP.get('boost');
    const types = ['Прокачка', 'Рейтинг', 'Задания', 'Награды', 'Другое'];
    const chips = types.map(function (v, i) {
      return '<label class="chip-radio"><input type="radio" name="boostType" value="' + v + '"' + (i === 0 ? ' checked' : '') + '><span>' + v + '</span></label>';
    }).join('');
    return '' +
      closeButtonHTML() +
      '<div class="sheet__visual sheet__visual--boost" style="--sheet-rgb:' + p.rgb + '">' + artBoost(nextUid('boost')) + '</div>' +
      '<form class="sheet__scroll" id="boostForm" novalidate>' +
        '<div class="sheet__kicker">04 · Буст</div>' +
        '<h2 class="sheet__title" id="sheetTitle">Буст по запросу</h2>' +
        '<p class="sheet__text">Цена на буст зависит от задачи. Расскажи, что нужно, и админ' + (admin ? ' @' + esc(admin) : '') + ' согласует объём, сроки и стоимость в личном чате.</p>' +
        '<div class="field">' +
          '<div class="field__label" id="boostTypeLabel">Направление</div>' +
          '<div class="chips" role="radiogroup" aria-labelledby="boostTypeLabel">' + chips + '</div>' +
        '</div>' +
        '<div class="field">' +
          '<label class="field__label" for="boostDetails">Детали задачи <span id="boostCounter">0 / 300</span></label>' +
          '<textarea class="textarea" id="boostDetails" name="details" maxlength="300" rows="3" placeholder="Например: поднять рейтинг до максимума за неделю, играю по вечерам"></textarea>' +
        '</div>' +
        '<div class="note-line note-line--ember">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg>' +
          '<span><b>Цену и сроки</b> фиксируем в ЛС до старта работ. На сайте никаких оплат нет.</span>' +
        '</div>' +
        '<div class="sheet__actions">' +
          '<button class="btn btn--lime btn--wide" type="submit"' + (admin ? '' : ' disabled') + ' data-autofocus><svg class="icon" aria-hidden="true"><use href="#i-send"/></svg> Написать' + (admin ? ' @' + esc(admin) : ' админу') + '</button>' +
        '</div>' +
        '<p class="sheet__hint">Откроется чат с <b>' + (admin ? '@' + esc(admin) : 'админом') + '</b>. Текст заявки скопируется в буфер — вставь его в чат, если Telegram не подставит сам.</p>' +
      '</form>';
  }

  function renderSheet(html, state) {
    const toastInside = Boolean(toastEl && toastEl.parentNode === panel);
    sheetState = Object.assign({ type: null, productId: null }, state || {});
    panel.innerHTML = html;
    if (toastInside && toastEl) panel.appendChild(toastEl);
    const scroller = panel.querySelector('.sheet__scroll');
    if (scroller) scroller.scrollTop = 0;
  }

  function openSheet(html, state) {
    if (!sheet || !panel) return;
    if (!sheet.open) lastFocus = document.activeElement && document.activeElement.focus ? document.activeElement : null;
    renderSheet(html, state);
    document.body.classList.add('modal-open');
    if (!sheet.open) {
      if (typeof sheet.showModal === 'function') sheet.showModal();
      else sheet.setAttribute('open', '');
    }
    syncBackButton();
    setTimeout(function () {
      if (!sheet.open) return;
      const target = panel.querySelector('[data-autofocus]') || panel.querySelector('.sheet__close');
      if (target) {
        try { target.focus({ preventScroll: true }); } catch (e) { try { target.focus(); } catch (e2) { /* ignore */ } }
      }
    }, 40);
  }

  function onSheetClosed() {
    if (sheet.open) return;
    const wasOpen = sheetState.type !== null || document.body.classList.contains('modal-open');
    sheetState = { type: null, productId: null };
    document.body.classList.remove('modal-open');
    if (toastEl && toastEl.parentNode === panel) document.body.appendChild(toastEl);
    panel.innerHTML = '';
    syncBackButton();
    if (wasOpen && lastFocus && document.contains(lastFocus)) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    lastFocus = null;
  }

  function closeSheet() {
    if (!sheet) return;
    if (sheet.open) {
      try { sheet.close(); } catch (e) { sheet.removeAttribute('open'); }
    }
    onSheetClosed();
  }

  function openProduct(id) {
    const p = PRODUCT_MAP.get(id);
    if (!p) return;
    if (p.type === 'boost') { openBoostSheet(); return; }
    haptic('light');
    openSheet(sheetDetailHTML(p), { type: 'product', productId: p.id });
  }
  function openBoostSheet() {
    haptic('light');
    openSheet(sheetBoostHTML(), { type: 'boost', productId: 'boost' });
  }

  function handleBoostSubmit(e) {
    const form = e.target;
    if (!form || form.id !== 'boostForm') return;
    e.preventDefault();
    const checked = form.querySelector('input[name="boostType"]:checked');
    const type = checked ? checked.value : 'Другое';
    const ta = form.querySelector('#boostDetails');
    const details = ta ? ta.value.trim().replace(/\s+/g, ' ') : '';
    startDm(boostMessage(type, details));
  }

  /* ---------- Навигация по странице ---------- */
  const SECTIONS = ['catalog', 'how', 'faq'];

  function setActiveNav(id) {
    $$('.topnav__btn[data-scroll]').forEach(function (b) {
      const on = b.getAttribute('data-scroll') === id;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    $$('.tab[data-scroll]').forEach(function (b) {
      const on = b.getAttribute('data-scroll') === id;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    haptic('light');
    const offset = (topbar ? topbar.offsetHeight : 0) + (window.innerWidth <= 640 ? 10 : 18);
    const y = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - offset);
    window.scrollTo({ top: y, left: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    setActiveNav(id);
  }

  function updateOnScroll() {
    if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 8);
    const headerH = topbar ? topbar.offsetHeight : 0;
    const doc = document.documentElement;
    const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 4;
    let current = SECTIONS[0];
    if (atBottom) {
      current = SECTIONS[SECTIONS.length - 1];
    } else {
      for (let i = 0; i < SECTIONS.length; i++) {
        const el = document.getElementById(SECTIONS[i]);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (window.scrollY + headerH + 130 >= top) current = SECTIONS[i];
      }
    }
    setActiveNav(current);
  }

  /* ---------- События ---------- */
  function bindEvents() {
    // Клики: навигация, ссылки в Telegram, товары, действия в шторке.
    document.addEventListener('click', function (e) {
      const el = e.target && e.target.closest
        ? e.target.closest('[data-scroll], [data-dm], [data-open-product], [data-action]')
        : null;
      if (!el) return;

      if (el.hasAttribute('data-scroll')) {
        e.preventDefault();
        scrollToSection(el.getAttribute('data-scroll'));
        return;
      }
      if (el.hasAttribute('data-dm')) {
        e.preventDefault();
        haptic('light');
        openLink(el.getAttribute('href') || dmUrl(''));
        return;
      }
      if (el.hasAttribute('data-open-product')) {
        e.preventDefault();
        openProduct(el.getAttribute('data-open-product'));
        return;
      }
      const action = el.getAttribute('data-action');
      if (action === 'close-sheet') { e.preventDefault(); closeSheet(); return; }
      if (action === 'buy-product') { e.preventDefault(); buyProduct(el.getAttribute('data-id')); return; }
    });

    if (sheet) {
      // Клик по подложке (сам dialog вне панели).
      sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
      // Esc не должен закрывать шторку «нативно» в обход очистки состояния.
      sheet.addEventListener('cancel', function (e) { e.preventDefault(); closeSheet(); });
      // Страховка, если браузер закрыл dialog сам.
      sheet.addEventListener('close', function () { if (!sheet.open) onSheetClosed(); });
      sheet.addEventListener('submit', handleBoostSubmit);
      sheet.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'boostDetails') {
          const counter = document.getElementById('boostCounter');
          if (counter) counter.textContent = e.target.value.length + ' / 300';
        }
      });
      sheet.addEventListener('change', function (e) {
        if (e.target && e.target.name === 'boostType') haptic('light');
      });
    }

    // Обработчик лёгкий (3 секции), поэтому не зависим от requestAnimationFrame:
    // в фоновых webview он может не тикать, а подсветка разделов должна работать.
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });

    // FAQ: открыт только один вопрос за раз.
    const faq = document.querySelector('.faq');
    if (faq) {
      faq.addEventListener('toggle', function (e) {
        const item = e.target;
        if (item && item.tagName === 'DETAILS' && item.open) {
          $$('details', faq).forEach(function (d) { if (d !== item) d.open = false; });
        }
      }, true);
    }
  }

  /* ---------- Старт ---------- */
  function init() {
    syncConfig();
    initTelegram();
    renderShelf();
    bindEvents();
    updateOnScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
