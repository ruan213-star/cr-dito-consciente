import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogOptions, meta } from "@/lib/store-data";
import { useStore } from "@/components/store/context";
import { PageHeading, ProductGrid, Empty } from "@/components/store/shared";
export const Route = createFileRoute("/favoritos")({
  head: () => meta("Seus favoritos", "Uma seleção dos detalhes que encantaram você."),
  component: Favorites,
});
function Favorites() {
  const { data } = useSuspenseQuery(catalogOptions);
  const store = useStore();
  const products = data.products.filter((p) => store.favorites.includes(p.id));
  return (
    <>
      <PageHeading
        eyebrow="PARA GUARDAR COM CARINHO"
        title="Seus favoritos"
        text="Os detalhes que você quer ter por perto."
      />
      <section className="section">
        {!store.ready ? (
          <p role="status">Carregando seus favoritos…</p>
        ) : products.length ? (
          <ProductGrid products={products} />
        ) : (
          <Empty
            title="Um espaço para suas peças favoritas."
            text="Toque no coração de uma peça para guardá-la aqui."
          />
        )}
      </section>
    </>
  );
}
