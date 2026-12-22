import logo from "../assets/kantinku-logo.png";
import { Link } from "react-router-dom";
import Button from "../components/Button";

export default function Login({ routing = false }) {
  return (
    <main className="auth-wrapper">
      <section className="auth-card" aria-labelledby="login-title">
        <div className="auth-banner">
          <img src={logo} alt="Logo KANTINKU" />
          <p>Sistem Kasir Kantin Sekolah • Role: Kasir</p>
        </div>

        <div className="auth-body">
          <h1 id="login-title" className="page-title">Masuk Kasir</h1>
          <p className="page-subtitle auth-subtitle">
            Gunakan username dan password kasir yang terdaftar.
          </p>

          <form>
            <div className="form-group">
              <label htmlFor="username" className="form-label">Username</label>
              <input id="username" className="form-control" type="text" placeholder="Contoh: kasir1" />
            </div>
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input id="password" className="form-control" type="password" placeholder="Masukkan password" />
            </div>
            {routing ? (
              <Link to="/kasir" className="btn btn-primary btn-block">Masuk ke Kasir</Link>
            ) : (
              <Button type="button" block>Masuk ke Kasir</Button>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
