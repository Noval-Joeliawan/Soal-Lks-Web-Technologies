import { useEffect, useState } from "react";
import Button from "../components/Button";
import MainLayout from "../layouts/MainLayout";

const initialRows = [
  { id: "#1", name: "Nasi Goreng Kantin", category: "Makanan Berat", price: "Rp 12.000", stock: 30, updated: "2026-12-12" },
  { id: "#2", name: "Mie Ayam Bakso", category: "Makanan Berat", price: "Rp 14.000", stock: 25, updated: "2026-12-12" },
  { id: "#4", name: "Es Teh Manis", category: "Minuman", price: "Rp 4.000", stock: 50, updated: "2026-12-12" },
  { id: "#7", name: "Roti Bakar Cokelat", category: "Jajanan & Snack", price: "Rp 8.000", stock: 5, updated: "2026-12-12" },
];

const LOW_STOCK_LIMIT = 5;

export default function Products({ routing = false }) {
  const [rows, setRows] = useState(initialRows);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productId, setProductId] = useState(initialRows[0].id);
  const [qty, setQty] = useState("");
  const [date, setDate] = useState("2026-12-12");

  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsModalOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const openModal = () => {
    setProductId(rows[0].id);
    setQty("");
    setDate("2026-12-12");
    setIsModalOpen(true);
  };

  /**
   * Menampilkan alert berisi data stok masuk yang diinput user.
   */
  const showStockAlert = ({ productName, amount, date }) => {
    window.alert(
      "Stok masuk berhasil dicatat!\n\n" +
      `Produk   : ${productName}\n` +
      `Jumlah   : ${amount}\n` +
      `Tanggal  : ${date}`
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const amount = Number(qty);

    if (!Number.isFinite(amount) || amount < 1) return;

    const product = rows.find((row) => row.id === productId);
    if (!product) return;

    showStockAlert({ productName: product.name, amount, date });

    setRows((current) =>
      current.map((row) =>
        row.id === productId
          ? { ...row, stock: row.stock + amount, updated: date }
          : row
      )
    );
    setIsModalOpen(false);
  };

  return (
    <MainLayout activeMenu="Produk & Stok" routing={routing}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Inventori</p>
          <h1 className="page-title">Master Produk & Stok Kantin</h1>
          <p className="page-subtitle">Pantau stok harian dan catat penambahan stok masuk.</p>
        </div>
        <Button onClick={openModal}>+ Tambah Stok Masuk</Button>
      </div>

      <section className="card table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                {['ID', 'Nama Produk', 'Kategori', 'Harga Satuan', 'Stok', 'Tanggal Update', 'Status'].map((head) => <th key={head}>{head}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isLow = row.stock <= LOW_STOCK_LIMIT;
                return (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.name}</td>
                    <td>{row.category}</td>
                    <td>{row.price}</td>
                    <td>{row.stock}</td>
                    <td>{row.updated}</td>
                    <td><span className={`badge ${isLow ? 'badge-warning' : 'badge-success'}`}>{isLow ? 'Menipis' : 'Tersedia'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stockModalTitle"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <h2 id="stockModalTitle" className="modal-title">Tambah Stok Masuk</h2>
              <Button variant="outline" size="sm" aria-label="Tutup" onClick={() => setIsModalOpen(false)}>&times;</Button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="stockProduct" className="form-label">Produk</label>
                <select
                  id="stockProduct"
                  className="form-control"
                  value={productId}
                  onChange={(event) => setProductId(event.target.value)}
                  required
                >
                  {rows.map((row) => (
                    <option key={row.id} value={row.id}>{row.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="stockQty" className="form-label">Jumlah Stok Masuk</label>
                <input
                  id="stockQty"
                  className="form-control"
                  type="number"
                  min="1"
                  placeholder="Contoh: 20"
                  value={qty}
                  onChange={(event) => setQty(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="stockDate" className="form-label">Tanggal</label>
                <input
                  id="stockDate"
                  className="form-control"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                />
              </div>

              <div className="modal-footer">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
                <Button type="submit">Simpan Stok</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
