const MENU = [
  {id:1, name:"Paneer Butter Masala", cat:"Mains", price:240, icon:"🍛", veg:true, rating:4.6, desc:"Soft paneer in a creamy tomato gravy."},
  {id:2, name:"Veg Biryani", cat:"Mains", price:199, icon:"🍚", veg:true, rating:4.3, desc:"Fragrant rice layered with vegetables and whole spices."},
  {id:3, name:"Chicken Biryani", cat:"Mains", price:260, icon:"🍗", veg:false, rating:4.7, desc:"Dum-cooked basmati with tender chicken."},
  {id:4, name:"Butter Chicken", cat:"Mains", price:290, icon:"🍲", veg:false, rating:4.8, desc:"Smoky chicken in a rich buttery tomato gravy."},
  {id:5, name:"Chole Bhature", cat:"Mains", price:160, icon:"🫓", veg:true, rating:4.4, desc:"Spiced chickpeas with two fluffy bhature."},
  {id:6, name:"Masala Dosa", cat:"Mains", price:120, icon:"🥞", veg:true, rating:4.5, desc:"Crisp dosa with potato filling, sambar and chutney."},
  {id:7, name:"Samosa (2 pcs)", cat:"Snacks", price:40, icon:"🥟", veg:true, rating:4.2, desc:"Golden pastry stuffed with spiced potato and peas."},
  {id:8, name:"Veg Momos", cat:"Snacks", price:90, icon:"🥡", veg:true, rating:4.1, desc:"Steamed dumplings with spicy red chutney."},
  {id:9, name:"Chicken Momos", cat:"Snacks", price:120, icon:"🥟", veg:false, rating:4.4, desc:"Juicy chicken-filled dumplings, steamed or fried."},
  {id:10, name:"Gulab Jamun (2 pcs)", cat:"Sweets", price:60, icon:"🍮", veg:true, rating:4.6, desc:"Warm milk dumplings soaked in rose syrup."},
  {id:11, name:"Masala Chai", cat:"Drinks", price:25, icon:"🍵", veg:true, rating:4.5, desc:"Ginger-cardamom tea brewed with milk."},
  {id:12, name:"Sweet Lassi", cat:"Drinks", price:50, icon:"🥛", veg:true, rating:4.3, desc:"Thick, chilled yogurt drink."}
];
const COUPONS = {SAVE10:{type:"percent", value:10, text:"10% off applied"}, FREEDEL:{type:"delivery", text:"Free delivery applied"}};
const GST = 0.05, DELIVERY = 30, FREE_ABOVE = 500;
const $ = id => document.getElementById(id);
const inr = n => "₹" + n.toFixed(2).replace(/\.00$/, "");
let tip = 0, favs = [], cart = {}, filter = "All", query = "", vegOnly = false, coupon = null, history = [];

try { cart = JSON.parse(localStorage.getItem("tt-cart") || "{}") || {}; history = JSON.parse(localStorage.getItem("tt-orders") || "[]") || []; favs = JSON.parse(localStorage.getItem("tt-favs") || "[]") || []; } catch(e) {}
const save = () => { try { localStorage.setItem("tt-cart", JSON.stringify(cart)); localStorage.setItem("tt-orders", JSON.stringify(history)); localStorage.setItem("tt-favs", JSON.stringify(favs)); } catch(e) {} };
function toast(msg){ const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1400); }

function renderFilters(){
  const cats = ["All", "Favourites", ...new Set(MENU.map(m => m.cat))];
  $("filters").innerHTML = cats.map(c => `<button class="chip" data-cat="${c}" aria-pressed="${c===filter}">${c}</button>`).join("");
}
function renderMenu(){
  let list = MENU.filter(m => (filter==="All" || (filter==="Favourites" ? favs.includes(m.id) : m.cat===filter)) && (!vegOnly || m.veg) && m.name.toLowerCase().includes(query));
  const S = $("sort").value;
  if (S==="pl") list.sort((a,b) => a.price-b.price); else if (S==="ph") list.sort((a,b) => b.price-a.price); else if (S==="r") list.sort((a,b) => b.rating-a.rating);
  $("menu").innerHTML = list.length ? list.map(m => {
    const q = cart[m.id] || 0;
    return `<article class="card">
      <div class="cardtop"><div class="icon" aria-hidden="true">${m.icon}</div><button class="heart" data-fav="${m.id}" aria-pressed="${favs.includes(m.id)}" aria-label="Favourite ${m.name}">${favs.includes(m.id)?"♥":"♡"}</button></div>
      <h3><span class="dot ${m.veg?"":"nv"}" title="${m.veg?"Veg":"Non-veg"}"></span>${m.name}</h3>
      <span class="rating">★ ${m.rating}</span><p>${m.desc}</p>
      <div class="row"><span class="price">${inr(m.price)}</span>
      ${q ? `<div class="stepper"><button data-dec="${m.id}" aria-label="Decrease ${m.name}">−</button><span>${q}</span><button data-inc="${m.id}" aria-label="Increase ${m.name}">+</button></div>`
          : `<button class="add" data-add="${m.id}" aria-label="Add ${m.name} to order">Add</button>`}</div>
    </article>`; }).join("") : `<p class="empty">No dishes match. Try a different search or clear the filters.</p>`;
}
function totals(){
  const lines = Object.entries(cart).map(([id,q]) => ({...MENU.find(m => m.id==id), q}));
  const subtotal = lines.reduce((s,l) => s + l.q*l.price, 0);
  const discount = coupon && coupon.type==="percent" ? subtotal*coupon.value/100 : 0;
  const delivery = !subtotal || subtotal >= FREE_ABOVE || (coupon && coupon.type==="delivery") ? 0 : DELIVERY;
  const tax = (subtotal - discount) * GST;
  return {lines, subtotal, discount, delivery, tax, total: subtotal - discount + tax + delivery + (subtotal ? tip : 0), count: lines.reduce((s,l) => s + l.q, 0)};
}
function renderCart(){
  const t = totals();
  $("items").innerHTML = t.lines.length ? t.lines.map(l => `
    <div class="item"><span class="nm">${l.name}</span><span class="sub">${inr(l.q*l.price)}</span>
      <div class="qty"><button data-dec="${l.id}" aria-label="Decrease ${l.name}">−</button><span>${l.q}</span><button data-inc="${l.id}" aria-label="Increase ${l.name}">+</button></div>
      <button class="rm" data-rm="${l.id}">Remove</button></div>`).join("") : `<p class="empty">Your order is empty. Add a dish from the menu.</p>`;
  $("sum").innerHTML = t.lines.length ? `
    <div><span>Subtotal</span><span>${inr(t.subtotal)}</span></div>
    ${t.discount ? `<div class="disc"><span>Coupon discount</span><span>−${inr(t.discount)}</span></div>` : ""}
    <div><span>GST (5%)</span><span>${inr(t.tax)}</span></div>
    <div><span>Delivery</span><span>${t.delivery ? inr(t.delivery) : "Free"}</span></div>
    ${tip ? `<div><span>Tip for rider</span><span>${inr(tip)}</span></div>` : ""}
    <div class="total"><span>Total</span><span>${inr(t.total)}</span></div>` : "";
  $("tip").innerHTML = t.lines.length ? "Tip rider: " + [0,10,20,50].map(v => `<button class="chip" data-tip="${v}" aria-pressed="${v===tip}">${v ? "₹"+v : "No tip"}</button>`).join("") : "";
  $("place").disabled = !t.lines.length;
  $("fab").textContent = `View order (${t.count})`;
  save();
}
function renderHistory(){
  $("history").innerHTML = history.length ? `<h2>Your past orders</h2>` + history.slice().reverse().map(o => `
    <div class="hist"><strong>${o.id}</strong> <small>${o.date} · ${o.pay} · ${o.status||"Delivered"}</small><br>
    ${o.items.join(", ")}<br><strong>${inr(o.total)}</strong>${o.lines ? ` <button class="ghost" data-reorder="${o.id}">Order again</button>` : ""}</div>`).join("") : "";
}
function change(id, d){
  const q = (cart[id]||0) + d;
  if (q <= 0) delete cart[id]; else cart[id] = q;
  if (d > 0 && q === 1) toast(MENU.find(m => m.id==id).name + " added");
  renderMenu(); renderCart();
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.cat) { filter = t.dataset.cat; renderFilters(); renderMenu(); }
  else if (t.dataset.add || t.dataset.inc) change(t.dataset.add || t.dataset.inc, 1);
  else if (t.dataset.dec) change(t.dataset.dec, -1);
  else if (t.dataset.fav) { const id = +t.dataset.fav; favs = favs.includes(id) ? favs.filter(f => f!==id) : [...favs, id]; renderMenu(); save(); }
  else if (t.dataset.tip) { tip = +t.dataset.tip; renderCart(); }
  else if (t.dataset.reorder) {
    const o = history.find(x => x.id === t.dataset.reorder);
    o.lines.forEach(l => cart[l.id] = (cart[l.id]||0) + l.q);
    renderMenu(); renderCart(); toast("Items added to your order"); $("cart").scrollIntoView({behavior:"smooth"});
  }
  else if (t.dataset.rm) { delete cart[t.dataset.rm]; renderMenu(); renderCart(); }
});
$("search").oninput = e => { query = e.target.value.trim().toLowerCase(); renderMenu(); };
$("vegonly").onchange = e => { vegOnly = e.target.checked; renderMenu(); renderPopular(); };
$("fab").onclick = () => $("cart").scrollIntoView({behavior:"smooth"});
$("apply").onclick = () => {
  const code = $("coupon").value.trim().toUpperCase(), m = $("cmsg");
  if (COUPONS[code]) { coupon = COUPONS[code]; m.textContent = COUPONS[code].text; m.className = "cmsg ok"; }
  else { coupon = null; m.textContent = "Invalid code. Try SAVE10 or FREEDEL."; m.className = "cmsg bad"; }
  renderCart();
};
$("place").onclick = () => {
  try { const a = JSON.parse(localStorage.getItem("tt-addr") || "null"); if (a) { $("nm").value = a.nm; $("ph").value = a.ph; $("ad").value = a.ad; } } catch(e) {}
  $("dlg").showModal();
};
$("sort").onchange = renderMenu;
$("cancel").onclick = () => $("dlg").close();
$("form").onsubmit = e => {
  e.preventDefault();
  const v = {nm:$("nm").value.trim(), ph:$("ph").value.trim(), ad:$("ad").value.trim()};
  const err = {nm: v.nm.length < 3 ? "Enter your full name." : "",
               ph: /^[6-9]\d{9}$/.test(v.ph) ? "" : "Enter a valid 10-digit mobile number.",
               ad: v.ad.length < 10 ? "Enter your full delivery address." : ""};
  for (const k in err) $("e-"+k).textContent = err[k];
  if (Object.values(err).some(Boolean)) return;
  const t = totals(), id = "TT" + Math.floor(1000 + Math.random()*9000);
  history.push({id, date:new Date().toLocaleDateString("en-IN"), pay:$("pay").value, total:t.total, items:t.lines.map(l => `${l.q} × ${l.name}`), note:$("note").value.trim(), status:"Placed", lines:t.lines.map(l => ({id:l.id, q:l.q}))});
  try { localStorage.setItem("tt-addr", JSON.stringify({nm:v.nm, ph:v.ph, ad:v.ad})); } catch(e) {}
  track(id, v.nm, t.total, $("pay").value);
  cart = {}; coupon = null; tip = 0; $("coupon").value = ""; $("cmsg").textContent = ""; $("form").reset();
  $("dlg").close(); renderMenu(); renderCart(); renderHistory();
};

// ---- Live order tracking (demo speed: each stage takes 6 seconds) ----
const STAGES = ["Order placed", "Preparing your food", "Out for delivery", "Delivered"];
const STEP = 6;
function track(id, name, total, pay){
  clearInterval(track.t);
  $("confirm").innerHTML = `<div class="track"><h3>Order ${id}</h3>
    <small>Thanks, ${name}! ${inr(total)} · ${pay}</small>
    <div class="lane"><div class="bar"></div><div class="fill" id="tk-fill"></div><div class="rider" id="tk-rider">🛵</div></div>
    <strong id="tk-eta"></strong>
    <ol>${STAGES.map((s,i) => `<li id="tk-${i}">${s}</li>`).join("")}</ol>
    <small>Demo speed. A real order would take about 35 minutes.</small></div>`;
  let sec = 0;
  const draw = () => {
    const step = Math.min(3, Math.floor(sec / STEP)), pct = Math.min(100, sec / (3*STEP) * 100);
    $("tk-fill").style.width = pct + "%"; $("tk-rider").style.left = pct + "%";
    $("tk-rider").textContent = step === 3 ? "🏠" : "🛵";
    STAGES.forEach((_, i) => { const li = $("tk-"+i); li.className = i < step || step === 3 ? "done" : ""; if (i === step) li.className += " on"; });
    $("tk-eta").textContent = step === 3 ? "Delivered. Enjoy your meal!" : "Arriving in about " + Math.max(1, Math.round(35 * (1 - pct/100))) + " min";
  };
  draw();
  track.t = setInterval(() => { sec++; draw(); if (sec >= 3*STEP) clearInterval(track.t); }, 1000);
}
$("theme").onclick = () => {
  const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.dataset.theme = cur === "dark" ? "light" : "dark";
};

function renderPopular(){
  $("popular").innerHTML = MENU.filter(m => !vegOnly || m.veg).sort((a,b) => b.rating-a.rating).slice(0,4).map(m => `
    <div class="mini"><strong>${m.icon} ${m.name}</strong><span class="rating">★ ${m.rating} · ${inr(m.price)}</span>
    <button class="add" data-add="${m.id}" aria-label="Add ${m.name} to order">Add</button></div>`).join("");
}
// ---- Admin view (demo): change an order's status ----
const STATUS = ["Placed", "Preparing", "Out for delivery", "Delivered"];
function renderAdmin(){
  $("adminlist").innerHTML = history.length ? history.slice().reverse().map(o => `
    <div class="hist"><strong>${o.id}</strong> <small>${o.date} · ${o.pay}</small><br>
    ${o.items.join(", ")}${o.note ? `<br><em>Note: ${o.note}</em>` : ""}<br><strong>${inr(o.total)}</strong><br>
    <select data-oid="${o.id}" aria-label="Status of ${o.id}">${STATUS.map(s => `<option${s===(o.status||"Delivered")?" selected":""}>${s}</option>`).join("")}</select></div>`).join("")
    : `<p class="empty">No orders yet. Place one from the menu first.</p>`;
}
document.addEventListener("change", e => {
  if (!e.target.dataset.oid) return;
  history.find(o => o.id === e.target.dataset.oid).status = e.target.value;
  save(); renderHistory(); toast("Status updated");
});
function route(){
  const admin = location.hash === "#admin";
  document.querySelector("main").hidden = admin; $("admin").hidden = !admin;
  if (admin) renderAdmin();
}
window.addEventListener("hashchange", route);
renderFilters(); renderMenu(); renderCart(); renderHistory();

renderPopular(); route();
