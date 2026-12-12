let all = [], editingId = null;
const dlg = $("dlg");

const FIELDS = [
  ["name", "Tên", "text"], ["price", "Giá (₫)", "number"], ["screen", "Màn hình", "text"],
  ["backCamera", "Camera sau", "text"], ["frontCamera", "Camera trước", "text"],
  ["img", "Link ảnh", "text"], ["desc", "Mô tả", "textarea"], ["type", "Loại", "select"],
];
// 2. Validation
const RULES = {
  name: (v) => v.length >= 2 || "Tên tối thiểu 2 ký tự",
  price: (v) => +v > 0 || "Giá phải lớn hơn 0",
  screen: (v) => !!v || "Nhập thông số màn hình",
  backCamera: (v) => !!v || "Nhập camera sau",
  frontCamera: (v) => !!v || "Nhập camera trước",
  img: (v) => /^https?:\/\/.+/.test(v) || /\.(png|jpe?g|webp|gif|svg)$/i.test(v) || "Nhập link http(s):// hoặc đường dẫn ảnh (vd: img/iphone.jpg)",
  desc: (v) => v.length >= 10 || "Mô tả tối thiểu 10 ký tự",
  type: (v) => ["samsung", "iphone"].includes(v) || "Chọn Samsung hoặc iPhone",
};
const cls = "w-full border border-black/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black";
$("fields").innerHTML = FIELDS.map(([k, label, t]) => `
  <div><label class="block text-sm mb-1">${label}</label>
  ${t === "textarea" ? `<textarea id="f-${k}" rows="3" class="${cls}"></textarea>`
  : t === "select" ? `<select id="f-${k}" class="${cls} bg-white"><option value="">Chọn loại</option><option value="samsung">Samsung</option><option value="iphone">iPhone</option></select>`
  : `<input id="f-${k}" type="${t}" class="${cls}">`}
  <p id="e-${k}" class="text-xs text-red-600 mt-1 min-h-[1rem]"></p></div>`).join("");

async function load() {
  all = (await axios.get(API)).data;
  render();
}

// 3 + 4. Tìm kiếm & sắp xếp
function render() {
  const q = $("search").value.trim().toLowerCase(), s = $("sort").value;
  const list = all.filter((p) => p.name.toLowerCase().includes(q));
  if (s) list.sort((a, b) => (s === "asc" ? a.price - b.price : b.price - a.price));
  $("rows").innerHTML = list.map((p) => `
    <tr>
      <td class="p-4"><img src="${imgOf(p)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=NOIMG" class="w-12 h-12 object-contain bg-neutral-50 rounded-lg"></td>
      <td class="p-4 font-medium">${p.name}</td>
      <td class="p-4 capitalize">${p.type}</td>
      <td class="p-4">${money(p.price)}</td>
      <td class="p-4 text-right whitespace-nowrap">
        <button onclick="openForm('${p.id}')" class="text-neutral-600 hover:text-black mr-4">Sửa</button>
        <button onclick="del('${p.id}')" class="text-neutral-400 hover:text-black">Xoá</button>
      </td>
    </tr>`).join("") || `<tr><td colspan="5" class="p-10 text-center text-neutral-400">Không có sản phẩm phù hợp.</td></tr>`;
}
$("search").oninput = render;
$("sort").onchange = render;
$("addBtn").onclick = () => openForm();

function openForm(id) {
  editingId = id || null;
  const p = all.find((x) => x.id == id) || {};
  FIELDS.forEach(([k]) => { $("f-" + k).value = k === "type" ? String(p[k] ?? "").toLowerCase() : (p[k] ?? ""); $("e-" + k).textContent = ""; });
  $("dlgTitle").textContent = id ? "Cập nhật sản phẩm" : "Thêm sản phẩm";
  dlg.showModal();
}

$("form").onsubmit = async (e) => {
  e.preventDefault();
  let ok = true;
  const v = {};
  FIELDS.forEach(([k]) => {
    v[k] = $("f-" + k).value.trim();
    const r = RULES[k](v[k]);
    $("e-" + k).textContent = r === true ? "" : r;
    if (r !== true) ok = false;
  });
  if (!ok) return;
  const p = new Product(v.name, v.price, v.screen, v.backCamera, v.frontCamera, v.img, v.desc, v.type);
  try {
    if (editingId) await axios.put(`${API}/${editingId}`, p);
    else await axios.post(API, p);
    dlg.close();
    load();
  } catch { alert("Lưu thất bại, thử lại nhé."); }
};

async function del(id) {
  if (!confirm("Xoá sản phẩm này?")) return;
  await axios.delete(`${API}/${id}`);
  load();
}

load();
