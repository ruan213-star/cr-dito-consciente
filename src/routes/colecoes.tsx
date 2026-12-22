import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { z } from "zod";
import { catalogOptions, meta } from "@/lib/store-data";
import { Choice, PageHeading, ProductGrid } from "@/components/store/shared";
export const Route = createFileRoute("/colecoes")({
  validateSearch: z.object({ ordem: z.string().optional() }),
  head: () => meta("Nossas coleções", "Descubra nossa curadoria de cama, banho, casa e decoração."),
  component: Collections,
});
function Collections() {
  const { data } = useSuspenseQuery(catalogOptions);
  const { ordem } = Route.useSearch();
  const navigate = Route.useNavigate();
  const products = useMemo(
    () =>
      [...data.products].sort((a, b) =>
        ordem === "menor"
          ? a.price_cents - b.price_cents
          : ordem === "maior"
            ? b.price_cents - a.price_cents
            : 0,
      ),
    [data.products, ordem],
  );
  return (
    <>
      <PageHeading
        eyebrow="DETALHES QUE FAZEM A DIFERENÇA"
        title="Nossas coleções"
        text="Peças para acolher, organizar e dar personalidade ao seu lar."
      />
      <nav className="catalog-tabs">
        {data.categories.map((c) => (
          <Link key={c.slug} to="/categoria/$slug" params={{ slug: c.slug }}>
            {c.name}
          </Link>
        ))}
      </nav>
      <section className="section">
        <div className="catalog-toolbar">
          <span>{products.length} peças na nossa curadoria</span>
          <div>
            <Choice
              label="Ordenar produtos"
              value={ordem || "curadoria"}
              onChange={(v) => void navigate({ search: { ordem: v } })}
              options={[
                { value: "curadoria", label: "Nossa curadoria" },
                { value: "menor", label: "Menor preço" },
                { value: "maior", label: "Maior preço" },
              ]}
            />
          </div>
        </div>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
