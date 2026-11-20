
import { useState } from 'react';
import { login } from '../services/authService';

type LoginPageProps = {
    onNavigateToRegister: () => void;
};

export function LoginPage({ onNavigateToRegister }: LoginPageProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState('');

    async function handleSubmit(event: any) {
        event.preventDefault();

        setError('');
        setToken('');

        if (!email.trim() || !password.trim()) {
            setError('Email and password are required.');
            return;
        }

        try {
            setLoading(true);

            const response = await login(email, password);

            console.log('Login successful');

            setToken(response.token);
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

                    {token && (
                        <p role="status" className="login-success">
                            Login successful!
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
                    <button
                        type="button"
                        className="text-link"
                        onClick={onNavigateToRegister}
                    >
                        Sign up
                    </button>
                </p>
            </div>
        </div>
    );
}
