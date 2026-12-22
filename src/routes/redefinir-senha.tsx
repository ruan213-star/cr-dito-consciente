import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { meta } from "@/lib/store-data";
import { toast } from "sonner";
export const Route = createFileRoute("/redefinir-senha")({
  head: () => ({
    meta: [
      ...meta("Redefinir senha", "Recupere seu acesso à LUMIÈRE CASA.").meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Reset,
});
function Reset() {
  const [allowed, setAllowed] = useState(false),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get("type") === "recovery") setAllowed(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setAllowed(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Redefinir sua senha</h1>
        {done ? (
          <p>Senha alterada. Você já pode entrar com sua nova senha.</p>
        ) : allowed ? (
          <form
            className="auth-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const password = String(f.get("password"));
              if (password !== String(f.get("confirm"))) {
                toast.error("As senhas precisam ser iguais.");
                return;
              }
              setBusy(true);
              const { error } = await supabase.auth.updateUser({ password });
              setBusy(false);
              if (error)
                toast.error("Não foi possível alterar. Solicite um novo link de recuperação.");
              else {
                setDone(true);
                toast.success("Senha alterada.");
              }
            }}
          >
            <label>
              Nova senha
              <input
                type="password"
                name="password"
                minLength={8}
                required
                autoComplete="new-password"
              />
            </label>
            <label>
              Confirmar nova senha
              <input
                type="password"
                name="confirm"
                minLength={8}
                required
                autoComplete="new-password"
              />
            </label>
            <button className="button" disabled={busy}>
              Salvar nova senha
            </button>
          </form>
        ) : (
          <p>
            Abra o link recebido por e-mail para redefinir sua senha. Se ele expirou, solicite outro
            na tela de acesso.
          </p>
        )}
        <div className="auth-links" style={{ marginTop: 25 }}>
          <Link to="/admin">Voltar ao acesso</Link>
        </div>
      </div>
    </div>
  );
}
