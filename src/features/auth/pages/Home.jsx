import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "../auth.form.scss";

const Home = () => {
  const { user, handleLogout, loading } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error(err.message);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>Hello, {user?.username}</h1>
        <p className="subtitle">{user?.email}</p>

        <button
          className="button primary-button"
          onClick={onLogout}
          disabled={loading}
        >
          {loading ? "Logging out..." : "Logout"}
        </button>
      </div>
    </main>
  );
};

export default Home;