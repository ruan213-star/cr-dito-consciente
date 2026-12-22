import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import bedroom from "@/assets/bedroom.asset.json";
import cama from "@/assets/cama.asset.json";
import banho from "@/assets/banho.asset.json";
import casa from "@/assets/casa.asset.json";
import decoracao from "@/assets/decoracao.asset.json";
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export const photos: Record<string, string> = {
  bedroom: bedroom.url,
  cama: cama.url,
  banho: banho.url,
  casa: casa.url,
  decoracao: decoracao.url,
};
export const imageOf = (p: Product) => p.images[0] || photos[p.category_slug] || bedroom.url;
export const money = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
export type Settings = {
  hero_title?: string;
  hero_subtitle?: string;
  hero_image?: string;
  story?: string;
  email?: string;
  whatsapp?: string;
  hours?: string;
  legal_name?: string;
  cnpj?: string;
  address?: string;
  instagram?: string;
  pinterest?: string;
  policies?: Record<string, string>;
};
export const catalogOptions = queryOptions({
  queryKey: ["catalog"],
  staleTime: 60_000,
  queryFn: async () => {
    const [p, c, s] = await Promise.all([
      supabase.from("products").select("*").eq("active", true).order("created_at").order("id"),
      supabase.from("categories").select("*").order("slug"),
      supabase.from("store_settings").select("data").eq("id", "main").single(),
    ]);
    if (p.error || c.error || s.error)
      throw new Error("Não foi possível carregar a loja. Tente novamente.");
    return { products: p.data, categories: c.data, settings: s.data.data as Settings };
  },
});
export function meta(title: string, description: string, image?: string) {
  return {
    meta: [
      { title: `${title} | LUMIÈRE CASA` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | LUMIÈRE CASA` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
    ],
  };
}
export const policies: Record<string, { title: string; text: string }> = {
  privacidade: {
    title: "Política de privacidade",
    text: "Respeitamos sua privacidade. Os dados enviados em formulários são utilizados para responder solicitações e, com seu consentimento, enviar novidades. A sacola e os favoritos são associados a uma identificação de sessão para manter suas escolhas. Não solicitamos dados de cartão nesta loja. Você pode solicitar acesso, correção ou exclusão de seus dados pelo atendimento. A versão definitiva deverá identificar o responsável pelo tratamento, os prazos de retenção e os canais para exercício dos direitos previstos na LGPD.",
  },
};
export const legalPages: Record<string, { title: string; text: string }> = {
  privacidade: policies["privacidade"]!,
  termos: {
    title: "Termos de uso",
    text: "Esta loja apresenta uma coleção demonstrativa. O checkout está em preparação e nenhum pagamento ou pedido comercial é concluído neste momento. Fotografias, preços e descrições demonstrativos serão revisados antes do início das vendas. As informações comerciais e os termos definitivos precisam ser preenchidos pela marca. Ao navegar, utilize o site de forma lícita e respeite os direitos sobre textos e imagens.",
  },
  trocas: {
    title: "Política de trocas e devoluções",
    text: "Nas compras realizadas pela internet, o consumidor tem direito de arrependimento no prazo de 7 dias a partir do recebimento, nos termos do Código de Defesa do Consumidor. Solicitações poderão ser feitas pelo atendimento da marca. As condições operacionais, o endereço para devolução e o procedimento de coleta serão informados antes do início das vendas, sem restringir os direitos legais do consumidor. Nenhuma compra é concluída nesta versão da loja.",
  },
  entrega: {
    title: "Política de entrega e envio",
    text: "As modalidades, os custos e os prazos de entrega ainda não estão configurados. Não há promessa de frete gratuito ou de prazo de envio. Antes de uma compra, o valor do frete e o prazo deverão ser apresentados para o CEP informado. O checkout está em preparação; nenhum pedido é enviado nesta versão.",
  },
  reembolso: {
    title: "Política de reembolso",
    text: "Os procedimentos de reembolso serão definidos com a ativação dos pagamentos, respeitando o Código de Defesa do Consumidor e os direitos de arrependimento e restituição aplicáveis. O atendimento deverá orientar sobre o andamento da solicitação e o meio de restituição. Como pagamentos não estão integrados, não há cobrança ou reembolso realizado neste site.",
  },
};
