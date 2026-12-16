import { useContext } from "react";
import { AuthContext } from "../context.js";
import { firebaseLogin, login, register, logout } from "../services/auth.api";

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  const { user, setUser, loading, setLoading } = context;

  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    try {
      const data = await login(email, password);
      setUser(data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async ({ username, email, password }) => {
    setLoading(true);
    try {
      const data = await register(username, email, password);
      setUser(data.user); // backend cookie set kar deta hai, to user logged in hai
      return data;
    } finally {
      setLoading(false);
    }
  };

  const handleFirebaseLogin = async (idToken) => {
    setLoading(true);
    try {
      const data = await firebaseLogin(idToken);
      setUser(data.user);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };
  return { user, loading, handleLogin, handleRegister, handleFirebaseLogin, handleLogout };
};
