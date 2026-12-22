import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Heart, Plus, ArrowRight } from "lucide-react";
import { catalogOptions, imageOf, money, type Product } from "@/lib/store-data";
import { useStore } from "./context";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
export function Choice({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function ProductCard({ product: p }: { product: Product }) {
  const store = useStore();
  return (
    <article className="product-card">
      <div className="product-photo">
        <Link to="/produto/$slug" params={{ slug: p.slug }}>
          <img src={imageOf(p)} alt={p.name} loading="lazy" />
        </Link>
        <button
          className="favorite-button"
          aria-label={`Favoritar ${p.name}`}
          aria-pressed={store.favorites.includes(p.id)}
          disabled={!store.ready || store.busy}
          onClick={() => void store.toggle(p.id).catch(() => {})}
        >
          <Heart size={19} fill={store.favorites.includes(p.id) ? "currentColor" : "none"} />
        </button>
        <span className="photo-caption">LUMIÈRE CASA</span>
      </div>
      <p className="eyebrow product-category">
        {p.category_slug === "decoracao" ? "DECORAÇÃO" : p.category_slug.toUpperCase()}
      </p>
      <Link className="product-name" to="/produto/$slug" params={{ slug: p.slug }}>
        {p.name}
      </Link>
      <div className="product-bottom">
        <span>{money(p.price_cents)}</span>
        <button
          aria-label={`Adicionar ${p.name} à sacola`}
          disabled={!store.ready || store.busy || p.stock === 0}
          onClick={() => void store.add(p, p.variations[0] ?? "Única").catch(() => {})}
        >
          <Plus size={16} />
          <span>{p.stock ? "Adicionar" : "Esgotado"}</span>
        </button>
      </div>
    </article>
  );
}
export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="page-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </div>
  );
}
export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="button" to="/colecoes">
        Descobrir coleção <ArrowRight size={17} />
      </Link>
    </div>
  );
}
export function Related({ category, id }: { category: string; id: string }) {
  const { data } = useSuspenseQuery(catalogOptions);
  return (
    <section className="section">
      <p className="eyebrow">PARA COMPLETAR SEU AMBIENTE</p>
      <h2>Detalhes que combinam.</h2>
      <ProductGrid
        products={data.products
          .filter((p) => p.category_slug === category && p.id !== id)
          .slice(0, 4)}
      />
    </section>
  );
}
