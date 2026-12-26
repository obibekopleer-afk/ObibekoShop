/* ============================================================
   Obibeko shop — Telegram Mini App (design prototype)
   ============================================================ */
(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmtNum = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  const fmt = (n) => `${fmtNum(n)}\u00A0₽`;
  const norm = (s = '') => String(s).toLowerCase().replace(/ё/g, 'е').trim();
  const plural = (n, forms) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  };
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const orderNo = () => 'MS-' + String(Math.floor(10000 + Math.random() * 89999));
  const tradeNo = () => 'TR-' + String(Math.floor(1000 + Math.random() * 8999));

  /* ---------- Telegram bridge ---------- */
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) {
    try {
      tg.ready(); tg.expand();
      tg.setHeaderColor && tg.setHeaderColor('#080c11');
      tg.setBackgroundColor && tg.setBackgroundColor('#080c11');
      tg.disableVerticalSwipes && tg.disableVerticalSwipes();
    } catch (e) { /* noop */ }
  }
  const tgUser = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
  const user = {
    id: tgUser && tgUser.id ? String(tgUser.id) : 'demo',
    name: (tgUser && tgUser.first_name) || 'Алексей',
    photo: (tgUser && tgUser.photo_url) || '',
  };
  const ownerParam = new URLSearchParams(window.location.search).get('owner');
  const isDemoBrowser = !tgUser;
  const isOwner = isDemoBrowser || Boolean(tgUser && ownerParam && String(tgUser.id) === ownerParam);
  function haptic(type = 'light') {
    try {
      if (!tg) return;
      if (type === 'success' || type === 'error' || type === 'warning') tg.HapticFeedback.notificationOccurred(type);
      else if (type === 'select') tg.HapticFeedback.selectionChanged();
      else tg.HapticFeedback.impactOccurred(type);
    } catch (e) { /* noop */ }
  }

  /* ---------- icons ---------- */
  const ICONS = {
    catalog: '<path d="M4 9.5 5.6 4h12.8L20 9.5"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6"/>',
    trade: '<path d="M4 8h15l-3.5-3.5"/><path d="M20 16H5l3.5 3.5"/>',
    chat: '<path d="M20.5 11.5a8.2 8.2 0 0 1-11.9 7.2L4 20l1.4-4.2a8.2 8.2 0 1 1 15.1-4.3Z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
    heart: '<path d="M12 20s-7.2-4.4-9.2-8.5C1.3 8.2 3.1 4.8 6.5 4.3c2-.3 3.9.7 5.5 2.8 1.6-2.1 3.5-3.1 5.5-2.8 3.4.5 5.2 3.9 3.7 7.2C19.2 15.6 12 20 12 20Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
    check: '<path d="m5 12.5 4.3 4.3L19 7"/>',
    'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    send: '<path d="M21 3 10.2 13.8M21 3l-6.7 18-4.1-7.2L3 9.7 21 3Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.7-3.7 3.5-5.6 7.5-5.6s6.8 1.9 7.5 5.6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h12v4M3 7v10a2 2 0 0 0 2 2h14V9H5a2 2 0 0 1-2-2Z"/><path d="M16 14h.01"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 8.2A7 7 0 0 1 19 10M17.9 15.8A7 7 0 0 1 5 14"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.5-3.1 2.8-4.9 6.5-4.9s6 1.8 6.5 4.9"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M17.5 15c2.2.5 3.6 2 4 4.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    shield: '<path d="M12 3 5 6v5.5c0 4 2.9 7.3 7 9.5 4.1-2.2 7-5.5 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15 10"/>',
    zap: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    sparkles: '<path d="m12 3 1.7 4.6L18 9.3l-4.3 1.7L12 15.6l-1.7-4.6L6 9.3l4.3-1.7L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    bot: '<rect x="4" y="7" width="16" height="12" rx="4"/><path d="M12 7V3.5M9 13h.01M15 13h.01M9 16h6"/>',
    store: '<path d="M4 9.5 5.6 4h12.8L20 9.5"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
    'map-pin': '<path d="M12 21s6.5-5.3 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.7 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
    pod: '<rect x="8" y="3.5" width="8" height="17" rx="3"/><path d="M10 7h4M10 15.5h4"/><circle cx="12" cy="12" r="1"/>',
    disposable: '<rect x="9" y="2.5" width="6" height="19" rx="3"/><path d="M10.5 5.5h3M10 17.5h4"/>',
    box: '<rect x="5" y="7" width="14" height="13" rx="3"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M9 12h6M12 9v6"/>',
    coil: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 5v4M12 15v4M5 12h4M15 12h4"/>',
  };
  function icon(name, cls = '') {
    const body = ICONS[name] || '';
    return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }
  const star = '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z"/></svg>';

  /* ---------- catalog data ---------- */
  const CATEGORIES = [
    { id: 'all', label: 'Все', emoji: '✦' },
    { id: 'liquid', label: 'Жидкости', emoji: '💧' },
    { id: 'pod', label: 'POD-системы', emoji: '💨' },
    { id: 'disposable', label: 'Одноразки', emoji: '⚡' },
    { id: 'accessory', label: 'Аксессуары', emoji: '🔧' },
  ];
  const CATEGORY_LABEL = { liquid: 'Жидкости', pod: 'POD-системы', disposable: 'Одноразки', accessory: 'Аксессуары' };
  const opt = (id, name, emoji = '', t = ['#40546b', '#18232f']) => ({ id, name, emoji, t });

  const PRODUCTS = [
    {
      id: 'dual', name: 'DUAL', kicker: 'SALT', category: 'liquid', kind: 'liquid',
      price: 400, oldPrice: 0, badge: 'Хит', badgeClass: 'hit', rating: 4.9, sold: 324,
      tagline: 'Кислый виноград манго 🍇🥭', cardSub: 'SALT · 30 мл · 8 вкусов',
      packLines: ['КИСЛЫЙ', 'ВИНОГРАД', 'МАНГО'], volume: '30 мл',
      photo: 'assets/dual-sour-grape-mango.webp',
      description: 'Сочная соль для POD-систем: кислый виноград, спелый манго и мягкая прохлада. Крепость 20 мг, объём 30 мл.',
      optionsTitle: 'Вкусы',
      palette: { artA: '#b9682a', artB: '#3a2315', boxA: '#ffb43f', boxB: '#e85a1c', bottleA: '#fff0c2', bottleB: '#ffab35', ink: '#22160a', fruit: '#9bcf45', fruit2: '#ffe45c', accent: '#ffd45a', screen: '#ffd27a' },
      options: [
        opt('sour-grape-mango', 'Кислый виноград манго', '🍇🥭', ['#e9c63a', '#7f9a2b']),
        opt('lemon-kiwi', 'Кислый лимон киви', '🥝🍋', ['#9acb4d', '#3c5a22']),
        opt('lemon-pie', 'Лимонный пирог', '🍋🥧', ['#f0c85a', '#8a5a22']),
        opt('sour-cranberry', 'Кислая клюква в сахарной пудре', '🍬🍬', ['#e3566e', '#5e1d2d']),
        opt('kiwi-guava', 'Киви гуава', '🥝🍈', ['#8fcf6a', '#346a3e']),
        opt('lemon-candy', 'Лимонные леденцы', '🍋🍭', ['#ffd66b', '#a7742c']),
        opt('banana-cookie', 'Печенье банан', '🍪🍌', ['#e8b96f', '#7a5529']),
        opt('sour-orange', 'Кислый апельсин', '🍊🍋', ['#ffae4a', '#a64a1b']),
      ],
    },
    {
      id: 'anarchy', name: 'ANARCHY X5', kicker: '14 ВКУСОВ', category: 'liquid', kind: 'liquid',
      price: 650, oldPrice: 790, badge: '−18%', badgeClass: '', rating: 4.8, sold: 218,
      tagline: 'Малина · манго · лёд', cardSub: '14 вкусов · 30 мл',
      packLines: ['МАЛИНА', 'ЛЁД'], volume: '30 мл',
      description: 'Яркая ягодная линейка с холодком. Насыщенный вкус, удобный флакон 30 мл и любимые сочетания на каждый день.',
      optionsTitle: 'Вкусы',
      palette: { artA: '#5a3ca8', artB: '#1b1234', boxA: '#7a42e8', boxB: '#2f1a6e', bottleA: '#ff6b5e', bottleB: '#b0243a', ink: '#fff7fb', fruit: '#ff5c5c', fruit2: '#ffb84d', accent: '#ff4f8b', screen: '#ffd27a' },
      options: [
        opt('raspberry-ice', 'Малина лёд', '🍓🧊', ['#e24a6d', '#5a1730']),
        opt('mango-passion', 'Манго маракуйя', '🥭✨', ['#ffb347', '#a34d19']),
        opt('blackcurrant', 'Чёрная смородина', '🫐', ['#6d5bd0', '#261c58']),
        opt('sour-cherry', 'Кислая вишня', '🍒', ['#d7364f', '#55111d']),
        opt('watermelon', 'Арбузный бриз', '🍉', ['#ff7585', '#3e7c4c']),
        opt('melon', 'Дыня кулер', '🍈', ['#b6e36c', '#4c6f2c']),
      ],
    },
    {
      id: 'berry-bomb', name: 'BERRY BOMB', kicker: 'SALT', category: 'liquid', kind: 'liquid',
      price: 450, oldPrice: 0, badge: '', badgeClass: '', rating: 4.7, sold: 146,
      tagline: 'Лесные ягоды и ежевика', cardSub: 'SALT · 30 мл · 5 вкусов',
      packLines: ['ЛЕСНЫЕ', 'ЯГОДЫ'], volume: '30 мл',
      description: 'Взрывной ягодный микс: ежевика, малина и лёгкая кислинка. Для тех, кто любит насыщенные фруктовые вкусы.',
      optionsTitle: 'Вкусы',
      palette: { artA: '#8a2e67', artB: '#2a1229', boxA: '#ff4f9a', boxB: '#7a1d5a', bottleA: '#ffe1ef', bottleB: '#ff6aa8', ink: '#34102a', fruit: '#c0265e', fruit2: '#ff9ec7', accent: '#ffd0e5', screen: '#ffb3d9' },
      options: [
        opt('forest-berry', 'Лесные ягоды', '🫐🍓', ['#7c4bd0', '#3e1c5c']),
        opt('blackberry', 'Ежевика', '🍇', ['#8a4fc9', '#3b1a5e']),
        opt('raspberry', 'Малина', '🍓', ['#ef5a82', '#6e1e3c']),
        opt('strawberry', 'Клубника', '🍓', ['#ff6a78', '#8f2433']),
        opt('berry-mix', 'Ягодный микс', '🍓🫐', ['#c64b95', '#512356']),
      ],
    },
    {
      id: 'cola-ice', name: 'COLA ICE', kicker: 'SALT', category: 'liquid', kind: 'liquid',
      price: 420, oldPrice: 0, badge: 'NEW', badgeClass: 'new', rating: 4.8, sold: 89,
      tagline: 'Кола со льдом', cardSub: 'SALT · 30 мл · 4 вкуса',
      packLines: ['КОЛА', 'СО ЛЬДОМ'], volume: '30 мл',
      description: 'Классическая кола с карамельными нотами и свежим холодком. Освежающий вкус, который не надоедает.',
      optionsTitle: 'Вкусы',
      palette: { artA: '#4a3324', artB: '#14222a', boxA: '#b21f2d', boxB: '#4a131b', bottleA: '#d8f3ff', bottleB: '#74c9e8', ink: '#10222c', fruit: '#7b3b22', fruit2: '#bfe9ff', accent: '#ffd36e', screen: '#a8e6ff' },
      options: [
        opt('cola-ice', 'Кола со льдом', '🥤🧊', ['#7b4a31', '#2d1a14']),
        opt('cherry-cola', 'Вишнёвая кола', '🍒🥤', ['#a12c3d', '#3c1219']),
        opt('vanilla-cola', 'Ванильная кола', '🥤🍦', ['#b47a4a', '#4c2c1c']),
        opt('lemon-cola', 'Лимонная кола', '🍋🥤', ['#c99a3e', '#4f3718']),
      ],
    },
    {
      id: 'aegis-hero', name: 'Aegis Hero H45', kicker: 'Classic', category: 'pod', kind: 'pod',
      price: 2350, oldPrice: 2690, badge: 'Выбор профи', badgeClass: '', rating: 4.9, sold: 174,
      tagline: 'POD-система · 45 Вт · 1200 мА·ч', cardSub: 'Classic · 45 Вт · IP67',
      packLines: ['AEGIS', 'HERO'], screen: '45W',
      description: 'Защищённый корпус IP67, регулировка мощности до 45 Вт и картриджи серии H. Надёжный выбор на каждый день.',
      optionsTitle: 'Цвет',
      palette: { artA: '#5a4b3b', artB: '#16181b', boxA: '#2b2d31', boxB: '#0f1114', bottleA: '#3d3f44', bottleB: '#141518', ink: '#f5f7fa', fruit: '#c7a16b', fruit2: '#8a94a0', accent: '#c7a16b', screen: '#ffd27a' },
      options: [
        opt('black', 'Black', '⚫', ['#4b4f55', '#16181b']),
        opt('silver', 'Silver', '⚪', ['#b9c2cb', '#55606c']),
        opt('ocean-blue', 'Ocean Blue', '🔵', ['#3f83c4', '#17365c']),
      ],
    },
    {
      id: 'pasta-kit', name: 'PASTA II KIT', kicker: 'PASTA', category: 'pod', kind: 'pod',
      price: 1490, oldPrice: 1790, badge: 'Новинка', badgeClass: 'new', rating: 4.8, sold: 67,
      tagline: 'Стартовый набор · 2 картриджа', cardSub: 'Комплект · 2 картриджа',
      packLines: ['PASTA', 'II KIT'], screen: 'KIT',
      description: 'Готовый стартовый набор: компактный девайс, два сменных картриджа и кабель для зарядки в комплекте.',
      optionsTitle: 'Цвет',
      palette: { artA: '#34553f', artB: '#11211a', boxA: '#4f8a5b', boxB: '#1d3d2a', bottleA: '#3f7d57', bottleB: '#153524', ink: '#f2fff5', fruit: '#b7d98a', fruit2: '#f2fff5', accent: '#a8e6c1', screen: '#a8f0c6' },
      options: [
        opt('forest', 'Forest Green', '🌲', ['#4c9362', '#1b4229']),
        opt('midnight', 'Midnight Black', '🌙', ['#3a4048', '#101317']),
        opt('sand', 'Sand Beige', '🏜️', ['#d3bb94', '#6f5a3d']),
      ],
    },
    {
      id: 'xros-mini', name: 'XROS 4 Mini', kicker: 'VAPORESSO', category: 'pod', kind: 'pod',
      price: 1890, oldPrice: 0, badge: '', badgeClass: '', rating: 4.8, sold: 112,
      tagline: 'POD-система · 1000 мА·ч', cardSub: '1000 мА·ч · 3 мл',
      packLines: ['XROS', '4 MINI'], screen: '40W',
      description: 'Лёгкая POD-система с регулировкой тяги и надёжной зарядкой Type-C. Картриджи XROS Corex 2.0 в комплекте.',
      optionsTitle: 'Цвет',
      palette: { artA: '#365172', artB: '#111b2b', boxA: '#3f7ac2', boxB: '#18345c', bottleA: '#5a9be0', bottleB: '#1d3f6c', ink: '#f5f9ff', fruit: '#9bd8ff', fruit2: '#e6f4ff', accent: '#9bd8ff', screen: '#a8e0ff' },
      options: [
        opt('ice-blue', 'Ice Blue', '🧊', ['#5a9be0', '#1d3f6c']),
        opt('graphite', 'Graphite', '⚫', ['#555e6a', '#1a1f26']),
        opt('rose', 'Rose Pink', '🌸', ['#e88aad', '#6e2c49']),
      ],
    },
    {
      id: 'pasito-2', name: 'PASITO II', kicker: 'SMOANT', category: 'pod', kind: 'pod',
      price: 3490, oldPrice: 3990, badge: '3D-обзор', badgeClass: 'new', rating: 4.8, sold: 86,
      tagline: 'POD-мод · 80 Вт · 2500 мА·ч', cardSub: 'Smoant · 6 мл · 1–80 Вт',
      packLines: ['PASITO', 'II'], screen: '80W',
      photo: 'assets/pasito-2.webp',
      model: 'assets/pasito-2.glb',
      modelCredit: { author: 'riotboy', url: 'https://sketchfab.com/3d-models/pasito-2-ea3ce74f29dc47b3a0f149b8dab51a11' },
      description: 'Smoant Pasito II — компактный POD-мод в корпусе из цинкового сплава с кожаной вставкой. Встроенный аккумулятор 2500 мА·ч, мощность до 80 Вт, цветной TFT-экран 0,96″ и картридж на 6 мл с окном уровня жидкости, верхним забором воздуха и боковой заправкой.',
      optionsTitle: 'Цвет',
      palette: { artA: '#4a4f57', artB: '#121417', boxA: '#2b2e33', boxB: '#0f1114', bottleA: '#3a3e44', bottleB: '#14161a', ink: '#f5f7fa', fruit: '#aab4bf', fruit2: '#e5e9ee', accent: '#aab4bf', screen: '#ffd27a' },
      specs: [
        ['Производитель', 'Smoant'],
        ['Мощность', '1–80 Вт'],
        ['Аккумулятор', '2500 мА·ч, встроенный'],
        ['Картридж', '6 мл, боковая заправка, окно уровня жидкости'],
        ['Испарители', 'K-1 Mesh 0.3 Ω (50–65 Вт, предустановлен), K-3 Half-DTL Mesh 0.6 Ω (20–25 Вт, в комплекте), K-2 Dual Mesh 0.4 Ω (35–50 Вт). Совместим со всеми испарителями Pasito и Knight 80'],
        ['Режимы', 'VW, DVW, Bypass (0.1–3.0 Ω); TC: Ni, Ti, SS316, TCR (0.05–2.0 Ω)'],
        ['Экран', '0,96″ цветной TFT, 5 тем оформления'],
        ['Зарядка', 'Type-C, 5 В / 2 А'],
        ['Материал', 'Цинковый сплав + кожа'],
        ['Особенности', 'Верхний забор воздуха и боковая заправка защищают от протечек, КПД 95%'],
        ['Защиты', 'От низкого напряжения, перегрева, короткого замыкания и затяжки дольше 10 секунд'],
        ['Комплект', 'Pasito II Mod, картридж 6 мл, K-1 0.3 Ω, K-3 0.6 Ω, кабель Type-C, гарантийный талон'],
        ['Цвета', '4 цвета в линейке; в наличии Carbon Black'],
      ],
      options: [
        opt('carbon', 'Carbon Black', '⚫', ['#3c4148', '#121417']),
      ],
    },
    {
      id: 'elfbar-ice-king', name: 'Ice King', kicker: 'ELFBAR', category: 'disposable', kind: 'disposable',
      price: 790, oldPrice: 890, badge: 'Хит', badgeClass: 'hit', rating: 4.7, sold: 401,
      tagline: '15 000 затяжек · 5%', cardSub: '15 000 затяжек · 5%',
      packLines: ['ICE', 'KING'], puffs: '15K',
      description: 'Одноразовое устройство с запасом до 15 000 затяжек, дисплеем заряда и насыщенным вкусом со льдом.',
      optionsTitle: 'Вкусы',
      palette: { artA: '#1d6a86', artB: '#0e2633', boxA: '#35c8e8', boxB: '#1657a3', bottleA: '#35c8e8', bottleB: '#1657a3', ink: '#f2fbff', fruit: '#ffe56b', fruit2: '#a6f0ff', accent: '#a6f0ff', screen: '#a6f0ff' },
      options: [
        opt('sour-lemon', 'Кислый лимон', '🍋', ['#e8cf4a', '#6c5a1c']),
        opt('strawberry-ice', 'Клубника лёд', '🍓🧊', ['#ef5a6f', '#6e1f2e']),
        opt('watermelon-ice', 'Арбуз лёд', '🍉', ['#ff6f7f', '#3f7a4d']),
        opt('grape-mint', 'Виноград мята', '🍇🌿', ['#8a6de0', '#2e4a45']),
      ],
    },
    {
      id: 'hqd-ultima', name: 'Ultima 8000', kicker: 'HQD', category: 'disposable', kind: 'disposable',
      price: 690, oldPrice: 0, badge: '', badgeClass: '', rating: 4.6, sold: 256,
      tagline: '8 000 затяжек · 2%', cardSub: '8 000 затяжек · 2%',
      packLines: ['ULTIMA', '8000'], puffs: '8K',
      description: 'Компактная одноразка с мягкой тягой и ярким вкусом. Удобный форм-фактор и запас до 8 000 затяжек.',
      optionsTitle: 'Вкусы',
      palette: { artA: '#8a3c64', artB: '#2a1226', boxA: '#ff7a9e', boxB: '#a12b6a', bottleA: '#ffb36b', bottleB: '#e44b7d', ink: '#31101f', fruit: '#ffd36e', fruit2: '#ff9eb6', accent: '#ffd36e', screen: '#ffe0a8' },
      options: [
        opt('mango', 'Манго', '🥭', ['#ffb347', '#9c4a1c']),
        opt('peach', 'Персик', '🍑', ['#ff9a7a', '#8f3b32']),
        opt('blueberry', 'Черника', '🫐', ['#6f7bd8', '#252c63']),
        opt('cola', 'Кола', '🥤', ['#9b603b', '#351b11']),
      ],
    },
    {
      id: 'waka-sopro', name: 'SoPro 10000', kicker: 'WAKA', category: 'disposable', kind: 'disposable',
      price: 850, oldPrice: 990, badge: '−14%', badgeClass: '', rating: 4.7, sold: 198,
      tagline: '10 000 затяжек · дисплей', cardSub: '10 000 затяжек · дисплей',
      packLines: ['SOPRO', '10000'], puffs: '10K',
      description: 'Яркий корпус, информативный дисплей и большой запас затяжек. Заряжается через Type-C.',
      optionsTitle: 'Вкусы',
      palette: { artA: '#5c4a1f', artB: '#231d11', boxA: '#ffd05a', boxB: '#e06a2f', bottleA: '#ffe38a', bottleB: '#ff8a3c', ink: '#2a1908', fruit: '#7ddc8c', fruit2: '#ffe56b', accent: '#fff1b8', screen: '#fff1b8' },
      options: [
        opt('tropic', 'Тропический микс', '🥭🍍', ['#ffc04d', '#b5551f']),
        opt('melon', 'Спелая дыня', '🍈', ['#a8dd6a', '#476b2c']),
        opt('raspberry', 'Малина', '🍓', ['#e24a6d', '#5a1730']),
        opt('mint', 'Ледяная мята', '🌿🧊', ['#67c9c1', '#1f4a55']),
      ],
    },
    {
      id: 'aegis-cartridge', name: 'Картридж Aegis Hero', kicker: 'GEEKBEAUTY', category: 'accessory', kind: 'pod',
      price: 450, oldPrice: 0, badge: '2 шт.', badgeClass: '', rating: 4.8, sold: 133,
      tagline: 'Сменный картридж · 2 шт.', cardSub: '0.6 Ω / 0.4 Ω · 2 шт.',
      packLines: ['AEGIS', 'HERO'], screen: '0.6Ω',
      description: 'Сменные картриджи для Aegis Hero H45. В упаковке 2 штуки. Доступны сопротивления 0.4 Ω и 0.6 Ω.',
      optionsTitle: 'Сопротивление',
      palette: { artA: '#3f5369', artB: '#121b25', boxA: '#5f7890', boxB: '#1b2a3a', bottleA: '#7d96ad', bottleB: '#22374c', ink: '#f4f8fc', fruit: '#c4d6e6', fruit2: '#7fb7e6', accent: '#b9d7f4', screen: '#c7e4ff' },
      options: [
        opt('06-ohm', '0.6 Ω (2 шт.)', '🔹', ['#5f88ad', '#1d3349']),
        opt('04-ohm', '0.4 Ω (2 шт.)', '🔸', ['#b58a5e', '#4c3220']),
      ],
    },
    {
      id: 'geekvape-coil', name: 'Испаритель B Series', kicker: 'GEEKVAPE', category: 'accessory', kind: 'pod',
      price: 350, oldPrice: 0, badge: '', badgeClass: '', rating: 4.7, sold: 94,
      tagline: 'Испаритель · 0.3 Ω / 0.6 Ω', cardSub: 'B Series · 0.3 Ω / 0.6 Ω',
      packLines: ['B', 'SERIES'], screen: 'B0.3',
      description: 'Сменные испарители GeekVape B Series для танков и POD-систем с поддержкой платформы B. Быстрый прогрев и чистый вкус.',
      optionsTitle: 'Сопротивление',
      palette: { artA: '#6a5531', artB: '#231b10', boxA: '#d6aa55', boxB: '#7c5220', bottleA: '#e8c57a', bottleB: '#8e6226', ink: '#2a1c08', fruit: '#f3d58f', fruit2: '#c3d2de', accent: '#ffe0a0', screen: '#ffe0a0' },
      options: [
        opt('b03', 'B0.3 Ω', '🔸', ['#d6a85a', '#6e4a20']),
        opt('b06', 'B0.6 Ω', '🔹', ['#7fb0d6', '#2a4a6b']),
      ],
    },
  ];
  const CUSTOM_PRODUCTS_KEY = 'obibeko-custom-products-v1';
  function loadCustomProducts() {
    try {
      const raw = JSON.parse(localStorage.getItem(CUSTOM_PRODUCTS_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((p) => p && p.id && p.name && p.photo) : [];
    } catch (e) {
      return [];
    }
  }
  PRODUCTS.push(...loadCustomProducts());
  const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

  /* ---------- FAQ / chat ---------- */
  const FAQS = [
    { q: 'Как оформить заказ?', a: 'Добавьте товары в корзину, нажмите «Оформить» и оставьте имя с телефоном. Мы свяжемся с вами для подтверждения. Оплата — при получении.' },
    { q: 'Сколько идёт доставка?', a: 'Курьером по городу — 1–2 дня, самовывоз со склада — в день заказа. Курьерская доставка бесплатна при сумме заказа от 6 500 ₽.' },
    { q: 'Как работает бесплатная доставка?', a: 'Добавьте товаров на 6 500 ₽ и больше — доставка станет бесплатной. Бонусы в расчёт суммы не входят. Прогресс виден в корзине.' },
    { q: 'Можно ли вернуть товар?', a: 'Да, если товар не вскрыт и сохранил упаковку. Обмен и возврат возможны в течение 14 дней. Технически сложные устройства принимаем по гарантии.' },
    { q: 'Как получить бонусы?', a: 'Бонусы начисляются автоматически после каждого оплаченного заказа. Их можно списывать при следующих покупках. 1 бонус = 1 ₽.' },
    { q: 'Как работает трейд-ин?', a: 'Выберите тип устройства и его состояние во вкладке «Трейд-ин» — бот посчитает предварительную оценку. После заявки менеджер подтвердит стоимость и способ передачи.' },
    { q: 'Есть ли самовывоз?', a: 'Да, самовывоз бесплатный. Адрес и время работы склада пришлём в чат после подтверждения заказа.' },
    { q: 'Как приглашать друзей?', a: 'В профиле есть реферальная ссылка. Отправьте её другу — после его первого заказа вы получите процент от прибыли магазина на внутренний баланс.' },
  ];

  /* ---------- trade-in data ---------- */
  const TRADE_TYPES = [
    { id: 'pod', name: 'POD-система', icon: 'pod', devices: [
      { id: 'aegis-hero', name: 'Aegis Hero H45', value: 1600 },
      { id: 'xros-mini', name: 'XROS 4 Mini', value: 1300 },
      { id: 'pasito-2', name: 'Pasito II', value: 1600 },
      { id: 'pasta-kit', name: 'PASTA II KIT', value: 1000 },
      { id: 'other-pod', name: 'Другая POD-система', value: 800 },
    ] },
    { id: 'box', name: 'Боксмод', icon: 'box', devices: [
      { id: 'drag-5', name: 'Voopoo Drag 5', value: 2400 },
      { id: 'gen-max', name: 'Vaporesso Gen Max', value: 1900 },
      { id: 'other-box', name: 'Другой боксмод', value: 1200 },
    ] },
    { id: 'disposable', name: 'Одноразка', icon: 'disposable', devices: [
      { id: 'elfbar', name: 'ELFBAR / HQD (немая)', value: 250 },
      { id: 'waka', name: 'WAKA SoPro', value: 300 },
      { id: 'other-disposable', name: 'Другая одноразка', value: 150 },
    ] },
    { id: 'accessory', name: 'Аксессуар', icon: 'coil', devices: [
      { id: 'battery', name: 'Аккумулятор 18650 / 21700', value: 350 },
      { id: 'charger', name: 'Зарядное устройство', value: 300 },
      { id: 'other-acc', name: 'Другой аксессуар', value: 150 },
    ] },
  ];
  const TRADE_CONDITIONS = [
    { id: 'like-new', name: 'Как новое', mult: 1, hint: 'Без царапин, полный комплект' },
    { id: 'good', name: 'Хорошее', mult: 0.8, hint: 'Есть следы использования' },
    { id: 'used', name: 'Есть нюансы', mult: 0.55, hint: 'Царапины и потёртости' },
  ];

  /* ---------- generated packshots (inline SVG, no external images) ---------- */
  let artSeq = 0;
  const hexLuma = (hex = '#000000') => {
    const h = hex.replace('#', '');
    const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000;
  };
  function artFor(p) {
    const id = 'ms' + (++artSeq);
    const c = p.palette;
    if (p.kind === 'liquid') return liquidArt(p, id, c);
    if (p.kind === 'disposable') return disposableArt(p, id, c);
    return podArt(p, id, c);
  }

  /* Real product photo when available, otherwise generated SVG packaging */
  function visualFor(p) {
    if (p.photo) return `<img class="art art--photo" src="${esc(p.photo)}" alt="" loading="lazy" decoding="async">`;
    return artFor(p);
  }

  function liquidArt(p, id, c) {
    const words = p.name.split(' ').slice(0, 2);
    const boxText = hexLuma(c.boxA) > 155 ? c.ink : '#ffffff';
    const nameYs = words.length > 1 ? [82, 100] : [92];
    const nameSvg = words.map((w, i) => `<text x="153" y="${nameYs[i]}" text-anchor="middle" font-family="Space Grotesk, Manrope, sans-serif" font-weight="700" font-size="${words.length > 1 ? 15 : (w.length > 7 ? 14 : 21)}" fill="${boxText}">${esc(w)}</text>`).join('');
    const lineSvg = (p.packLines || []).slice(0, 3).map((line, i) => {
      const y = 126 + i * 15;
      const w = Math.min(74, 14 + line.length * 4.9);
      return `<rect x="${153 - w / 2}" y="${y}" width="${w}" height="12" rx="3.5" fill="rgba(7,11,16,.86)"/><text x="153" y="${y + 8.8}" text-anchor="middle" font-size="7.2" font-weight="800" letter-spacing=".4" fill="#ffffff">${esc(line)}</text>`;
    }).join('');
    const bottleLines = (p.packLines || []).slice(0, 3).map((line, i) => `<text x="82" y="${195 + i * 10.5}" text-anchor="middle" font-size="7.2" font-weight="800" letter-spacing=".3" fill="${c.ink}">${esc(line)}</text>`).join('');
    const brandFs = p.name.length > 8 ? 10 : p.name.length > 5 ? 12.5 : 16;
    return `<svg class="art" viewBox="0 0 220 260" aria-hidden="true">
      <defs>
        <linearGradient id="${id}box" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.boxA}"/><stop offset="1" stop-color="${c.boxB}"/></linearGradient>
        <linearGradient id="${id}bottle" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.bottleA}"/><stop offset="1" stop-color="${c.bottleB}"/></linearGradient>
        <linearGradient id="${id}cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aeb9c5"/><stop offset=".42" stop-color="#ffffff"/><stop offset="1" stop-color="#9eabb8"/></linearGradient>
      </defs>
      <g transform="rotate(5 153 132)">
        <rect x="106" y="20" width="94" height="222" rx="11" fill="url(#${id}box)"/>
        <path d="M112 48 L196 98 M112 76 L196 126 M112 104 L196 154 M112 132 L196 182 M112 160 L196 210" stroke="rgba(255,255,255,.11)" stroke-width="5"/>
        <rect x="106" y="20" width="94" height="222" rx="11" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.2"/>
        <rect x="117" y="33" width="60" height="16" rx="5" fill="${c.accent}"/>
        <text x="147" y="44.5" text-anchor="middle" font-size="7.2" font-weight="800" letter-spacing=".8" fill="${c.ink}">${esc(p.kicker.slice(0, 13))}</text>
        ${nameSvg}${lineSvg}
        <circle cx="155" cy="201" r="25" fill="${c.fruit}"/><circle cx="155" cy="201" r="17" fill="none" stroke="${c.fruit2}" stroke-width="4" opacity=".85"/><circle cx="155" cy="201" r="5" fill="${c.fruit2}"/>
        <circle cx="181" cy="216" r="12" fill="${c.fruit2}" opacity=".92"/><circle cx="181" cy="216" r="6" fill="none" stroke="${c.fruit}" stroke-width="2.5"/>
        <text x="155" y="235" text-anchor="middle" font-size="8" font-weight="800" letter-spacing=".5" fill="${boxText}" opacity=".9">${esc(p.volume || '30 мл')}</text>
      </g>
      <rect x="52" y="26" width="60" height="52" rx="10" fill="url(#${id}cap)"/>
      <path d="M64 28v48M76 28v48M88 28v48M100 28v48" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
      <rect x="56" y="75" width="52" height="11" rx="3.5" fill="#c9d4df"/>
      <path d="M62 86 L102 86 C107 102 124 108 124 136 V222 C124 233 116 240 105 240 H59 C48 240 40 233 40 222 V136 C40 108 57 102 62 86 Z" fill="url(#${id}bottle)"/>
      <path d="M52 120 C47 144 47 200 52 228" stroke="rgba(255,255,255,.32)" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="46" y="142" width="72" height="86" rx="10" fill="${c.bottleA}" stroke="rgba(0,0,0,.12)"/>
      <rect x="58" y="149" width="48" height="13" rx="4" fill="${c.boxB}"/>
      <text x="82" y="158.3" text-anchor="middle" font-size="6.4" font-weight="800" letter-spacing=".8" fill="#ffffff">${esc(p.kicker.slice(0, 10))}</text>
      <text x="82" y="182" text-anchor="middle" font-family="Space Grotesk, Manrope, sans-serif" font-weight="700" font-size="${brandFs}" fill="${c.ink}">${esc(p.name)}</text>
      ${bottleLines}
    </svg>`;
  }

  function podArt(p, id, c) {
    return `<svg class="art" viewBox="0 0 200 240" aria-hidden="true">
      <defs>
        <linearGradient id="${id}body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.boxA}"/><stop offset="1" stop-color="${c.boxB}"/></linearGradient>
        <linearGradient id="${id}mouth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5b6c"/><stop offset="1" stop-color="#18222d"/></linearGradient>
      </defs>
      <ellipse cx="100" cy="229" rx="44" ry="7" fill="#000000" opacity=".35"/>
      <rect x="62" y="44" width="76" height="184" rx="22" fill="url(#${id}body)"/>
      <rect x="62" y="44" width="76" height="184" rx="22" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.4"/>
      <path d="M128 70 C134 104 134 176 126 208" stroke="${c.fruit}" stroke-width="3" fill="none" opacity=".32" stroke-linecap="round"/>
      <rect x="75" y="11" width="50" height="48" rx="14" fill="url(#${id}mouth)" stroke="rgba(255,255,255,.2)" stroke-width="1.2"/>
      <rect x="85" y="21" width="30" height="5" rx="2.5" fill="rgba(255,255,255,.24)"/>
      <rect x="78" y="96" width="44" height="38" rx="10" fill="#060f18" stroke="rgba(255,255,255,.24)" stroke-width="1.2"/>
      <text x="100" y="116" text-anchor="middle" font-family="Space Grotesk, Manrope, sans-serif" font-weight="600" font-size="10.5" fill="${c.screen}">${esc(p.screen || '45W')}</text>
      <rect x="88" y="122" width="24" height="3" rx="1.5" fill="${c.screen}" opacity=".55"/>
      <circle cx="100" cy="162" r="11" fill="${c.accent}" opacity=".9"/><circle cx="100" cy="162" r="5" fill="rgba(0,0,0,.32)"/>
      <rect x="78" y="195" width="44" height="4" rx="2" fill="rgba(255,255,255,.22)"/>
      <text x="100" y="212" text-anchor="middle" font-size="7" font-weight="800" letter-spacing="1.2" fill="rgba(255,255,255,.55)">${esc(p.kicker.slice(0, 12).toUpperCase())}</text>
      <path d="M71 78 C68 118 69 172 79 206" stroke="rgba(255,255,255,.3)" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  function disposableArt(p, id, c) {
    const words = p.name.split(' ').slice(0, 2);
    const fs = words.some((w) => w.length > 6) ? 14.5 : 18;
    const startY = words.length > 1 ? 101 : 112;
    const nameSvg = words.map((w, i) => `<text x="100" y="${startY + i * 20}" text-anchor="middle" font-family="Space Grotesk, Manrope, sans-serif" font-weight="700" font-size="${fs}" fill="#ffffff">${esc(w)}</text>`).join('');
    return `<svg class="art" viewBox="0 0 200 240" aria-hidden="true">
      <defs>
        <linearGradient id="${id}body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.boxA}"/><stop offset="1" stop-color="${c.boxB}"/></linearGradient>
        <linearGradient id="${id}mouth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#506273"/><stop offset="1" stop-color="#1a2530"/></linearGradient>
      </defs>
      <ellipse cx="100" cy="232" rx="42" ry="6" fill="#000000" opacity=".32"/>
      <rect x="57" y="30" width="86" height="200" rx="28" fill="url(#${id}body)"/>
      <rect x="57" y="30" width="86" height="200" rx="28" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.4"/>
      <rect x="78" y="10" width="44" height="34" rx="14" fill="url(#${id}mouth)" stroke="rgba(255,255,255,.22)" stroke-width="1.2"/>
      <rect x="67" y="56" width="66" height="144" rx="20" fill="rgba(8,13,20,.24)" stroke="rgba(255,255,255,.18)" stroke-width="1"/>
      <text x="100" y="80" text-anchor="middle" font-size="7.5" font-weight="800" letter-spacing="1.6" fill="rgba(255,255,255,.82)">${esc(p.kicker.slice(0, 13).toUpperCase())}</text>
      ${nameSvg}
      <circle cx="86" cy="172" r="17" fill="${c.fruit}" opacity=".9"/><circle cx="86" cy="172" r="9" fill="none" stroke="${c.fruit2}" stroke-width="3"/>
      <circle cx="113" cy="184" r="12" fill="${c.fruit2}" opacity=".88"/>
      <rect x="78" y="198" width="44" height="18" rx="9" fill="rgba(8,13,20,.55)"/>
      <text x="100" y="210.5" text-anchor="middle" font-size="8.5" font-weight="800" letter-spacing=".6" fill="#ffffff">${esc(p.puffs || '10K')}</text>
      <path d="M66 76 C63 114 64 176 73 210" stroke="rgba(255,255,255,.28)" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  /* ---------- state ---------- */
  const STORAGE_KEY = 'obibeko-shop-demo-v1';
  const FREE_SHIPPING = 6500;
  const DELIVERY_COST = 299;
  const DEFAULT_STATE = { cart: {}, favorites: [], orders: [], tradeRequests: [] };
  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return { ...DEFAULT_STATE };
      const rawCart = raw.cart && typeof raw.cart === 'object' ? raw.cart : {};
      const cart = {};
      Object.keys(rawCart).forEach((k) => {
        const [pid, oid] = k.split('::');
        const p = PRODUCT_MAP[pid];
        const o = p && p.options.find((x) => x.id === oid);
        if (p && p.photo && o) cart[k] = rawCart[k];
      });
      const favorites = Array.isArray(raw.favorites) ? raw.favorites.filter((id) => PRODUCT_MAP[id] && PRODUCT_MAP[id].photo) : [];
      return {
        cart,
        favorites,
        orders: Array.isArray(raw.orders) ? raw.orders : [],
        tradeRequests: Array.isArray(raw.tradeRequests) ? raw.tradeRequests : [],
      };
    } catch (e) { return { ...DEFAULT_STATE }; }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* noop */ }
  }
  let state = loadState();

  const ui = {
    tab: 'catalog', screen: 'tab', productId: null,
    category: 'all', query: '', sort: 'popular', onlyFav: false, filtersOpen: false,
    selected: {}, productAdded: false, scrollBefore: 0,
    chat: { messages: [], manager: false, managerPending: false, typing: false, timer: null, managerTimer: null },
    trade: { typeId: 'pod', deviceId: 'aegis-hero', conditionId: 'good' },
    checkout: { delivery: 'pickup' },
  };
  let activeModal = null;

  /* ---------- shared markup ---------- */
  function avatarHtml() {
    if (user.photo) return `<img src="${esc(user.photo)}" alt="">`;
    return `<svg viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" fill="#2b3a2f"/>
      <circle cx="50" cy="14" r="15" fill="#3d5245" opacity=".7"/>
      <circle cx="10" cy="52" r="18" fill="#223128" opacity=".85"/>
      <path d="M7 64c1.5-13 10.5-19 25-19s23.5 6 25 19" fill="#a6c4a5"/>
      <path d="M24 43c2 5 14 5 16 0l1.2 9c-4.2 5-14.2 5-18.4 0z" fill="#e3a788"/>
      <ellipse cx="32" cy="27" rx="11.5" ry="13.5" fill="#f2c6ad"/>
      <path d="M19 28c-1-10 5-17 14-17 9 0 14 6 13 17-2-6-6-9-12-10-6 0-11 3-15 10z" fill="#3a2a25"/>
      <path d="M21 26c-3 2-4 7-1 11M43 26c3 2 4 7 1 11" stroke="#3a2a25" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="27.5" cy="27" r="1.3" fill="#3a2a25"/><circle cx="37" cy="27" r="1.3" fill="#3a2a25"/>
      <path d="M29 33c2 1.5 4.5 1.5 6.5 0" stroke="#b66f58" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  function brandHtml(center = false) {
    return `<div class="brand${center ? ' brand--center' : ''}">
      <svg class="brand-mark" viewBox="0 0 36 36" aria-hidden="true">
        <rect x="1.5" y="1.5" width="33" height="33" rx="10" fill="#121a15" stroke="rgba(200,242,85,.45)" stroke-width="1.2"/>
        <path d="M18 9.2 25 13.3v8.2L18 25.7l-7-4.2v-8.2L18 9.2Z" fill="none" stroke="#c8f255" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M18 9.2 18 16.6M25 21.5 18 16.6 11 21.5" stroke="#c8f255" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <circle cx="18" cy="9.2" r="2.7" fill="#c8f255"/>
        <circle cx="18" cy="16.6" r="2.5" fill="#f1f4ea"/>
        <circle cx="25" cy="21.5" r="2.4" fill="#c8f255"/>
        <circle cx="11" cy="21.5" r="2.4" fill="#f1f4ea"/>
      </svg>
      <span class="brand-name"><b>Obibeko</b><span>shop</span></span>
    </div>`;
  }

  /* top bar: brand + 18+ + avatar (profile lives in the header, not in the dock) */
  function renderAppbar() {
    const on = ui.tab === 'profile';
    return `<header class="topbar">
      ${brandHtml()}
      <div class="topbar-actions">
        <span class="age-pill" title="Продажа лицам старше 18 лет">18+</span>
        <button class="profile-chip${on ? ' active' : ''}" data-action="go" data-tab="profile" aria-label="Профиль" ${on ? 'aria-current="page"' : ''}>${avatarHtml()}</button>
      </div>
    </header>`;
  }

  function cartCount() { return cartDetailed().reduce((s, i) => s + i.qty, 0); }
  function cartTotal() { return cartDetailed().reduce((s, i) => s + i.price * i.qty, 0); }
  function cartDetailed() {
    const out = [];
    Object.entries(state.cart).forEach(([key, qty]) => {
      const q = Number(qty) || 0;
      if (q <= 0) return;
      const [pid, oid] = key.split('::');
      const p = PRODUCT_MAP[pid];
      const o = p && p.options.find((x) => x.id === oid);
      if (!p || !o || !p.photo) return;
      out.push({ key, product: p, option: o, qty: q, price: p.price });
    });
    return out;
  }

  function renderDock() {
    const count = cartCount();
    const online = ui.chat.manager || ui.chat.managerPending;
    const item = (tab, label, ico, extra = '') => `
      <button class="dock-item${ui.tab === tab ? ' active' : ''}" data-action="go" data-tab="${tab}" aria-label="${label}" ${ui.tab === tab ? 'aria-current="page"' : ''}>
        <span class="dock-ico">${icon(ico)}${extra}</span><span class="dock-label">${label}</span>
      </button>`;
    return `<div class="dock-wrap">
      <nav class="dock" aria-label="Навигация">
        ${item('catalog', 'Каталог', 'catalog')}
        ${item('cart', 'Корзина', 'cart', `<span class="dock-badge" id="dock-cart-badge" ${count ? '' : 'hidden'}>${count > 99 ? '99+' : count}</span>`)}
        ${item('tradein', 'Трейд-ин', 'trade')}
        ${item('chat', 'Чат', 'chat', online && ui.tab !== 'chat' ? '<span class="dock-dot"></span>' : '')}
      </nav>
    </div>`;
  }
  function updateDockCartBadge() {
    const slot = $('#dock-cart-badge');
    if (!slot) return;
    const count = cartCount();
    slot.textContent = count > 99 ? '99+' : String(count);
    slot.hidden = count === 0;
  }

  /* ---------- catalog ---------- */
  /* In the catalog we show only products that have a real photo */
  function visibleProducts() { return PRODUCTS.filter((p) => Boolean(p.photo)); }
  function visibleFavCount() { return state.favorites.filter((id) => PRODUCT_MAP[id] && PRODUCT_MAP[id].photo).length; }
  function filteredProducts() {
    const q = norm(ui.query);
    let list = visibleProducts().filter((p) => {
      if (ui.category !== 'all' && p.category !== ui.category) return false;
      if (ui.onlyFav && !state.favorites.includes(p.id)) return false;
      if (!q) return true;
      const hay = norm([p.name, p.kicker, p.tagline, p.cardSub, CATEGORY_LABEL[p.category], ...p.options.map((o) => o.name)].join(' '));
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
    if (ui.sort === 'price-asc') list = list.slice().sort((a, b) => a.price - b.price);
    else if (ui.sort === 'price-desc') list = list.slice().sort((a, b) => b.price - a.price);
    else if (ui.sort === 'rating') list = list.slice().sort((a, b) => b.rating - a.rating);
    else list = list.slice().sort((a, b) => b.sold - a.sold);
    return list;
  }
  function optionsCountLabel(p) {
    const n = p.options.length;
    if (p.optionsTitle === 'Вкусы') return `${n} ${plural(n, ['вкус', 'вкуса', 'вкусов'])}`;
    if (p.optionsTitle === 'Цвет') return `${n} ${plural(n, ['цвет', 'цвета', 'цветов'])}`;
    return `${n} ${plural(n, ['вариант', 'варианта', 'вариантов'])}`;
  }
  function productCardHtml(p, i) {
    const fav = state.favorites.includes(p.id);
    const badge = p.badge ? `<span class="product-badge ${p.badgeClass || ''}">${esc(p.badge)}</span>` : '';
    return `<article class="product-card" data-action="open-product" data-id="${p.id}" role="button" tabindex="0" style="--i:${i}" aria-label="${esc(p.name)} — ${fmt(p.price)}">
      <div class="product-media" style="--art-a:${p.palette.artA};--art-b:${p.palette.artB}">
        ${visualFor(p)}${badge}
        <button class="fav-btn${fav ? ' active' : ''}" data-action="toggle-fav" data-id="${p.id}" aria-label="${fav ? 'Убрать из избранного' : 'В избранное'}" aria-pressed="${fav}">${icon('heart')}</button>
      </div>
      <div class="product-body">
        <div class="product-name">${esc(p.name)}</div>
        <div class="product-sub">${esc(p.cardSub)}</div>
        <div class="product-meta"><span class="pm-rating">${star} ${p.rating.toFixed(1)}</span><i></i><span>${esc(optionsCountLabel(p))}</span></div>
        <div class="price-row">
          <div><span class="price">${fmt(p.price)}</span>${p.oldPrice ? `<span class="price-old">${fmt(p.oldPrice)}</span>` : ''}</div>
          <button class="quick-add" data-action="quick-add" data-id="${p.id}" aria-label="Добавить ${esc(p.name)} в корзину">${icon('plus')}</button>
        </div>
      </div>
    </article>`;
  }
  function catalogResultsHtml() {
    const list = filteredProducts();
    if (!list.length) {
      return `<div class="catalog-empty">
        <strong>Ничего не нашлось</strong>
        <span>Попробуйте изменить запрос или сбросить фильтры.</span>
        <button class="btn btn-secondary btn-sm" data-action="reset-filters">Сбросить фильтры</button>
      </div>`;
    }
    return `<div class="product-grid">${list.map((p, i) => productCardHtml(p, i)).join('')}</div>`;
  }
  function filteredCountLabel(n) { return `${n} ${plural(n, ['товар', 'товара', 'товаров'])}`; }

  function renderCatalog() {
    const sortOptions = [['popular', 'Популярные'], ['price-asc', 'Сначала дешевле'], ['price-desc', 'Сначала дороже'], ['rating', 'По рейтингу']];
    const favCount = visibleFavCount();
    const visible = visibleProducts();
    const chips = CATEGORIES
      .filter((c) => c.id === 'all' || visible.some((p) => p.category === c.id))
      .map((c) => {
        const n = c.id === 'all' ? visible.length : visible.filter((p) => p.category === c.id).length;
        return `<button class="chip${ui.category === c.id ? ' active' : ''}" data-action="category" data-cat="${c.id}" role="tab" aria-selected="${ui.category === c.id}">${c.label}<span class="chip-count">${n}</span></button>`;
      }).join('');
    return `<section class="screen catalog-screen">
      <div class="hero">
        <div class="hero-rings" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="hero-art">${visualFor(PRODUCT_MAP.dual)}</div>
        <div class="hero-copy">
          <span class="hero-eyebrow">DUAL · новый вкус</span>
          <h1 class="hero-title">Кислый виноград <em>манго</em></h1>
          <p class="hero-sub">Сочный виноград, спелый манго и мягкая прохлада. Восьмой вкус уже в наличии.</p>
          <div class="hero-meta">
            <span><b>20</b> мг</span><i></i><span><b>30</b> мл</span><i></i><span><b>8</b> вкусов</span>
          </div>
          <div class="hero-actions">
            <button class="btn btn-primary" data-action="open-product" data-id="dual">К вкусам ${icon('arrow-right')}</button>
            <button class="hero-link" data-action="open-product" data-id="pasito-2">3D-обзор Pasito II</button>
          </div>
        </div>
      </div>

      <div class="search-row">
        <label class="search-box">
          ${icon('search')}
          <input id="catalog-search" type="search" placeholder="Поиск по вкусам и устройствам" value="${esc(ui.query)}" autocomplete="off" enterkeyhint="search" aria-label="Поиск по каталогу">
          <button class="search-clear${ui.query ? ' show' : ''}" data-action="clear-search" aria-label="Очистить поиск">×</button>
        </label>
        <button class="icon-btn${ui.filtersOpen || ui.sort !== 'popular' || ui.onlyFav ? ' active' : ''}" data-action="toggle-filters" aria-label="Фильтры и сортировка" aria-expanded="${ui.filtersOpen}">${icon('sliders')}</button>
      </div>

      <div class="filter-panel${ui.filtersOpen ? ' open' : ''}">
        <div class="filter-label">Сортировка</div>
        ${sortOptions.map(([id, label]) => `<button class="filter-pill${ui.sort === id ? ' active' : ''}" data-action="sort" data-sort="${id}">${label}</button>`).join('')}
        <button class="filter-pill${ui.onlyFav ? ' active' : ''}" data-action="toggle-fav-filter">♥ Избранное<span class="fav-filter-count">${favCount ? ` · ${favCount}` : ''}</span></button>
      </div>

      <div class="chips" role="tablist" aria-label="Категории">${chips}</div>

      <div class="section-head">
        <h2>${ui.onlyFav ? 'Избранное' : 'В наличии'}</h2>
        <div class="section-head-actions">
          <span id="catalog-count">${filteredCountLabel(filteredProducts().length)}</span>
          ${isOwner ? '<button class="btn btn-primary btn-sm" data-action="open-admin">+ Карточка</button>' : ''}
        </div>
      </div>
      <div id="catalog-results">${catalogResultsHtml()}</div>

      <div class="catalog-note">${icon('info')}<span>Демо-витрина: цены, наличие и характеристики — примеры. Продажа лицам старше 18 лет.</span></div>
    </section>`;
  }
  function updateCatalogResults() {
    const results = $('#catalog-results');
    const count = $('#catalog-count');
    const clear = $('.search-clear');
    if (results) results.innerHTML = catalogResultsHtml();
    if (count) count.textContent = filteredCountLabel(filteredProducts().length);
    if (clear) clear.classList.toggle('show', Boolean(ui.query));
    const filterBtn = $('.search-row .icon-btn');
    if (filterBtn) filterBtn.classList.toggle('active', ui.filtersOpen || ui.sort !== 'popular' || ui.onlyFav);
  }
  function resetCatalogFilters() {
    ui.category = 'all'; ui.query = ''; ui.sort = 'popular'; ui.onlyFav = false; ui.filtersOpen = false;
  }

  /* ---------- product detail ---------- */
  const optionNoun = (p) => p.optionsTitle === 'Вкусы' ? 'вкус' : p.optionsTitle === 'Цвет' ? 'цвет' : 'вариант';
  function modelViewerHtml(p) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return `<model-viewer class="pd-model" src="${esc(p.model)}" alt="${esc(p.name)} — интерактивная 3D-модель" camera-controls touch-action="pan-y" ${reduce ? '' : 'auto-rotate auto-rotate-delay="2800" rotation-per-second="16deg"'} camera-orbit="24deg 72deg 105%" min-field-of-view="16deg" max-field-of-view="40deg" disable-pan interaction-prompt="none" shadow-intensity="0.9" exposure="1.1" loading="eager" reveal="auto">${p.photo ? `<img slot="poster" class="pd-model-poster" src="${esc(p.photo)}" alt="">` : ''}</model-viewer>`;
  }
  function specsHtml(p) {
    if (!p.specs || !p.specs.length) return '';
    return `<div class="pd-section-head"><h2>Характеристики</h2><span>${p.specs.length} ${plural(p.specs.length, ['параметр', 'параметра', 'параметров'])}</span></div>
      <div class="panel spec-panel">${p.specs.map(([k, v]) => `<div class="spec-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
  }
  function renderProduct(p) {
    const fav = state.favorites.includes(p.id);
    const noun = optionNoun(p);
    const cards = p.options.map((o, i) => {
      const q = ui.selected[o.id] || 0;
      const stock = 6 + ((i * 5 + p.name.length) % 8);
      return `<div class="flavor-card${q > 0 ? ' selected' : ''}" data-option="${o.id}">
        <div class="flavor-head">
          <div class="flavor-text">
            <span class="flavor-name">${esc(o.name)}${o.emoji ? ` <span>${o.emoji}</span>` : ''}</span>
            <span class="flavor-meta"><b>${fmt(p.price)}</b> · в наличии ${stock} шт.</span>
          </div>
        </div>
        <div class="stepper" role="group" aria-label="Количество: ${esc(o.name)}">
          <button data-action="flavor-step" data-option="${o.id}" data-dir="-1" ${q <= 0 ? 'disabled' : ''} aria-label="Уменьшить количество">−</button>
          <span id="fl-count-${o.id}" aria-live="polite">${q}</span>
          <button data-action="flavor-step" data-option="${o.id}" data-dir="1" ${q >= 9 ? 'disabled' : ''} aria-label="Увеличить количество">+</button>
        </div>
      </div>`;
    }).join('');

    return `<section class="screen product-screen" data-product="${p.id}">
      <div class="pd-top">
        <button class="icon-btn" data-action="back" aria-label="Назад в каталог">${icon('arrow-left')}</button>
        <div class="pd-top-label">${icon('store')} ${esc(CATEGORY_LABEL[p.category])}</div>
        ${isOwner && p.custom ? `<button class="icon-btn owner-delete" data-action="remove-admin-product" data-id="${p.id}" aria-label="Удалить карточку">${icon('trash')}</button>` : '<span style="width:44px;height:44px;flex:none" aria-hidden="true"></span>'}
      </div>

      <div class="pd-hero${p.model ? ' pd-hero--3d' : ''}" style="--art-a:${p.palette.artA};--art-b:${p.palette.artB}">
        ${p.model ? modelViewerHtml(p) : visualFor(p)}
        <div class="pd-hero-tags">
          <span class="product-badge">${esc(p.kicker)}</span>
          ${p.badge ? `<span class="product-badge ${p.badgeClass || ''}">${esc(p.badge)}</span>` : ''}
        </div>
        <button class="fav-btn${fav ? ' active' : ''}" data-action="fav-product" data-id="${p.id}" aria-label="${fav ? 'Убрать из избранного' : 'В избранное'}" aria-pressed="${fav}">${icon('heart')}</button>
        ${p.model ? `<div class="pd-3d-hint">${icon('refresh')}<span>Крутите модель · 3D</span></div>` : ''}
      </div>
      ${p.model && p.modelCredit ? `<div class="pd-credit">3D-модель: <a href="${esc(p.modelCredit.url)}" target="_blank" rel="noopener noreferrer">${esc(p.modelCredit.author)}</a> · CC BY 4.0</div>` : ''}

      <div class="pd-copy">
        <h1 class="pd-title">${esc(p.name)}</h1>
        <div class="pd-sub">${esc(p.tagline)} · ${esc(CATEGORY_LABEL[p.category])}</div>
        <p class="pd-desc">${esc(p.description)}</p>
      </div>

      ${specsHtml(p)}

      <div class="pd-section-head">
        <h2>${esc(p.optionsTitle)}</h2>
        <span>${p.options.length} ${plural(p.options.length, ['вариант', 'варианта', 'вариантов'])}</span>
      </div>
      <div class="flavor-grid">${cards}</div>

      <div class="pd-features">
        <div class="pd-feature">${icon('shield')}<b>Оригинал</b><span>Гарантия качества</span></div>
        <div class="pd-feature">${icon('truck')}<b>Доставка</b><span>1–2 дня по городу</span></div>
        <div class="pd-feature">${icon('card')}<b>Оплата</b><span>При получении</span></div>
      </div>

      <div class="pd-bar">
        <div class="pd-bar-info">
          <span class="pd-bar-total" id="pd-bar-total">${fmt(0)}</span>
          <span class="pd-bar-count" id="pd-bar-count">Выберите ${noun}</span>
        </div>
        <button class="btn btn-primary" id="pd-add-btn" data-action="add-to-cart" disabled>Выберите ${noun}</button>
      </div>
    </section>`;
  }
  function selectedTotals(p) {
    let qty = 0, sum = 0;
    p.options.forEach((o) => { const q = ui.selected[o.id] || 0; qty += q; sum += q * p.price; });
    return { qty, sum };
  }
  function syncProductSelection() {
    const p = PRODUCT_MAP[ui.productId];
    if (!p) return;
    const noun = optionNoun(p);
    p.options.forEach((o) => {
      const q = ui.selected[o.id] || 0;
      const card = $(`.flavor-card[data-option="${o.id}"]`);
      if (!card) return;
      card.classList.toggle('selected', q > 0);
      const count = $(`#fl-count-${o.id}`, card);
      if (count) count.textContent = String(q);
      const btns = $$('button[data-action="flavor-step"]', card);
      if (btns[0]) btns[0].disabled = q <= 0;
      if (btns[1]) btns[1].disabled = q >= 9;
    });
    const { qty, sum } = selectedTotals(p);
    const totalEl = $('#pd-bar-total'), countEl = $('#pd-bar-count'), btn = $('#pd-add-btn');
    if (!totalEl || !countEl || !btn) return;
    totalEl.textContent = fmt(sum);
    if (qty === 0) {
      countEl.textContent = `Выберите ${noun}`;
      btn.disabled = true; btn.dataset.action = 'add-to-cart'; delete btn.dataset.tab;
      btn.textContent = `Выберите ${noun}`;
    } else if (ui.productAdded) {
      countEl.textContent = 'Добавлено в корзину';
      btn.disabled = false; btn.dataset.action = 'go'; btn.dataset.tab = 'cart';
      btn.innerHTML = `${icon('cart')} В корзину`;
    } else {
      countEl.textContent = `выбрано: ${qty}`;
      btn.disabled = false; btn.dataset.action = 'add-to-cart'; delete btn.dataset.tab;
      btn.textContent = `Добавить · ${fmt(sum)}`;
    }
  }
  function addProductToCart() {
    const p = PRODUCT_MAP[ui.productId];
    if (!p) return;
    const { qty, sum } = selectedTotals(p);
    if (!qty) return;
    let added = 0;
    p.options.forEach((o) => {
      const q = ui.selected[o.id] || 0;
      if (!q) return;
      const key = `${p.id}::${o.id}`;
      state.cart[key] = Math.min(99, (Number(state.cart[key]) || 0) + q);
      added += q;
    });
    if (!added) return;
    saveState();
    ui.productAdded = true;
    syncProductSelection();
    haptic('success');
    toast(`Добавлено в корзину · ${fmt(sum)}`, 'check');
  }
  function toggleFavorite(id) {
    const p = PRODUCT_MAP[id];
    if (!p) return;
    const idx = state.favorites.indexOf(id);
    const added = idx === -1;
    if (added) state.favorites.push(id); else state.favorites.splice(idx, 1);
    saveState();
    $$(`[data-action="fav-product"][data-id="${id}"], [data-action="toggle-fav"][data-id="${id}"]`).forEach((btn) => {
      btn.classList.toggle('active', added);
      btn.setAttribute('aria-pressed', String(added));
      btn.setAttribute('aria-label', added ? 'Убрать из избранного' : 'В избранное');
      if (btn.classList.contains('icon-btn')) btn.style.color = added ? '#ff8d9a' : '';
    });
    haptic('select');
    const count = $('.fav-filter-count');
    if (count) { const n = visibleFavCount(); count.textContent = n ? ` · ${n}` : ''; }
    if (ui.onlyFav && !added && $('#catalog-results')) updateCatalogResults();
    toast(added ? 'Добавлено в избранное' : 'Убрано из избранного', 'heart');
  }

  /* ---------- cart ---------- */
  function emptyCartArt() {
    return `<svg viewBox="0 0 220 170" fill="none" aria-hidden="true">
      <ellipse cx="102" cy="146" rx="64" ry="8" fill="rgba(255,255,255,.05)"/>
      <g stroke="#c4d2c0" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
        <path d="M126 62 102 26 84 58 68 46 78 82 118 74Z" fill="rgba(255,255,255,.055)"/>
        <path d="M102 26 108 62 126 62M102 26 88 68 84 58M68 46 88 68M78 82 88 68 108 62 118 74Z" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>
        <path d="M78 82 50 102 72 120 104 104 136 86 148 80 128 66 118 74Z" fill="rgba(255,255,255,.045)"/>
        <path d="M78 82 104 104M104 104 136 86M118 74 104 104" stroke="rgba(255,255,255,.38)" stroke-width="1.1"/>
        <path d="M148 80 174 54 166 80 150 88Z" fill="rgba(255,255,255,.08)"/>
        <path d="M150 88 166 80 158 92 140 96Z" fill="rgba(255,255,255,.04)"/>
        <path d="M174 54 168 44M160 64 152 50" stroke-width="1.3"/>
        <circle cx="160" cy="72" r="1.8" fill="#c8f255" stroke="none"/>
        <path d="M50 102 24 96 36 112 20 120 48 122 72 120Z" fill="rgba(255,255,255,.06)"/>
        <path d="M50 102 38 112 72 120M38 112 48 122" stroke="rgba(255,255,255,.4)" stroke-width="1.1"/>
        <path d="M88 112 84 138 100 124 110 138 114 110M96 118 92 142 104 132" fill="rgba(255,255,255,.04)"/>
        <path d="M126 92 132 106 142 100" fill="rgba(255,255,255,.04)"/>
      </g>
      <g fill="#c8f255" opacity=".6">
        <path d="M40 40 43 46 49 49 43 52 40 58 37 52 31 49 37 46Z"/>
        <path d="M182 104 184 108 188 110 184 112 182 116 180 112 176 110 180 108Z"/>
        <circle cx="176" cy="28" r="1.4"/><circle cx="60" cy="136" r="1.2"/><circle cx="192" cy="72" r="1"/>
      </g>
    </svg>`;
  }
  function renderCart() {
    const items = cartDetailed();
    if (!items.length) {
      return `<section class="screen cart-screen">
        <div class="empty-state">
          <div class="empty-art">${emptyCartArt()}</div>
          <h2>Корзина пуста</h2>
          <p>Загляните в каталог — там уже ждут любимые вкусы и новинки.</p>
          <button class="btn btn-primary" data-action="go" data-tab="catalog">Перейти в каталог</button>
        </div>
      </section>`;
    }
    const total = cartTotal();
    const left = Math.max(0, FREE_SHIPPING - total);
    const pct = clamp((total / FREE_SHIPPING) * 100, 4, 100);
    return `<section class="screen cart-screen">
      <div class="cart-layout">
        <div class="cart-list">
          ${items.map((it, i) => `<div class="cart-item" style="--i:${i}">
            <div class="ci-art" style="--art-a:${it.product.palette.artA};--art-b:${it.product.palette.artB}">${visualFor(it.product)}</div>
            <div class="ci-info">
              <div class="ci-title">${esc(it.product.name)} — ${esc(it.option.name)}</div>
              <div class="ci-variant">${esc(it.product.kicker)} · ${esc(CATEGORY_LABEL[it.product.category])} · ${fmt(it.price)} / шт.</div>
              <div class="ci-price">${fmt(it.price * it.qty)}</div>
            </div>
            <div class="ci-controls">
              <div class="stepper stepper--sm" role="group" aria-label="Количество: ${esc(it.product.name)} ${esc(it.option.name)}">
                <button data-action="cart-step" data-key="${esc(it.key)}" data-dir="-1" aria-label="Уменьшить">−</button>
                <span>${it.qty}</span>
                <button data-action="cart-step" data-key="${esc(it.key)}" data-dir="1" ${it.qty >= 99 ? 'disabled' : ''} aria-label="Увеличить">+</button>
              </div>
              <button class="ci-delete" data-action="cart-remove" data-key="${esc(it.key)}" aria-label="Удалить ${esc(it.product.name)} из корзины">${icon('trash')} Удалить</button>
            </div>
          </div>`).join('')}
        </div>

        <div class="ship-card${left === 0 ? ' done' : ''}">
          <div class="ship-row">
            <div class="ship-title">${icon('truck')}<span>${left === 0 ? 'Бесплатная доставка активна' : `До бесплатной доставки: ещё <b>${fmt(left)}</b>`}</span></div>
          </div>
          <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="ship-note">${left === 0 ? 'Курьером по городу — бесплатно. Бонусы не учитываются.' : 'Бонусы не учитываются. Самовывоз — бесплатно всегда.'}</div>
        </div>

        <div class="cart-spacer"></div>
        <div class="cart-summary">
          <div class="sum-info">
            <span class="sum-label">Итого</span>
            <span class="sum-value">${fmt(total)}</span>
            <span class="sum-note">${items.length} ${plural(items.length, ['позиция', 'позиции', 'позиций'])} · без доставки</span>
          </div>
          <button class="btn btn-primary" data-action="checkout">Оформить</button>
        </div>
        <div class="cart-note">Оплата при получении. Нажимая «Оформить», вы подтверждаете возраст 18+.</div>
      </div>
    </section>`;
  }

  /* ---------- modal + toast primitives ---------- */
  function openModal(html, type = 'generic') {
    activeModal = type;
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-action="modal-backdrop">${html}</div>`;
    document.body.classList.add('no-scroll');
    updateBackButton();
  }
  function closeModal(silent = false) {
    activeModal = null;
    const root = $('#modal-root');
    if (root) root.innerHTML = '';
    document.body.classList.remove('no-scroll');
    if (!silent) updateBackButton();
  }
  function toast(text, ico = 'check') {
    const root = $('#toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${icon(ico)}<span>${esc(text)}</span>`;
    root.appendChild(el);
    window.setTimeout(() => {
      el.classList.add('out');
      window.setTimeout(() => el.remove(), 280);
    }, 2300);
  }

  /* ---------- checkout ---------- */
  const getDeliveryCost = (method) => method === 'courier' && cartTotal() < FREE_SHIPPING ? DELIVERY_COST : 0;
  const deliveryLabel = (method) => method === 'courier' ? 'Курьер · 1–2 дня' : 'Самовывоз · сегодня';
  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + ', ' +
        new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function openCheckout() {
    if (!cartDetailed().length) return;
    ui.checkout = { delivery: 'pickup' };
    openModal(checkoutModalHtml(), 'checkout');
    haptic('light');
  }
  function checkoutModalHtml() {
    const goods = cartTotal();
    const count = cartCount();
    const courierPrice = getDeliveryCost('courier');
    return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <div class="modal-head">
        <div>
          <h2 class="modal-title" id="checkout-title">Оформление заказа</h2>
          <p class="modal-sub">Оставьте контакты — подтвердим заказ и способ получения.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Закрыть">×</button>
      </div>
      <div class="form-field">
        <label for="co-name">Имя</label>
        <input id="co-name" type="text" autocomplete="name" placeholder="Как к вам обращаться" value="${esc(user.name)}" maxlength="40">
      </div>
      <div class="form-field">
        <label for="co-phone">Телефон</label>
        <input id="co-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 900 000-00-00" maxlength="22">
      </div>
      <div class="form-field">
        <label>Способ получения</label>
        <div class="delivery-options">
          <button class="delivery-option active" data-action="delivery" data-method="pickup"><b>${icon('store')} Самовывоз</b><span>Бесплатно · сегодня</span></button>
          <button class="delivery-option" data-action="delivery" data-method="courier"><b>${icon('truck')} Курьер</b><span>${courierPrice ? fmt(courierPrice) : 'Бесплатно'} · 1–2 дня</span></button>
        </div>
      </div>
      <div class="form-field hidden" id="co-address-field">
        <label for="co-address">Адрес доставки</label>
        <input id="co-address" type="text" autocomplete="street-address" placeholder="Улица, дом, квартира" maxlength="120">
      </div>
      <div class="form-field">
        <label for="co-comment">Комментарий <span style="opacity:.6">— необязательно</span></label>
        <input id="co-comment" type="text" placeholder="Домофон, удобное время…" maxlength="140">
      </div>
      <div class="modal-summary">
        <div class="row"><span>Товары (${count} шт.)</span><b>${fmt(goods)}</b></div>
        <div class="row"><span>Доставка</span><b id="co-delivery-cost">Бесплатно</b></div>
        <div class="row total"><span>Итого</span><b id="co-total">${fmt(goods)}</b></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" data-action="close-modal">Назад</button>
        <button class="btn btn-primary" data-action="confirm-order">Подтвердить заказ</button>
      </div>
      <div class="modal-footnote">Оплата при получении · Демо-режим: заказ сохраняется только в этом браузере</div>
    </div>`;
  }
  function setDelivery(method) {
    if (method !== 'pickup' && method !== 'courier') return;
    ui.checkout.delivery = method;
    $$('.delivery-option').forEach((b) => b.classList.toggle('active', b.dataset.method === method));
    const addrField = $('#co-address-field');
    if (addrField) addrField.classList.toggle('hidden', method !== 'courier');
    const goods = cartTotal();
    const cost = getDeliveryCost(method);
    const costEl = $('#co-delivery-cost'), totalEl = $('#co-total');
    if (costEl) costEl.textContent = cost ? fmt(cost) : 'Бесплатно';
    if (totalEl) totalEl.textContent = fmt(goods + cost);
    haptic('select');
  }
  function confirmOrder() {
    const nameEl = $('#co-name'), phoneEl = $('#co-phone'), addrEl = $('#co-address'), commentEl = $('#co-comment');
    if (!nameEl || !phoneEl) return;
    const name = nameEl.value.trim();
    const phone = phoneEl.value.trim();
    const digits = phone.replace(/\D/g, '');
    [nameEl, phoneEl, addrEl].forEach((el) => el && el.classList.remove('invalid'));
    let bad = null;
    if (name.length < 2) { nameEl.classList.add('invalid'); bad = nameEl; }
    if (digits.length < 10) { phoneEl.classList.add('invalid'); bad = bad || phoneEl; }
    let address = '';
    if (ui.checkout.delivery === 'courier') {
      address = addrEl ? addrEl.value.trim() : '';
      if (address.length < 5) { if (addrEl) addrEl.classList.add('invalid'); bad = bad || addrEl; }
    }
    if (bad) { haptic('error'); toast('Проверьте выделенные поля', 'info'); bad.focus(); return; }

    const items = cartDetailed().map((it) => ({ productId: it.product.id, optionId: it.option.id, name: it.product.name, option: it.option.name, qty: it.qty, price: it.price }));
    const goods = cartTotal();
    const delivery = getDeliveryCost(ui.checkout.delivery);
    const order = {
      id: orderNo(), createdAt: Date.now(), items, goods, delivery, total: goods + delivery,
      method: ui.checkout.delivery, address, comment: commentEl ? commentEl.value.trim() : '',
      customer: { name, phone }, status: 'Собирается',
    };
    state.orders.unshift(order);
    state.cart = {};
    saveState();
    closeModal(true);
    render();
    window.scrollTo(0, 0);
    openSuccessModal(order);
    haptic('success');
  }
  function openSuccessModal(order) {
    openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="success-title">
      <div class="success-wrap">
        <div class="success-icon">${icon('check')}</div>
        <h2 id="success-title">Заказ оформлен!</h2>
        <p>Заказ <b>№${esc(order.id)}</b> на сумму <b>${fmt(order.total)}</b> принят. Мы позвоним по номеру ${esc(order.customer.phone)}, чтобы подтвердить детали.</p>
        <div class="success-order">${icon(order.method === 'courier' ? 'truck' : 'store')} ${deliveryLabel(order.method)}</div>
        <div class="modal-actions" style="margin-top:18px">
          <button class="btn btn-secondary" data-action="success-catalog">К покупкам</button>
          <button class="btn btn-primary" data-action="success-profile">В профиль</button>
        </div>
        <div class="modal-footnote">Демо-режим: заказ не отправлен в магазин</div>
      </div>
    </div>`, 'success');
  }

  /* ---------- trade-in ---------- */
  function currentTradeType() { return TRADE_TYPES.find((t) => t.id === ui.trade.typeId) || TRADE_TYPES[0]; }
  function currentTradeDevice() {
    const t = currentTradeType();
    return t.devices.find((d) => d.id === ui.trade.deviceId) || t.devices[0];
  }
  function currentTradeCondition() { return TRADE_CONDITIONS.find((c) => c.id === ui.trade.conditionId) || TRADE_CONDITIONS[1]; }
  function tradeEstimate() {
    const raw = currentTradeDevice().value * currentTradeCondition().mult;
    return Math.max(100, Math.round(raw / 50) * 50);
  }
  function tradeEstimateHtml() {
    const t = currentTradeType(), d = currentTradeDevice(), c = currentTradeCondition(), est = tradeEstimate();
    const latest = state.tradeRequests[0];
    return `<div class="estimate">
      <div class="estimate-label">Предварительная оценка</div>
      <div class="estimate-value">${fmtNum(est)}<small>₽</small></div>
      <div class="estimate-note">${esc(c.hint)}. Итоговую стоимость подтвердит менеджер после осмотра.</div>
      <div class="estimate-breakdown">
        <div class="estimate-row"><span>${esc(t.name)} · ${esc(d.name)}</span><b>${fmt(d.value)}</b></div>
        <div class="estimate-row"><span>Состояние «${esc(c.name)}»</span><b>${c.mult === 1 ? 'без снижения' : `−${Math.round((1 - c.mult) * 100)}%`}</b></div>
      </div>
      <button class="btn btn-primary btn-block" data-action="trade-submit">${icon('trade')} Оставить заявку</button>
    </div>
    ${latest ? `<div class="trade-request-banner">${icon('check')}<span>Заявка ${esc(latest.id)} создана. Менеджер свяжется с вами в ближайшее время.</span></div>` : ''}`;
  }
  function syncTradeEstimate() {
    const box = $('#trade-estimate');
    if (box) box.innerHTML = tradeEstimateHtml();
  }
  function renderTrade() {
    const t = currentTradeType(), d = currentTradeDevice(), c = currentTradeCondition();
    return `<section class="screen trade-screen">
      <div class="trade-hero">
        <div class="trade-hero-icon">${icon('trade')}</div>
        <h1>Обменяй старое <em>на новое</em></h1>
        <p>Сдайте устройство, которое больше не используете, и получите скидку на следующий заказ. Оценка — за пару кликов.</p>
        <div class="trade-bullets">
          <span class="trade-bullet">${icon('check')} Оценка за 30 секунд</span>
          <span class="trade-bullet">${icon('check')} Скидка до 3 000 ₽</span>
          <span class="trade-bullet">${icon('check')} Без лишних вопросов</span>
        </div>
      </div>

      <div class="panel trade-card">
        <div class="trade-block">
          <div class="step-title"><span class="step-num">01</span>Что сдаём?<small>тип устройства</small></div>
          <div class="option-grid option-grid--2">
            ${TRADE_TYPES.map((x) => `<button class="option-pill option-pill--stack${x.id === t.id ? ' active' : ''}" data-action="trade-type" data-value="${x.id}">${icon(x.icon)}<span>${esc(x.name)}</span></button>`).join('')}
          </div>
        </div>

        <div class="trade-block">
          <div class="step-title"><span class="step-num">02</span>Модель и состояние<small>шаг 2 из 3</small></div>
          <div class="select-wrap">
            <select id="trade-device" aria-label="Модель устройства">
              ${t.devices.map((dv) => `<option value="${dv.id}" ${dv.id === d.id ? 'selected' : ''}>${esc(dv.name)}</option>`).join('')}
            </select>
          </div>
          <div class="condition-grid">
            ${TRADE_CONDITIONS.map((cn) => `<button class="option-pill${cn.id === c.id ? ' active' : ''}" data-action="trade-condition" data-value="${cn.id}" title="${esc(cn.hint)}">${esc(cn.name)}</button>`).join('')}
          </div>
        </div>

        <div class="trade-block" id="trade-estimate">${tradeEstimateHtml()}</div>
      </div>

      <div class="steps-grid">
        <div class="info-tile"><span class="step-num">1</span><b>Оцените</b><span>Выберите модель и состояние — покажем ориентир по цене.</span></div>
        <div class="info-tile"><span class="step-num">2</span><b>Оставьте заявку</b><span>Менеджер подтвердит оценку и подскажет, как передать устройство.</span></div>
        <div class="info-tile"><span class="step-num">3</span><b>Получите скидку</b><span>Сумма оценки уменьшит стоимость нового заказа.</span></div>
      </div>
      <div class="catalog-note">${icon('info')}<span>Принимаем POD-системы, боксмоды, одноразовые устройства, аккумуляторы и зарядные устройства. Предварительная оценка не является офертой.</span></div>
    </section>`;
  }
  function openTradeModal() {
    const t = currentTradeType(), d = currentTradeDevice(), c = currentTradeCondition(), est = tradeEstimate();
    openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="trade-title">
      <div class="modal-head">
        <div>
          <h2 class="modal-title" id="trade-title">Заявка на трейд-ин</h2>
          <p class="modal-sub">Оставьте контакты — менеджер подтвердит оценку и детали передачи.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Закрыть">×</button>
      </div>
      <div class="modal-summary" style="margin-bottom:12px">
        <div class="row"><span>Устройство</span><b>${esc(d.name)}</b></div>
        <div class="row"><span>Состояние</span><b>${esc(c.name)}</b></div>
        <div class="row total"><span>Предварительная оценка</span><b>${fmt(est)}</b></div>
      </div>
      <div class="form-field">
        <label for="tr-name">Имя</label>
        <input id="tr-name" type="text" autocomplete="name" placeholder="Как к вам обращаться" value="${esc(user.name)}" maxlength="40">
      </div>
      <div class="form-field">
        <label for="tr-phone">Телефон</label>
        <input id="tr-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 900 000-00-00" maxlength="22">
      </div>
      <div class="form-field">
        <label for="tr-comment">Комментарий <span style="opacity:.6">— необязательно</span></label>
        <textarea id="tr-comment" placeholder="Комплект, дефекты, удобное время связи…" maxlength="220"></textarea>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" data-action="close-modal">Назад</button>
        <button class="btn btn-primary" data-action="confirm-trade">Отправить заявку</button>
      </div>
      <div class="modal-footnote">Оценка предварительная · Демо-режим: заявка сохраняется только в этом браузере</div>
    </div>`, 'trade');
  }
  function confirmTrade() {
    const nameEl = $('#tr-name'), phoneEl = $('#tr-phone');
    if (!nameEl || !phoneEl) return;
    const name = nameEl.value.trim(), phone = phoneEl.value.trim();
    const digits = phone.replace(/\D/g, '');
    [nameEl, phoneEl].forEach((el) => el.classList.remove('invalid'));
    let bad = null;
    if (name.length < 2) { nameEl.classList.add('invalid'); bad = nameEl; }
    if (digits.length < 10) { phoneEl.classList.add('invalid'); bad = bad || phoneEl; }
    if (bad) { haptic('error'); toast('Проверьте выделенные поля', 'info'); bad.focus(); return; }

    const t = currentTradeType(), d = currentTradeDevice(), c = currentTradeCondition(), est = tradeEstimate();
    const req = {
      id: tradeNo(), createdAt: Date.now(), type: t.name, device: d.name, condition: c.name, estimate: est,
      customer: { name, phone }, comment: ($('#tr-comment') || {}).value ? $('#tr-comment').value.trim() : '',
    };
    state.tradeRequests.unshift(req);
    saveState();
    closeModal(true);
    rerenderPreservingScroll();
    openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="trade-ok-title">
      <div class="success-wrap">
        <div class="success-icon">${icon('check')}</div>
        <h2 id="trade-ok-title">Заявка принята!</h2>
        <p>Заявка <b>№${esc(req.id)}</b> на трейд-ин создана. Предварительная оценка — <b>${fmt(req.estimate)}</b>. Менеджер свяжется с вами и подтвердит сумму.</p>
        <div class="success-order">${icon('clock')} Обычно отвечаем в течение 15 минут</div>
        <div class="modal-actions" style="margin-top:18px">
          <button class="btn btn-primary btn-block" data-action="close-modal">Отлично</button>
        </div>
        <div class="modal-footnote">Демо-режим: заявка не отправлена в магазин</div>
      </div>
    </div>`, 'success');
    haptic('success');
  }

  /* ---------- chat ---------- */
  function chatStatusHtml() {
    const manager = ui.chat.manager, pending = ui.chat.managerPending;
    return {
      dotOff: !manager,
      text: manager ? 'Менеджер на связи' : pending ? 'Соединяем с менеджером…' : 'Сначала отвечает бот.',
      btn: manager ? 'Менеджер в чате' : pending ? 'Подключаем…' : 'Позвать менеджера',
      active: manager || pending,
    };
  }
  function msgHtml(m) {
    if (m.role === 'user') return `<div class="msg msg--user">${esc(m.text)}</div>`;
    if (m.role === 'system') return `<div class="msg msg--system">${esc(m.text)}</div>`;
    if (m.role === 'manager') return `<div class="msg msg--manager"><div class="msg-sender"><i></i>Анна · менеджер</div>${esc(m.text)}</div>`;
    return `<div class="msg msg--bot">${esc(m.text)}</div>`;
  }
  function chatAreaHtml() {
    const messages = ui.chat.messages;
    if (!messages.length && !ui.chat.typing) {
      return `<div class="chat-hint">
        <div class="chat-hint-icon">${icon('bot')}</div>
        <p>Напишите вопрос о заказе, товаре или доставке. Ответ придёт в этот чат.</p>
      </div>`;
    }
    let html = messages.map(msgHtml).join('');
    if (ui.chat.typing) {
      const cls = (ui.chat.manager || ui.chat.managerPending) ? 'msg--manager' : 'msg--bot';
      html += `<div class="msg ${cls} msg--typing" aria-label="Печатает"><i></i><i></i><i></i></div>`;
    }
    return `<div class="chat-feed">${html}</div>`;
  }
  function renderChat() {
    const st = chatStatusHtml();
    return `<section class="screen chat-screen">
      <div class="chat-top">
        <div class="chat-status"><i id="chat-status-dot" class="${st.dotOff ? 'off' : ''}"></i><span id="chat-status-text">${esc(st.text)}</span></div>
        <button class="btn-manager${st.active ? ' active' : ''}" id="chat-manager-btn" data-action="call-manager" aria-pressed="${ui.chat.manager}">${icon('user')}<span>${esc(st.btn)}</span></button>
      </div>
      <div class="faq" id="chat-faq">
        <button class="faq-toggle" data-action="toggle-faq" aria-expanded="false"><span>Частые вопросы <span>(${FAQS.length})</span></span>${icon('chevron-down')}</button>
        <div class="faq-list">
          ${FAQS.map((f, i) => `<div class="faq-item">
            <button class="faq-q" data-action="toggle-faq-item" data-index="${i}" aria-expanded="false">${esc(f.q)}</button>
            <div class="faq-a">${esc(f.a)}</div>
          </div>`).join('')}
        </div>
      </div>
      <div class="chat-area" id="chat-area">${chatAreaHtml()}</div>
      <form class="chat-composer" id="chat-form" autocomplete="off">
        <input id="chat-input" type="text" placeholder="Сообщение" maxlength="500" enterkeyhint="send" aria-label="Сообщение">
        <button class="chat-send" id="chat-send" type="submit" aria-label="Отправить сообщение">${icon('send')}</button>
      </form>
    </section>`;
  }
  function renderChatArea() {
    const area = $('#chat-area');
    if (area) area.innerHTML = chatAreaHtml();
    syncComposer();
  }
  function syncComposer() {
    const input = $('#chat-input'), btn = $('#chat-send');
    if (input && btn) btn.classList.toggle('ready', Boolean(input.value.trim()));
  }
  function syncChatChrome() {
    const st = chatStatusHtml();
    const dot = $('#chat-status-dot'), text = $('#chat-status-text'), btn = $('#chat-manager-btn');
    if (dot) dot.classList.toggle('off', st.dotOff);
    if (text) text.textContent = st.text;
    if (btn) {
      btn.classList.toggle('active', st.active);
      btn.setAttribute('aria-pressed', String(ui.chat.manager));
      btn.innerHTML = `${icon('user')}<span>${esc(st.btn)}</span>`;
    }
  }
  function scrollChat(smooth = true) {
    window.requestAnimationFrame(() => {
      const area = $('#chat-area');
      if (!area) return;
      const last = area.querySelector('.chat-feed > :last-child');
      if (last) last.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    });
  }
  function botReplyFor(text, asManager = false) {
    const t = norm(text);
    if (/(достав|курьер|самовывоз|срок|когда привез|привез)/.test(t)) {
      return 'Доставка по городу занимает 1–2 дня, самовывоз — бесплатно и в день заказа. Курьер бесплатный при заказе от 6 500 ₽, ниже этой суммы — 299 ₽.';
    }
    if (/(заказ|оформ|корзин|оплат|как купить|как заказать)/.test(t)) {
      return 'Добавьте товары в корзину и нажмите «Оформить». Укажите имя и телефон — мы перезвоним для подтверждения. Оплата при получении.';
    }
    if (/(трейд|обмен|сдать|сдан|старое устройство)/.test(t)) {
      return 'Во вкладке «Трейд-ин» выберите тип устройства и состояние — оценка появится сразу. После заявки менеджер подтвердит сумму и способ передачи.';
    }
    if (/(бонус|балл|кэшбэк|кешбэк|скидк|уровень|кент|лояльн)/.test(t)) {
      return 'Бонусы начисляются после каждого оплаченного заказа и списываются при следующих покупках. Чем больше сумма покупок, тем выше уровень и скидка.';
    }
    if (/(возврат|вернуть|гарант|брак|сломал|не работает)/.test(t)) {
      return 'Невскрытый товар можно вернуть или обменять в течение 14 дней. Устройства с дефектом принимаем по гарантии — менеджер поможет с диагностикой.';
    }
    if (/(реферал|партнер|партнёр|приглас|друзья|ссылк)/.test(t)) {
      return 'В профиле есть персональная реферальная ссылка. Друг делает первый заказ, а вы получаете процент от прибыли магазина на внутренний баланс.';
    }
    if (/(ассортимент|наличи|вкус|жидкост|однораз|pod|под-систем|\bпод\b|картридж|испарител|девайс|устройств)/.test(t)) {
      const n = visibleProducts().length;
      return `В каталоге ${n} ${plural(n, ['позиция', 'позиции', 'позиций'])}: жидкости и POD-системы. Наличие и цены видны на карточках — можно сразу добавить в корзину.`;
    }
    if (/^(привет|здравствуй|добрый (день|вечер)|хай|ку)\b/.test(t)) {
      return 'Привет! Я бот Obibeko shop. Помогу с заказом, доставкой, трейд-ином и бонусами. Что подсказать?';
    }
    return asManager
      ? 'Хороший вопрос! Уточню информацию и вернусь с ответом в течение пары минут.'
      : 'Я пока учусь, поэтому не всё понимаю с первого раза. Могу подсказать про заказ, доставку, трейд-ин и бонусы — или позовите менеджера.';
  }
  function scheduleBotReply(text) {
    if (ui.chat.timer) window.clearTimeout(ui.chat.timer);
    ui.chat.typing = true;
    const delay = 780 + Math.min(text.length * 12, 450);
    ui.chat.timer = window.setTimeout(() => {
      ui.chat.timer = null;
      ui.chat.typing = false;
      const asManager = ui.chat.manager || ui.chat.managerPending;
      ui.chat.messages.push({ role: asManager ? 'manager' : 'bot', text: botReplyFor(text, asManager) });
      if (ui.tab === 'chat' && ui.screen === 'tab' && !activeModal) { renderChatArea(); scrollChat(); }
      haptic('light');
    }, delay);
  }
  function sendChatMessage() {
    const input = $('#chat-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    input.value = '';
    syncComposer();
    ui.chat.messages.push({ role: 'user', text });
    scheduleBotReply(text);
    renderChatArea();
    scrollChat();
    haptic('light');
  }
  function callManager() {
    if (ui.chat.manager) { toast('Анна уже в чате — просто напишите вопрос', 'user'); return; }
    if (ui.chat.managerPending) return;
    ui.chat.managerPending = true;
    ui.chat.messages.push({ role: 'system', text: 'Подключаем менеджера…' });
    syncChatChrome();
    renderChatArea();
    scrollChat();
    haptic('light');
    ui.chat.managerTimer = window.setTimeout(() => {
      ui.chat.managerPending = false;
      ui.chat.manager = true;
      const msgs = ui.chat.messages;
      if (msgs.length && msgs[msgs.length - 1].role === 'system' && msgs[msgs.length - 1].text === 'Подключаем менеджера…') msgs.pop();
      msgs.push({ role: 'system', text: 'Анна подключилась к чату' });
      const lastUser = [...msgs].reverse().find((m) => m.role === 'user');
      msgs.push({
        role: 'manager',
        text: lastUser
          ? 'Здравствуйте! Я Анна, менеджер Obibeko shop. Вижу ваш вопрос — уже разбираюсь, отвечу в течение пары минут.'
          : 'Здравствуйте! Я Анна, менеджер Obibeko shop. Подскажите, что вас интересует?',
      });
      syncChatChrome();
      if (ui.tab === 'chat' && ui.screen === 'tab' && !activeModal) { renderChatArea(); scrollChat(); }
      haptic('success');
    }, 1100);
  }

  /* ---------- profile ---------- */
  const LEVELS = [
    { name: 'Новичок', min: 0, discount: 0, ref: 2.5 },
    { name: 'Кент', min: 6000, discount: 3, ref: 3 },
    { name: 'Свой', min: 20000, discount: 5, ref: 3.5 },
    { name: 'Легенда', min: 50000, discount: 7, ref: 4 },
  ];
  function profileStats() {
    const totalSpent = state.orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    let idx = 0;
    LEVELS.forEach((l, i) => { if (totalSpent >= l.min) idx = i; });
    const level = LEVELS[idx], next = LEVELS[idx + 1] || null;
    const progress = next ? clamp((totalSpent - level.min) / (next.min - level.min), 0, 1) : 1;
    return {
      totalSpent, level, next, progress,
      remaining: next ? Math.max(0, next.min - totalSpent) : 0,
      bonuses: Math.floor(totalSpent * 0.03),
      refBalance: 0,
      clientLabel: level.min === 0 ? 'Новый клиент' : level.name,
    };
  }
  function orderHtml(o) {
    const items = (o.items || []).map((it) => `${esc(it.name)} — ${esc(it.option)} × ${it.qty}`).join(' · ');
    return `<div class="order-card">
      <div class="order-head"><b>Заказ №${esc(o.id)}</b><span class="order-status">${esc(o.status || 'Собирается')}</span></div>
      <div class="order-date">${esc(formatDate(o.createdAt))}</div>
      <div class="order-items">${items}</div>
      <div class="order-foot"><span>${deliveryLabel(o.method)}${o.delivery ? ` · доставка ${fmt(o.delivery)}` : ''}</span><b>${fmt(o.total)}</b></div>
    </div>`;
  }
  function renderProfile() {
    const s = profileStats();
    const orders = state.orders;
    const pct = Math.round(s.progress * 100);
    const refLink = `https://t.me/obibeko_shop_bot?start=ref_${user.id}`;
    const levelCaption = s.next
      ? `До уровня «${s.next.name}» — ещё ${fmt(s.remaining)}`
      : `Максимальный уровень «${s.level.name}» — открыт`;
    return `<section class="screen profile-screen">
      <div class="profile-layout">
        <header class="profile-greeting">
          <span class="greeting-eyebrow">Профиль</span>
          <h1>Привет, ${esc(user.name)} 👋</h1>
          <p>Рады видеть вас в Obibeko shop</p>
        </header>

        ${isOwner ? `<div class="panel owner-panel">
          <div class="panel-head">
            <h2 class="panel-title">Управление магазином</h2>
            <span class="card-pill card-pill--mint">Владелец</span>
          </div>
          <p class="ref-desc">Добавляйте новые карточки товаров. Они сохраняются в этом браузере и видны пользователям этого устройства.</p>
          <button class="btn btn-primary btn-block" data-action="open-admin">${icon('plus')} Добавить карточку</button>
        </div>` : ''}

        <div class="panel">
          <div class="panel-head">
            <h2 class="panel-title">Профиль</h2>
            <span class="card-pill">${esc(s.clientLabel)}</span>
          </div>
          <div class="stat-grid">
            <div class="stat-box"><div class="stat-label">Бонусы</div><div class="stat-value accent">${s.bonuses}</div><div class="stat-sub">1 бонус = 1 ₽</div></div>
            <div class="stat-box"><div class="stat-label">Промокоды</div><div class="stat-value">0</div><div class="stat-sub">активных нет</div></div>
            <div class="stat-box"><div class="stat-label">Скидка</div><div class="stat-value">${s.level.discount ? `${s.level.discount}%` : '—'}</div><div class="stat-sub">${s.level.discount ? 'ваша скидка' : 'по уровню'}</div></div>
          </div>
          <div class="sum-row"><span>Сумма покупок</span><b>${fmt(s.totalSpent)}</b></div>
          <div class="progress"><div class="progress-fill" style="width:${Math.max(2, pct)}%"></div></div>
          <div class="progress-caption">${levelCaption}</div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <h2 class="panel-title">Мои заказы</h2>
            ${orders.length ? `<span class="card-pill">${orders.length} ${plural(orders.length, ['заказ', 'заказа', 'заказов'])}</span>` : ''}
          </div>
          ${orders.length ? orders.map(orderHtml).join('') : '<div class="orders-empty">Пока покупок нет.</div>'}
        </div>

        <div class="panel">
          <div class="panel-head">
            <h2 class="panel-title">Реферальная система</h2>
            <span class="card-pill card-pill--mint">${esc(s.clientLabel)} · ${s.level.ref}%</span>
          </div>
          <p class="ref-desc">Получайте <b>${s.level.ref}%</b> от прибыли магазина с каждого заказа приглашённых на точках Obibeko shop, плюс награду за первый заказ друга. Выше статус — выше %.</p>
          <div class="progress" style="margin-top:12px"><div class="progress-fill" style="width:${Math.max(2, pct)}%"></div></div>
          <div class="progress-caption">${s.next ? `До статуса «${s.next.name}» — ещё ${fmt(s.remaining)}` : `Максимальный статус «${s.level.name}»`}</div>

          <div class="balance-box">
            <div class="balance-label">Баланс</div>
            <div class="balance-value">${fmtNum(s.refBalance)}<small>₽</small></div>
            <div class="balance-actions">
              <button class="btn" data-action="withdraw" ${s.refBalance < 500 ? 'disabled' : ''}>${icon('wallet')} Вывести средства</button>
              <button class="btn" data-action="convert-bonus" ${s.refBalance <= 0 ? 'disabled' : ''}>${icon('refresh')} Конвертировать в баллы (×1.2)</button>
            </div>
            <div class="balance-note">Минимум для вывода: 500 ₽ · Комиссия на вывод: 3%</div>
          </div>

          <div class="stat-grid">
            <div class="stat-box"><div class="stat-label">Рефералов</div><div class="stat-value">0</div></div>
            <div class="stat-box"><div class="stat-label">Оборот</div><div class="stat-value">0&nbsp;₽</div></div>
            <div class="stat-box"><div class="stat-label">Заработано</div><div class="stat-value">0&nbsp;₽</div></div>
          </div>

          <div class="ref-link">
            <input id="ref-link" type="text" readonly value="${esc(refLink)}" aria-label="Реферальная ссылка">
            <button class="btn btn-primary" data-action="copy-ref">${icon('copy')} Копировать</button>
          </div>
        </div>

        <div class="profile-foot"><b>Obibeko shop</b> · демо-режим<br>Цены и наличие — примеры. Продажа лицам старше 18 лет.</div>
      </div>
    </section>`;
  }
  function openAdminModal() {
    if (!isOwner) return;
    openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="admin-title">
      <div class="modal-head">
        <div>
          <h2 class="modal-title" id="admin-title">Новая карточка</h2>
          <p class="modal-sub">Заполните данные товара.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Закрыть">×</button>
      </div>
      <form id="admin-product-form">
        <div class="form-row">
          <div class="form-field"><label for="admin-name">Название</label><input id="admin-name" name="name" required maxlength="48" placeholder="Например: Mango Ice"></div>
          <div class="form-field"><label for="admin-price">Цена, ₽</label><input id="admin-price" name="price" required type="number" min="1" max="999999" placeholder="450"></div>
        </div>
        <div class="form-row">
          <div class="form-field">
            <label for="admin-category">Категория</label>
            <select id="admin-category" name="category">
              <option value="liquid">Жидкости</option>
              <option value="pod">POD-системы</option>
              <option value="disposable">Одноразки</option>
              <option value="accessory">Аксессуары</option>
            </select>
          </div>
          <div class="form-field"><label for="admin-subtitle">Кратко</label><input id="admin-subtitle" name="subtitle" maxlength="80" placeholder="30 мл · 4 вкуса"></div>
        </div>
        <div class="form-field"><label for="admin-description">Описание</label><textarea id="admin-description" name="description" maxlength="500" placeholder="Краткое описание товара"></textarea></div>
        <div class="form-field"><label for="admin-photo">Фото товара</label><input id="admin-photo" name="photo" type="file" accept="image/*"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button>
          <button type="submit" class="btn btn-primary">Добавить</button>
        </div>
      </form>
    </div>`);
  }
  async function saveAdminProduct(form) {
    if (!isOwner) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const price = Number(data.get('price'));
    const category = String(data.get('category') || 'liquid');
    const subtitle = String(data.get('subtitle') || '').trim();
    const description = String(data.get('description') || '').trim();
    const file = form.querySelector('#admin-photo').files[0];
    if (!name || !Number.isFinite(price) || price <= 0) {
      toast('Заполните название и цену', 'error');
      return;
    }
    if (!file) {
      toast('Выберите фото товара', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast('Фото должно быть не больше 2 МБ', 'error');
      return;
    }
    const photo = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('read'));
      reader.readAsDataURL(file);
    }).catch(() => '');
    if (!photo) {
      toast('Не удалось прочитать фото', 'error');
      return;
    }
    const kind = category === 'disposable' ? 'disposable' : category === 'liquid' ? 'liquid' : 'pod';
    const id = 'custom-' + Date.now().toString(36);
    const product = {
      id, name, category, kind, price, oldPrice: 0, badge: 'Новинка', badgeClass: 'new',
      rating: 5, sold: 0, tagline: subtitle || name, cardSub: subtitle || CATEGORY_LABEL[category],
      packLines: [name.slice(0, 12).toUpperCase()], volume: subtitle,
      photo, description: description || name,
      optionsTitle: category === 'liquid' ? 'Вкусы' : 'Варианты',
      palette: { artA: '#365172', artB: '#111b2b', boxA: '#4f8a5b', boxB: '#1d3d2a', bottleA: '#5a9be0', bottleB: '#1d3f6c', ink: '#f5f9ff', fruit: '#c8f255', fruit2: '#e6f4ff', accent: '#c8f255', screen: '#c8f255' },
      options: [{ id: 'default', name: 'Стандартный вариант', emoji: '', t: ['#4f8a5b', '#1d3d2a'] }],
      custom: true,
    };
    const custom = loadCustomProducts();
    custom.push(product);
    localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(custom));
    PRODUCTS.push(product);
    closeModal(true);
    ui.category = 'all'; ui.query = ''; ui.onlyFav = false;
    go('catalog');
    haptic('success');
    toast('Карточка добавлена', 'check');
  }
  function removeAdminProduct(id) {
    if (!isOwner) return;
    const custom = loadCustomProducts().filter((p) => p.id !== id);
    localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(custom));
    const idx = PRODUCTS.findIndex((p) => p.id === id);
    if (idx >= 0) PRODUCTS.splice(idx, 1);
    if (PRODUCT_MAP[id]) delete PRODUCT_MAP[id];
    closeModal(true);
    render();
    haptic('success');
    toast('Карточка удалена', 'trash');
  }
  async function copyRefLink() {
    const input = $('#ref-link');
    if (!input) return;
    const text = input.value;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; }
    } catch (e) { /* fallback below */ }
    if (!ok) {
      try { input.focus(); input.select(); input.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) { ok = false; }
    }
    if (ok) { haptic('success'); toast('Ссылка скопирована', 'copy'); }
    else { input.focus(); input.select(); toast('Скопируйте ссылку вручную', 'info'); }
  }

  /* ---------- routing / render ---------- */
  function renderTab() {
    if (ui.tab === 'cart') return renderCart();
    if (ui.tab === 'tradein') return renderTrade();
    if (ui.tab === 'chat') return renderChat();
    if (ui.tab === 'profile') return renderProfile();
    return renderCatalog();
  }
  function render() {
    const app = $('#app');
    if (!app) return;
    if (ui.screen === 'product' && PRODUCT_MAP[ui.productId]) {
      app.classList.add('app--no-dock');
      app.innerHTML = renderProduct(PRODUCT_MAP[ui.productId]);
    } else {
      ui.screen = 'tab';
      app.classList.remove('app--no-dock');
      app.innerHTML = renderAppbar() + renderTab() + renderDock();
    }
    updateBackButton();
  }
  function rerenderPreservingScroll() {
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }
  function updateBackButton() {
    if (!tg || !tg.BackButton) return;
    try {
      if (ui.screen === 'product' || activeModal) tg.BackButton.show(); else tg.BackButton.hide();
    } catch (e) { /* noop */ }
  }
  function onTelegramBack() {
    if (activeModal) { closeModal(); return; }
    if (ui.screen === 'product') { closeProduct(); return; }
    if (ui.tab !== 'catalog') go('catalog');
  }
  function openProduct(id) {
    const p = PRODUCT_MAP[id];
    if (!p) return;
    if (ui.screen !== 'product') ui.scrollBefore = window.scrollY;
    closeModal(true);
    ui.screen = 'product'; ui.productId = id;
    ui.selected = {}; ui.productAdded = false;
    render();
    window.scrollTo(0, 0);
    haptic('light');
  }
  function closeProduct() {
    if (ui.screen !== 'product') return;
    ui.screen = 'tab'; ui.productId = null; ui.selected = {}; ui.productAdded = false;
    render();
    const y = ui.scrollBefore || 0;
    window.requestAnimationFrame(() => window.scrollTo(0, y));
    haptic('light');
  }
  function go(tab) {
    const valid = ['catalog', 'cart', 'tradein', 'chat', 'profile'];
    if (!valid.includes(tab)) tab = 'catalog';
    if (ui.screen === 'tab' && ui.tab === tab && !activeModal) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    closeModal(true);
    ui.tab = tab; ui.screen = 'tab'; ui.productId = null; ui.selected = {}; ui.productAdded = false;
    render();
    window.scrollTo(0, 0);
    haptic('select');
    if (tab === 'chat' && ui.chat.messages.length) scrollChat(false);
  }

  /* ---------- cart actions ---------- */
  function quickAdd(id) {
    const p = PRODUCT_MAP[id];
    if (!p) return;
    const o = p.options[0];
    const key = `${p.id}::${o.id}`;
    state.cart[key] = Math.min(99, (Number(state.cart[key]) || 0) + 1);
    saveState();
    updateDockCartBadge();
    haptic('success');
    toast(`${p.name} · ${o.name} — в корзине`, 'check');
    const btn = $(`.quick-add[data-id="${id}"]`);
    if (btn) {
      btn.classList.add('added');
      btn.innerHTML = icon('check');
      window.setTimeout(() => {
        if (btn.isConnected) { btn.classList.remove('added'); btn.innerHTML = icon('plus'); }
      }, 850);
    }
  }
  function changeCartQty(key, delta) {
    if (!Object.prototype.hasOwnProperty.call(state.cart, key)) return;
    const next = clamp((Number(state.cart[key]) || 0) + delta, 0, 99);
    if (next <= 0) delete state.cart[key]; else state.cart[key] = next;
    saveState();
    rerenderPreservingScroll();
    haptic('select');
  }
  function removeCartItem(key) {
    if (!Object.prototype.hasOwnProperty.call(state.cart, key)) return;
    delete state.cart[key];
    saveState();
    rerenderPreservingScroll();
    haptic('light');
    toast('Товар удалён из корзины', 'trash');
  }

  /* ---------- events ---------- */
  function handleAction(el, e) {
    const action = el.dataset.action;
    switch (action) {
      case 'go': go(el.dataset.tab); break;
      case 'open-product': openProduct(el.dataset.id); break;
      case 'toggle-fav': toggleFavorite(el.dataset.id); break;
      case 'fav-product': toggleFavorite(el.dataset.id); break;
      case 'quick-add': quickAdd(el.dataset.id); break;
      case 'back': closeProduct(); break;
      case 'category': {
        ui.category = el.dataset.cat || 'all';
        $$('.chip').forEach((c) => {
          const on = c.dataset.cat === ui.category;
          c.classList.toggle('active', on);
          c.setAttribute('aria-selected', String(on));
        });
        updateCatalogResults();
        haptic('select');
        break;
      }
      case 'toggle-filters': {
        ui.filtersOpen = !ui.filtersOpen;
        const panel = $('.filter-panel');
        if (panel) panel.classList.toggle('open', ui.filtersOpen);
        el.classList.toggle('active', ui.filtersOpen || ui.sort !== 'popular' || ui.onlyFav);
        el.setAttribute('aria-expanded', String(ui.filtersOpen));
        haptic('select');
        break;
      }
      case 'sort': {
        ui.sort = el.dataset.sort || 'popular';
        $$('[data-action="sort"]').forEach((b) => b.classList.toggle('active', b.dataset.sort === ui.sort));
        updateCatalogResults();
        haptic('select');
        break;
      }
      case 'toggle-fav-filter': {
        ui.onlyFav = !ui.onlyFav;
        el.classList.toggle('active', ui.onlyFav);
        const head = $('.section-head h2');
        if (head) head.textContent = ui.onlyFav ? 'Избранное' : 'В наличии';
        updateCatalogResults();
        haptic('select');
        break;
      }
      case 'reset-filters': resetCatalogFilters(); render(); haptic('select'); break;
      case 'clear-search': {
        ui.query = '';
        const input = $('#catalog-search');
        if (input) { input.value = ''; input.focus(); }
        updateCatalogResults();
        haptic('select');
        break;
      }
      case 'flavor-step': {
        const p = PRODUCT_MAP[ui.productId];
        if (!p) break;
        const oid = el.dataset.option, dir = Number(el.dataset.dir) || 0;
        const next = clamp((ui.selected[oid] || 0) + dir, 0, 9);
        if (next === 0) delete ui.selected[oid]; else ui.selected[oid] = next;
        ui.productAdded = false;
        syncProductSelection();
        haptic('select');
        break;
      }
      case 'add-to-cart': addProductToCart(); break;
      case 'cart-step': changeCartQty(el.dataset.key, Number(el.dataset.dir) || 0); break;
      case 'cart-remove': removeCartItem(el.dataset.key); break;
      case 'checkout': openCheckout(); break;
      case 'delivery': setDelivery(el.dataset.method); break;
      case 'confirm-order': confirmOrder(); break;
      case 'close-modal': closeModal(); break;
      case 'success-profile': closeModal(true); go('profile'); break;
      case 'success-catalog': closeModal(true); go('catalog'); break;
      case 'trade-type': {
        if (ui.trade.typeId === el.dataset.value) break;
        ui.trade.typeId = el.dataset.value;
        const t = currentTradeType();
        ui.trade.deviceId = t.devices[0].id;
        rerenderPreservingScroll();
        haptic('select');
        break;
      }
      case 'trade-condition': {
        ui.trade.conditionId = el.dataset.value;
        $$('[data-action="trade-condition"]').forEach((b) => b.classList.toggle('active', b.dataset.value === ui.trade.conditionId));
        syncTradeEstimate();
        haptic('select');
        break;
      }
      case 'trade-submit': openTradeModal(); break;
      case 'confirm-trade': confirmTrade(); break;
      case 'toggle-faq': {
        const faq = $('#chat-faq');
        if (!faq) break;
        const open = !faq.classList.contains('open');
        faq.classList.toggle('open', open);
        el.setAttribute('aria-expanded', String(open));
        haptic('select');
        break;
      }
      case 'toggle-faq-item': {
        const item = el.closest('.faq-item');
        if (!item) break;
        const willOpen = !item.classList.contains('open');
        $$('.faq-item.open', item.parentElement).forEach((x) => {
          x.classList.remove('open');
          const q = $('.faq-q', x); if (q) q.setAttribute('aria-expanded', 'false');
        });
        item.classList.toggle('open', willOpen);
        el.setAttribute('aria-expanded', String(willOpen));
        haptic('select');
        break;
      }
      case 'call-manager': callManager(); break;
      case 'copy-ref': copyRefLink(); break;
      case 'open-admin': openAdminModal(); break;
      case 'remove-admin-product': removeAdminProduct(el.dataset.id); break;
      default: break;
    }
  }

  /* ---------- global listeners ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'modal-backdrop') {
      if (e.target === el) closeModal();
      return;
    }
    handleAction(el, e);
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'catalog-search') {
      ui.query = t.value;
      updateCatalogResults();
    } else if (t.id === 'chat-input') {
      syncComposer();
    } else if (['co-phone', 'co-name', 'co-address', 'tr-name', 'tr-phone'].includes(t.id)) {
      t.classList.remove('invalid');
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target && e.target.id === 'chat-form') {
      e.preventDefault();
      sendChatMessage();
    } else if (e.target && e.target.id === 'admin-product-form') {
      e.preventDefault();
      saveAdminProduct(e.target);
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'trade-device') {
      ui.trade.deviceId = e.target.value;
      syncTradeEstimate();
      haptic('select');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeModal) closeModal();
      else if (ui.screen === 'product') closeProduct();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('.product-card')) {
      e.preventDefault();
      openProduct(e.target.dataset.id);
    }
  });

  /* ---------- ambient vapor motes (slow soft glow, no snowflakes) ---------- */
  function initAmbient() {
    const canvas = $('#ambient');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, motes = [], raf = 0;
    function setup() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.round(w / 40), 12, 30);
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 1 + Math.random() * 2.4,
        speed: 0.10 + Math.random() * 0.26,
        drift: 0.10 + Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.68 ? '200, 242, 85' : '120, 220, 186',
        alpha: 0.07 + Math.random() * 0.17,
      }));
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const tt = t || 0;
      motes.forEach((m) => {
        if (!reduce) {
          m.y -= m.speed;
          m.x += Math.sin(tt / 3200 + m.phase) * m.drift * 0.35;
          if (m.y < -14) { m.y = h + 14; m.x = Math.random() * w; }
          if (m.x > w + 20) m.x = -20;
          if (m.x < -20) m.x = w + 20;
        }
        const glow = m.r * 5;
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, glow);
        g.addColorStop(0, `rgba(${m.hue}, ${m.alpha})`);
        g.addColorStop(0.45, `rgba(${m.hue}, ${m.alpha * 0.35})`);
        g.addColorStop(1, `rgba(${m.hue}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, glow, 0, Math.PI * 2);
        ctx.fill();
      });
      if (!reduce) raf = window.requestAnimationFrame(draw);
    }
    setup();
    draw(0);
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { setup(); if (reduce) draw(0); }, 150);
    });
    document.addEventListener('visibilitychange', () => {
      if (reduce) return;
      if (document.hidden) { window.cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) raf = window.requestAnimationFrame(draw);
    });
  }

  function init() {
    render();
    initAmbient();
    if (tg && tg.BackButton) {
      try { tg.BackButton.onClick(onTelegramBack); tg.BackButton.hide(); } catch (e) { /* noop */ }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
