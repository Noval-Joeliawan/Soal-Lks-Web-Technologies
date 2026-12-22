/* ==========================================================================
   KANTINKU — Vanilla JS Interaktif untuk Template Statis
   Menunjang simulasi UI POS Kasir, Diskon Dinamis, Filter, dan Modal.
   ========================================================================== */

(function () {
  const formatRupiah = (num) => {
    const safe = Math.max(0, Number(num) || 0);
    return "Rp " + new Intl.NumberFormat("id-ID").format(safe);
  };

  /* ---------- 1. Modal Helper (Buka, Tutup, Tombol Esc) ---------- */
  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add("open");
  };

  const closeModal = (id) => {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove("open");
  };

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.openModal));
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
    }
  });

  /* ---------- 2. Simulasi POS Kasir (kasir.html) ---------- */
  const productGrid = document.getElementById("productGrid");
  const cartList = document.getElementById("cartList");
  const cartEmpty = document.getElementById("cartEmpty");
  const discountInput = document.getElementById("discountInput");
  const paidInput = document.getElementById("paidInput");
  const btnCheckout = document.getElementById("btnCheckout");
  const checkoutForm = document.getElementById("checkoutForm");
  const checkoutAlert = document.getElementById("checkoutAlert");

  if (!productGrid || !cartList) return;

  const cart = [];
  let activeCategory = "ALL";
  let searchQuery = "";

  const filterProducts = () => {
    productGrid.querySelectorAll(".product-card").forEach((card) => {
      const cat = card.dataset.category;
      const title = card.dataset.title.toLowerCase();
      const matchCat = activeCategory === "ALL" || cat === activeCategory;
      const matchSearch = title.includes(searchQuery.toLowerCase());
      card.style.display = matchCat && matchSearch ? "flex" : "none";
    });
  };

  document.querySelectorAll(".tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeCategory = tab.dataset.category;
      filterProducts();
    });
  });

  const searchInput = document.getElementById("searchProduct");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      filterProducts();
    });
  }

  const updateSummary = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const rawDiscount = Math.max(0, Number(discountInput.value) || 0);
    const discount = Math.min(rawDiscount, subtotal);
    const total = Math.max(0, subtotal - discount);
    const paid = Math.max(0, Number(paidInput.value) || 0);
    const change = Math.max(0, paid - total);

    document.getElementById("summarySubtotal").textContent = formatRupiah(subtotal);
    document.getElementById("summaryDiscount").textContent = "- " + formatRupiah(discount);
    document.getElementById("summaryTotal").textContent = formatRupiah(total);
    document.getElementById("summaryChange").textContent = formatRupiah(change);

    btnCheckout.disabled = cart.length === 0 || paid < total;
  };

  const renderCart = () => {
    cartList.innerHTML = "";
    cartEmpty.style.display = cart.length === 0 ? "block" : "none";

    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div>
          <strong style="font-size: 0.9rem;">${item.title}</strong>
          <div style="font-size: 0.8rem; color: #64748b;">${formatRupiah(item.price)} x ${item.qty}</div>
        </div>
        <div class="cart-qty-controls">
          <button type="button" class="btn btn-sm btn-outline" data-act="dec" data-idx="${index}">-</button>
          <span style="min-width: 20px; text-align: center; font-weight: 600;">${item.qty}</span>
          <button type="button" class="btn btn-sm btn-outline" data-act="inc" data-idx="${index}">+</button>
        </div>
      `;
      cartList.appendChild(row);
    });

    updateSummary();
  };

  productGrid.querySelectorAll(".btn-add-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".product-card");
      const id = Number(card.dataset.id);
      const title = card.dataset.title;
      const price = Number(card.dataset.price);
      const maxStock = Number(card.dataset.stock);

      const existing = cart.find((c) => c.id === id);
      if (existing) {
        if (existing.qty < maxStock) existing.qty += 1;
      } else {
        cart.push({ id, title, price, qty: 1, maxStock });
      }
      renderCart();
    });
  });

  cartList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const act = btn.dataset.act;
    if (act === "inc" && cart[idx].qty < cart[idx].maxStock) {
      cart[idx].qty += 1;
    } else if (act === "dec") {
      cart[idx].qty -= 1;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    }
    renderCart();
  });

  discountInput.addEventListener("input", updateSummary);
  paidInput.addEventListener("input", updateSummary);

  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    checkoutAlert.style.display = "block";
    checkoutAlert.textContent = "Simulasi template: transaksi siap dikirim ke REST API.";
    cart.length = 0;
    discountInput.value = 0;
    paidInput.value = 0;
    renderCart();
  });
})();
