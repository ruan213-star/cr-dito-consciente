import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { catalogOptions, meta, imageOf, money } from "@/lib/store-data";
import { cartTotal } from "@/lib/cart";
import { useStore } from "@/components/store/context";
import { Empty, PageHeading } from "@/components/store/shared";
export const Route = createFileRoute("/sacola")({
  head: () => meta("Sua sacola", "Seus pequenos detalhes favoritos, reunidos em um só lugar."),
  component: Bag,
});
function Bag() {
  const store = useStore();
  const { data } = useSuspenseQuery(catalogOptions);
  const total = cartTotal(store.cart, data.products);
  const unavailable = store.cart.some((i) => {
    const p = data.products.find((p) => p.id === i.id);
    return (
      !p ||
      store.cart.filter((x) => x.id === i.id).reduce((n, x) => n + x.quantity, 0) > p.stock ||
      (!p.variations.includes(i.variation) && i.variation !== "Única")
    );
  });
  return (
    <>
      <PageHeading eyebrow="ESCOLHAS QUE ACOLHEM" title="Sua sacola" />
      <div className="page-content">
        {!store.ready ? (
          <p role="status" style={{ textAlign: "center", padding: 50 }}>
            Conectando sua sacola…
          </p>
        ) : !store.cart.length ? (
          <Empty
            title="Sua sacola espera por novos detalhes."
            text="Explore nossa curadoria e encontre algo para chamar de seu."
          />
        ) : (
          <div className="bag-layout">
            <div>
              {store.cart.map((i) => {
                const p = data.products.find((p) => p.id === i.id);
                return (
                  <article className="bag-item" key={i.id + i.variation}>
                    {p ? <img src={imageOf(p)} alt={p.name} /> : <div />}
                    <div>
                      <h3>
                        {p ? (
                          <Link to="/produto/$slug" params={{ slug: p.slug }}>
                            {p.name}
                          </Link>
                        ) : (
                          "Produto indisponível"
                        )}
                      </h3>
                      <p>{i.variation}</p>
                      <div className="quantity">
                        <button
                          aria-label={`Diminuir ${p?.name ?? "produto"}`}
                          disabled={store.busy}
                          onClick={() => void store.setQuantity(i, i.quantity - 1).catch(() => {})}
                        >
                          −
                        </button>
                        <span>{i.quantity}</span>
                        <button
                          aria-label={`Aumentar ${p?.name ?? "produto"}`}
                          disabled={
                            store.busy ||
                            !p ||
                            store.cart
                              .filter((x) => x.id === i.id)
                              .reduce((n, x) => n + x.quantity, 0) >= p.stock
                          }
                          onClick={() => void store.setQuantity(i, i.quantity + 1).catch(() => {})}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="remove"
                        disabled={store.busy}
                        onClick={() => void store.setQuantity(i, 0).catch(() => {})}
                      >
                        Remover
                      </button>
                    </div>
                    <span>{money((p?.price_cents ?? 0) * i.quantity)}</span>
                  </article>
                );
              })}
              <Link className="text-link" style={{ marginTop: 25 }} to="/colecoes">
                Continuar descobrindo <ArrowRight size={17} />
              </Link>
            </div>
            <aside className="order-summary">
              <h2>Resumo da sacola</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{money(total)}</strong>
              </div>
              <div className="summary-row">
                <span>Entrega</span>
                <span>A calcular</span>
              </div>
              {unavailable && (
                <p className="fine-print">
                  Há itens indisponíveis ou acima do estoque. Ajuste sua sacola para continuar.
                </p>
              )}
              {unavailable ? (
                <button className="button" disabled>
                  Revisar sacola
                </button>
              ) : (
                <Link className="button" to="/checkout">
                  Prosseguir para checkout <ArrowRight size={17} />
                </Link>
              )}
              <p className="fine-print">
                <LockKeyhole size={13} style={{ display: "inline", marginRight: 5 }} />
                Checkout em preparação. Nenhum pagamento será solicitado.
              </p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
