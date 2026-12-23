import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import CorollaGleamRing from '../components/CorollaGleamRing';
import { useAuth } from '../context/AuthContext';

const MAX_LENGTH = 10;

function getErrorMessage(error) {
  const status = error?.response?.status;
  if (status === 503) {
    return 'Sign in is temporarily unavailable. Please contact your FinRecon administrator.';
  }
  const detail = error?.response?.data?.detail;
  return typeof detail === 'string'
    ? detail
    : 'Unable to sign in. Check your username and password.';
}

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (loading) {
    return <div className="auth-loading" role="status">Checking your session...</div>;
  }
  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setErrorMessage('Enter both your username and password.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    try {
      await login({ username: cleanUsername, password, remember_me: rememberMe });
      setPassword('');
      navigate('/', { replace: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-visual" aria-label="FinRecon AI">
        <div className="login-visual-content">
          <CorollaGleamRing />
          <div className="login-brand">
            <p className="login-brand-name">FINRECON AI</p>
            <p className="login-brand-tagline">AI-Powered Financial Reconciliation</p>
          </div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-panel-inner">
          <Link className="login-wordmark" to="/login" aria-label="FinRecon AI home">
            <span className="login-mark" aria-hidden="true">F</span>
            <span>FinRecon <span className="login-wordmark-accent">AI</span></span>
          </Link>

          <div className="login-heading">
            <p className="login-eyebrow"><LockKeyhole size={15} /> SECURE WORKSPACE</p>
            <h1>Welcome Back!</h1>
            <p>Sign in to access your financial workspace.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <div className="login-field-label">
                <label htmlFor="login-username">Username</label>
                <span aria-live="polite">{username.length}/{MAX_LENGTH}</span>
              </div>
              <input
                autoComplete="username"
                id="login-username"
                maxLength={MAX_LENGTH}
                name="username"
                onChange={(event) => {
                  setUsername(event.target.value.slice(0, MAX_LENGTH));
                  setErrorMessage('');
                }}
                placeholder="Enter your username"
                required
                value={username}
              />
            </div>

            <div className="login-field">
              <div className="login-field-label">
                <label htmlFor="login-password">Password</label>
                <span aria-live="polite">{password.length}/{MAX_LENGTH}</span>
              </div>
              <div className="login-password-input">
                <input
                  autoComplete="current-password"
                  id="login-password"
                  maxLength={MAX_LENGTH}
                  name="password"
                  onChange={(event) => {
                    setPassword(event.target.value.slice(0, MAX_LENGTH));
                    setErrorMessage('');
                  }}
                  placeholder="Enter your password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="login-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <label className="login-remember">
              <input
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                type="checkbox"
              />
              <span>Remember me</span>
            </label>

            {errorMessage && (
              <p className="login-error" role="alert">{errorMessage}</p>
            )}

            <button className="login-submit" disabled={submitting} type="submit">
              {submitting ? (
                <>
                  <LoaderCircle className="login-spinner" size={18} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="login-security-note">
            Protected access to your reconciliation workspace.
          </p>
        </div>
      </section>
    </main>
  );
}
