import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Login from "./pages/Login";
import Products from "./pages/Products";

/**
 * Versi aplikasi lengkap dengan routing.
 *
 * URL halaman:
 * /         -> redirect ke /login (halaman awal)
 * /login    -> Login
 * /kasir    -> Dashboard / Kasir POS
 * /products -> Produk & Stok
 * /history  -> Riwayat Pembayaran
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login routing />} />
        <Route path="/kasir" element={<Dashboard routing />} />
        <Route path="/products" element={<Products routing />} />
        <Route path="/history" element={<History routing />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
