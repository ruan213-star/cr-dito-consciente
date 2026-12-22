import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { catalogOptions, photos, meta } from "@/lib/store-data";
import { ProductGrid } from "@/components/store/shared";
import { Benefits, Newsletter } from "@/components/store/layout";
export const Route = createFileRoute("/")({
  head: () =>
    meta(
      "Seu lar, seu melhor lugar",
      "Peças de cama, banho e decoração para transformar seu lar em um espaço de conforto, beleza e acolhimento.",
      photos["bedroom"],
    ),
  component: Home,
});
function Home() {
  const { data } = useSuspenseQuery(catalogOptions);
  const s = data.settings;
  return (
    <>
      <section className="hero">
        <img
          src={s.hero_image || photos["bedroom"]}
          alt="Quarto acolhedor com cama em tons naturais e luz da manhã"
          fetchPriority="high"
        />
        <div className="hero-content">
          <p className="eyebrow">O PRAZER DE CUIDAR DOS PEQUENOS DETALHES</p>
          <h1>{s.hero_title || "Seu lar, seu melhor lugar."}</h1>
          <p>
            {s.hero_subtitle ||
              "Detalhes que transformam ambientes em espaços de conforto, beleza e acolhimento."}
          </p>
          <Link className="button button-light" to="/colecoes">
            Descobrir coleção <ArrowRight size={17} strokeWidth={1.3} />
          </Link>
        </div>
        <div className="hero-pages">
          <span>01</span>
          <i />
          <span>ESSÊNCIA LUMIÈRE</span>
        </div>
        <span className="hero-footnote">FEITO PARA SENTIR-SE EM CASA</span>
      </section>
      <section className="intro">
        <p className="eyebrow">BEM-VINDA À LUMIÈRE CASA</p>
        <h2>
          Mais do que decorar,
          <br />
          sentir-se em casa.
        </h2>
        <p>
          Acreditamos que os pequenos detalhes fazem toda a diferença. Por isso, reunimos peças
          pensadas para trazer beleza, conforto e personalidade aos espaços que fazem parte da sua
          história.
        </p>
      </section>
      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ENCONTRE SEU PRÓXIMO DETALHE FAVORITO</p>
            <h2>Um cuidado para cada espaço.</h2>
          </div>
        </div>
        <div className="category-grid">
          {["cama", "banho", "casa", "decoracao"].map((slug) => {
            const c = data.categories.find((c) => c.slug === slug);
            if (!c) return null;
            return (
              <Link className="category-card" key={slug} to="/categoria/$slug" params={{ slug }}>
                <img src={c.image || photos[slug]} alt={`Coleção ${c.name}`} loading="lazy" />
                <div className="category-label">
                  <span>{c.name}</span>
                  <ArrowRight size={24} strokeWidth={1} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="section featured">
        <div className="section-heading">
          <div>
            <p className="eyebrow">NOSSA CURADORIA</p>
            <h2>Escolhas para transformar seu espaço.</h2>
          </div>
          <Link className="text-link" to="/colecoes">
            Ver toda a coleção <ArrowRight size={16} />
          </Link>
        </div>
        <ProductGrid products={data.products.slice(0, 4)} />
      </section>
      <section className="editorial">
        <img
          src={photos["bedroom"]}
          alt="Camadas de tecidos naturais em um ambiente tranquilo"
          loading="lazy"
        />
        <div className="editorial-copy">
          <p className="eyebrow">VIVER BEM COMEÇA EM CASA</p>
          <h2>
            O conforto mora
            <br />
            nos detalhes.
          </h2>
          <p>
            Um tecido que acolhe. Uma textura que encanta. Um cantinho que é só seu. São os pequenos
            gestos que transformam uma casa em lar.
          </p>
          <Link className="text-link" to="/nossa-historia">
            Conheça nossa essência <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <Benefits />
      <Newsletter />
    </>
  );
}
