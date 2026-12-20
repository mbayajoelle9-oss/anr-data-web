import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../api/client";

const OrgContext = createContext(null);

export function OrgProvider({ children }) {
  const [org, setOrg] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/organisation");
      setOrg(data.data);
    } catch {
      /* silencieux : valeurs par défaut si indisponible */
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <OrgContext.Provider value={{ org, refresh }}>{children}</OrgContext.Provider>;
}

export function useOrg() {
  return useContext(OrgContext) || { org: null, refresh: () => {} };
}
