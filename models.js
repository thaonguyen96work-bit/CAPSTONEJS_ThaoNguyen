// ⚠️ Thay bằng link MockAPI của bạn (resource tên "Product")
const API = "https://6b10424cc997849d0c519c1e.mockapi.io/api/Product";

class Product {
  constructor(name, price, screen, backCamera, frontCamera, img, desc, type) {
    Object.assign(this, { name, price: +price, screen, backCamera, frontCamera, img, desc, type });
  }
}
// Giỏ hàng: bọc sản phẩm + số lượng
class CartItem {
  constructor(product, quantity = 1) {
    this.product = product;
    this.quantity = quantity;
  }
}
const $ = (id) => document.getElementById(id);
const money = (n) => Number(n).toLocaleString("vi-VN") + "₫";

// Ảnh: hỗ trợ nhiều tên field + ảnh dự phòng khi link lỗi
const imgOf = (p) => p.img || p.image || p.avatar || "";
const NOIMG = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#f5f5f5"/><text x="60" y="64" font-size="12" text-anchor="middle" fill="#a3a3a3" font-family="sans-serif">No image</text></svg>');
