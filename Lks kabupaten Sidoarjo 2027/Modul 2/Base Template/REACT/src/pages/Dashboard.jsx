import Button from "../components/Button";
import MainLayout from "../layouts/MainLayout";

const products = [
  { id: 1, name: "Nasi Goreng Kantin", category: "Makanan Berat", price: "Rp 12.000", stock: 30 },
  { id: 2, name: "Mie Ayam Bakso", category: "Makanan Berat", price: "Rp 14.000", stock: 25 },
  { id: 4, name: "Es Teh Manis", category: "Minuman", price: "Rp 4.000", stock: 50 },
  { id: 7, name: "Roti Bakar Cokelat", category: "Jajanan & Snack", price: "Rp 8.000", stock: 5 },
];

const categories = ["Semua", "Makanan Berat", "Minuman", "Jajanan & Snack"];

export default function Dashboard({ routing = false }) {
  return (
    <MainLayout activeMenu="Kasir POS" routing={routing}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Point of sale</p>
          <h1 className="page-title">Transaksi Kasir Kantin</h1>
          <p className="page-subtitle">Pilih menu, atur diskon dinamis, lalu catat pembayaran.</p>
        </div>
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="Cari nama produk..." aria-label="Cari produk" />
        </label>
      </div>

      <div className="pos-layout">
        <section aria-label="Daftar produk">
          <div className="category-tabs">
            {categories.map((category, index) => (
              <button key={category} type="button" className={`tab-btn ${index === 0 ? "active" : ""}`}>
                {category}
              </button>
            ))}
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-card-heading">
                  <span className="product-icon" aria-hidden="true">{product.category === "Minuman" ? "◉" : "◇"}</span>
                  <span className="product-category">{product.category}</span>
                </div>
                <div>
                  <h2 className="product-title">{product.name}</h2>
                  <div className="product-meta">
                    <span className="product-price">{product.price}</span>
                    <span className={`badge ${product.stock <= 5 ? "badge-warning" : "badge-success"}`}>
                      Stok: {product.stock}
                    </span>
                  </div>
                </div>
                <Button size="sm" block>+ Tambah</Button>
              </article>
            ))}
          </div>
        </section>

        <aside className="card checkout-card" aria-label="Keranjang pembayaran">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Pesanan aktif</p>
              <h2 className="section-title">Keranjang Belanja</h2>
            </div>
            <span className="cart-count">0 item</span>
          </div>

          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">▱</span>
            <strong>Keranjang masih kosong</strong>
            <span>Klik + Tambah pada produk pilihan.</span>
          </div>

          <div className="form-group">
            <label htmlFor="discount" className="form-label">Diskon transaksi (Rp)</label>
            <input id="discount" type="number" className="form-control" placeholder="0" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="method" className="form-label">Metode</label>
              <select id="method" className="form-control" defaultValue="TUNAI">
                <option>TUNAI</option>
                <option>QRIS</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="paid" className="form-label">Jumlah bayar</label>
              <input id="paid" type="number" className="form-control" placeholder="Rp 0" />
            </div>
          </div>

          <div className="summary-box">
            <div className="summary-row"><span>Subtotal</span><strong>Rp 0</strong></div>
            <div className="summary-row"><span>Diskon</span><strong>- Rp 0</strong></div>
            <div className="summary-row summary-total"><span>Total bayar</span><span>Rp 0</span></div>
            <div className="summary-row"><span>Kembalian</span><strong>Rp 0</strong></div>
          </div>

          <Button variant="accent" block disabled>Simpan Transaksi & Cetak Struk</Button>
        </aside>
      </div>
    </MainLayout>
  );
}
