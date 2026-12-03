import OrdersClient from "./OrdersClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your Orders",
  description: "Look up your Attracta Couture orders and follow their status.",
  robots: { index: false, follow: false }
};

export default function OrdersPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Your selection</span>
            <h1>
              Your orders,
              <br />
              <em>considered.</em>
            </h1>
          </div>
          <p className="page-hero__copy">
            Enter the email you used at checkout to see every order, follow its
            progress from the atelier, or cancel a piece while it is still being
            made.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <OrdersClient />
        </div>
      </section>
    </>
  );
}