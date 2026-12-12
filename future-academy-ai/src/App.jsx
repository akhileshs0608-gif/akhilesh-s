import React, { useEffect, useState } from 'react';
import { Home } from './pages/Home.jsx';
import { HomeV2 } from './pages/HomeV2.jsx';
import { HomeV3 } from './pages/HomeV3.jsx';
import { CreateAccount } from './pages/CreateAccount.jsx';
import { LogIn } from './pages/LogIn.jsx';
import { PartnerDialog } from './components/PartnerDialog.jsx';

const HOME_ROUTES = new Set(['home', 'home-v2', 'home-v3']);

function routeFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (hash === 'home-v2' || hash === 'homev2') return 'home-v2';
  if (hash === 'home-v3' || hash === 'homev3') return 'home-v3';
  if (hash === 'home-v1' || hash === 'home') return 'home';
  if (hash === 'create-account') return 'create-account';
  if (hash === 'login') return 'login';
  return 'home-v2';
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash);
  const [activeHome, setActiveHome] = useState(() => {
    const initial = routeFromHash();
    return HOME_ROUTES.has(initial) ? initial : 'home-v2';
  });
  const [partnerDialogOpen, setPartnerDialogOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      const next = routeFromHash();
      setRoute(next);
      if (HOME_ROUTES.has(next)) {
        setActiveHome(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute) => {
    const resolved = nextRoute === 'active-home' ? activeHome : nextRoute;
    const targetHash = `#/${resolved}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(resolved);
    if (HOME_ROUTES.has(resolved)) {
      setActiveHome(resolved);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId) => {
    if (!HOME_ROUTES.has(route)) {
      navigate(activeHome);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  let pageContent;
  if (route === 'create-account') {
    pageContent = (
      <CreateAccount
        onNavigate={navigate}
        onScrollToSection={scrollToSection}
        homeRoute={activeHome}
      />
    );
  } else if (route === 'login') {
    pageContent = (
      <LogIn
        onNavigate={navigate}
        onScrollToSection={scrollToSection}
        homeRoute={activeHome}
      />
    );
  } else if (route === 'home-v3') {
    pageContent = (
      <HomeV3
        onNavigate={navigate}
        onScrollToSection={scrollToSection}
        onOpenPartnerDialog={() => setPartnerDialogOpen(true)}
      />
    );
  } else if (route === 'home') {
    pageContent = <Home onNavigate={navigate} onScrollToSection={scrollToSection} />;
  } else {
    pageContent = (
      <HomeV2
        onNavigate={navigate}
        onScrollToSection={scrollToSection}
        onOpenPartnerDialog={() => setPartnerDialogOpen(true)}
      />
    );
  }

  return (
    <>
      {pageContent}

      <PartnerDialog
        open={partnerDialogOpen}
        onClose={() => setPartnerDialogOpen(false)}
      />

      {/* Screen & version switcher for navigating between Home v2, Home v3, Auth & Modal */}
      <nav className="page-switcher" aria-label="Screen switcher">
        <button
          type="button"
          className={`page-switcher-btn ${route === 'home-v2' ? 'page-switcher-btn--active' : ''}`}
          onClick={() => navigate('home-v2')}
        >
          Home v2
        </button>
        <button
          type="button"
          className={`page-switcher-btn ${route === 'home-v3' ? 'page-switcher-btn--active' : ''}`}
          onClick={() => navigate('home-v3')}
        >
          Home v3
        </button>
        <button
          type="button"
          className={`page-switcher-btn ${route === 'home' ? 'page-switcher-btn--active' : ''}`}
          onClick={() => navigate('home')}
        >
          Home v1
        </button>
        <span className="page-switcher-sep" aria-hidden="true" />
        <button
          type="button"
          className={`page-switcher-btn ${
            route === 'create-account' ? 'page-switcher-btn--active' : ''
          }`}
          onClick={() => navigate('create-account')}
        >
          Create account
        </button>
        <button
          type="button"
          className={`page-switcher-btn ${route === 'login' ? 'page-switcher-btn--active' : ''}`}
          onClick={() => navigate('login')}
        >
          Log in
        </button>
        <button
          type="button"
          className="page-switcher-btn"
          onClick={() => setPartnerDialogOpen(true)}
        >
          Partner dialog
        </button>
      </nav>
    </>
  );
}
