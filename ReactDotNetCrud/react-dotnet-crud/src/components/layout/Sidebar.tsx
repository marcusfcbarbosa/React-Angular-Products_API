
import { Link } from 'react-router';

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>React CRUD</h2>
      </div>

      <nav className="sidebar-nav">
        <Link to="/dashboard" className="sidebar-link">
          Dashboard
        </Link>

        <Link to="/products" className="sidebar-link">
          Products
        </Link>
      </nav>
    </aside>
  );
}
