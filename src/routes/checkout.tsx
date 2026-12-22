import { createFileRoute, Link } from "@tanstack/react-router";
import { meta } from "@/lib/store-data";
import { PageHeading } from "@/components/store/shared";
export const Route = createFileRoute("/checkout")({
  head: () =>
    meta(
      "Checkout em preparação",
      "Estamos preparando uma experiência de compra cuidadosa e transparente.",
    ),
  component: Checkout,
});
function Checkout() {
  return (
    <>
      <PageHeading
        eyebrow="CADA DETALHE TEM SEU TEMPO"
        title="Estamos preparando seu próximo encontro com a LUMIÈRE."
        text="O checkout está em preparação. Nenhum pedido foi criado e nenhum pagamento será solicitado ou cobrado."
      />
      <div className="empty">
        <p>
          Suas escolhas permanecem na sacola.
          <br />
          Frete, pagamentos e acompanhamento de pedidos serão disponibilizados quando a loja iniciar
          as vendas.
        </p>
        <Link className="button" to="/sacola">
          Voltar à minha sacola
        </Link>
      </div>
    </>
  );
}
