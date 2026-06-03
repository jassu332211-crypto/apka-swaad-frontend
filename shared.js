/* ═══════════════════════════════════════════════════════════
   APKA SWAAD — Shared JS
   API client, Cart, Auth, Nav, Utils
═══════════════════════════════════════════════════════════ */

const API = 'https://apka-swaad-backend.onrender.com' // Change to your Render URL

/* ── API Client ────────────────────────────────────────── */
const api = {
  async req(method, path, body = null, auth = true) {
    const headers = { 'Content-Type': 'application/json' }
    if (auth) {
      const token = localStorage.getItem('as_token')
      if (token) headers['Authorization'] = `Bearer ${token}`
    }
    const res = await fetch(API + path, {
      method, headers,
      body: body ? JSON.stringify(body) : null
    })
    const data = await res.json()
    if (!data.success) throw new Error(data.message || 'API Error')
    return data
  },
  get:    (path)       => api.req('GET',    path),
  post:   (path, body) => api.req('POST',   path, body),
  put:    (path, body) => api.req('PUT',    path, body),
  delete: (path)       => api.req('DELETE', path),
  postNoAuth: (path, b) => api.req('POST', path, b, false)
}

/* ── Auth ──────────────────────────────────────────────── */
const Auth = {
  get token()  { return localStorage.getItem('as_token') },
  get user()   { try { return JSON.parse(localStorage.getItem('as_user') || 'null') } catch { return null } },
  get isLoggedIn() { return !!this.token },

  save(data) {
    localStorage.setItem('as_token', data.accessToken)
    localStorage.setItem('as_refresh', data.refreshToken)
    localStorage.setItem('as_user', JSON.stringify(data.user))
  },
  logout() {
    localStorage.removeItem('as_token')
    localStorage.removeItem('as_refresh')
    localStorage.removeItem('as_user')
    window.location.href = 'login.html'
  },
  require() {
    if (!this.isLoggedIn) { window.location.href = 'login.html'; return false }
    return true
  }
}

/* ── Cart ──────────────────────────────────────────────── */
const Cart = {
  get items() { try { return JSON.parse(localStorage.getItem('as_cart') || '[]') } catch { return [] } },
  save(items) { localStorage.setItem('as_cart', JSON.stringify(items)); Cart.updateBadge() },

  add(food) {
    const items = Cart.items
    const idx = items.findIndex(i => i.foodId === food.id)
    if (idx > -1) items[idx].quantity++
    else items.push({ foodId: food.id, name: food.name, price: food.price, quantity: 1, image: food.image, freeItems: food.freeItems || [] })
    Cart.save(items)
    Toast.show(`🛒 ${food.name} added to cart!`)
  },
  remove(foodId) {
    Cart.save(Cart.items.filter(i => i.foodId !== foodId))
  },
  update(foodId, qty) {
    if (qty <= 0) { Cart.remove(foodId); return }
    const items = Cart.items
    const idx = items.findIndex(i => i.foodId === foodId)
    if (idx > -1) { items[idx].quantity = qty; Cart.save(items) }
  },
  clear()  { localStorage.removeItem('as_cart'); Cart.updateBadge() },
  get total()  { return Cart.items.reduce((s, i) => s + i.price * i.quantity, 0) },
  get count()  { return Cart.items.reduce((s, i) => s + i.quantity, 0) },
  updateBadge() {
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = Cart.count
      el.style.display = Cart.count > 0 ? 'flex' : 'none'
    })
  }
}

/* ── Toast ─────────────────────────────────────────────── */
const Toast = {
  _timer: null,
  show(msg, duration = 3000) {
    let el = document.getElementById('as-toast')
    if (!el) {
      el = document.createElement('div')
      el.id = 'as-toast'; el.className = 'as-toast'
      document.body.appendChild(el)
    }
    el.textContent = msg; el.classList.add('show')
    clearTimeout(Toast._timer)
    Toast._timer = setTimeout(() => el.classList.remove('show'), duration)
  }
}

/* ── Cursor ────────────────────────────────────────────── */
function initCursor() {
  const el = document.createElement('div')
  el.id = 'cursor'; document.body.appendChild(el)
  document.addEventListener('mousemove', e => {
    el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px'
  })
  document.addEventListener('mouseover', e => {
    if (e.target.closest('a,button,[data-hover]')) el.classList.add('big')
    else el.classList.remove('big')
  })
}

/* ── Nav Builder ────────────────────────────────────────── */
function buildNav(activePage = '') {
  const user = Auth.user
  document.body.insertAdjacentHTML('afterbegin', `
    <nav class="as-nav" id="as-nav">
      <a href="index.html" class="nav-logo">अपका स्वाद</a>
      <ul class="nav-links">
        <li><a href="foods.html"     ${activePage==='foods'?'class="active"':''}>Menu</a></li>
        <li><a href="festivals.html" ${activePage==='festivals'?'class="active"':''}>Festivals</a></li>
        <li><a href="profile.html"   ${activePage==='profile'?'class="active"':''}>Rewards</a></li>
      </ul>
      <div class="nav-right">
        <button class="nav-cart-btn" onclick="window.location.href='cart.html'" title="Cart">
          🛒 <span class="cart-badge" style="display:none">0</span>
        </button>
        ${user
          ? `<a href="profile.html" class="nav-avatar" title="${user.name}">👤</a>`
          : `<a href="login.html" class="nav-btn">Login</a>`
        }
      </div>
    </nav>`)

  // Scroll effect
  window.addEventListener('scroll', () => {
    document.getElementById('as-nav')?.classList.toggle('scrolled', window.scrollY > 40)
  })
  Cart.updateBadge()
}

/* ── Footer Builder ─────────────────────────────────────── */
function buildFooter() {
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="as-footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="nav-logo">अपका स्वाद</div>
          <p>India's first festival food cultural exchange. 6 religions, 50+ festivals, 200+ dishes.</p>
        </div>
        <div class="footer-col"><h4>Menu</h4><ul>
          <li><a href="foods.html?religion=Muslim">Muslim Food</a></li>
          <li><a href="foods.html?religion=Hindu">Hindu Food</a></li>
          <li><a href="foods.html?religion=Sikh">Sikh Food</a></li>
          <li><a href="foods.html?religion=Christian">Christian Food</a></li>
        </ul></div>
        <div class="footer-col"><h4>Company</h4><ul>
          <li><a href="#">About Us</a></li>
          <li><a href="#">Careers</a></li>
          <li><a href="#">Blog</a></li>
        </ul></div>
        <div class="footer-col"><h4>Legal</h4><ul>
          <li><a href="#">Privacy Policy</a></li>
          <li><a href="#">Terms of Service</a></li>
          <li><a href="#">Refund Policy</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom">
        <p>© 2024 Apka Swaad. Made with ❤️ in India 🇮🇳</p>
        <p>FSSAI Lic: 12345678901234 · GST: 27XXXXX1234Z1ZX</p>
      </div>
    </footer>`)
}

/* ── Scroll Reveal ──────────────────────────────────────── */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') })
  }, { threshold: 0.12 })
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el))
}

/* ── Religion color map ─────────────────────────────────── */
const RELIGION_COLOR = {
  Muslim:'#2E7D32', Hindu:'#FF6F00', Sikh:'#FF6200',
  Christian:'#1565C0', Jain:'#43A047', Buddhist:'#FFB300',
  Parsi:'#7B1FA2', All:'#FF6B35'
}

/* ── Stars helper ───────────────────────────────────────── */
function renderStars(rating) {
  return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating))
}

/* ── Format price ───────────────────────────────────────── */
function fmt(n) { return '₹' + Number(n).toLocaleString('en-IN') }

/* ── Init on every page ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initCursor()
  initReveal()
})
