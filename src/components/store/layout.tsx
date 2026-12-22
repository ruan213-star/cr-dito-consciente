import { Link, useLocation } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  ArrowRight,
  Instagram,
  LockKeyhole,
  Headphones,
  FileCheck,
  PackageCheck,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { catalogOptions } from "@/lib/store-data";
import { useStore } from "./context";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";
import { subscribe } from "@/lib/contact.functions";
import { toast } from "sonner";
export function Newsletter() {
  const send = useServerFn(subscribe);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: () => toast.success("Sua inscrição foi recebida. Obrigada por fazer parte!"),
    onError: () => toast.error("Não foi possível cadastrar. Tente novamente."),
  });
  return (
    <section className="newsletter">
      <div>
        <p className="eyebrow">CARTAS DA LUMIÈRE</p>
        <h2>
          Um pouco de inspiração
          <br />
          para o seu lar.
        </h2>
        <p>Novidades, inspirações e pequenos detalhes que fazem a diferença.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mutation.mutate({
            data: {
              email: String(f.get("email")),
              consent: true,
              trap: String(f.get("trap") ?? ""),
            },
          });
        }}
      >
        <div className="email-line">
          <input
            type="email"
            name="email"
            aria-label="Seu melhor e-mail"
            placeholder="Seu melhor e-mail"
            required
            maxLength={255}
          />
          <button aria-label="Inscrever na newsletter" disabled={mutation.isPending}>
            <ArrowRight size={24} />
          </button>
        </div>
        <input
          name="trap"
          tabIndex={-1}
          autoComplete="off"
          className="honeypot"
          aria-hidden="true"
        />
        <label className="consent">
          <input type="checkbox" required /> Aceito receber novidades e li a{" "}
          <Link to="/politicas/$slug" params={{ slug: "privacidade" }}>
            política de privacidade
          </Link>
          .
        </label>
      </form>
    </section>
  );
}
export function Benefits() {
  return (
    <div className="benefits">
      {[
        [LockKeyhole, "Compra segura", "Cuidado em cada etapa"],
        [Headphones, "Atendimento humanizado", "Uma conversa, não um protocolo"],
        [FileCheck, "Informações transparentes", "Cada detalhe, com clareza"],
        [PackageCheck, "Trocas e devoluções", "Conforme nossa política"],
      ].map(([Icon, title, text]) => {
        const I = Icon as typeof LockKeyhole;
        return (
          <div key={String(title)}>
            <I size={27} strokeWidth={1.2} />
            <div>
              <strong>{String(title)}</strong>
              <span>{String(text)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export function StoreLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const store = useStore();
  const { data } = useSuspenseQuery(catalogOptions);
  const s = data.settings;
  const [search, setSearch] = useState("");
  const nav = (
    <>
      <Link to="/">Início</Link>
      {["cama", "banho", "casa", "decoracao"].map((slug) => (
        <Link key={slug} to="/categoria/$slug" params={{ slug }}>
          {data.categories.find((c) => c.slug === slug)?.name ?? slug}
        </Link>
      ))}
      <Link to="/nossa-historia">Nossa história</Link>
    </>
  );
  if (location.pathname.startsWith("/admin") || location.pathname === "/redefinir-senha")
    return <>{children}</>;
  return (
    <>
      <div className="announcement">Uma casa bonita começa nos pequenos detalhes.</div>
      <header className="header">
        <div className="header-main">
          <div className="header-left">
            <Sheet>
              <SheetTrigger asChild>
                <button className="mobile-menu icon-button" aria-label="Abrir menu">
                  <Menu size={23} />
                </button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetTitle>LUMIÈRE CASA</SheetTitle>
                <SheetDescription>Encontre seu próximo detalhe favorito.</SheetDescription>
                <nav className="mobile-nav">
                  {["Início", "Cama", "Banho", "Casa", "Decoração", "Nossa história"].map(
                    (name, i) => (
                      <SheetClose asChild key={name}>
                        {i === 0 ? (
                          <Link to="/">{name}</Link>
                        ) : i === 5 ? (
                          <Link to="/nossa-historia">{name}</Link>
                        ) : (
                          <Link
                            to="/categoria/$slug"
                            params={{
                              slug: ["cama", "banho", "casa", "decoracao"][i - 1] ?? "cama",
                            }}
                          >
                            {name}
                          </Link>
                        )}
                      </SheetClose>
                    ),
                  )}
                </nav>
              </SheetContent>
            </Sheet>
            <span className="header-note">O prazer de viver bem.</span>
          </div>
          <Link to="/" className="brand" aria-label="LUMIÈRE CASA — início">
            <span>LUMIÈRE</span>
            <small>CASA</small>
          </Link>
          <div className="header-actions">
            <Sheet>
              <SheetTrigger asChild>
                <button className="icon-button" aria-label="Pesquisar produtos">
                  <Search size={21} strokeWidth={1.5} />
                </button>
              </SheetTrigger>
              <SheetContent side="top">
                <SheetTitle>O que procura para o seu lar?</SheetTitle>
                <SheetDescription>Encontre peças em nossa coleção.</SheetDescription>
                <form className="search-form" onSubmit={(e) => e.preventDefault()}>
                  <input
                    aria-label="Buscar produtos"
                    placeholder="Busque por cama, toalha, vaso…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </form>
                <div className="search-results">
                  {search.trim() ? (
                    data.products
                      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
                      .map((p) => (
                        <SheetClose asChild key={p.id}>
                          <Link to="/produto/$slug" params={{ slug: p.slug }}>
                            {p.name}
                            <ArrowRight size={16} />
                          </Link>
                        </SheetClose>
                      ))
                  ) : (
                    <p>Digite para descobrir a coleção.</p>
                  )}
                  {search.trim() &&
                    !data.products.some((p) =>
                      p.name.toLowerCase().includes(search.toLowerCase()),
                    ) && <p>Nenhum produto encontrado. Experimente outra palavra.</p>}
                </div>
              </SheetContent>
            </Sheet>
            <Link
              className="icon-button favorites-link"
              to="/favoritos"
              aria-label="Meus favoritos"
            >
              <Heart size={21} strokeWidth={1.5} />
            </Link>
            <Link className="icon-button bag-link" to="/sacola" aria-label="Minha sacola">
              <ShoppingBag size={21} strokeWidth={1.5} />
              <span>{store.cart.reduce((n, i) => n + i.quantity, 0)}</span>
            </Link>
          </div>
        </div>
        <nav className="desktop-nav" aria-label="Navegação principal">
          {nav}
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <span>LUMIÈRE</span>
              <small>CASA</small>
            </Link>
            <p>
              Transformando pequenos detalhes
              <br />
              em momentos especiais.
            </p>
            <div className="socials">
              {s.instagram && (
                <a href={s.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <Instagram size={19} />
                </a>
              )}
              {s.pinterest && (
                <a href={s.pinterest} target="_blank" rel="noreferrer">
                  Pinterest
                </a>
              )}
            </div>
          </div>
          <div>
            <h3>Explore</h3>
            <Link to="/nossa-historia">Nossa história</Link>
            <Link to="/colecoes">Nossas coleções</Link>
            <Link to="/atendimento">Fale com a gente</Link>
            <Link to="/perguntas-frequentes">Perguntas frequentes</Link>
          </div>
          <div>
            <h3>Com cuidado</h3>
            {[
              ["trocas", "Trocas e devoluções"],
              ["entrega", "Entrega e envio"],
              ["privacidade", "Privacidade"],
              ["termos", "Termos de uso"],
              ["reembolso", "Reembolso"],
            ].map(([slug, name]) => (
              <Link key={slug} to="/politicas/$slug" params={{ slug: slug! }}>
                {name}
              </Link>
            ))}
          </div>
          <div>
            <h3>Vamos conversar?</h3>
            {s.email ? (
              <a href={`mailto:${s.email}`}>{s.email}</a>
            ) : (
              <Link to="/atendimento">Envie uma mensagem</Link>
            )}
            {s.whatsapp && <a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`}>WhatsApp</a>}
            {s.hours && <p>{s.hours}</p>}
            <span className="footer-tagline">Uma casa. Infinitas possibilidades.</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} LUMIÈRE CASA. Todos os direitos reservados.</span>
          <span>
            {[s.legal_name, s.cnpj, s.address].filter(Boolean).join(" · ") ||
              "O prazer de cuidar dos pequenos detalhes."}
          </span>
        </div>
      </footer>
    </>
  );
}
