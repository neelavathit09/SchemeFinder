import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import { LanguageProvider } from './context/LanguageContext';
import AboutPage from './pages/AboutPage';
import BrowseSchemesPage from './pages/BrowseSchemesPage';
import ContactPage from './pages/ContactPage';
import EligibilityCheckerPage from './pages/EligibilityCheckerPage';
import HomePage from './pages/HomePage';
import SchemeDetailsPage from './pages/SchemeDetailsPage';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/schemes" element={<BrowseSchemesPage />} />
              <Route path="/schemes/:slug" element={<SchemeDetailsPage />} />
              <Route path="/eligibility" element={<EligibilityCheckerPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}
