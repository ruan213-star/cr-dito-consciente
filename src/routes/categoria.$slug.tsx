import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { catalogOptions, meta, photos } from "@/lib/store-data";
import { Choice, PageHeading, ProductGrid, Empty } from "@/components/store/shared";
export const Route = createFileRoute("/categoria/$slug")({
  validateSearch: z.object({ ordem: z.string().optional() }),
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(catalogOptions);
    const category = data.categories.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    return category;
  },
  head: ({ loaderData }) =>
    meta(
      loaderData?.name || "Coleção",
      loaderData?.description || "Coleções LUMIÈRE CASA",
      loaderData?.image || photos[loaderData?.slug ?? ""],
    ),
  notFoundComponent: () => (
    <Empty title="Coleção não encontrada" text="Conheça as outras coleções da LUMIÈRE CASA." />
  ),
  errorComponent: () => (
    <Empty title="Não foi possível carregar" text="Recarregue a página para tentar novamente." />
  ),
  component: Category,
});
function Category() {
  const category = Route.useLoaderData();
  const { data } = useSuspenseQuery(catalogOptions);
  const { ordem } = Route.useSearch();
  const navigate = Route.useNavigate();
  const products = data.products
    .filter((p) => p.category_slug === category.slug)
    .sort((a, b) =>
      ordem === "menor"
        ? a.price_cents - b.price_cents
        : ordem === "maior"
          ? b.price_cents - a.price_cents
          : 0,
    );
  return (
    <>
      <PageHeading
        eyebrow="UM CUIDADO PARA CADA ESPAÇO"
        title={category.name}
        text={category.description}
      />
      <nav className="catalog-tabs">
        <Link to="/colecoes">Todas as peças</Link>
        {data.categories.map((c) => (
          <Link key={c.slug} to="/categoria/$slug" params={{ slug: c.slug }}>
            {c.name}
          </Link>
        ))}
      </nav>
      <section className="section">
        <div className="catalog-toolbar">
          <span>{products.length} peças selecionadas</span>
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
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <Empty
            title="Novos detalhes estão chegando"
            text="Explore as peças das nossas outras coleções."
          />
        )}
      </section>
    </>
  );
}
