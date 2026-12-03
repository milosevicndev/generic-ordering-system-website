(function () {
  // Where demo requests are POSTed as JSON. Empty = no backend yet: the form only shows the thank-you message.
  const FORM_ENDPOINT = ''

  const LANGS = ['sr', 'en']
  const stored = (() => { try { return localStorage.getItem('site_lang') } catch { return null } })()
  const browser = (navigator.language || '').toLowerCase().startsWith('sr') ? 'sr' : null
  window.SITE_LANG = LANGS.includes(stored) ? stored : (browser || 'sr')

  window.t = function (key, vars = {}) {
    const dict = window.I18N[window.SITE_LANG] || window.I18N.sr
    let s = dict[key] ?? window.I18N.sr[key] ?? key
    vars = { brand: window.BRAND, ...vars }
    return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''))
  }
  const $ = s => document.querySelector(s)
  const $$ = s => [...document.querySelectorAll(s)]

  function applyLang() {
    document.documentElement.lang = window.SITE_LANG
    document.title = t('meta.title')
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n) })
    $$('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml) })
    $$('[data-brand]').forEach(el => { el.textContent = window.BRAND })
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === window.SITE_LANG)))
    calc()
    renderPills()
    renderTypes()
    Demo.render()
    ticker()
  }

  $$('[data-lang]').forEach(b => b.addEventListener('click', () => {
    window.SITE_LANG = b.dataset.lang
    try { localStorage.setItem('site_lang', window.SITE_LANG) } catch { /* private mode */ }
    applyLang()
  }))

  // ---------- Calculator ----------
  const SUBSCRIPTION = 6900 // indicative monthly price, RSD
  function calc() {
    const orders = +$('#c-orders').value
    const avg = +$('#c-avg').value
    const fee = +$('#c-fee').value
    const commission = Math.round(orders * 30 * avg * fee / 100)
    const save = Math.max(0, commission - SUBSCRIPTION)
    $('#c-orders-v').textContent = orders
    $('#c-avg-v').textContent = Demo.money(avg)
    $('#c-fee-v').textContent = fee + '%'
    $('#c-save').textContent = Demo.money(save)
    $('#c-year').textContent = t('why.year', { amount: Demo.money(save * 12) })
    const max = Math.max(commission, SUBSCRIPTION)
    $('#c-bar1').style.width = (commission / max * 100) + '%'
    $('#c-bar2').style.width = (SUBSCRIPTION / max * 100) + '%'
    $('#c-bar1-v').textContent = Demo.money(commission)
    $('#c-bar2-v').textContent = Demo.money(SUBSCRIPTION)
  }
  ;['#c-orders', '#c-avg', '#c-fee'].forEach(s => $(s).addEventListener('input', calc))

  // ---------- Demo ----------
  Demo.mount($('#hero-store'), 'store', {})
  Demo.mount($('#hero-admin'), 'admin', { view: 'kitchen' })
  Demo.mount($('#demo-store'), 'store', { interactive: true })
  Demo.mount($('#demo-admin'), 'admin', { interactive: true })

  function showStage(which) {
    const guest = which === 'guest'
    $('#tab-guest').setAttribute('aria-selected', String(guest))
    $('#tab-admin').setAttribute('aria-selected', String(!guest))
    $('#stage-guest').classList.toggle('hidden', !guest)
    $('#stage-admin').classList.toggle('hidden', guest)
    if (!guest) {
      if (Demo.state.myOrderId) Demo.state.adminView = 'orders'
      Demo.render()
      document.dispatchEvent(new CustomEvent('demo:admin-opened'))
    }
  }
  $('#tab-guest').addEventListener('click', () => showStage('guest'))
  $('#tab-admin').addEventListener('click', () => showStage('admin'))
  $('#go-admin').addEventListener('click', () => showStage('admin'))

  let adminSeen = false
  document.addEventListener('demo:admin-opened', () => { adminSeen = true; steps(Demo.progress()) })
  function steps(p) {
    const done = { 1: p.added, 2: p.cartOpened, 3: p.sent, 4: adminSeen }
    $$('#steps li').forEach(li => li.classList.toggle('done', !!done[li.dataset.step]))
    $('#go-admin').classList.toggle('hidden', !p.sent)
  }
  document.addEventListener('demo:change', e => { steps(e.detail); syncPills() })

  function renderPills() {
    $('#theme-pills').innerHTML = Demo.THEMES.map(th => `<button type="button" role="radio" data-theme="${th.id}" aria-checked="${Demo.state.theme === th.id}"><span class="sw" style="background:${th.b}"></span>${Demo.tx(th.name)}</button>`).join('')
  }
  function syncPills() {
    $$('#theme-pills button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.theme === Demo.state.theme)))
  }
  $('#theme-pills').addEventListener('click', e => {
    const b = e.target.closest('[data-theme]')
    if (b) Demo.setTheme(b.dataset.theme)
  })

  // ---------- Business types ----------
  let currentType = 'pizza'
  function renderTypes() {
    const types = ['pizza', 'bakery', 'cafe', 'burger']
    $('#types').innerHTML = types.map(k => `<button type="button" role="tab" data-type="${k}" aria-selected="${k === currentType}">${t('types.' + k)}</button>`).join('')
    $('#type-title').textContent = t('types.' + currentType + '.t')
    $('#type-list').innerHTML = [1, 2, 3].map(i => `<li>${t('types.' + currentType + '.' + i)}</li>`).join('')
    Demo.showcase($('#type-store'), currentType)
  }
  $('#types').addEventListener('click', e => {
    const b = e.target.closest('[data-type]')
    if (b) { currentType = b.dataset.type; renderTypes() }
  })

  // ---------- Hero ticker ----------
  function ticker() {
    $('#ticker').innerHTML = ['hero.t1', 'hero.t2', 'hero.t3'].map((k, i) => `<div class="toast" style="animation-delay:${0.6 + i * 0.5}s"><span class="dot">${['🔔', '👨‍🍳', '⭐'][i]}</span><span>${t(k)}</span></div>`).join('')
  }

  // New fake orders keep dropping into the hero kitchen screen while the hero is visible.
  let heroVisible = true
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting }).observe($('.hero'))
  setInterval(() => {
    if (!heroVisible || document.hidden || !$('#stage-admin').classList.contains('hidden')) return
    Demo.simulateIncoming()
    Demo.render()
  }, 7000)

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }), { threshold: 0.12 })
  $$('.reveal').forEach(el => io.observe(el))

  // ---------- FAQ filter ----------
  $('#faq-filter').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]')
    if (!b) return
    $$('#faq-filter button').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
    $$('#faq details').forEach(d => d.classList.toggle('hidden', b.dataset.cat !== 'all' && d.dataset.cat !== b.dataset.cat))
  })

  // ---------- Demo request form ----------
  $('#demo-form').addEventListener('submit', async e => {
    e.preventDefault()
    const form = e.target
    $$('#demo-form .err').forEach(x => x.remove())
    let ok = true
    for (const input of form.querySelectorAll('[required]')) {
      let msg = ''
      if (!input.value.trim()) msg = t('form.required')
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) msg = t('form.emailBad')
      if (msg) {
        ok = false
        input.setAttribute('aria-invalid', 'true')
        input.insertAdjacentHTML('afterend', `<div class="err">${msg}</div>`)
      } else {
        input.removeAttribute('aria-invalid')
      }
    }
    if (!ok) { form.querySelector('[aria-invalid]').focus(); return }

    const data = Object.fromEntries(new FormData(form))
    if (FORM_ENDPOINT) {
      try {
        await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, lang: window.SITE_LANG }) })
      } catch { /* the thank-you message is still shown; delivery failures are handled server side */ }
    }
    form.classList.add('hidden')
    $('#form-ok-t').textContent = t('form.ok.t', { name: data.name.split(' ')[0] })
    $('#form-ok').classList.remove('hidden')
  })

  $('#year').textContent = new Date().getFullYear()
  applyLang()
})()
