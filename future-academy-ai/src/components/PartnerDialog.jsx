import React, { useEffect, useState } from 'react';
import { Field } from './Field.jsx';
import { ButtonPrimary } from './Button.jsx';
import iconModalClose from '../assets/icon-modal-close.svg';

export function PartnerDialog({ open, onClose }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    role: '',
    message: '',
  });
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      setStatus('Please enter your full name and email address.');
      return;
    }
    setStatus('Thank you! Our partnerships team will reach out to you shortly.');
    setForm({ fullName: '', email: '', role: '', message: '' });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-dialog-title"
      onClick={onClose}
    >
      <div className="partner-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="partner-dialog-close"
          onClick={onClose}
          aria-label="Close partner dialog"
        >
          <img src={iconModalClose} alt="" width={20} height={20} />
        </button>

        <div className="partner-dialog-heading">
          <h2 id="partner-dialog-title" className="partner-dialog-title">
            Partner with us
          </h2>
          <p className="partner-dialog-subtitle">
            Tell us about your institution or team and we’ll get back to you.
          </p>
        </div>

        <form className="partner-dialog-form" onSubmit={handleSubmit}>
          <div className="enquiry-row-two">
            <Field
              id="partner-full-name"
              label="Full name"
              placeholder="Your full name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <Field
              id="partner-email"
              label="Email address"
              placeholder="yourname@example.com"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <Field
            id="partner-role"
            label="I’m enquiring as"
            placeholder="Learner"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />

          <Field
            id="partner-message"
            label="Message"
            placeholder="Tell us what you’re looking for"
            multiline
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />

          {status && (
            <div
              className={`form-feedback ${
                status.startsWith('Thank you') ? 'form-feedback--success' : ''
              }`}
            >
              {status}
            </div>
          )}

          <ButtonPrimary label="Send message" type="submit" />
        </form>
      </div>
    </div>
  );
}
