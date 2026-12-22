import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { notifyOwner } from "@lovable.dev/email-js";
export const sendContact = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      name: z.string().trim().min(1).max(100),
      email: z.string().trim().email().max(255),
      subject: z.string().trim().min(1).max(100),
      message: z.string().trim().min(1).max(5000),
      trap: z.string().max(200),
    }),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { trap, ...values } = data;
    const { error } = await supabaseAdmin.from("contact_submissions").insert({ id, ...values });
    if (error) throw new Error("Não foi possível enviar. Tente novamente.");
    if (!trap) {
      const result = await notifyOwner(
        {
          subject: "Nova mensagem — LUMIÈRE CASA",
          text: `Nome: ${data.name}\nE-mail: ${data.email}\nAssunto: ${data.subject}\n\n${data.message}`,
          replyTo: data.email,
        },
        { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
      );
      console.log("owner notification", JSON.stringify(result));
    }
    return { ok: true };
  });
export const subscribe = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: z.string().trim().email().max(255),
      consent: z.literal(true),
      trap: z.string().max(200),
    }),
  )
  .handler(async ({ data }) => {
    if (data.trap) return { ok: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("newsletter_subscribers")
      .upsert({ email: data.email.toLowerCase(), consent: true }, { onConflict: "email" });
    if (error) throw new Error("Não foi possível cadastrar. Tente novamente.");
    return { ok: true };
  });
