import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";

export function Header() {
  const navigate = useNavigate();

  const { logout } = useAuth();

  function handleLogout() {

    logout();
    navigate('/login', { replace: true });
    }


   return (
    <header className="dashboard-header">
      <div className="dashboard-header-title">
        <h1>Dashboard</h1>
        <p>Manage your application</p>
      </div>

      <div className="dashboard-header-user">
        <span>Administrator</span>

        <button
          type="button"
          onClick={handleLogout}
          className="logout-button"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
