import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ShoppingBag, Heart, ArrowRight } from "lucide-react";
import { catalogOptions, meta, imageOf, money } from "@/lib/store-data";
import { useStore } from "@/components/store/context";
import { Related, Empty } from "@/components/store/shared";
export const Route = createFileRoute("/produto/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(catalogOptions);
    const p = data.products.find((p) => p.slug === params.slug);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData: p }) =>
    meta(
      p?.name || "Produto",
      p?.description || "Conheça nossa coleção.",
      p ? imageOf(p) : undefined,
    ),
  notFoundComponent: () => (
    <Empty
      title="Peça não encontrada"
      text="Esta peça não está disponível. Explore nossa coleção."
    />
  ),
  errorComponent: () => (
    <Empty title="Não foi possível carregar" text="Recarregue para tentar novamente." />
  ),
  component: ProductPage,
});
function ProductPage() {
  const p = Route.useLoaderData();
  const { data } = useSuspenseQuery(catalogOptions);
  const store = useStore();
  const [selected, setSelected] = useState(""),
    [quantity, setQuantity] = useState(1),
    [image, setImage] = useState(""),
    [cep, setCep] = useState(""),
    [shipping, setShipping] = useState("");
  const v = p.variations.includes(selected) ? selected : (p.variations[0] ?? "Única");
  const images = p.images.length ? p.images : [imageOf(p)];
  const inCart = store.cart.filter((i) => i.id === p.id).reduce((n, i) => n + i.quantity, 0);
  const available = Math.max(0, p.stock - inCart);
  return (
    <>
      <div className="page-content">
        <nav className="breadcrumb">
          <Link to="/">Início</Link>
          <span>/</span>
          <Link to="/categoria/$slug" params={{ slug: p.category_slug }}>
            {data.categories.find((c) => c.slug === p.category_slug)?.name}
          </Link>
          <span>/</span>
          <span>{p.name}</span>
        </nav>
        <div className="product-detail">
          <div>
            <img
              className="main-product-image"
              src={image && images.includes(image) ? image : images[0]}
              alt={p.name}
              fetchPriority="high"
            />
            <div className="thumbnails">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  aria-label={`Ver imagem ${i + 1} de ${p.name}`}
                  onClick={() => setImage(src)}
                >
                  <img src={src} alt={`Detalhe ${i + 1}`} />
                </button>
              ))}
            </div>
            {p.is_demo && (
              <p className="fine-print" style={{ marginTop: 12 }}>
                Fotografia ilustrativa de produto demonstrativo.
              </p>
            )}
          </div>
          <div className="product-info">
            <p className="eyebrow">A ESSÊNCIA DOS PEQUENOS DETALHES</p>
            <h1>{p.name}</h1>
            <p className="product-price">{money(p.price_cents)}</p>
            <p className="product-description">{p.description}</p>
            <span className="field-label">Variação: {v}</span>
            <div className="variation-options">
              {(p.variations.length ? p.variations : ["Única"]).map((option) => (
                <button
                  key={option}
                  aria-pressed={v === option}
                  onClick={() => setSelected(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <span className="field-label">Quantidade</span>
            <div className="buy-line">
              <div className="quantity">
                <button
                  aria-label="Diminuir quantidade"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => q - 1)}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  aria-label="Aumentar quantidade"
                  disabled={quantity >= available}
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  +
                </button>
              </div>
              <button
                className="button"
                disabled={!store.ready || store.busy || available === 0}
                onClick={() => void store.add(p, v, Math.min(quantity, available)).catch(() => {})}
              >
                <ShoppingBag size={17} />
                {available ? "Adicionar à sacola" : p.stock ? "Limite atingido" : "Esgotado"}
              </button>
            </div>
            <button
              className="text-link"
              disabled={!store.ready || store.busy}
              onClick={() => void store.toggle(p.id).catch(() => {})}
            >
              <Heart size={15} fill={store.favorites.includes(p.id) ? "currentColor" : "none"} />
              {store.favorites.includes(p.id) ? "Remover dos favoritos" : "Guardar nos favoritos"}
            </button>
            <div className="accordions">
              <details open>
                <summary>Descrição</summary>
                <p>{p.description}</p>
              </details>
              <details>
                <summary>Detalhes do produto</summary>
                <p>
                  {p.details ||
                    "Medidas e especificações serão confirmadas pela marca antes do início das vendas."}
                </p>
              </details>
              <details>
                <summary>Composição e cuidados</summary>
                <p>
                  {p.care ||
                    "Composição e recomendações de conservação aguardam confirmação. Consulte as instruções da etiqueta do produto."}
                </p>
              </details>
              <details>
                <summary>Entrega e devolução</summary>
                <p>
                  O checkout e o cálculo de frete estão em preparação. Consulte nossas{" "}
                  <Link to="/politicas/$slug" params={{ slug: "trocas" }}>
                    políticas de troca e devolução
                  </Link>
                  .
                </p>
              </details>
            </div>
            <form
              className="cep-form"
              onSubmit={(e) => {
                e.preventDefault();
                setShipping(
                  cep.replace(/\D/g, "").length === 8
                    ? "CEP informado. O cálculo de prazo e frete ainda não está disponível."
                    : "Informe um CEP válido com 8 números.",
                );
              }}
            >
              <input
                aria-label="CEP para entrega"
                placeholder="Seu CEP"
                inputMode="numeric"
                maxLength={9}
                pattern="[0-9]{5}-?[0-9]{3}"
                required
                value={cep}
                onChange={(e) => setCep(e.target.value)}
              />
              <button className="button button-outline" type="submit">
                Consultar <ArrowRight size={15} />
              </button>
            </form>
            {shipping && (
              <p role="status" className="fine-print">
                {shipping}
              </p>
            )}
          </div>
        </div>
      </div>
      <Related category={p.category_slug} id={p.id} />
    </>
  );
}
