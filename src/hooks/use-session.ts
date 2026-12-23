import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export type SessionInfo = { ready: boolean; userId: string | null; email: string | null };

/** Client-only view of the signed-in user, for showing or hiding controls. */
export function useSession(): SessionInfo {
  const [info, setInfo] = useState<SessionInfo>({ ready: false, userId: null, email: null });

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setInfo({
          ready: true,
          userId: data.session?.user.id ?? null,
          email: data.session?.user.email ?? null,
        });
      }
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setInfo({
        ready: true,
        userId: session?.user.id ?? null,
        email: session?.user.email ?? null,
      });
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return info;
}
