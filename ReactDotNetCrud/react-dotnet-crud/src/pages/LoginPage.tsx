
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { login } from '../services/authService';
import { useAuth } from'../contexts/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
    
  //Custom hook to access the authentication context
  const { setAuthToken } = useAuth();

  //State , como se fosse signal do angular, para armazenar o email, senha, erro e loading
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: any) {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    try {
      setLoading(true);
      const response = await login(email, password);
      if (!response.token) {
        throw new Error('Authentication token was not returned.');
      }

      console.log('Login successful');
      setAuthToken(response.token);
      navigate('/dashboard', { replace: true });

    } catch (error: any) {
      setError(error.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>Welcome back</h1>
          <p>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event: any) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event: any) => setPassword(event.target.value)}
              required
            />
          </div>

          {error && (
            <p role="alert" className="login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="register-link">
          Don't have an account?{' '}
          <Link to="/register" className="text-link">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
