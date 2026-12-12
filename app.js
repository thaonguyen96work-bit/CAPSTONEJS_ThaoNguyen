let products = [];
let cart = JSON.parse(localStorage.getItem("cart") || "[]"); // 11. load lại từ localStorage

const save = () => localStorage.setItem("cart", JSON.stringify(cart));

// 3. Lấy & hiển thị sản phẩm
async function loadProducts() {
  try {
    products = (await axios.get(API)).data;
    renderProducts(products);
  } catch (e) {
    $("list").innerHTML = `<p class="text-neutral-500">Không tải được sản phẩm. Kiểm tra lại link MockAPI trong js/models.js.</p>`;
  }
}

function renderProducts(list) {
  $("list").innerHTML = list.map((p) => `
    <article class="group border border-black/10 rounded-2xl overflow-hidden flex flex-col hover:border-black transition-colors">
      <div class="bg-neutral-50 h-56 flex items-center justify-center p-6">
        <img src="${imgOf(p)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=NOIMG" alt="${p.name}" class="h-full object-contain">
      </div>
      <div class="p-5 flex flex-col gap-2 flex-1">
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-semibold leading-snug">${p.name}</h3>
          <span class="text-xs border border-black/20 rounded-full px-2 py-0.5 capitalize">${p.type}</span>
        </div>
        <p class="text-xs text-neutral-500">${p.screen} · Sau ${p.backCamera} · Trước ${p.frontCamera}</p>
        <p class="text-sm text-neutral-600 line-clamp-2">${p.desc}</p>
        <div class="mt-auto pt-3 flex items-center justify-between">
          <span class="font-semibold">${money(p.price)}</span>
          <button onclick="addToCart('${p.id}')" class="bg-black text-white text-sm rounded-full px-4 py-2 hover:bg-neutral-800">Thêm vào giỏ</button>
        </div>
      </div>
    </article>`).join("") || `<p class="text-neutral-500">Chưa có sản phẩm nào.</p>`;
}

// 4. Lọc theo loại
$("filter").onchange = (e) => {
  const t = e.target.value;
  renderProducts(t ? products.filter((p) => p.type.toLowerCase() === t) : products);
};

// 5-7. Thêm vào giỏ
function addToCart(id) {
  const item = cart.find((c) => c.product.id == id);
  if (item) item.quantity++;
  else cart.push(new CartItem(products.find((p) => p.id == id), 1));
  save(); renderCart(); toggleCart(true);
}

// 9. Tăng/giảm (giảm về 0 thì xoá)
function changeQty(id, step) {
  const i = cart.findIndex((c) => c.product.id == id);
  if (i < 0) return;
  cart[i].quantity += step;
  if (cart[i].quantity <= 0) cart.splice(i, 1);
  save(); renderCart();
}

// 13. Xoá sản phẩm
function removeItem(id) {
  cart = cart.filter((c) => c.product.id != id);
  save(); renderCart();
}

// 12. Thanh toán
function checkout() {
  if (!cart.length) return;
  cart = []; save(); renderCart();
  alert("Thanh toán thành công. Cảm ơn bạn!");
}

// 8 + 10. Render giỏ hàng + tổng tiền
function renderCart() {
  $("cartBody").innerHTML = cart.map(({ product: p, quantity: q }) => `
    <tr class="border-b border-black/5 align-middle">
      <td class="py-4 pr-3 w-14"><img src="${imgOf(p)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=NOIMG" class="w-12 h-12 object-contain bg-neutral-50 rounded-lg"></td>
      <td class="py-4 pr-3"><p class="font-medium leading-snug">${p.name}</p><p class="text-neutral-500">${money(p.price)}</p></td>
      <td class="py-4 pr-3 whitespace-nowrap">
        <div class="inline-flex items-center border border-black/20 rounded-full">
          <button onclick="changeQty('${p.id}',-1)" class="w-7 h-7 hover:bg-neutral-100 rounded-full">−</button>
          <span class="w-6 text-center">${q}</span>
          <button onclick="changeQty('${p.id}',1)" class="w-7 h-7 hover:bg-neutral-100 rounded-full">+</button>
        </div>
      </td>
      <td class="py-4 text-right"><button onclick="removeItem('${p.id}')" class="text-neutral-400 hover:text-black" aria-label="Xoá">&times;</button></td>
    </tr>`).join("");
  $("empty").classList.toggle("hidden", cart.length > 0);
  $("total").textContent = money(cart.reduce((s, c) => s + c.product.price * c.quantity, 0));
  $("count").textContent = cart.reduce((s, c) => s + c.quantity, 0);
}

function toggleCart(open) {
  $("drawer").classList.toggle("translate-x-full", !open);
  $("overlay").classList.toggle("hidden", !open);
}

renderCart();
loadProducts();
