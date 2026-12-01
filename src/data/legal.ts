/**
 * Legal pages content (Privacy Policy & Terms and Conditions), EN + FR.
 * Kept out of the locale JSON files because of its length.
 * When you edit the text, also update `lastUpdated`.
 */

export type LegalLang = 'en' | 'fr';
export type LegalDocKey = 'privacy' | 'terms';

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
  /** Optional paragraphs rendered after the list */
  after?: string[];
}

export interface LegalDoc {
  metaTitle: string;
  label: string;
  title: string;
  lastUpdatedLabel: string;
  lastUpdated: string;
  intro: string[];
  sections: LegalSection[];
}

export const COMPANY = {
  name: 'Wedding Planner Morocco by Soufia',
  shortName: 'Wedding Planner Morocco',
  address: '55 Derb Ben Zina, La Kasbah, Marrakech 40040, Morocco',
  email: 'contact@weddingsplannermorocco.com',
  phone: '+212 699 728 058',
  website: 'www.weddingsplannermorocco.com',
};

const contactItems = (lang: LegalLang) =>
  lang === 'en'
    ? [
        `Company: ${COMPANY.name}`,
        `Address: ${COMPANY.address}`,
        `Email: ${COMPANY.email}`,
        `Phone / WhatsApp: ${COMPANY.phone}`,
        `Website: ${COMPANY.website}`,
      ]
    : [
        `Société : ${COMPANY.name}`,
        `Adresse : ${COMPANY.address}`,
        `E-mail : ${COMPANY.email}`,
        `Téléphone / WhatsApp : ${COMPANY.phone}`,
        `Site web : ${COMPANY.website}`,
      ];

export const legalContent: Record<LegalLang, Record<LegalDocKey, LegalDoc>> = {
  en: {
    privacy: {
      metaTitle: `Privacy Policy | ${COMPANY.shortName}`,
      label: 'Legal',
      title: 'Privacy Policy',
      lastUpdatedLabel: 'Last updated',
      lastUpdated: '1 December 2026',
      intro: [
        `This Privacy Policy explains what personal data ${COMPANY.name} collects through this website and its services, why we collect it, and the rights you have over it.`,
        'It has been drafted in accordance with Moroccan Law No. 09-08 on the protection of individuals with regard to the processing of personal data and, for visitors from the European Union, the General Data Protection Regulation (GDPR).',
      ],
      sections: [
        {
          title: '1. Data Controller',
          paragraphs: ['The controller responsible for your personal data is:'],
          items: contactItems('en'),
        },
        {
          title: '2. Data We Collect',
          items: [
            'Inquiry and contact data: your name, email address, phone / WhatsApp number, type of event, travel or event dates, number of guests, destinations in mind, estimated budget and the content of your message.',
            'Booking data: names of the couple, hosts and guests, travel and accommodation details, dietary requirements or allergies you choose to share, and billing and payment information.',
            'Communications: the emails and WhatsApp messages we exchange with you.',
            'Technical data: IP address, browser type, device information and pages visited, collected through cookies and analytics tools.',
          ],
          after: [
            'We do not ask for sensitive data. Please share health-related information (such as allergies or reduced mobility) only when it is needed to keep you and your guests safe during the event.',
          ],
        },
        {
          title: '3. Why We Use Your Data',
          items: [
            'To answer your inquiries and prepare personalised quotes.',
            'To plan and run your wedding or event, including sharing the necessary details with our suppliers.',
            'To issue invoices and meet our accounting and legal obligations.',
            'To improve our website and measure its audience.',
            'To send you news or offers, only with your consent. You can unsubscribe at any time.',
          ],
        },
        {
          title: '4. Who Receives Your Data',
          items: [
            'Our internal team.',
            'Event suppliers (venues, hotels, caterers, decorators, photographers, musicians, transport providers), limited to what each of them needs to deliver their service.',
            'Technical providers: Hostinger (website hosting and email), Google (Tag Manager, analytics and fonts) and WhatsApp (Meta) when you contact us that way.',
            'Public authorities, when required by law.',
          ],
          after: ['We never sell your personal data.'],
        },
        {
          title: '5. Transfers Outside Morocco',
          paragraphs: [
            'Some of our providers may store data outside Morocco, including in the European Union or the United States. These transfers are carried out in accordance with Law No. 09-08 and the requirements of the CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel).',
          ],
        },
        {
          title: '6. How Long We Keep Your Data',
          items: [
            'Inquiries that do not lead to a booking: up to 3 years after our last contact.',
            'Client and booking data: for the duration of our relationship, then archived as required by law (generally 10 years for accounting documents).',
            'Cookie and analytics data: no longer than 13 months.',
          ],
        },
        {
          title: '7. Your Rights',
          paragraphs: ['Under Law No. 09-08 you have the right to:'],
          items: [
            'Be informed about how your data is used.',
            'Access your data.',
            'Have your data corrected, updated or deleted.',
            'Object to the processing of your data, including objecting free of charge to marketing.',
          ],
          after: [
            'If you are in the European Union you also have the right to erasure, to restriction of processing, to data portability and to withdraw your consent at any time.',
            `To exercise your rights, write to ${COMPANY.email} with proof of identity. We will reply within 30 days. You may also lodge a complaint with the CNDP (www.cndp.ma) or, in the EU, with your national data protection authority.`,
          ],
        },
        {
          title: '8. Cookies',
          paragraphs: [
            'Our website uses cookies that are necessary for it to work, as well as audience measurement tools loaded through Google Tag Manager. You can manage or block cookies at any time in your browser settings.',
          ],
        },
        {
          title: '9. Security',
          paragraphs: [
            'We use appropriate technical and organisational measures to protect your data, including HTTPS encryption on the website and restricted access to our mailboxes.',
          ],
        },
        {
          title: '10. Children',
          paragraphs: [
            'Our services are intended for adults. We do not knowingly collect data from children under 18 without the consent of a parent or legal guardian.',
          ],
        },
        {
          title: '11. Changes to This Policy',
          paragraphs: [
            'We may update this Privacy Policy from time to time. The date at the top of this page shows when it was last updated.',
          ],
        },
        {
          title: '12. Contact',
          paragraphs: [
            `For any question about this policy or your personal data, contact us at ${COMPANY.email} or on WhatsApp at ${COMPANY.phone}.`,
          ],
        },
      ],
    },

    terms: {
      metaTitle: `Terms & Conditions | ${COMPANY.shortName}`,
      label: 'Legal',
      title: 'Terms & Conditions',
      lastUpdatedLabel: 'Last updated',
      lastUpdated: '1 December 2026',
      intro: [
        `These Terms and Conditions govern the use of this website and the wedding and event planning services provided by ${COMPANY.name} in Morocco.`,
        'Please read them carefully before requesting a quote or confirming a booking.',
      ],
      sections: [
        {
          title: '1. Who We Are',
          paragraphs: [
            `This website is operated by ${COMPANY.name}, a wedding and event planning agency based in Marrakech, Morocco.`,
          ],
          items: contactItems('en'),
        },
        {
          title: '2. Scope and Acceptance',
          paragraphs: [
            'These Terms apply to all visitors of the website and to all our clients. Sending an inquiry, accepting a quote or paying a deposit means you accept these Terms.',
            'Any specific conditions set out in your personalised quote or in a signed agreement take precedence over these general Terms.',
          ],
        },
        {
          title: '3. Our Services',
          paragraphs: [
            'We plan and coordinate destination weddings, elopements, marriage proposals, corporate events, private celebrations and related experiences in Marrakech and across Morocco.',
            'Many services (venues, hotels, catering, decoration, photography, music, transport, etc.) are delivered by independent third-party suppliers. Each supplier remains responsible for its own service and may apply its own terms.',
          ],
        },
        {
          title: '4. Quotes and Booking',
          items: [
            'Inquiries are free and non-binding.',
            'Quotes are personalised and valid for the period stated on them, or 14 days if no period is stated.',
            'Availability and prices are only guaranteed once the booking is confirmed.',
            'A booking is confirmed when you accept the quote in writing (signature, email or WhatsApp) and we receive the deposit stated on the quote.',
          ],
        },
        {
          title: '5. Prices and Payment',
          items: [
            'Prices are given in MAD, EUR, USD or GBP, as stated on the quote.',
            'The deposit amount and payment schedule are set out in the quote. Unless agreed otherwise, the full balance is due no later than 14 days before the event.',
            'Bank charges, currency conversion fees and card fees are paid by the client.',
            'If a payment is late, we may, after a written reminder, suspend or cancel the services. Section 7 then applies.',
          ],
        },
        {
          title: '6. Changes Requested by the Client',
          paragraphs: [
            'We will do our best to accommodate changes to the date, number of guests, venue or services, subject to availability. Any change that affects the price will be confirmed in an updated quote.',
          ],
        },
        {
          title: '7. Cancellation and Postponement by the Client',
          paragraphs: [
            'Any cancellation or postponement must be sent to us in writing. The cancellation terms in your quote apply. Unless your quote says otherwise:',
          ],
          items: [
            'The deposit is non-refundable.',
            'Amounts already paid to suppliers that they do not refund remain payable by the client.',
            'If you postpone in good time, payments already made can usually be carried over to the new date, subject to availability and any price difference.',
          ],
        },
        {
          title: '8. Cancellation by Us and Force Majeure',
          paragraphs: [
            'If we must cancel a confirmed service for a reason of our own, we will refund the amounts you paid for that service or offer you an equivalent alternative, at your choice.',
            'Neither party is liable for failing to perform its obligations because of force majeure, as defined by the Moroccan Code of Obligations and Contracts, such as natural disasters, epidemics, government decisions, strikes, civil unrest or exceptional weather.',
            'For outdoor experiences (desert, gardens, rooftops, hot-air balloon, etc.), if the weather makes the experience unsafe, we may reschedule it or replace it with an equivalent alternative.',
          ],
        },
        {
          title: '9. Client Responsibilities',
          items: [
            'Provide accurate information and tell us promptly about any change.',
            'Make sure you and your guests have valid travel documents, visas where needed, and appropriate insurance. We strongly recommend cancellation and medical insurance.',
            'Respect the rules of each venue and Moroccan law. The client is responsible for any damage caused by themselves or their guests.',
            'Symbolic ceremonies have no legal effect. Obtaining a legally recognised marriage, in Morocco or in your home country, is the couple’s responsibility.',
          ],
        },
        {
          title: '10. Liability',
          paragraphs: [
            'We are responsible for the proper organisation and coordination of the services we sell. We are not liable for failures of independent suppliers that are beyond our control, for the behaviour of guests, for lost or damaged personal belongings, or for indirect losses.',
            'Nothing in these Terms limits any liability that cannot be limited under Moroccan law.',
          ],
        },
        {
          title: '11. Photos and Intellectual Property',
          paragraphs: [
            'All content on this website (texts, photos, videos, logos, design) belongs to us or our partners and may not be reproduced without our written permission.',
            'We may use photos of the decoration and set-up of your event in our portfolio and on social media. Images in which guests can be identified are only published with your consent, which you can withdraw at any time.',
          ],
        },
        {
          title: '12. Use of the Website',
          paragraphs: [
            'Information on this website is general and may change without notice. Prices and descriptions are indicative; only your personalised quote is binding. You agree not to misuse the website or its forms (spam, false information, attempts to disrupt the service).',
          ],
        },
        {
          title: '13. Complaints',
          paragraphs: [
            'If something is not right during your event, please tell our coordinator straight away so we can fix it on the spot.',
            `Written complaints can be sent to ${COMPANY.email} within 30 days after the event. We will reply within 15 working days.`,
          ],
        },
        {
          title: '14. Governing Law and Jurisdiction',
          paragraphs: [
            'These Terms are governed by Moroccan law, including the Code of Obligations and Contracts and Law No. 31-08 on consumer protection.',
            'We will first seek an amicable solution to any dispute. Failing that, the competent courts of Marrakech will have jurisdiction, without prejudice to any mandatory consumer rights you have in your country of residence.',
          ],
        },
        {
          title: '15. Changes to These Terms',
          paragraphs: [
            'We may update these Terms from time to time. The version in force on the date your booking is confirmed applies to that booking.',
          ],
        },
        {
          title: '16. Contact',
          paragraphs: [
            `For any question about these Terms, contact us at ${COMPANY.email} or on WhatsApp at ${COMPANY.phone}.`,
          ],
        },
      ],
    },
  },

  fr: {
    privacy: {
      metaTitle: `Politique de confidentialité | ${COMPANY.shortName}`,
      label: 'Mentions légales',
      title: 'Politique de confidentialité',
      lastUpdatedLabel: 'Dernière mise à jour',
      lastUpdated: '1er décembre 2026',
      intro: [
        `La présente Politique de confidentialité explique quelles données personnelles ${COMPANY.name} collecte via ce site et ses services, pourquoi nous les collectons et quels sont vos droits.`,
        'Elle a été rédigée conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel et, pour les visiteurs de l’Union européenne, au Règlement général sur la protection des données (RGPD).',
      ],
      sections: [
        {
          title: '1. Responsable du traitement',
          paragraphs: ['Le responsable du traitement de vos données personnelles est :'],
          items: contactItems('fr'),
        },
        {
          title: '2. Données collectées',
          items: [
            'Données de demande et de contact : nom, adresse e-mail, numéro de téléphone / WhatsApp, type d’événement, dates de voyage ou de l’événement, nombre d’invités, destinations envisagées, budget estimé et contenu de votre message.',
            'Données de réservation : noms des mariés, des hôtes et des invités, informations de voyage et d’hébergement, régimes alimentaires ou allergies que vous choisissez de nous communiquer, informations de facturation et de paiement.',
            'Échanges : les e-mails et messages WhatsApp échangés avec vous.',
            'Données techniques : adresse IP, type de navigateur, informations sur l’appareil et pages consultées, collectées via des cookies et des outils de mesure d’audience.',
          ],
          after: [
            'Nous ne demandons pas de données sensibles. Merci de ne partager des informations de santé (allergies, mobilité réduite…) que lorsqu’elles sont nécessaires à votre sécurité et à celle de vos invités pendant l’événement.',
          ],
        },
        {
          title: '3. Pourquoi nous utilisons vos données',
          items: [
            'Répondre à vos demandes et établir des devis personnalisés.',
            'Organiser votre mariage ou votre événement, notamment en transmettant les informations nécessaires à nos prestataires.',
            'Établir les factures et respecter nos obligations comptables et légales.',
            'Améliorer notre site et en mesurer l’audience.',
            'Vous envoyer nos actualités ou offres, uniquement avec votre consentement. Vous pouvez vous désinscrire à tout moment.',
          ],
        },
        {
          title: '4. Destinataires des données',
          items: [
            'Notre équipe interne.',
            'Nos prestataires événementiels (lieux, hôtels, traiteurs, décorateurs, photographes, musiciens, transporteurs), uniquement pour ce dont chacun a besoin pour réaliser sa prestation.',
            'Nos prestataires techniques : Hostinger (hébergement du site et messagerie), Google (Tag Manager, mesure d’audience et polices) et WhatsApp (Meta) lorsque vous nous contactez par ce biais.',
            'Les autorités publiques, lorsque la loi l’exige.',
          ],
          after: ['Nous ne vendons jamais vos données personnelles.'],
        },
        {
          title: '5. Transferts hors du Maroc',
          paragraphs: [
            'Certains de nos prestataires peuvent stocker des données hors du Maroc, notamment dans l’Union européenne ou aux États-Unis. Ces transferts sont effectués conformément à la loi n° 09-08 et aux exigences de la CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel).',
          ],
        },
        {
          title: '6. Durée de conservation',
          items: [
            'Demandes n’ayant pas abouti à une réservation : jusqu’à 3 ans après notre dernier contact.',
            'Données clients et de réservation : pendant toute la durée de notre relation, puis archivées selon les obligations légales (en général 10 ans pour les documents comptables).',
            'Données de cookies et de mesure d’audience : 13 mois maximum.',
          ],
        },
        {
          title: '7. Vos droits',
          paragraphs: ['Conformément à la loi n° 09-08, vous disposez du droit :'],
          items: [
            'D’être informé de l’utilisation de vos données.',
            'D’accéder à vos données.',
            'De faire rectifier, mettre à jour ou supprimer vos données.',
            'De vous opposer au traitement de vos données, y compris gratuitement à la prospection commerciale.',
          ],
          after: [
            'Si vous résidez dans l’Union européenne, vous disposez également du droit à l’effacement, à la limitation du traitement, à la portabilité de vos données et du droit de retirer votre consentement à tout moment.',
            `Pour exercer vos droits, écrivez à ${COMPANY.email} en joignant un justificatif d’identité. Nous vous répondrons sous 30 jours. Vous pouvez également introduire une réclamation auprès de la CNDP (www.cndp.ma) ou, dans l’UE, auprès de votre autorité nationale de protection des données.`,
          ],
        },
        {
          title: '8. Cookies',
          paragraphs: [
            'Notre site utilise des cookies nécessaires à son fonctionnement ainsi que des outils de mesure d’audience chargés via Google Tag Manager. Vous pouvez gérer ou bloquer les cookies à tout moment dans les paramètres de votre navigateur.',
          ],
        },
        {
          title: '9. Sécurité',
          paragraphs: [
            'Nous mettons en œuvre des mesures techniques et organisationnelles adaptées pour protéger vos données, notamment le chiffrement HTTPS du site et un accès restreint à nos boîtes e-mail.',
          ],
        },
        {
          title: '10. Mineurs',
          paragraphs: [
            'Nos services s’adressent aux adultes. Nous ne collectons pas sciemment de données concernant des mineurs de moins de 18 ans sans le consentement d’un parent ou d’un tuteur légal.',
          ],
        },
        {
          title: '11. Modifications de cette politique',
          paragraphs: [
            'Nous pouvons mettre à jour cette Politique de confidentialité. La date indiquée en haut de cette page correspond à sa dernière mise à jour.',
          ],
        },
        {
          title: '12. Contact',
          paragraphs: [
            `Pour toute question sur cette politique ou sur vos données personnelles, contactez-nous à ${COMPANY.email} ou sur WhatsApp au ${COMPANY.phone}.`,
          ],
        },
      ],
    },

    terms: {
      metaTitle: `Conditions générales | ${COMPANY.shortName}`,
      label: 'Mentions légales',
      title: 'Conditions générales',
      lastUpdatedLabel: 'Dernière mise à jour',
      lastUpdated: '1er décembre 2026',
      intro: [
        `Les présentes Conditions générales régissent l’utilisation de ce site et les services d’organisation de mariages et d’événements proposés par ${COMPANY.name} au Maroc.`,
        'Merci de les lire attentivement avant de demander un devis ou de confirmer une réservation.',
      ],
      sections: [
        {
          title: '1. Qui sommes-nous',
          paragraphs: [
            `Ce site est édité par ${COMPANY.name}, agence d’organisation de mariages et d’événements basée à Marrakech, au Maroc.`,
          ],
          items: contactItems('fr'),
        },
        {
          title: '2. Champ d’application et acceptation',
          paragraphs: [
            'Les présentes Conditions s’appliquent à tous les visiteurs du site et à tous nos clients. L’envoi d’une demande, l’acceptation d’un devis ou le paiement d’un acompte vaut acceptation de ces Conditions.',
            'Les conditions particulières figurant dans votre devis personnalisé ou dans un contrat signé prévalent sur les présentes Conditions générales.',
          ],
        },
        {
          title: '3. Nos services',
          paragraphs: [
            'Nous organisons et coordonnons des mariages à destination, des élopements, des demandes en mariage, des événements d’entreprise, des célébrations privées et des expériences associées à Marrakech et partout au Maroc.',
            'De nombreuses prestations (lieux, hôtels, traiteur, décoration, photographie, musique, transport, etc.) sont réalisées par des prestataires tiers indépendants. Chaque prestataire reste responsable de sa propre prestation et peut appliquer ses propres conditions.',
          ],
        },
        {
          title: '4. Devis et réservation',
          items: [
            'Les demandes sont gratuites et sans engagement.',
            'Les devis sont personnalisés et valables pendant la durée qui y est indiquée, ou 14 jours à défaut de mention.',
            'Les disponibilités et les prix ne sont garantis qu’une fois la réservation confirmée.',
            'La réservation est confirmée lorsque vous acceptez le devis par écrit (signature, e-mail ou WhatsApp) et que nous recevons l’acompte indiqué sur le devis.',
          ],
        },
        {
          title: '5. Prix et paiement',
          items: [
            'Les prix sont exprimés en MAD, EUR, USD ou GBP, selon le devis.',
            'Le montant de l’acompte et l’échéancier de paiement figurent sur le devis. Sauf accord contraire, le solde est dû au plus tard 14 jours avant l’événement.',
            'Les frais bancaires, frais de change et frais de carte sont à la charge du client.',
            'En cas de retard de paiement, nous pouvons, après relance écrite, suspendre ou annuler les prestations. L’article 7 s’applique alors.',
          ],
        },
        {
          title: '6. Modifications demandées par le client',
          paragraphs: [
            'Nous ferons notre possible pour intégrer les modifications de date, de nombre d’invités, de lieu ou de prestations, sous réserve de disponibilité. Toute modification ayant une incidence sur le prix sera confirmée par un devis mis à jour.',
          ],
        },
        {
          title: '7. Annulation et report par le client',
          paragraphs: [
            'Toute annulation ou tout report doit nous être notifié par écrit. Les conditions d’annulation de votre devis s’appliquent. Sauf mention contraire sur le devis :',
          ],
          items: [
            'L’acompte n’est pas remboursable.',
            'Les sommes déjà versées aux prestataires et non remboursées par eux restent dues par le client.',
            'En cas de report demandé suffisamment tôt, les paiements effectués peuvent généralement être reportés sur la nouvelle date, sous réserve de disponibilité et d’une éventuelle différence de prix.',
          ],
        },
        {
          title: '8. Annulation de notre fait et force majeure',
          paragraphs: [
            'Si nous devons annuler une prestation confirmée pour une raison qui nous est propre, nous vous rembourserons les sommes versées pour cette prestation ou vous proposerons une alternative équivalente, à votre choix.',
            'Aucune partie n’est responsable de l’inexécution de ses obligations en cas de force majeure au sens du Dahir formant Code des obligations et des contrats, telle que catastrophes naturelles, épidémies, décisions gouvernementales, grèves, troubles ou conditions météorologiques exceptionnelles.',
            'Pour les expériences en extérieur (désert, jardins, rooftops, montgolfière, etc.), si la météo rend l’expérience dangereuse, nous pouvons la reporter ou la remplacer par une alternative équivalente.',
          ],
        },
        {
          title: '9. Responsabilités du client',
          items: [
            'Fournir des informations exactes et nous signaler rapidement tout changement.',
            'S’assurer que vous et vos invités disposez de documents de voyage valides, de visas le cas échéant et d’une assurance adaptée. Nous recommandons vivement une assurance annulation et une assurance médicale.',
            'Respecter le règlement de chaque lieu ainsi que la loi marocaine. Le client est responsable de tout dommage causé par lui-même ou ses invités.',
            'Les cérémonies symboliques n’ont aucune valeur légale. L’obtention d’un mariage légalement reconnu, au Maroc ou dans votre pays, relève de la responsabilité des mariés.',
          ],
        },
        {
          title: '10. Responsabilité',
          paragraphs: [
            'Nous sommes responsables de la bonne organisation et de la coordination des prestations que nous vendons. Nous ne sommes pas responsables des défaillances de prestataires indépendants échappant à notre contrôle, du comportement des invités, de la perte ou de la détérioration d’effets personnels, ni des préjudices indirects.',
            'Rien dans les présentes Conditions ne limite une responsabilité qui ne peut être limitée en vertu du droit marocain.',
          ],
        },
        {
          title: '11. Photos et propriété intellectuelle',
          paragraphs: [
            'L’ensemble du contenu de ce site (textes, photos, vidéos, logos, design) nous appartient ou appartient à nos partenaires et ne peut être reproduit sans notre autorisation écrite.',
            'Nous pouvons utiliser des photos de la décoration et de la mise en place de votre événement dans notre portfolio et sur les réseaux sociaux. Les images sur lesquelles des invités sont identifiables ne sont publiées qu’avec votre consentement, que vous pouvez retirer à tout moment.',
          ],
        },
        {
          title: '12. Utilisation du site',
          paragraphs: [
            'Les informations de ce site sont générales et peuvent évoluer sans préavis. Les prix et descriptions sont indicatifs ; seul votre devis personnalisé engage. Vous vous engagez à ne pas utiliser le site ou ses formulaires de manière abusive (spam, fausses informations, tentative de perturbation du service).',
          ],
        },
        {
          title: '13. Réclamations',
          paragraphs: [
            'Si quelque chose ne va pas pendant votre événement, signalez-le immédiatement à notre coordinateur afin que nous puissions y remédier sur place.',
            `Les réclamations écrites peuvent être adressées à ${COMPANY.email} dans les 30 jours suivant l’événement. Nous y répondrons sous 15 jours ouvrables.`,
          ],
        },
        {
          title: '14. Droit applicable et juridiction',
          paragraphs: [
            'Les présentes Conditions sont régies par le droit marocain, notamment le Code des obligations et des contrats et la loi n° 31-08 édictant des mesures de protection du consommateur.',
            'Nous rechercherons d’abord une solution amiable à tout litige. À défaut, les tribunaux compétents de Marrakech seront seuls compétents, sans préjudice des droits impératifs dont vous bénéficiez en tant que consommateur dans votre pays de résidence.',
          ],
        },
        {
          title: '15. Modification des Conditions',
          paragraphs: [
            'Nous pouvons mettre à jour les présentes Conditions. La version en vigueur à la date de confirmation de votre réservation s’applique à celle-ci.',
          ],
        },
        {
          title: '16. Contact',
          paragraphs: [
            `Pour toute question sur ces Conditions, contactez-nous à ${COMPANY.email} ou sur WhatsApp au ${COMPANY.phone}.`,
          ],
        },
      ],
    },
  },
};

export const getLegalDoc = (doc: LegalDocKey, language: string): LegalDoc => {
  const lang: LegalLang = language?.startsWith('fr') ? 'fr' : 'en';
  return legalContent[lang][doc];
};
