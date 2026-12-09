const products = [
  {
    id: 1,
    name: "Áo khoác Linen",
    category: "Áo",
    price: 890000,
    badge: "NEW",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 2,
    name: "Túi Mini Form",
    category: "Phụ kiện",
    price: 650000,
    badge: "HOT",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 3,
    name: "Quần suông relaxed",
    category: "Quần",
    price: 720000,
    badge: "",
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 4,
    name: "Sneaker Studio",
    category: "Giày",
    price: 1250000,
    badge: "NEW",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 5,
    name: "Áo thun Essential",
    category: "Áo",
    price: 420000,
    badge: "",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 6,
    name: "Kính mát Noir",
    category: "Phụ kiện",
    price: 580000,
    badge: "LIMITED",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 7,
    name: "Chân váy A-line",
    category: "Quần",
    price: 680000,
    badge: "",
    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 8,
    name: "Sandals Form",
    category: "Giày",
    price: 790000,
    badge: "SALE",
    image: "https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=700&q=85",
  },
];

const productGrid = document.querySelector("#productGrid");
const cartDrawer = document.querySelector("#cartDrawer");
const overlay = document.querySelector("#overlay");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const drawerCount = document.querySelector("#drawerCount");
const cartTotal = document.querySelector("#cartTotal");
const toast = document.querySelector("#toast");
const searchWrap = document.querySelector(".search-wrap");

let selectedCategory = "Tất cả";
let searchTerm = "";
let cart = {};

const formatPrice = (value) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

function renderProducts() {
  const visibleProducts = products.filter((product) => {
    const categoryMatches =
      selectedCategory === "Tất cả" || product.category === selectedCategory;
    const searchMatches = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    return categoryMatches && searchMatches;
  });

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-image">
            ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
            <img src="${product.image}" alt="${product.name}" loading="lazy" />
            <button class="quick-add" type="button" data-id="${product.id}" aria-label="Thêm ${product.name}">
              +
            </button>
          </div>
          <div class="product-info">
            <h3>${product.name}</h3>
            <span class="price">${formatPrice(product.price)}</span>
            <span class="category">${product.category}</span>
          </div>
        </article>
      `,
    )
    .join("");

  if (!visibleProducts.length) {
    productGrid.innerHTML = `<p>Không tìm thấy sản phẩm phù hợp.</p>`;
  }
}

function renderCart() {
  const entries = Object.values(cart);
  const itemCount = entries.reduce((sum, item) => sum + item.quantity, 0);
  const total = entries.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  cartCount.textContent = itemCount;
  drawerCount.textContent = `(${itemCount})`;
  cartTotal.textContent = formatPrice(total);

  if (!entries.length) {
    cartItems.innerHTML = `<div class="empty-cart">Giỏ hàng đang trống</div>`;
    return;
  }

  cartItems.innerHTML = entries
    .map(
      ({ product, quantity }) => `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <h3>${product.name}</h3>
            <span class="cart-item-price">${formatPrice(product.price)}</span>
            <div class="quantity">
              <button type="button" data-action="decrease" data-id="${product.id}" aria-label="Giảm số lượng">−</button>
              <span>${quantity}</span>
              <button type="button" data-action="increase" data-id="${product.id}" aria-label="Tăng số lượng">+</button>
            </div>
          </div>
          <button class="remove-item" type="button" data-action="remove" data-id="${product.id}" aria-label="Xóa ${product.name}">
            ×
          </button>
        </div>
      `,
    )
    .join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  overlay.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  overlay.classList.remove("open");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

document.querySelector("#filters").addEventListener("click", (event) => {
  const button = event.target.closest(".filter");
  if (!button) return;

  document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  selectedCategory = button.dataset.category;
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".quick-add");
  if (!button) return;

  const product = products.find((item) => item.id === Number(button.dataset.id));
  if (!cart[product.id]) {
    cart[product.id] = { product, quantity: 0 };
  }
  cart[product.id].quantity += 1;
  renderCart();
  showToast(`Đã thêm ${product.name}`);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const item = cart[id];
  if (!item) return;

  if (button.dataset.action === "increase") item.quantity += 1;
  if (button.dataset.action === "decrease") item.quantity -= 1;
  if (button.dataset.action === "remove" || item.quantity <= 0) delete cart[id];

  renderCart();
});

document.querySelector("#cartToggle").addEventListener("click", openCart);
document.querySelector("#cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

document.querySelector("#searchToggle").addEventListener("click", () => {
  searchWrap.classList.toggle("visible");
  if (searchWrap.classList.contains("visible")) {
    document.querySelector("#searchInput").focus();
  }
});

document.querySelector("#searchInput").addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderProducts();
});

renderProducts();
renderCart();
