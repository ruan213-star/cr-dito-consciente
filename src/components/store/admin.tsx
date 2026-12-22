import { useState, useEffect, Suspense } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, queryOptions, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  catalogOptions,
  money,
  legalPages,
  type Product,
  type Settings,
  type Category,
} from "@/lib/store-data";
import { Choice } from "./shared";
import { toast } from "sonner";
import { z } from "zod";
const productSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category_slug: z.string().min(1),
  price_cents: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  description: z.string().max(10000),
  details: z.string().max(10000),
  care: z.string().max(10000),
  images: z.array(z.url().refine((v) => v.startsWith("https://"))).max(12),
  variations: z.array(z.string().min(1).max(100)).max(30),
  is_demo: z.boolean(),
  active: z.boolean(),
});
const adminOptions = (userId: string) =>
  queryOptions({
    queryKey: ["admin-data", userId],
    queryFn: async () => {
      const [p, c, s] = await Promise.all([
        supabase.from("products").select("*").order("created_at", { ascending: false }).order("id"),
        supabase.from("categories").select("*").order("slug"),
        supabase.from("store_settings").select("data").eq("id", "main").single(),
      ]);
      if (p.error || c.error || s.error) throw new Error("Não foi possível carregar o painel.");
      return { products: p.data, categories: c.data, settings: s.data.data as Settings };
    },
  });
export function AdminGate() {
  const [state, setState] = useState<"loading" | "login" | "denied" | "admin">("loading"),
    [userId, setUserId] = useState(""),
    [mode, setMode] = useState<"login" | "register" | "forgot">("login"),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    const check = async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user || user.is_anonymous) {
        if (alive) setState("login");
        return;
      }
      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin");
      if (alive) {
        setUserId(user.id);
        setState(!error && roles?.length ? "admin" : "denied");
      }
    };
    void check();
    const { data } = supabase.auth.onAuthStateChange(() => void Promise.resolve().then(check));
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  if (state === "admin")
    return (
      <Suspense fallback={<div className="page-error">Carregando painel…</div>}>
        <AdminPanel userId={userId} />
      </Suspense>
    );
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="brand">
          <span>LUMIÈRE</span>
          <small>CASA</small>
        </Link>
        <h1>
          {state === "loading"
            ? "Verificando acesso…"
            : state === "denied"
              ? "Acesso aguardando autorização"
              : mode === "register"
                ? "Criar conta de acesso"
                : mode === "forgot"
                  ? "Recuperar acesso"
                  : "Área administrativa"}
        </h1>
        {state === "denied" ? (
          <>
            <p>
              Sua conta foi autenticada, mas ainda não tem permissão de administrador. Solicite ao
              responsável pelo projeto a liberação do seu e-mail. Nenhum dado privado está
              disponível para esta conta.
            </p>
            <button
              className="button"
              style={{ width: "100%", marginTop: 25 }}
              onClick={() => void supabase.auth.signOut()}
            >
              Sair
            </button>
          </>
        ) : (
          state !== "loading" && (
            <>
              <p>Acesso exclusivo para administradores autorizados.</p>
              <form
                className="auth-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  const f = new FormData(e.currentTarget);
                  const email = String(f.get("email")),
                    password = String(f.get("password"));
                  try {
                    if (mode === "forgot") {
                      const { error } = await supabase.auth.resetPasswordForEmail(email, {
                        redirectTo: window.location.origin + "/redefinir-senha",
                      });
                      if (error) throw error;
                      toast.success("Se o e-mail estiver cadastrado, você receberá as instruções.");
                    } else if (mode === "register") {
                      const { error } = await supabase.auth.signUp({
                        email,
                        password,
                        options: { emailRedirectTo: window.location.origin + "/admin" },
                      });
                      if (error) throw error;
                      toast.success(
                        "Confirme seu e-mail para acessar. A autorização de administrador é separada.",
                      );
                      setMode("login");
                    } else {
                      const { error } = await supabase.auth.signInWithPassword({ email, password });
                      if (error) throw error;
                    }
                  } catch {
                    toast.error(
                      mode === "login"
                        ? "Não foi possível entrar. Verifique seu e-mail, senha e confirmação."
                        : "Não foi possível concluir. Tente novamente.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label>
                  E-mail
                  <input name="email" type="email" required maxLength={255} autoComplete="email" />
                </label>
                {mode !== "forgot" && (
                  <label>
                    Senha
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete={mode === "register" ? "new-password" : "current-password"}
                    />
                  </label>
                )}
                <button className="button" disabled={busy}>
                  {busy
                    ? "Aguarde…"
                    : mode === "register"
                      ? "Criar conta"
                      : mode === "forgot"
                        ? "Enviar instruções"
                        : "Entrar"}
                </button>
              </form>
              <div className="auth-links">
                <button onClick={() => setMode(mode === "login" ? "forgot" : "login")}>
                  {mode === "login" ? "Esqueci minha senha" : "Voltar para entrar"}
                </button>
                {mode === "login" && (
                  <button onClick={() => setMode("register")}>
                    Criar conta para solicitar acesso
                  </button>
                )}
              </div>
            </>
          )
        )}
        <div className="auth-links" style={{ marginTop: 25 }}>
          <Link to="/">Voltar à loja</Link>
        </div>
      </div>
    </div>
  );
}
function AdminPanel({ userId }: { userId: string }) {
  const client = useQueryClient();
  const { data } = useSuspenseQuery(adminOptions(userId));
  const [tab, setTab] = useState("produtos"),
    [editing, setEditing] = useState<Product | null | undefined>(undefined),
    [categoryEdit, setCategoryEdit] = useState<Category | null | undefined>(undefined),
    [category, setCategory] = useState("cama");
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["admin-data"] }),
      client.invalidateQueries({ queryKey: catalogOptions.queryKey }),
    ]);
  };
  const save = useMutation({
    mutationFn: async (values: z.infer<typeof productSchema>) => {
      const result = editing
        ? await supabase.from("products").update(values).eq("id", editing.id)
        : await supabase.from("products").insert(values);
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      await refresh();
      setEditing(undefined);
      toast.success("Produto salvo.");
    },
    onError: () => toast.error("Não foi possível salvar o produto."),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("Não foi possível excluir."),
  });
  const saveCategory = useMutation({
    mutationFn: async (values: {
      slug: string;
      name: string;
      description: string;
      image: string;
    }) => {
      if (
        !/^[a-z0-9-]+$/.test(values.slug) ||
        !values.name.trim() ||
        (values.image && !/^https:\/\//.test(values.image))
      )
        throw new Error("Dados inválidos");
      const result = categoryEdit
        ? await supabase
            .from("categories")
            .update({ name: values.name, description: values.description, image: values.image })
            .eq("slug", categoryEdit.slug)
        : await supabase.from("categories").insert(values);
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      await refresh();
      setCategoryEdit(undefined);
      toast.success("Categoria salva.");
    },
    onError: () => toast.error("Não foi possível salvar. Verifique o identificador e a imagem."),
  });
  const settingsSave = useMutation({
    mutationFn: async (values: Settings) => {
      const { error } = await supabase
        .from("store_settings")
        .upsert({
          id: "main",
          data: values as unknown as NonNullable<import("@/integrations/supabase/types").Json>,
        });
      if (error) throw error;
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Informações salvas.");
    },
    onError: () => toast.error("Não foi possível salvar."),
  });
  return (
    <div className="admin-page">
      <div className="admin-header">
        <Link className="brand" to="/">
          <span>LUMIÈRE</span>
          <small>CASA</small>
        </Link>
        <h1>Administração da loja</h1>
        <button className="button button-outline" onClick={() => void supabase.auth.signOut()}>
          Sair
        </button>
      </div>
      <nav className="admin-tabs">
        {[
          ["produtos", "Produtos"],
          ["categorias", "Categorias"],
          ["marca", "Marca e contato"],
          ["politicas", "Políticas"],
          ["mensagens", "Mensagens"],
          ["newsletter", "Newsletter"],
          ["pedidos", "Pedidos"],
        ].map(([id, label]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id!)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="notice">
        Os produtos marcados como demonstração têm preços, imagens e informações ilustrativos.
        Revise os dados antes de iniciar vendas. O checkout permanece sem pagamentos.
      </div>
      {tab === "produtos" && (
        <>
          {editing === undefined ? (
            <>
              <div className="admin-toolbar">
                <h2>Catálogo</h2>
                <button
                  className="button"
                  onClick={() => {
                    setCategory(data.categories[0]?.slug ?? "cama");
                    setEditing(null);
                  }}
                >
                  Cadastrar produto
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Categoria</th>
                      <th>Preço</th>
                      <th>Estoque</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          {p.name}
                          {p.is_demo && <p className="fine-print">Demonstração</p>}
                        </td>
                        <td>{p.category_slug}</td>
                        <td>{money(p.price_cents)}</td>
                        <td>{p.stock}</td>
                        <td>{p.active ? "Publicado" : "Oculto"}</td>
                        <td>
                          <button
                            onClick={() => {
                              setCategory(p.category_slug);
                              setEditing(p);
                            }}
                          >
                            Editar
                          </button>
                          <button
                            disabled={remove.isPending}
                            onClick={() => {
                              if (window.confirm(`Excluir ${p.name}?`)) remove.mutate(p.id);
                            }}
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <h2>{editing ? "Editar produto" : "Novo produto"}</h2>
              <form
                key={editing?.id ?? "new"}
                className="admin-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const split = (key: string) =>
                    String(f.get(key) ?? "")
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean);
                  const parsed = productSchema.safeParse({
                    name: String(f.get("name")),
                    slug: String(f.get("slug")),
                    category_slug: category,
                    price_cents: Math.round(Number(f.get("price")) * 100),
                    stock: Number(f.get("stock")),
                    description: String(f.get("description")),
                    details: String(f.get("details")),
                    care: String(f.get("care")),
                    images: split("images"),
                    variations: split("variations"),
                    is_demo: f.get("demo") === "on",
                    active: f.get("active") === "on",
                  });
                  if (!parsed.success) {
                    toast.error(
                      "Revise os dados: identificador sem acentos, preço válido e imagens HTTPS.",
                    );
                    return;
                  }
                  save.mutate(parsed.data);
                }}
              >
                <label>
                  Nome
                  <input name="name" required maxLength={160} defaultValue={editing?.name} />
                </label>
                <label>
                  Identificador (ex.: manta-natural)
                  <input
                    name="slug"
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    required
                    defaultValue={editing?.slug}
                  />
                </label>
                <label>
                  Categoria
                  <Choice
                    label="Categoria do produto"
                    value={category}
                    onChange={setCategory}
                    options={data.categories.map((c) => ({ value: c.slug, label: c.name }))}
                  />
                </label>
                <label>
                  Preço em reais
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    defaultValue={editing ? editing.price_cents / 100 : 0}
                  />
                </label>
                <label>
                  Estoque total
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    required
                    defaultValue={editing?.stock ?? 0}
                  />
                </label>
                <label>
                  Variações (uma por linha)
                  <textarea name="variations" defaultValue={editing?.variations.join("\n")} />
                </label>
                <label className="wide">
                  Descrição
                  <textarea
                    name="description"
                    maxLength={10000}
                    defaultValue={editing?.description}
                  />
                </label>
                <label>
                  Medidas e detalhes
                  <textarea name="details" maxLength={10000} defaultValue={editing?.details} />
                </label>
                <label>
                  Composição e cuidados
                  <textarea name="care" maxLength={10000} defaultValue={editing?.care} />
                </label>
                <label className="wide">
                  Imagens: links públicos HTTPS (um por linha, até 12)
                  <textarea name="images" defaultValue={editing?.images.join("\n")} />
                </label>
                <label className="check-label">
                  <input type="checkbox" name="demo" defaultChecked={editing?.is_demo ?? true} />{" "}
                  Produto demonstrativo
                </label>
                <label className="check-label">
                  <input type="checkbox" name="active" defaultChecked={editing?.active ?? true} />{" "}
                  Visível na loja
                </label>
                <div className="wide">
                  <button className="button" disabled={save.isPending}>
                    {save.isPending ? "Salvando…" : "Salvar produto"}
                  </button>
                  <button
                    style={{ marginLeft: 20 }}
                    type="button"
                    onClick={() => setEditing(undefined)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </>
          )}
        </>
      )}
      {tab === "categorias" && (
        <>
          <div className="admin-toolbar">
            <h2>Categorias</h2>
            <button className="button" onClick={() => setCategoryEdit(null)}>
              Nova categoria
            </button>
          </div>
          {categoryEdit !== undefined && (
            <form
              className="admin-form"
              key={categoryEdit?.slug ?? "new"}
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                saveCategory.mutate({
                  slug: categoryEdit?.slug ?? String(f.get("slug")),
                  name: String(f.get("name")),
                  description: String(f.get("description")),
                  image: String(f.get("image")),
                });
              }}
            >
              <label>
                Nome
                <input name="name" required maxLength={80} defaultValue={categoryEdit?.name} />
              </label>
              <label>
                Identificador
                <input
                  name="slug"
                  required
                  pattern="[a-z0-9-]+"
                  readOnly={!!categoryEdit}
                  defaultValue={categoryEdit?.slug}
                />
              </label>
              <label>
                Descrição
                <textarea name="description" defaultValue={categoryEdit?.description} />
              </label>
              <label>
                Imagem pública HTTPS
                <input name="image" type="url" defaultValue={categoryEdit?.image} />
              </label>
              <div className="wide">
                <button className="button" disabled={saveCategory.isPending}>
                  Salvar categoria
                </button>
                <button type="button" onClick={() => setCategoryEdit(undefined)}>
                  Cancelar
                </button>
              </div>
            </form>
          )}
          {data.categories.map((c) => (
            <div className="admin-message" key={c.slug}>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <button className="text-link" onClick={() => setCategoryEdit(c)}>
                Editar
              </button>
              <button
                style={{ marginLeft: 20 }}
                onClick={async () => {
                  if (
                    !window.confirm(
                      `Excluir a categoria ${c.name}? Categorias com produtos não podem ser excluídas.`,
                    )
                  )
                    return;
                  const { error } = await supabase.from("categories").delete().eq("slug", c.slug);
                  if (error)
                    toast.error("Remova ou mova os produtos desta categoria antes de excluí-la.");
                  else await refresh();
                }}
              >
                Excluir
              </button>
            </div>
          ))}
        </>
      )}
      {tab === "marca" && (
        <>
          <h2>Marca e contato</h2>
          <form
            className="admin-form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const values: Settings = { ...data.settings };
              for (const [key, value] of f.entries())
                (values as Record<string, unknown>)[key] = String(value).trim();
              for (const key of ["hero_image", "instagram", "pinterest"] as const) {
                if (values[key] && !/^https:\/\//.test(values[key]!)) {
                  toast.error("Use links HTTPS para imagens e redes sociais.");
                  return;
                }
              }
              settingsSave.mutate(values);
            }}
          >
            {[
              ["hero_title", "Título do banner"],
              ["hero_subtitle", "Texto do banner"],
              ["hero_image", "Imagem do banner (HTTPS)"],
              ["email", "E-mail de atendimento"],
              ["whatsapp", "WhatsApp com país e DDD"],
              ["hours", "Horário de atendimento"],
              ["legal_name", "Razão social"],
              ["cnpj", "CNPJ"],
              ["address", "Endereço comercial"],
              ["instagram", "Instagram (HTTPS)"],
              ["pinterest", "Pinterest (HTTPS)"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  name={key}
                  type={key === "email" ? "email" : "text"}
                  maxLength={1000}
                  defaultValue={String((data.settings as Record<string, unknown>)[key!] ?? "")}
                />
              </label>
            ))}
            <label className="wide">
              Nossa história (deixe vazio para usar o texto institucional)
              <textarea name="story" maxLength={20000} defaultValue={data.settings.story} />
            </label>
            <div className="wide">
              <button className="button" disabled={settingsSave.isPending}>
                Salvar informações
              </button>
            </div>
          </form>
        </>
      )}
      {tab === "politicas" && (
        <>
          <h2>Políticas da loja</h2>
          <p className="fine-print" style={{ marginTop: 20 }}>
            Revise os textos com orientação jurídica. Deixe o campo vazio para usar a estrutura
            preparatória.
          </p>
          <form
            className="admin-form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const policies: Record<string, string> = {};
              for (const slug of Object.keys(legalPages))
                policies[slug] = String(f.get(slug) ?? "").trim();
              settingsSave.mutate({ ...data.settings, policies });
            }}
          >
            {Object.entries(legalPages).map(([slug, page]) => (
              <label className="wide" key={slug}>
                {page.title}
                <textarea
                  name={slug}
                  maxLength={30000}
                  defaultValue={data.settings.policies?.[slug] ?? ""}
                  placeholder={page.text}
                />
              </label>
            ))}
            <div className="wide">
              <button className="button" disabled={settingsSave.isPending}>
                Salvar políticas
              </button>
            </div>
          </form>
        </>
      )}
      {tab === "mensagens" && <Inbox kind="contact" userId={userId} />}
      {tab === "newsletter" && <Inbox kind="newsletter" userId={userId} />}
      {tab === "pedidos" && (
        <div className="empty">
          <h2>Pedidos em preparação</h2>
          <p>
            Os pedidos estarão disponíveis após a integração de checkout e pagamentos.
            <br />
            Nenhum pedido foi criado ou simulado.
          </p>
        </div>
      )}
    </div>
  );
}
function Inbox({ kind, userId }: { kind: "contact" | "newsletter"; userId: string }) {
  const [limit, setLimit] = useState(50);
  const client = useQueryClient();
  const options = queryOptions({
    queryKey: ["inbox", kind, userId, limit],
    queryFn: async () => {
      if (kind === "contact") {
        const result = await supabase
          .from("contact_submissions")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .limit(limit);
        if (result.error) throw result.error;
        return { messages: result.data, subscribers: [] };
      }
      const result = await supabase
        .from("newsletter_subscribers")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(limit);
      if (result.error) throw result.error;
      return { messages: [], subscribers: result.data };
    },
  });
  const { data } = useSuspenseQuery(options);
  return (
    <>
      <h2>{kind === "contact" ? "Mensagens recebidas" : "Inscrições na newsletter"}</h2>
      {data.messages.map((m) => (
        <article key={m.id} className="admin-message">
          <h3>{m.subject}</h3>
          <p>
            {m.name} · {m.email} · {new Date(m.created_at).toLocaleString("pt-BR")}
          </p>
          <p>{m.message}</p>
          <a className="text-link" href={`mailto:${m.email}`}>
            Responder por e-mail
          </a>
        </article>
      ))}
      {data.subscribers.map((s) => (
        <article className="admin-message" key={s.id}>
          <h3>{s.email}</h3>
          <p>Consentimento registrado · {new Date(s.created_at).toLocaleString("pt-BR")}</p>
          <button
            className="text-link"
            onClick={async () => {
              if (!window.confirm("Remover esta inscrição?")) return;
              const { error } = await supabase
                .from("newsletter_subscribers")
                .delete()
                .eq("id", s.id);
              if (error) toast.error("Não foi possível remover.");
              else await client.invalidateQueries({ queryKey: ["inbox"] });
            }}
          >
            Remover inscrição
          </button>
        </article>
      ))}
      {!data.messages.length && !data.subscribers.length && (
        <p style={{ marginTop: 30 }}>Nenhum registro recebido.</p>
      )}
      {data.messages.length + data.subscribers.length >= limit && (
        <button className="button button-outline" onClick={() => setLimit((n) => n + 50)}>
          Carregar mais
        </button>
      )}
    </>
  );
}
