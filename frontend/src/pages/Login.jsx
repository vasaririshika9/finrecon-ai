import React, { useState } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import CorollaGleamRing from '../components/CorollaGleamRing';
import { useAuth } from '../context/AuthContext';

const MAX_USERNAME_LENGTH = 32;

export default function Login() {
  const { user, enterUsername } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setErrorMessage('Enter your username to continue.');
      return;
    }

    enterUsername(trimmedUsername);
    navigate('/', {
      replace: true,
      state: { welcome: `Welcome, ${trimmedUsername}!` },
    });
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
            <p className="login-eyebrow"><LockKeyhole size={15} /> FINRECON WORKSPACE</p>
            <h1>Welcome!</h1>
            <p>Enter your username to open the financial workspace.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <div className="login-field-label">
                <label htmlFor="login-username">Username</label>
              </div>
              <input
                autoComplete="username"
                autoFocus
                id="login-username"
                maxLength={MAX_USERNAME_LENGTH}
                name="username"
                onChange={(event) => {
                  setUsername(event.target.value);
                  setErrorMessage('');
                }}
                placeholder="Enter your username"
                required
                value={username}
              />
            </div>

            {errorMessage && (
              <p className="login-error" role="alert">{errorMessage}</p>
            )}

            <button className="login-submit" type="submit">
              Continue
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="login-security-note">
            Access your reconciliation workspace.
          </p>
        </div>
      </section>
    </main>
  );
}
