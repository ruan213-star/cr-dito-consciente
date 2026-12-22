import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { catalogOptions, meta } from "@/lib/store-data";
import { sendContact } from "@/lib/contact.functions";
import { PageHeading } from "@/components/store/shared";
import { toast } from "sonner";
export const Route = createFileRoute("/atendimento")({
  head: () => meta("Atendimento", "Uma conversa com cuidado. Fale com a LUMIÈRE CASA."),
  component: Contact,
});
function Contact() {
  const { data } = useSuspenseQuery(catalogOptions);
  const s = data.settings;
  const form = useRef<HTMLFormElement>(null);
  const send = useServerFn(sendContact);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: () => {
      toast.success("Recebemos sua mensagem. Obrigada por entrar em contato!");
      form.current?.reset();
    },
    onError: () => toast.error("Não foi possível enviar. Tente novamente."),
  });
  return (
    <>
      <PageHeading
        eyebrow="ESTAMOS AQUI PARA OUVIR VOCÊ"
        title="Vamos conversar?"
        text="Dúvidas, ideias ou um pequeno detalhe. Sua mensagem é bem-vinda."
      />
      <div className="page-content contact-layout">
        <div>
          <h2>Atendimento com cuidado.</h2>
          <p>Use o formulário para falar com a LUMIÈRE CASA.</p>
          {s.email && (
            <p>
              <strong>E-mail</strong>
              <br />
              <a href={`mailto:${s.email}`}>{s.email}</a>
            </p>
          )}
          {s.whatsapp && (
            <p>
              <strong>WhatsApp</strong>
              <br />
              <a
                href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
              >
                Conversar pelo WhatsApp
              </a>
            </p>
          )}
          {s.hours && (
            <p>
              <strong>Horário de atendimento</strong>
              <br />
              {s.hours}
            </p>
          )}
          <p>O checkout está em preparação. Não realizamos cobranças por este site.</p>
        </div>
        <form
          ref={form}
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            mutation.mutate({
              data: {
                name: String(f.get("name")),
                email: String(f.get("email")),
                subject: String(f.get("subject")),
                message: String(f.get("message")),
                trap: String(f.get("trap") ?? ""),
              },
            });
          }}
        >
          <label>
            Seu nome
            <input name="name" required maxLength={100} autoComplete="name" />
          </label>
          <label>
            Seu e-mail
            <input name="email" type="email" required maxLength={255} autoComplete="email" />
          </label>
          <label className="wide">
            Assunto
            <input name="subject" required maxLength={100} />
          </label>
          <label className="wide">
            Sua mensagem
            <textarea name="message" required maxLength={5000} />
          </label>
          <input
            name="trap"
            className="honeypot"
            tabIndex={-1}
            aria-hidden="true"
            autoComplete="off"
          />
          <label className="consent wide">
            <span>
              <input type="checkbox" required /> Li a política de privacidade e autorizo o uso
              destes dados para responder à minha solicitação.
            </span>
          </label>
          <div className="wide">
            <button className="button" disabled={mutation.isPending}>
              {mutation.isPending ? "Enviando…" : "Enviar mensagem"}
              <ArrowRight size={17} />
            </button>
            {mutation.isSuccess && (
              <p role="status" className="fine-print" style={{ marginTop: 15 }}>
                Sua mensagem foi recebida.
              </p>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
