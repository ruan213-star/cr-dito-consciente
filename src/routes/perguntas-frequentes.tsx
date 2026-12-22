import { createFileRoute, Link } from "@tanstack/react-router";
import { meta } from "@/lib/store-data";
import { PageHeading } from "@/components/store/shared";
export const Route = createFileRoute("/perguntas-frequentes")({
  head: () =>
    meta(
      "Perguntas frequentes",
      "Informações claras sobre compras, entregas, trocas e atendimento.",
    ),
  component: FAQ,
});
function FAQ() {
  const questions = [
    [
      "Como realizar um pedido?",
      "Você pode explorar as coleções e guardar suas escolhas na sacola. O checkout está em preparação: nenhum pedido ou pagamento é concluído nesta etapa.",
    ],
    [
      "Quais são as formas de pagamento?",
      "Os meios de pagamento ainda não estão integrados. As opções disponíveis serão informadas antes do início das vendas. Não solicitamos dados de cartão.",
    ],
    [
      "Como funciona o envio?",
      "O cálculo de frete e os prazos de entrega estão em preparação. Não há envio de produtos nesta etapa demonstrativa.",
    ],
    [
      "Como acompanhar meu pedido?",
      "O acompanhamento estará disponível após a ativação dos pedidos e das entregas. Ainda não há pedidos comerciais neste site.",
    ],
    [
      "Como solicitar uma troca?",
      "Entre em contato com a marca para orientações. A política definitiva será publicada antes do início das vendas e respeitará os direitos do consumidor.",
    ],
    [
      "Como solicitar uma devolução?",
      "Nas compras pela internet, aplica-se o direito de arrependimento no prazo legal de 7 dias a partir do recebimento. Consulte a política de trocas e devoluções e solicite atendimento.",
    ],
    [
      "Como entrar em contato?",
      "Envie sua mensagem pela página de atendimento. Os canais diretos serão exibidos quando cadastrados pela marca.",
    ],
  ];
  return (
    <>
      <PageHeading
        eyebrow="CADA DETALHE, COM CLAREZA"
        title="Como podemos ajudar?"
        text="Respostas para acompanhar suas escolhas com tranquilidade."
      />
      <div className="page-content" style={{ maxWidth: 800 }}>
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <p style={{ marginTop: 30 }}>
          Não encontrou sua resposta?{" "}
          <Link className="text-link" to="/atendimento">
            Fale com a gente
          </Link>
        </p>
      </div>
    </>
  );
}
