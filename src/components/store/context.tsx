import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { addItem, type CartItem } from "@/lib/cart";
import type { Product } from "@/lib/store-data";
import { toast } from "sonner";
import { z } from "zod";
const cartSchema = z.array(
  z.object({ id: z.string(), variation: z.string(), quantity: z.number().int().positive() }),
);
type StoreState = {
  cart: CartItem[];
  favorites: string[];
  ready: boolean;
  busy: boolean;
  add: (p: Product, v: string, q?: number) => Promise<void>;
  setQuantity: (i: CartItem, q: number) => Promise<void>;
  toggle: (id: string) => Promise<void>;
};
const Context = createContext<StoreState | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]),
    [favorites, setFavorites] = useState<string[]>([]),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [userId, setUserId] = useState("");
  useEffect(() => {
    let alive = true;
    const load = async () => {
      setReady(false);
      const { data } = await supabase.auth.getSession();
      const session = data.session ?? (await supabase.auth.signInAnonymously()).data.session;
      if (!session) {
        toast.error("Não foi possível conectar sua sacola. Recarregue a página.");
        return;
      }
      const result = await supabase
        .from("shopping_states")
        .select("*")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (!alive) return;
      if (result.error) {
        toast.error("Não foi possível carregar sua sacola.");
        return;
      }
      setUserId(session.user.id);
      const parsed = cartSchema.safeParse(result.data?.cart ?? []);
      setCart(parsed.success ? parsed.data : []);
      setFavorites(result.data?.favorites ?? []);
      setReady(true);
    };
    void load();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) void Promise.resolve().then(load);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);
  const persist = async (nextCart: CartItem[], nextFavorites: string[]) => {
    if (!ready || busy) {
      toast.info("Aguarde a conexão da sua sacola.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase
        .from("shopping_states")
        .upsert({
          user_id: userId,
          cart: nextCart,
          favorites: nextFavorites,
          updated_at: new Date().toISOString(),
        });
      if (error) throw error;
      setCart(nextCart);
      setFavorites(nextFavorites);
    } catch {
      toast.error("Não foi possível salvar suas escolhas. Tente novamente.");
      throw new Error("Falha ao salvar");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Context.Provider
      value={{
        cart,
        favorites,
        ready,
        busy,
        add: async (p, v, q = 1) => {
          const next = addItem(cart, p.id, v, q, p.stock);
          if (next === cart) {
            toast.info("Quantidade máxima disponível atingida.");
            return;
          }
          await persist(next, favorites);
          toast.success("Adicionado à sua sacola");
        },
        setQuantity: async (i, q) => {
          await persist(
            q <= 0
              ? cart.filter((x) => x !== i)
              : cart.map((x) => (x === i ? { ...x, quantity: q } : x)),
            favorites,
          );
        },
        toggle: async (id) => {
          await persist(
            cart,
            favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id],
          );
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const state = useContext(Context);
  if (!state) throw new Error("StoreProvider ausente");
  return state;
}
