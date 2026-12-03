// Hand-built mock of the ordering app: a storefront (phone) and the business admin (laptop) sharing one in-memory state.
// Nothing is sent anywhere; reloading the page resets everything.
(function () {
  const L = () => window.SITE_LANG || 'sr'
  const t = (key, vars) => window.t(key, vars)
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const money = n => new Intl.NumberFormat(L() === 'sr' ? 'sr-Latn-RS' : 'en-GB').format(n) + ' RSD'
  const tx = v => (typeof v === 'string' ? v : v[L()])

  const SHOP = { name: 'Picerija Vezuv', emoji: '🍕' }
  const DELIVERY_FEE = 200

  const CATS = [
    { id: 'pizza', name: { sr: 'Pice', en: 'Pizza' } },
    { id: 'sandwich', name: { sr: 'Sendviči', en: 'Sandwiches' } },
    { id: 'pancake', name: { sr: 'Palačinke', en: 'Pancakes' } },
    { id: 'drinks', name: { sr: 'Piće', en: 'Drinks' } }
  ]

  const MENU = [
    { id: 'margherita', cat: 'pizza', em: '🍕', name: 'Margherita', desc: { sr: 'pelat, mocarela, bosiljak', en: 'tomato, mozzarella, basil' }, price: 890 },
    { id: 'capricciosa', cat: 'pizza', em: '🍕', name: 'Capricciosa', desc: { sr: 'pelat, kačkavalj, šunka, pečurke', en: 'tomato, cheese, ham, mushrooms' }, price: 990 },
    { id: 'diavola', cat: 'pizza', em: '🌶️', name: 'Diavola', desc: { sr: 'pelat, mocarela, ljuta kobasica', en: 'tomato, mozzarella, spicy salami' }, price: 1090 },
    { id: 'vezuv', cat: 'pizza', em: '🔥', name: 'Vezuv', desc: { sr: 'pršut, rukola, parmezan, čeri', en: 'prosciutto, rocket, parmesan, cherry tomatoes' }, price: 1290 },
    { id: 'quattro', cat: 'pizza', em: '🧀', name: 'Quattro formaggi', desc: { sr: 'četiri vrste sira', en: 'four kinds of cheese' }, price: 1190 },
    { id: 'sand-chicken', cat: 'sandwich', em: '🥪', name: { sr: 'Sendvič piletina', en: 'Chicken sandwich' }, desc: { sr: 'domaća lepinja, pileći file, kačkavalj', en: 'home-made bun, chicken, cheese' }, price: 670 },
    { id: 'sand-ham', cat: 'sandwich', em: '🥪', name: { sr: 'Sendvič šunka', en: 'Ham sandwich' }, desc: { sr: 'lepinja, šunka, kačkavalj, jaje', en: 'bun, ham, cheese, egg' }, price: 560 },
    { id: 'pan-nutella', cat: 'pancake', em: '🥞', name: { sr: 'Palačinka Nutela', en: 'Nutella pancake' }, desc: { sr: 'Nutela, plazma', en: 'Nutella, biscuit crumbs' }, price: 380 },
    { id: 'pan-ham', cat: 'pancake', em: '🥞', name: { sr: 'Palačinka šunka', en: 'Ham pancake' }, desc: { sr: 'pavlaka, šunka, kačkavalj', en: 'sour cream, ham, cheese' }, price: 370 },
    { id: 'cola', cat: 'drinks', em: '🥤', name: 'Coca-Cola 1 l', desc: { sr: 'hladno', en: 'chilled' }, price: 200 },
    { id: 'water', cat: 'drinks', em: '💧', name: { sr: 'Voda 1 l', en: 'Water 1 l' }, desc: { sr: 'negazirana', en: 'still' }, price: 150 }
  ]

  // Other business types, used only by the "for every business" showcase.
  const SHOWCASE = {
    pizza: { name: 'Picerija Vezuv', emoji: '🍕', color: '#e4572e', soft: '#fdeee9', items: MENU.slice(0, 5) },
    bakery: {
      name: 'Pekara Zrno', emoji: '🥐', color: '#b45309', soft: '#fdf3e4',
      items: [
        { em: '🥐', name: { sr: 'Kroasan puter', en: 'Butter croissant' }, desc: { sr: 'preuzimanje od 07:00', en: 'pickup from 07:00' }, price: 160 },
        { em: '🥖', name: { sr: 'Integralni hleb', en: 'Wholegrain bread' }, desc: { sr: 'sutra ujutru', en: 'tomorrow morning' }, price: 140 },
        { em: '🥧', name: { sr: 'Burek sa sirom', en: 'Cheese burek' }, desc: { sr: 'sveže, iz peći', en: 'fresh from the oven' }, price: 240 },
        { em: '🎂', name: { sr: 'Torta po porudžbini', en: 'Custom cake' }, desc: { sr: 'napiši želju u napomeni', en: 'tell us in the note' }, price: 3200 }
      ]
    },
    cafe: {
      name: 'Kafeterija Zrnce', emoji: '☕', color: '#44403c', soft: '#f1efed',
      items: [
        { em: '☕', name: 'Espresso', desc: { sr: 'za poneti', en: 'to go' }, price: 180 },
        { em: '🥛', name: 'Cappuccino', desc: { sr: 'kravlje, ovseno ili bademovo', en: 'dairy, oat or almond milk' }, price: 260 },
        { em: '🧊', name: { sr: 'Ledena kafa', en: 'Iced coffee' }, desc: { sr: 'sa sladoledom', en: 'with ice cream' }, price: 320 },
        { em: '🍪', name: { sr: 'Kolačić', en: 'Cookie' }, desc: { sr: 'čokolada i lešnik', en: 'chocolate and hazelnut' }, price: 150 }
      ]
    },
    burger: {
      name: 'Burger Ugao', emoji: '🍔', color: '#dc2626', soft: '#fdecec',
      items: [
        { em: '🍔', name: 'Classic burger', desc: { sr: 'junetina, cheddar, kiseli krastavac', en: 'beef, cheddar, pickles' }, price: 790 },
        { em: '🍟', name: { sr: 'Meni: burger + pomfrit + piće', en: 'Combo: burger + fries + drink' }, desc: { sr: 'uštedi 150 RSD', en: 'save 150 RSD' }, price: 1090 },
        { em: '🌯', name: { sr: 'Pileći rap', en: 'Chicken wrap' }, desc: { sr: 'hrskava piletina', en: 'crispy chicken' }, price: 650 },
        { em: '🥤', name: { sr: 'Šejk vanila', en: 'Vanilla shake' }, desc: { sr: '0,4 l', en: '0.4 l' }, price: 350 }
      ]
    }
  }

  const THEMES = [
    { id: 'tomato', name: { sr: 'Paradajz', en: 'Tomato' }, b: '#e4572e', soft: '#fdeee9' },
    { id: 'basil', name: { sr: 'Bosiljak', en: 'Basil' }, b: '#15803d', soft: '#e7f6ec' },
    { id: 'saffron', name: { sr: 'Šafran', en: 'Saffron' }, b: '#d97706', soft: '#fdf3e2' },
    { id: 'night', name: { sr: 'Noć', en: 'Night' }, b: '#1e293b', soft: '#e8ecf2' },
    { id: 'plum', name: { sr: 'Šljiva', en: 'Plum' }, b: '#7c3aed', soft: '#f1eafe' }
  ]

  const GUESTS = ['Ana P.', 'Marko J.', 'Jelena S.', 'Stefan M.', 'Milica R.', 'Nikola T.']
  let nextNo = 1043
  const now = () => new Date().toTimeString().slice(0, 5)
  const minutesAgo = m => { const d = new Date(Date.now() - m * 60000); return d.toTimeString().slice(0, 5) }

  const state = {
    cart: {},
    cat: 'all',
    screen: 'menu',
    mode: 'delivery',
    myOrderId: null,
    soldOut: { vezuv: false, diavola: false, quattro: false, 'sand-ham': true },
    theme: 'tomato',
    adminView: 'dashboard',
    pop: null,
    toast: null,
    flashId: null,
    orders: [
      { id: 1042, time: minutesAgo(4), guest: 'Marko J.', mode: 'delivery', items: [['capricciosa', 1], ['cola', 1]], status: 'new' },
      { id: 1041, time: minutesAgo(11), guest: 'Ana P.', mode: 'pickup', items: [['margherita', 2]], status: 'prep' },
      { id: 1040, time: minutesAgo(19), guest: 'Milica R.', mode: 'delivery', items: [['vezuv', 1], ['pan-nutella', 2]], status: 'prep' },
      { id: 1039, time: minutesAgo(27), guest: 'Stefan M.', mode: 'delivery', items: [['diavola', 1], ['water', 1]], status: 'ready' },
      { id: 1038, time: minutesAgo(46), guest: 'Jelena S.', mode: 'pickup', items: [['sand-chicken', 2]], status: 'done' }
    ]
  }

  const item = id => MENU.find(m => m.id === id)
  const orderTotal = o => o.items.reduce((s, [id, q]) => s + item(id).price * q, 0) + (o.mode === 'delivery' ? DELIVERY_FEE : 0)
  const cartCount = () => Object.values(state.cart).reduce((a, b) => a + b, 0)
  const cartSum = () => Object.entries(state.cart).reduce((s, [id, q]) => s + item(id).price * q, 0)
  const theme = () => THEMES.find(x => x.id === state.theme)
  const STATUS_FLOW = ['new', 'prep', 'ready', 'done']

  // ---------- Storefront ----------
  function storefront(opts) {
    const shop = opts.shop || SHOP
    const th = opts.color ? { b: opts.color, soft: opts.soft } : theme()
    const style = `--b:${th.b};--b-soft:${th.soft}`
    const head = `
      <div class="sf-head"><div class="row">
        <div class="sf-logo">${shop.emoji}</div>
        <div><h4>${esc(shop.name)}</h4><small>${t('sf.sub')}</small></div>
        <span class="sf-open">${t('sf.open')}</span>
      </div></div>`

    if (opts.items) {
      return `<div class="sf" style="${style}">${head}<div class="sf-list">${opts.items.map(m => row(m, false)).join('')}</div></div>`
    }

    const live = !!opts.interactive
    if (live && state.screen === 'cart') return `<div class="sf" style="${style}">${cartScreen()}</div>`
    if (live && state.screen === 'done') return `<div class="sf" style="${style}">${doneScreen()}</div>`

    const cats = `<div class="sf-cats">
      <button data-act="cat" data-v="all" class="${state.cat === 'all' ? 'on' : ''}">${t('sf.all')}</button>
      ${CATS.map(c => `<button data-act="cat" data-v="${c.id}" class="${state.cat === c.id ? 'on' : ''}">${tx(c.name)}</button>`).join('')}
    </div>`
    const list = MENU.filter(m => state.cat === 'all' || m.cat === state.cat)
    const pulse = live && cartCount() === 0
    const cartBar = live && cartCount() > 0
      ? `<button class="sf-cartbar" data-act="open-cart"><span><span class="cnt">${cartCount()}</span>${t('sf.view')}</span><span>${money(cartSum())}</span></button>`
      : ''
    return `<div class="sf" style="${style}">${head}${cats}<div class="sf-list">${list.map((m, i) => row(m, live, pulse && i === 0)).join('')}</div>${cartBar}</div>`
  }

  function row(m, live, pulse) {
    const out = m.id && state.soldOut[m.id]
    const btn = out
      ? `<span style="font-size:10px;font-weight:700;color:#b91c1c;text-transform:uppercase">${t('ad.soldOut')}</span>`
      : `<button class="sf-add${pulse ? ' pulse' : ''}" ${live ? `data-act="add" data-v="${m.id}"` : 'tabindex="-1"'} aria-label="+">+</button>`
    return `<div class="sf-item" style="${out ? 'opacity:.55' : ''}">
      <div class="em">${m.em}</div>
      <div class="meta"><b>${esc(tx(m.name))}</b><small>${esc(tx(m.desc))}</small><div class="pr">${money(m.price)}</div></div>
      ${btn}
    </div>`
  }

  function cartScreen() {
    const lines = Object.entries(state.cart)
    const fee = state.mode === 'delivery' ? DELIVERY_FEE : 0
    return `<div class="sf-sheet">
      <div class="sf-sheet-head"><button data-act="back" aria-label="←">←</button><h4>${t('sf.yourCart')}</h4></div>
      <div class="sf-body">
        ${lines.length === 0 ? `<p>${t('sf.empty')}</p>` : lines.map(([id, q]) => `<div class="sf-line"><span>${q} × ${esc(tx(item(id).name))}</span><b>${money(item(id).price * q)}</b></div>`).join('')}
        <div class="sf-label">${t('sf.how')}</div>
        <div class="sf-opt">
          <button data-act="mode" data-v="delivery" class="${state.mode === 'delivery' ? 'on' : ''}">🛵 ${t('sf.delivery')}</button>
          <button data-act="mode" data-v="pickup" class="${state.mode === 'pickup' ? 'on' : ''}">🏃 ${t('sf.pickup')}</button>
        </div>
        <input class="sf-input" value="Ana Petrović" aria-label="${t('sf.name')}" readonly>
        <input class="sf-input" value="064 123 4567" aria-label="${t('sf.phone')}" readonly>
        ${state.mode === 'delivery' ? `<input class="sf-input" value="Bulevar oslobođenja 12, Beograd" aria-label="${t('sf.address')}" readonly>` : ''}
        ${fee ? `<div class="sf-line"><span>${t('sf.deliveryFee')}</span><b>${money(fee)}</b></div>` : ''}
        <div class="sf-total"><span>${t('sf.total')}</span><span>${money(cartSum() + fee)}</span></div>
        <div style="font-size:11px;color:#777">💵 ${t('sf.pay')}</div>
      </div>
      <button class="sf-cta" data-act="send">${t('sf.send')}</button>
    </div>`
  }

  function doneScreen() {
    const o = state.orders.find(x => x.id === state.myOrderId)
    const step = STATUS_FLOW.indexOf(o.status)
    const labels = [t('sf.st1'), t('sf.st2'), o.mode === 'delivery' ? t('sf.st3') : t('ad.st.ready'), t('sf.st4')]
    return `<div class="sf-sheet"><div class="sf-body sf-status" style="padding-top:56px">
      <div class="big">${step >= 3 ? '🎉' : '✅'}</div>
      <h4 style="margin:8px 0 2px;font-size:16px">${t('sf.thanks')}</h4>
      <div style="color:#777;font-size:12px">${t('sf.order')} #${o.id} · ${money(orderTotal(o))}</div>
      <div class="sf-track">${labels.map((l, i) => `<div class="${i <= step ? 'on' : ''}"><i></i>${l}</div>`).join('')}</div>
      <button class="sf-cta" style="width:100%;margin:0;background:#f1f1f1;color:#1b1b1b" data-act="again">${t('sf.again')}</button>
    </div></div>`
  }

  // ---------- Admin ----------
  const NAV = [
    { grp: 'ad.ordersG' },
    { id: 'dashboard', ic: '🏠', k: 'ad.dash' },
    { id: 'orders', ic: '🧾', k: 'ad.orders', badge: () => state.orders.filter(o => o.status === 'new').length },
    { id: 'kitchen', ic: '👨‍🍳', k: 'ad.kitchen' },
    { grp: 'ad.menuG' },
    { id: 'products', ic: '🍕', k: 'ad.products' },
    { id: 'look', ic: '🎨', k: 'ad.look' },
    { id: 'reports', ic: '📊', k: 'ad.reports' }
  ]

  function admin(opts) {
    const view = opts.view || state.adminView
    const live = !!opts.interactive
    const side = `<div class="ad-side">
      <div class="ad-brand"><span class="m" style="background:${theme().b}">${SHOP.emoji}</span>${esc(SHOP.name)}</div>
      ${NAV.map(n => n.grp
        ? `<div class="grp">${t(n.grp)}</div>`
        : `<button ${live ? `data-act="view" data-v="${n.id}"` : 'tabindex="-1"'} aria-selected="${view === n.id}"><span>${n.ic}</span>${t(n.k)}${n.badge && n.badge() ? `<span class="badge">${n.badge()}</span>` : ''}</button>`).join('')}
      <div class="foot"><i></i>${t('ad.online')}</div>
    </div>`
    const views = { dashboard, orders, kitchen, products, look, reports }
    const toast = live && state.toast ? `<div class="ad-toast">🔔 ${state.toast}</div>` : ''
    return `<div class="ad">${side}<div class="ad-main">${views[view](live)}${live ? popover() : ''}${toast}</div></div>`
  }

  function stats() {
    const live = state.orders.filter(o => o.status !== 'cancelled')
    const extra = live.reduce((s, o) => s + orderTotal(o), 0)
    const revenue = 38400 + extra
    const count = 31 + live.length
    return { revenue, count, avg: Math.round(revenue / count / 10) * 10 }
  }

  function dashboard(live) {
    const s = stats()
    const tile = (id, label, value, em) => `<button class="tile" ${live ? `data-act="pop" data-v="${id}"` : 'tabindex="-1"'}><small><span>${label}</span><span>ⓘ</span></small><b>${value}</b>${em ? `<em>${em}</em>` : ''}</button>`
    const week = [62, 48, 71, 55, 83, 100, 76]
    const days = L() === 'sr' ? ['Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub', 'Ned'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    return `<div class="ad-top"><div><h4>${t('ad.dash')}</h4><div class="sub">${t('ad.dashSub')} · ${live ? t('ad.tileHint') : ''}</div></div></div>
      <div class="tiles">
        ${tile('revenue', t('ad.revenue'), money(s.revenue), t('ad.vsYesterday'))}
        ${tile('orders', t('ad.ordersN'), s.count, '')}
        ${tile('avg', t('ad.avg'), money(s.avg), '')}
        ${tile('rating', t('ad.rating'), '4,8 ★', '')}
      </div>
      <div class="two">
        <div class="card"><h5>${t('ad.week')}</h5><div class="chart">${week.map((h, i) => `<div style="height:${h}%"><span>${days[i]}</span></div>`).join('')}</div><div style="height:14px"></div></div>
        <div class="card"><h5>${t('ad.top')}</h5><div class="toplist">
          ${[['Margherita', 14], ['Capricciosa', 11], ['Vezuv', 9], [tx(item('sand-chicken').name), 7], ['Coca-Cola 1 l', 18]].map(([n, q]) => `<div><span>${esc(n)}</span><b>${q}×</b></div>`).join('')}
        </div></div>
      </div>`
  }

  const chip = st => `<span class="chip ${st}">${t('ad.st.' + st)}</span>`

  function orders(live) {
    const rows = state.orders.map(o => {
      const nextIdx = STATUS_FLOW.indexOf(o.status) + 1
      const action = live && nextIdx < STATUS_FLOW.length
        ? `<button class="btn-a ${o.status === 'new' ? 'pri' : ''}" data-act="advance" data-v="${o.id}">${o.status === 'new' ? t('ad.accept') : t('ad.next')} → </button>`
        : ''
      return `<tr class="${state.flashId === o.id ? 'flash' : ''}">
        <td><b>#${o.id}</b></td><td>${o.time}</td><td>${esc(o.guest)}</td>
        <td class="hide-sm">${o.mode === 'delivery' ? '🛵 ' + t('ad.delivery') : '🏃 ' + t('ad.pickup')}</td>
        <td><b>${money(orderTotal(o))}</b></td><td>${chip(o.status)}</td><td style="text-align:right">${action}</td>
      </tr>`
    }).join('')
    return `<h4>${t('ad.orders')}</h4><div class="sub">${t('ad.ordersSub')}</div>
      <table class="otable"><thead><tr><th>${t('ad.col.no')}</th><th>${t('ad.col.time')}</th><th>${t('ad.col.guest')}</th><th class="hide-sm">${t('ad.col.type')}</th><th>${t('ad.col.total')}</th><th>${t('ad.col.status')}</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
  }

  function kitchen(live) {
    const col = (st, label, btnKey) => {
      const list = state.orders.filter(o => o.status === st)
      return `<div class="kds-col"><small>${label} · ${list.length}</small>${list.map(o => {
        const age = Math.max(1, Math.round((Date.now() - toDate(o.time)) / 60000))
        return `<div class="kcard ${age > 15 && st !== 'ready' ? 'late' : ''}">
          <div class="h"><span>#${o.id}</span><span>${o.mode === 'delivery' ? '🛵' : '🏃'}</span></div>
          <div class="t">${t('ad.k.min', { n: age })} · ${esc(o.guest)}</div>
          <ul>${o.items.map(([id, q]) => `<li>${q}× ${esc(tx(item(id).name))}</li>`).join('')}</ul>
          ${live ? `<button data-act="advance" data-v="${o.id}">${t(btnKey)}</button>` : ''}
        </div>`
      }).join('')}</div>`
    }
    return `<div class="kds"><div class="kds-head"><h4>👨‍🍳 ${t('ad.kitchen')}</h4><span class="sub" style="margin:0;color:#94a3b8">${t('ad.kitchenSub')}</span></div>
      <div class="kds-cols">${col('new', t('ad.k.new'), 'ad.k.start')}${col('prep', t('ad.k.prep'), 'ad.k.done')}${col('ready', t('ad.k.ready'), 'ad.k.handed')}</div></div>`
  }

  function toDate(hhmm) {
    const [h, m] = hhmm.split(':').map(Number)
    const d = new Date(); d.setHours(h, m, 0, 0)
    return d.getTime()
  }

  function products(live) {
    return `<h4>${t('ad.products')}</h4><div class="sub">${t('ad.productsSub')}</div>
      <div class="prod">${MENU.map(m => {
        const on = !state.soldOut[m.id]
        return `<div class="card"><div class="em">${m.em}</div><div class="meta"><b>${esc(tx(m.name))}</b><small>${on ? money(m.price) : t('ad.soldOut')}</small></div>
          <button class="sw-t" role="switch" aria-checked="${on}" aria-label="${esc(tx(m.name))}" ${live ? `data-act="sold" data-v="${m.id}"` : 'tabindex="-1"'}></button></div>`
      }).join('')}</div>`
  }

  function look(live) {
    return `<h4>${t('ad.look')}</h4><div class="sub">${t('ad.lookSub')}</div>
      <div class="look">
        <div class="card">
          <h5>${t('ad.lookName')}</h5>
          <input class="sf-input" value="${esc(SHOP.name)}" readonly style="max-width:320px">
          <h5 style="margin-top:14px">${t('ad.lookColor')}</h5>
          <div class="look-colors" role="radiogroup">${THEMES.map(th => `<button role="radio" aria-checked="${state.theme === th.id}" aria-label="${tx(th.name)}" title="${tx(th.name)}" style="background:${th.b}" ${live ? `data-act="theme" data-v="${th.id}"` : ''}></button>`).join('')}</div>
          <button class="btn-a pri" ${live ? 'data-act="save-look"' : ''}>${t('ad.lookSave')}</button>
        </div>
        <div class="mini-phone"><div class="phone-screen">${storefront({})}</div></div>
      </div>`
  }

  function reports() {
    const hours = [['11', 20], ['12', 55], ['13', 80], ['14', 45], ['15', 25], ['17', 35], ['18', 60], ['19', 100], ['20', 90], ['21', 70], ['22', 40]]
    const tile = (label, value) => `<div class="tile" style="cursor:default"><small>${label}</small><b>${value}</b></div>`
    return `<h4>${t('ad.reports')}</h4><div class="sub">${t('ad.reportsSub')}</div>
      <div class="tiles">${tile(t('ad.r.month'), money(1184500))}${tile(t('ad.r.peak'), '19–20 h')}${tile(t('ad.r.repeat'), '38%')}${tile(t('ad.r.channel'), '64 / 36%')}</div>
      <div class="card"><h5>${t('ad.r.hours')}</h5><div class="chart" style="height:150px">${hours.map(([h, v]) => `<div style="height:${v}%"><span>${h}</span></div>`).join('')}</div><div style="height:14px"></div></div>`
  }

  function popover() {
    if (!state.pop) return ''
    const k = state.pop
    const left = { revenue: 26, orders: 190, avg: 360, rating: 520 }[k] || 26
    return `<div class="pop" style="top:110px;left:min(${left}px, calc(100% - 300px))" role="dialog">
      <button data-act="pop-close" aria-label="×">×</button>
      <h6>${t('pop.' + k + '.t')}</h6>
      <span class="k">${t('pop.what')}</span><p>${t('pop.' + k + '.w')}</p>
      <span class="k">${t('pop.how')}</span><p>${t('pop.' + k + '.h')}</p>
    </div>`
  }

  // ---------- Mounting and events ----------
  const mounts = []

  function mount(el, kind, opts = {}) {
    if (!el) return
    mounts.push({ el, kind, opts })
    if (opts.interactive) el.addEventListener('click', onClick)
  }

  function render() {
    for (const m of mounts) m.el.innerHTML = m.kind === 'store' ? storefront(m.opts) : admin(m.opts)
    document.dispatchEvent(new CustomEvent('demo:change', { detail: progress() }))
  }

  function progress() {
    return {
      added: cartCount() > 0 || state.myOrderId !== null,
      cartOpened: state.screen !== 'menu' || state.myOrderId !== null,
      sent: state.myOrderId !== null,
      theme: state.theme
    }
  }

  let toastTimer
  function showToast(msg) {
    state.toast = msg
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { state.toast = null; render() }, 3200)
  }

  function onClick(e) {
    const b = e.target.closest('[data-act]')
    if (!b) return
    const v = b.dataset.v
    switch (b.dataset.act) {
      case 'cat': state.cat = v; break
      case 'add': state.cart[v] = (state.cart[v] || 0) + 1; break
      case 'open-cart': state.screen = 'cart'; break
      case 'back': state.screen = 'menu'; break
      case 'mode': state.mode = v; break
      case 'send': {
        if (!cartCount()) return
        const o = { id: nextNo++, time: now(), guest: 'Ana Petrović', mode: state.mode, items: Object.entries(state.cart), status: 'new' }
        state.orders.unshift(o)
        state.myOrderId = o.id
        state.flashId = o.id
        state.cart = {}
        state.screen = 'done'
        showToast(t('ad.newOrder', { n: o.id }))
        break
      }
      case 'again': state.screen = 'menu'; break
      case 'view': state.adminView = v; state.pop = null; break
      case 'advance': {
        const o = state.orders.find(x => x.id === Number(v))
        const i = STATUS_FLOW.indexOf(o.status)
        if (i < STATUS_FLOW.length - 1) o.status = STATUS_FLOW[i + 1]
        state.flashId = null
        break
      }
      case 'sold': state.soldOut[v] = !state.soldOut[v]; break
      case 'theme': state.theme = v; break
      case 'save-look': showToast(t('ad.saved')); break
      case 'pop': state.pop = state.pop === v ? null : v; break
      case 'pop-close': state.pop = null; break
      default: return
    }
    render()
  }

  // A guest order that keeps arriving now and then makes the hero and the admin feel alive.
  function simulateIncoming() {
    const pick = MENU.filter(m => !state.soldOut[m.id])
    const a = pick[Math.floor(Math.random() * pick.length)]
    const o = { id: nextNo++, time: now(), guest: GUESTS[Math.floor(Math.random() * GUESTS.length)], mode: Math.random() > 0.4 ? 'delivery' : 'pickup', items: [[a.id, 1 + Math.floor(Math.random() * 2)]], status: 'new' }
    state.orders.unshift(o)
    if (state.orders.length > 9) state.orders.pop()
    state.flashId = o.id
    return o
  }

  window.Demo = {
    state, THEMES, SHOWCASE, mount, render, money, tx,
    setTheme(id) { state.theme = id; render() },
    showcase(el, type) {
      const s = SHOWCASE[type]
      el.innerHTML = storefront({ shop: s, color: s.color, soft: s.soft, items: s.items })
    },
    simulateIncoming, orderTotal, progress
  }
})()
