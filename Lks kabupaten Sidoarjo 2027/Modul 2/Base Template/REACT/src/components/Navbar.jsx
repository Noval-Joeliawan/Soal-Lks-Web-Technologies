import logo from "../assets/kantinku-logo.png";
import { NavLink } from "react-router-dom";
import Button from "./Button";

const menuItems = [
  { label: "Kasir POS", path: "/kasir" },
  { label: "Produk & Stok", path: "/products" },
  { label: "Riwayat Pembayaran", path: "/history" },
];

export default function Navbar({ activeMenu = "Kasir POS", routing = false }) {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <img src={logo} alt="KANTINKU" className="topbar-logo" />
      </div>

      <nav className="topbar-nav" aria-label="Navigasi utama">
        {menuItems.map((item) => (
          routing ? (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/kasir"}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              {item.label}
            </NavLink>
          ) : (
            <button
              key={item.path}
              type="button"
              className={`nav-link ${activeMenu === item.label ? "active" : ""}`}
            >
              {item.label}
            </button>
          )
        ))}
      </nav>

      <div className="topbar-user">
        <span>Kasir: <strong>Rani Pratama</strong></span>
        {routing ? (
          <NavLink to="/login" className="btn btn-outline btn-sm">Keluar</NavLink>
        ) : (
          <Button variant="outline" size="sm">Keluar</Button>
        )}
      </div>
    </header>
  );
}
