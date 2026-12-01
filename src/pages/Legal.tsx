import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import heroImage from '../assets/images/Weddings/24.jpg';
import { getLegalDoc, LegalDocKey } from '../data/legal';

interface LegalProps {
  doc: LegalDocKey;
}

const DEFAULT_TITLE = 'Wedding Planner Marrakech';
const LINK_PATTERN = /([\w.+-]+@[\w-]+\.[\w.]+|www\.[\w.-]+\.[a-z]{2,}|\+212[\d ]+\d)/g;

/** Turns emails, websites and phone numbers inside a text into links. */
const linkify = (text: string): React.ReactNode[] =>
  text.split(LINK_PATTERN).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.includes('@')) return <a key={i} href={`mailto:${part}`}>{part}</a>;
    if (part.startsWith('www.')) {
      return <a key={i} href={`https://${part}`} target="_blank" rel="noopener noreferrer">{part}</a>;
    }
    return <a key={i} href={`tel:${part.replace(/\s/g, '')}`}>{part}</a>;
  });

const Legal: React.FC<LegalProps> = ({ doc }) => {
  const { t, i18n } = useTranslation();
  const content = getLegalDoc(doc, i18n.language);

  useEffect(() => {
    document.title = content.metaTitle;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [content.metaTitle]);

  return (
    <div className="page-legal">
      <section className="thank-you-hero legal-hero">
        <img src={heroImage} alt="" className="thank-you-hero-image" />
        <div className="thank-you-hero-overlay" />
        <div className="container thank-you-hero-content">
          <span className="section-label thank-you-hero-label">{content.label}</span>
          <span className="gold-line" />
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <article className="legal-shell">
            <header className="legal-header">
              <h1>{content.title}</h1>
              <p className="legal-updated">
                {content.lastUpdatedLabel}: {content.lastUpdated}
              </p>
              {content.intro.map((p, i) => (
                <p key={i} className="legal-intro">{linkify(p)}</p>
              ))}
            </header>
  
            {content.sections.map((section) => (
              <section key={section.title} className="legal-section">
                <h2>{section.title}</h2>
                {section.paragraphs?.map((p, i) => <p key={i}>{linkify(p)}</p>)}
                {section.items && (
                  <ul>
                    {section.items.map((item, i) => <li key={i}>{linkify(item)}</li>)}
                  </ul>
                )}
                {section.after?.map((p, i) => <p key={i}>{linkify(p)}</p>)}
              </section>
            ))}
  
            <nav className="legal-crosslink">
              <Link to={doc === 'privacy' ? '/terms' : '/privacy'}>
                {doc === 'privacy' ? t('footer.terms') : t('footer.privacy')} →
              </Link>
            </nav>
        </article>
        </div>
      </section>
    </div>
  );
};

export default Legal;
