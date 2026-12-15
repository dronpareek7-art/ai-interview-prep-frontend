import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Brand from "../../Brand";
import "../auth.form.scss";

const Protected = ({ children }) => {
  const { user, loading } = useAuth();

  // Refresh pe getMe chal raha hota hai, tab tak login pe mat bhejo
  if (loading) {
    return (
      <main className="boot" role="status" aria-label="Loading">
        <Brand />
        <div className="ring" />
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default Protected;
