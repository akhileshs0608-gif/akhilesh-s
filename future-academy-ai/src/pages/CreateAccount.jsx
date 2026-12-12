import React, { useMemo, useState } from 'react';
import { Header } from '../components/Header.jsx';
import { AuthCompassPanel } from '../components/CompassDial.jsx';
import { Field } from '../components/Field.jsx';
import { ButtonPrimary, ButtonSocial } from '../components/Button.jsx';
import iconGoogle from '../assets/icon-google.svg';
import iconTelegram from '../assets/icon-telegram.svg';

function getPasswordStrength(password) {
  if (!password) return { score: 3, label: 'Good' }; // matches default visual state
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ['Weak', 'Fair', 'Medium', 'Good', 'Strong'];
  return { score: Math.max(1, score), label: labels[score] };
}

export function CreateAccount({ onNavigate, onScrollToSection, homeRoute = 'home-v2' }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [status, setStatus] = useState('');

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      setStatus('Please enter your full name and email address.');
      return;
    }
    if (form.password.length < 8) {
      setStatus('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setStatus('Passwords do not match.');
      return;
    }
    setStatus('Account created! Welcome to Future Academy of Artificial Intelligence.');
  };

  return (
    <div className="auth-page">
      <Header onNavigate={onNavigate} onScrollToSection={onScrollToSection} homeRoute={homeRoute} />

      <main className="auth-body">
        <AuthCompassPanel />

        <section className="auth-form-side">
          <form className="auth-form-box" onSubmit={handleSubmit}>
            <div className="auth-heading">
              <h1 className="auth-title">Create your account</h1>
              <p className="auth-sublink">
                Already have one?{' '}
                <button
                  type="button"
                  className="auth-sublink-action"
                  onClick={() => onNavigate('login')}
                >
                  Log in
                </button>
              </p>
            </div>

            <div className="auth-fields">
              <Field
                label="Full name"
                placeholder="Your full name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              <Field
                label="Email address"
                placeholder="yourname@example.com"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Field
                label="Phone number"
                placeholder="10-digit phone number"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <Field
                label="Password"
                placeholder="Enter at least 8 characters"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />

              <div className="strength-meter" aria-label={`Password strength: ${strength.label}`}>
                {[1, 2, 3, 4].map((bar) => (
                  <div
                    key={bar}
                    className={`strength-bar ${bar <= strength.score ? 'strength-bar--filled' : ''}`}
                  />
                ))}
                <span className="strength-label">{strength.label}</span>
              </div>

              <Field
                label="Retype password"
                placeholder="Retype your password"
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
            </div>

            {status && (
              <div
                className={`form-feedback ${
                  status.startsWith('Account created') ? 'form-feedback--success' : ''
                }`}
              >
                {status}
              </div>
            )}

            <ButtonPrimary label="Create account" size="lg" fullWidth type="submit" />

            <div className="auth-divider">
              <div className="auth-divider-line" />
              <span className="auth-divider-text">or continue with</span>
              <div className="auth-divider-line" />
            </div>

            <div className="auth-social-list">
              <ButtonSocial
                iconSrc={iconGoogle}
                label="Continue with Google"
                onClick={() => setStatus('Google sign-up selected.')}
              />
              <ButtonSocial
                iconSrc={iconTelegram}
                label="Continue with Telegram"
                onClick={() => setStatus('Telegram sign-up selected.')}
              />
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
