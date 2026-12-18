import ProductCard from "./ProductCard";

export default function ProductSection({ title, products, lang }) {
  if (products.length === 0) return null;

  return (
    <section className="row-section">
      <h2 className="row-title" dir="auto">{title}</h2>
      <ul className="card-grid">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} lang={lang} />
          </li>
        ))}
      </ul>
    </section>
  );
}