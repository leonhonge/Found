import { getPortalAccess, type PortalRole } from "@/lib/auth/authorization";
import { type Href, useRouter } from "expo-router";
import { useEffect, useState } from "react";

export function usePortalAccess(role: PortalRole) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void getPortalAccess(role)
      .then((result) => {
        if (!active) return;
        if (result === "allowed") {
          setAllowed(true);
          return;
        }

        if (result === "signed-out") {
          router.replace({ pathname: "/sign-in", params: { role } } as Href);
          return;
        }

        router.replace({ pathname: "/unauthorized", params: { reason: result } } as Href);
      })
      .catch((accessError: unknown) => {
        if (!active) return;
        let message = String(accessError);
        if (accessError instanceof Error) {
          message = accessError.message;
        } else if (typeof accessError === "object" && accessError !== null && "message" in accessError) {
          message = String((accessError as any).message);
        }
        setError(message);
      });

    return () => {
      active = false;
    };
  }, [role, router]);

  return { allowed, error };
}
