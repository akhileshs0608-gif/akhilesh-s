import React, { useState } from 'react';
import { Header } from '../components/Header.jsx';
import { AuthCompassPanel } from '../components/CompassDial.jsx';
import { Field } from '../components/Field.jsx';
import { ButtonPrimary } from '../components/Button.jsx';

export function LogIn({ onNavigate, onScrollToSection, homeRoute = 'home-v2' }) {
  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const [status, setStatus] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password.trim()) {
      setStatus('Please enter your email address and password.');
      return;
    }
    setStatus('Signed in! Redirecting to your Future Academy workspace...');
  };

  return (
    <div className="auth-page">
      <Header onNavigate={onNavigate} onScrollToSection={onScrollToSection} homeRoute={homeRoute} />

      <main className="auth-body">
        <AuthCompassPanel />

        <section className="auth-form-side">
          <form className="auth-form-box auth-form-box--login" onSubmit={handleSubmit}>
            <div className="auth-heading">
              <h1 className="auth-title">Log in</h1>
              <p className="auth-sublink">
                New here?{' '}
                <button
                  type="button"
                  className="auth-sublink-action"
                  onClick={() => onNavigate('create-account')}
                >
                  Create an account
                </button>
              </p>
            </div>

            <div className="auth-fields auth-fields--login">
              <Field
                label="Email address"
                placeholder="yourname@example.com"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Field
                label="Password"
                placeholder="Your password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {status && (
              <div
                className={`form-feedback ${
                  status.startsWith('Signed in') ? 'form-feedback--success' : ''
                }`}
              >
                {status}
              </div>
            )}

            <ButtonPrimary label="Log in" size="lg" fullWidth type="submit" />
          </form>
        </section>
      </main>
    </div>
  );
}
