import { useEffect, useState } from "react";
import Button from "../components/Button";
import MainLayout from "../layouts/MainLayout";

const transactions = [
  {
    invoice: "INV-20261212-0001",
    date: "2026-12-12 09:15",
    cashier: "Rani Pratama",
    subtotal: "Rp 28.000",
    discount: "Rp 3.000",
    total: "Rp 25.000",
    paid: "Rp 50.000",
    change: "Rp 25.000",
    method: "TUNAI",
    items: [
      { name: "Nasi Goreng Kantin", qty: 2, price: "Rp 12.000", subtotal: "Rp 24.000" },
      { name: "Es Teh Manis", qty: 1, price: "Rp 4.000", subtotal: "Rp 4.000" },
    ],
  },
  {
    invoice: "INV-20261212-0002",
    date: "2026-12-12 09:42",
    cashier: "Rani Pratama",
    subtotal: "Rp 18.000",
    discount: "Rp 0",
    total: "Rp 18.000",
    paid: "Rp 18.000",
    change: "Rp 0",
    method: "QRIS",
    items: [
      { name: "Ayam Geprek", qty: 1, price: "Rp 15.000", subtotal: "Rp 15.000" },
      { name: "Air Mineral", qty: 1, price: "Rp 3.000", subtotal: "Rp 3.000" },
    ],
  },
];

export default function History({ routing = false }) {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelected(null);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  return (
    <MainLayout activeMenu="Riwayat Pembayaran" routing={routing}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Transaksi</p>
          <h1 className="page-title">Riwayat Pembayaran Kasir</h1>
          <p className="page-subtitle">Daftar transaksi yang telah dicatat oleh kasir.</p>
        </div>
        <input type="date" className="form-control date-filter" defaultValue="2026-12-12" />
      </div>

      <section className="card table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                {['Kode Invoice', 'Tanggal', 'Kasir', 'Subtotal', 'Diskon', 'Total', 'Bayar', 'Metode', 'Aksi'].map((head) => (
                  <th key={head}>{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((trx) => (
                <tr key={trx.invoice}>
                  <td><strong>{trx.invoice}</strong></td>
                  <td>{trx.date}</td>
                  <td>{trx.cashier}</td>
                  <td>{trx.subtotal}</td>
                  <td>{trx.discount}</td>
                  <td><strong>{trx.total}</strong></td>
                  <td>{trx.paid}</td>
                  <td><span className={`badge ${trx.method === 'QRIS' ? 'badge-warning' : 'badge-success'}`}>{trx.method}</span></td>
                  <td><Button variant="outline" size="sm" onClick={() => setSelected(trx)}>Detail</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detailModalTitle"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <h2 id="detailModalTitle" className="modal-title">Detail Invoice {selected.invoice}</h2>
              <Button variant="outline" size="sm" aria-label="Tutup" onClick={() => setSelected(null)}>&times;</Button>
            </div>

            <p className="page-subtitle modal-subtitle">
              {selected.date} • Kasir: <strong>{selected.cashier}</strong> • Metode: <strong>{selected.method}</strong>
            </p>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    {['Produk', 'Qty', 'Harga', 'Subtotal'].map((head) => <th key={head}>{head}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {selected.items.map((item) => (
                    <tr key={item.name}>
                      <td>{item.name}</td>
                      <td>{item.qty}</td>
                      <td>{item.price}</td>
                      <td>{item.subtotal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="summary-box modal-summary">
              <div className="summary-row"><span>Subtotal</span><strong>{selected.subtotal}</strong></div>
              <div className="summary-row"><span>Diskon Dinamis</span><strong>{selected.discount === "Rp 0" ? "Rp 0" : `- ${selected.discount}`}</strong></div>
              <div className="summary-row summary-total"><span>Total Dibayar</span><span>{selected.total}</span></div>
              <div className="summary-row"><span>Bayar</span><strong>{selected.paid}</strong></div>
              <div className="summary-row"><span>Kembalian</span><strong>{selected.change}</strong></div>
            </div>

            <div className="modal-footer">
              <Button onClick={() => setSelected(null)}>Tutup</Button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
