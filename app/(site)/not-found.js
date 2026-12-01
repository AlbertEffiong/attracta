import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found">
      <span className="not-found__code" aria-hidden="true">
        404
      </span>
      <h1>This page has left the atelier.</h1>
      <p>
        The piece you are looking for may have sold out, been archived, or simply
        never existed. The collection, however, is still here.
      </p>
      <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
        <Link href="/shop" className="btn btn--dark">
          Explore the collection
        </Link>
        <Link href="/" className="btn">
          Return home
        </Link>
      </div>
    </section>
  );
}
