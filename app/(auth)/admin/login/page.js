import "../../../admin/admin.css";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false }
};

export default function AdminLoginPage() {
  return (
    <div className="admin-login">
      <div className="admin-login__panel">
        <span className="eyebrow">Attracta Couture</span>
        <h1>Atelier admin.</h1>
        <p>Sign in to manage pieces, orders and everything happening on the site.</p>
        <LoginForm />
        <a href="/" className="admin-login__back">
          ← Back to the website
        </a>
      </div>
    </div>
  );
}
