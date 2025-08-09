// --- Mock Data ---
const PRODUCTS = [
  {
    id: "P001",
    name: "สมุนไพรแก้ริดสีดวง (แคปซูล)",
    sku: "HEMO-CAP-60",
    packSize: "60 แคปซูล / กระปุก",
    basePrice: 135000,
    stock: 820,
    tiers: [
      { min: 1, price: 135000 },
      { min: 5, price: 120000 },
      { min: 20, price: 105000 },
      { min: 50, price: 95000 },
    ],
  },
  {
    id: "P002",
    name: "ยาหม่องน้ำสมุนไพร",
    sku: "BALM-ROLL-20",
    packSize: "20 ml / ขวด",
    basePrice: 45000,
    stock: 1200,
    tiers: [
      { min: 1, price: 45000 },
      { min: 10, price: 40000 },
      { min: 50, price: 36000 },
      { min: 100, price: 33000 },
    ],
  },
  {
    id: "P003",
    name: "ชาสมุนไพรดีท็อกซ์",
    sku: "TEA-DET-30",
    packSize: "30 ซอง / กล่อง",
    basePrice: 65000,
    stock: 540,
    tiers: [
      { min: 1, price: 65000 },
      { min: 10, price: 59000 },
      { min: 40, price: 52000 },
      { min: 80, price: 48000 },
    ],
  },
];

const CUSTOMERS = [
  { id: "C001", name: "ร้านยาดี๊ดี – เวียงจันทน์", phone: "+85620-1234-5678", tier: "ตัวแทน Gold", since: "2023-11-02", volume30d: 3600000 },
  { id: "C002", name: "Sabaidee Pharmacy – ปากเซ", phone: "+85620-8888-0000", tier: "ตัวแทน Silver", since: "2024-03-15", volume30d: 1850000 },
  { id: "C003", name: "Mekong Mart – หลวงพระบาง", phone: "+85620-7777-2222", tier: "ร้านค้าทั่วไป", since: "2025-05-09", volume30d: 520000 },
];

const GLOBAL_TIERS = [
  { name: "Retail", min: 1, desc: "ราคาปลีกทั่วไป" },
  { name: "Silver", min: 10, desc: "ยกลังเริ่มต้น" },
  { name: "Gold", min: 40, desc: "ตัวแทนระดับจังหวัด" },
  { name: "Platinum", min: 80, desc: "ตัวแทนภาค/ประเทศ" },
];

const state = {
  cart: [],
  search: "",
  cod: true,
  tab: "products",
};

const el = (sel) => document.querySelector(sel);
const elAll = (sel) => Array.from(document.querySelectorAll(sel));
const fmtLAK = (n) => n.toLocaleString("lo-LA");
const yearEl = document.getElementById("year");
yearEl.textContent = new Date().getFullYear();

function effectivePrice(tiers, qty) {
  let best = tiers[0]?.price ?? 0;
  for (const t of tiers) if (qty >= t.min) best = t.price;
  return best;
}

function setTab(name) {
  state.tab = name;
  elAll("#tabs button").forEach((b) => {
    if (b.dataset.tab === name) { b.classList.add("tab-active"); b.classList.remove("text-gray-500"); }
    else { b.classList.remove("tab-active"); b.classList.add("text-gray-500"); }
  });
  ["products","orders","customers","pricing","settings"].forEach((id)=> {
    el(`#view-${id}`).classList.toggle("hidden", id !== name);
  });
}

function renderProducts() {
  const keyword = state.search.trim().toLowerCase();
  const filtered = !keyword ? PRODUCTS : PRODUCTS.filter(p => [p.name, p.sku].some(x => x.toLowerCase().includes(keyword)));
  const grid = el("#productGrid");
  grid.innerHTML = "";
  filtered.forEach((p) => {
    const card = document.createElement("div");
    card.className = "bg-white rounded-2xl shadow-sm border";
    card.innerHTML = `
      <div class="p-4 border-b">
        <div class="flex items-center justify-between">
          <div class="text-base font-semibold leading-6">${p.name}</div>
          <span class="px-2 py-1 rounded-lg border text-xs">สต็อก ${p.stock}</span>
        </div>
        <div class="text-sm text-gray-500">${p.sku} • ${p.packSize}</div>
      </div>
      <div class="p-4 space-y-3">
        <div class="text-sm">เริ่มต้น <span class="font-semibold">${fmtLAK(p.basePrice)} ₭</span></div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-left text-gray-500">
              <tr><th class="py-1">จำนวน</th><th>ราคา/หน่วย</th></tr>
            </thead>
            <tbody>
              ${p.tiers.map(t => `<tr class="border-t"><td class="py-1">≥ ${t.min}</td><td>${fmtLAK(t.price)} ₭</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div class="rounded-xl border p-3 space-y-3">
          <div class="flex items-center gap-2">
            <label class="w-24 text-sm">จำนวน</label>
            <input type="number" min="1" value="1" class="w-32 border rounded-xl h-10 px-3 qty-input">
            <button class="ml-auto px-3 py-2 rounded-xl bg-black text-white add-btn">ใส่ตะกร้า</button>
          </div>
          <div class="text-sm text-gray-600">ราคา/หน่วย ณ ปัจจุบัน: <span class="font-semibold text-gray-900 price-now">${fmtLAK(p.basePrice)} ₭</span></div>
        </div>
      </div>
    `;
    const qtyInput = card.querySelector(".qty-input");
    const priceNow = card.querySelector(".price-now");
    qtyInput.addEventListener("input", () => {
      const qty = Math.max(1, Number(qtyInput.value || 1));
      priceNow.textContent = fmtLAK(effectivePrice(p.tiers, qty)) + " ₭";
    });
    card.querySelector(".add-btn").addEventListener("click", () => {
      const qty = Math.max(1, Number(qtyInput.value || 1));
      addToCart(p, qty);
    });
    grid.appendChild(card);
  });
}

function addToCart(p, qty) {
  const price = effectivePrice(p.tiers, qty);
  const idx = state.cart.findIndex((x) => x.id === p.id);
  if (idx >= 0) state.cart[idx] = { ...state.cart[idx], qty, price };
  else state.cart.push({ id: p.id, name: p.name, qty, price });
  updateCartCount();
  toggleCart(true);
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((x) => x.id !== id);
  updateCartCount();
  renderCart();
}

function updateCartCount() {
  el("#cartCount").textContent = state.cart.length;
}

function cartTotal() {
  return state.cart.reduce((s, i) => s + i.qty * i.price, 0);
}

function renderCart() {
  const box = el("#cartContent");
  if (state.cart.length === 0) {
    box.innerHTML = `<div class="text-sm text-gray-600">ยังไม่มีสินค้าในตะกร้า</div>`;
    return;
  }
  box.innerHTML = state.cart.map(item => `
    <div class="border rounded-xl p-3 flex items-start justify-between">
      <div>
        <div class="font-medium leading-6">${item.name}</div>
        <div class="text-sm text-gray-500">จำนวน ${item.qty} × ${fmtLAK(item.price)} ₭</div>
        <div class="text-sm font-semibold mt-1">รวม ${fmtLAK(item.qty * item.price)} ₭</div>
      </div>
      <button class="px-2 py-2 hover:bg-gray-100 rounded-xl" data-remove="${item.id}"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
    </div>
  `).join("") + `
    <div class="flex items-center justify-between py-2 border-t mt-2">
      <div class="text-base font-semibold">ยอดรวม</div>
      <div class="text-lg font-bold">${fmtLAK(cartTotal())} ₭</div>
    </div>
    <button class="w-full px-3 py-2 rounded-xl bg-black text-white mt-2">ยืนยันออเดอร์</button>
  `;
  if (window.lucide) lucide.createIcons();
  box.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => removeFromCart(btn.dataset.remove)));
}

function renderCustomers() {
  const rows = el("#customerRows");
  rows.innerHTML = CUSTOMERS.map(c => `
    <tr class="border-t">
      <td class="py-2">${c.name}</td>
      <td class="py-2"><span class="inline-flex items-center gap-2"><i data-lucide="phone" class="w-4 h-4"></i>${c.phone}</span></td>
      <td class="py-2">${c.tier}</td>
      <td class="py-2">${fmtLAK(c.volume30d)} ₭</td>
    </tr>
  `).join("");
  if (window.lucide) lucide.createIcons();
}

function renderTiers() {
  const rows = el("#tierRows");
  rows.innerHTML = GLOBAL_TIERS.map(t => `
    <tr class="border-t">
      <td class="py-2">${t.name}</td>
      <td class="py-2">${t.min}</td>
      <td class="py-2">${t.desc}</td>
    </tr>
  `).join("");
}

function toggleCart(show) {
  const drawer = el("#cartDrawer");
  drawer.classList.toggle("hidden", !show);
}

function bindEvents() {
  elAll("#tabs button").forEach(btn => btn.addEventListener("click", () => setTab(btn.dataset.tab)));
  el("#btnCart").addEventListener("click", () => toggleCart(true));
  el("#search").addEventListener("input", (e) => { state.search = e.target.value; renderProducts(); });
  el("#codToggle")?.addEventListener("change", (e) => { state.cod = !!e.target.checked; });
}

function init() {
  bindEvents();
  setTab(state.tab);
  renderProducts();
  renderCustomers();
  renderTiers();
  updateCartCount();
}

init();
