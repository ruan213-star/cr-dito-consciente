import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogOptions, meta, legalPages } from "@/lib/store-data";
import { PageHeading, Empty } from "@/components/store/shared";
export const Route = createFileRoute("/politicas/$slug")({
  loader: ({ params }) => {
    const page = legalPages[params.slug];
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) =>
    meta(
      loaderData?.title || "Políticas",
      "Transparência e cuidado em cada etapa da sua experiência com a LUMIÈRE CASA.",
    ),
  notFoundComponent: () => (
    <Empty title="Página não encontrada" text="Explore nossa loja ou entre em contato." />
  ),
  errorComponent: () => <Empty title="Página indisponível" text="Tente novamente." />,
  component: Legal,
});
function Legal() {
  const page = Route.useLoaderData();
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(catalogOptions);
  const custom = data.settings.policies?.[slug];
  return (
    <>
      <PageHeading eyebrow="TRANSPARÊNCIA E CUIDADO" title={page.title} />
      <div className="page-content" style={{ maxWidth: 820 }}>
        {!custom && (
          <div className="notice">
            Conteúdo preparatório. A marca deverá revisar e completar os dados comerciais e
            procedimentos antes de iniciar as vendas. Este texto não substitui orientação jurídica.
          </div>
        )}
        <div className="legal-text">{custom || page.text}</div>
      </div>
    </>
  );
}
