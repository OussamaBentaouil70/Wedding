import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPhone, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import logo from '../assets/images/logo-portugal.png';

const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <img src={logo} alt="Weddings Planner Portugal Logo" className="footer-logo-img" />
          <p>{t('footer.desc')}</p>
        </div>
        <div className="footer-links">
          <h3>{t('footer.links_title')}</h3>
          <ul>
            <li><Link to="/">{t('nav.home')}</Link></li>
            <li><Link to="/wedding/algarve">{t('nav.wedding')}</Link></li>
            <li><Link to="/proposals">{t('nav.proposals')}</Link></li>
            <li><Link to="/events">{t('nav.events')}</Link></li>
            <li><Link to="/venues">{t('nav.venues')}</Link></li>
            <li><Link to="/gallery">{t('nav.gallery')}</Link></li>
          </ul>
        </div>
        <div className="footer-contact">
          <h3>{t('footer.contact_title')}</h3>
          <p className="footer-contact-item">
            <FontAwesomeIcon icon={faPhone} className="footer-contact-icon" aria-hidden="true" />
            <a href="tel:+34678798513">+34 678 79 85 13</a>
          </p>
          <p className="footer-contact-item">
            <FontAwesomeIcon icon={faEnvelope} className="footer-contact-icon" aria-hidden="true" />
            <a href="mailto:contact@weddingsplannerportugal.com">contact@weddingsplannerportugal.com</a>
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} {t('footer.rights')}</p>
      </div>
    </footer>
  );
};

export default Footer;
