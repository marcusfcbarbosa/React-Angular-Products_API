
import { useAuth } from '../contexts/AuthContext';
import './DashboardPage.css';

export function DashboardPage() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="dashboard-content">
      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Authentication Status</h3>
          <p style={{ fontSize: '18px' }}>
            {isAuthenticated ? 'Authenticated' : 'Not authenticated'}
          </p>
        </div>

        <div className="dashboard-card">
          <h3>Total Products</h3>
          <p>0</p>
        </div>
      </div>

      <div className="dashboard-activity">
        <h3>Recent Activity</h3>
        <p>No recent activity yet.</p>
      </div>
    </section>
  );
}
