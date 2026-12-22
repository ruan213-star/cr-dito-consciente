import { createFileRoute } from "@tanstack/react-router";
import { meta } from "@/lib/store-data";
import { AdminGate } from "@/components/store/admin";
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      ...meta("Administração", "Acesso restrito à administração da LUMIÈRE CASA.").meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminGate,
});
