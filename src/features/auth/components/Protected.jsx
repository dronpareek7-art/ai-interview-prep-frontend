import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Protected = ({ children }) => {
  const { user, loading } = useAuth();

  // Refresh pe getMe chal raha hota hai, tab tak login pe mat bhejo
  if (loading) {
    return (
      <main className="auth-page">
        <p style={{ color: "#8b93ad" }}>Loading...</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default Protected;