import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogOptions, meta, photos } from "@/lib/store-data";
import { PageHeading } from "@/components/store/shared";
import { Newsletter } from "@/components/store/layout";
export const Route = createFileRoute("/nossa-historia")({
  head: () =>
    meta(
      "Nossa história",
      "Uma casa é feita de sentimentos. Conheça a essência da LUMIÈRE CASA.",
      photos["bedroom"],
    ),
  component: Story,
});
function Story() {
  const { data } = useSuspenseQuery(catalogOptions);
  return (
    <>
      <PageHeading
        eyebrow="NOSSA ESSÊNCIA"
        title="Uma casa é feita de sentimentos."
        text="O prazer de cuidar dos pequenos detalhes."
      />
      <img
        className="story-image"
        src={photos["bedroom"]}
        alt="Um lar iluminado, com texturas suaves e detalhes acolhedores"
        fetchPriority="high"
      />
      <div className="story-body">
        {data.settings.story ? (
          <p style={{ whiteSpace: "pre-line" }}>{data.settings.story}</p>
        ) : (
          <>
            <h2>Mais do que um lugar, uma sensação.</h2>
            <p>
              O lar é onde a vida acontece. É o encontro com aquilo que nos faz bem: a luz entrando
              pela janela, o conforto de uma cama bem cuidada, a beleza de uma peça escolhida com
              carinho.
            </p>
            <p>
              A LUMIÈRE CASA nasce de um propósito: valorizar esses pequenos detalhes e inspirar uma
              relação mais afetuosa com os espaços que habitamos.
            </p>
            <h2>Escolhas feitas com cuidado.</h2>
            <p>
              Nossa proposta de curadoria reúne cama, banho, casa e decoração em uma linguagem
              acolhedora e contemporânea. Peças que convidam ao descanso, à organização e à
              expressão de quem você é.
            </p>
            <h2>Beleza também é transparência.</h2>
            <p>
              Queremos que cada escolha seja acompanhada de informações claras. Por isso, não
              inventamos histórias, avaliações ou promessas: os produtos apresentados nesta etapa
              são demonstrativos, e o checkout ainda está em preparação.
            </p>
            <p>
              Acreditamos que uma experiência de compra cuidadosa começa muito antes de uma peça
              chegar ao seu lar.
            </p>
          </>
        )}
      </div>
      <Newsletter />
    </>
  );
}
