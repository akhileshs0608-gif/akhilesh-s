import React from 'react';
import { ButtonPrimary } from './Button.jsx';

export function Header({ onNavigate, onScrollToSection, homeRoute = 'home-v2' }) {
  const handleBrandClick = () => {
    onNavigate(homeRoute);
  };

  return (
    <header className="faai-header">
      <button
        type="button"
        className="faai-brand"
        onClick={handleBrandClick}
        aria-label="Future Academy of Artificial Intelligence home"
      >
        <div className="faai-brand-logo" aria-hidden="true" />
        <div className="faai-brand-name">
          <div>Future Academy of</div>
          <div>Artificial Intelligence</div>
        </div>
      </button>

      <nav className="faai-nav" aria-label="Primary">
        <button
          type="button"
          className="faai-nav-link"
          onClick={() => onScrollToSection('about-us')}
        >
          About us
        </button>
        <button
          type="button"
          className="faai-nav-link"
          onClick={() => onScrollToSection('programs')}
        >
          Programs
        </button>
        <button
          type="button"
          className="faai-nav-link"
          onClick={() => onScrollToSection('faqs')}
        >
          FAQs
        </button>
        <button
          type="button"
          className="faai-nav-link"
          onClick={() => onScrollToSection('contact-us')}
        >
          Contact us
        </button>
      </nav>

      <div className="faai-header-actions">
        <button
          type="button"
          className="faai-login-link"
          onClick={() => onNavigate('login')}
        >
          Login
        </button>
        <ButtonPrimary
          label="Create account"
          size="header"
          onClick={() => onNavigate('create-account')}
        />
      </div>
    </header>
  );
}
