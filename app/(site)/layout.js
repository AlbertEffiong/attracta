import { CartProvider } from "@/components/CartProvider";
import CartDrawer from "@/components/CartDrawer";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Reveal from "@/components/Reveal";

export default function SiteLayout({ children }) {
  return (
    <CartProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <Reveal />
    </CartProvider>
  );
}
