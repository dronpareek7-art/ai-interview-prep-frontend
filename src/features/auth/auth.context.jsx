import { useEffect, useState } from "react";
import { getMe } from "./services/auth.api";

import { AuthContext } from "./context.js";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      try {
        const data = await getMe();
        if (active) setUser(data.user);
      } catch {
        if (active) setUser(null); // 401 = logged out, normal hai
      } finally {
        if (active) setLoading(false);
      }
    };
    checkAuth();
    return () => { active = false };
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

