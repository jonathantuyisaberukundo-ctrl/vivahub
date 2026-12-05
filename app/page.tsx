"use client";

import { useState } from "react";

type Language = "rw" | "en" | "fr";

const copy = {
  rw: {
    tagline: "Hura. Menya. Ishimire.",
    intro: "Umwanya wawe wo kumenyana, kwidagadura no kuvumbura ibishya.",
    join: "Fungura konti",
    explore: "Reba serivisi",
    dating: "Kumenyana",
    datingText: "Menya abantu bashya, wubake umubano ushingiye ku bwubahane.",
    videos: "Amashusho",
    videosText: "Reba amashusho yo kwidagadura n'ibikorwa by'abanyamuryango.",
    shop: "Isoko",
    shopText: "Vumbura ibicuruzwa by'imibereho, ubwiza n'ibikoresho bya couples.",
    premium: "VIVAHUB Premium",
    premiumText: "Fungura serivisi z'inyongera kandi wishyure mu buryo bwizewe.",
    free: "Ubuntu",
    freeText: "Konti y'ibanze",
    premiumPrice: "Igiciro kizemezwa",
    adult: "Agace k'abakuru (18+)",
    adultText: "Agace kihariye gafungurwa gusa nyuma yo kugenzura imyaka n'ibindi bisabwa n'amategeko.",
    ageTitle: "Agace kagenewe abantu bakuru gusa",
    ageText: "Ugomba kuba ufite nibura imyaka 18. Kanda kuri iyi buto si gihamya y'imyaka: mbere yo gufungura aka gace hazashyirwaho uburyo bwizewe bwo kugenzura imyaka.",
    ageConfirm: "Ndabyumva, mfite imyaka 18 cyangwa irenga",
    close: "Funga",
    notice: "Demo: kwiyandikisha, kwishyura no kohereza amashusho nyabyo bizongerwamo mu byiciro bikurikira.",
    footer: "© 2026 VIVAHUB. Serivisi zose zigomba kubahiriza amategeko n'uburenganzira bw'abakoresha."
  },
  en: {
    tagline: "Connect. Discover. Enjoy.",
    intro: "Your space to meet people, enjoy entertainment and discover something new.",
    join: "Create account",
    explore: "Explore services",
    dating: "Dating",
    datingText: "Meet new people and build respectful connections.",
    videos: "Videos",
    videosText: "Discover entertainment and member-created videos.",
    shop: "Marketplace",
    shopText: "Explore lifestyle, beauty and couples' products.",
    premium: "VIVAHUB Premium",
    premiumText: "Unlock extra features with secure payments.",
    free: "Free",
    freeText: "Basic account",
    premiumPrice: "Price to be confirmed",
    adult: "Adults area (18+)",
    adultText: "A restricted area available only after reliable age checks and legal compliance.",
    ageTitle: "Adults-only area",
    ageText: "You must be at least 18. Clicking below is not proof of age: reliable age verification must be implemented before this area is enabled.",
    ageConfirm: "I understand; I am 18 or older",
    close: "Close",
    notice: "Demo: real registration, payments and video uploads will be added in later development stages.",
    footer: "© 2026 VIVAHUB. All services must respect the law and users' rights."
  },
  fr: {
    tagline: "Rencontrez. Découvrez. Profitez.",
    intro: "Votre espace pour faire des rencontres, vous divertir et découvrir de nouvelles choses.",
    join: "Créer un compte",
    explore: "Découvrir les services",
    dating: "Rencontres",
    datingText: "Rencontrez de nouvelles personnes dans le respect mutuel.",
    videos: "Vidéos",
    videosText: "Découvrez des vidéos de divertissement et des créations des membres.",
    shop: "Boutique",
    shopText: "Découvrez des produits de bien-être, de beauté et pour les couples.",
    premium: "VIVAHUB Premium",
    premiumText: "Débloquez des fonctionnalités supplémentaires avec des paiements sécurisés.",
    free: "Gratuit",
    freeText: "Compte de base",
    premiumPrice: "Prix à confirmer",
    adult: "Espace adultes (18+)",
    adultText: "Espace réservé, accessible après vérification fiable de l'âge et conformité légale.",
    ageTitle: "Espace réservé aux adultes",
    ageText: "Vous devez avoir au moins 18 ans. Cliquer ci-dessous ne prouve pas votre âge : une vérification fiable sera nécessaire avant l'activation.",
    ageConfirm: "Je comprends ; j'ai 18 ans ou plus",
    close: "Fermer",
    notice: "Démo : l'inscription réelle, les paiements et l'envoi de vidéos seront ajoutés dans les prochaines étapes.",
    footer: "© 2026 VIVAHUB. Tous les services doivent respecter la loi et les droits des utilisateurs."
  }
};

const services = [
  { icon: "♡", key: "dating", color: "pink" },
  { icon: "▶", key: "videos", color: "purple" },
  { icon: "◇", key: "shop", color: "green" }
] as const;

export default function Home() {
  const [lang, setLang] = useState<Language>("rw");
  const [showAgeInfo, setShowAgeInfo] = useState(false);
  const t = copy[lang];

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" aria-label="VIVAHUB home"><span>VIVA</span>HUB<span className="brand-dot">.</span></a>
        <nav className="nav">
          <a href="#services">{t.explore}</a>
          <a href="#premium">Premium</a>
          <button className="adult-nav" onClick={() => setShowAgeInfo(true)}>18+</button>
        </nav>
        <select aria-label="Choose language" className="language" value={lang} onChange={(e) => setLang(e.target.value as Language)}>
          <option value="rw">RW</option>
          <option value="en">EN</option>
          <option value="fr">FR</option>
        </select>
      </header>

      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="eyebrow"><span className="live-dot" /> YOUR WORLD. YOUR COMMUNITY.</div>
          <h1>VIVA<span>HUB</span></h1>
          <p className="tagline">{t.tagline}</p>
          <p className="intro">{t.intro}</p>
          <div className="hero-actions">
            <a className="button button-gold" href="#join">{t.join} <span>↗</span></a>
            <a className="button button-outline" href="#services">{t.explore}</a>
          </div>
          <div className="hero-meta"><span>✦ SOCIAL</span><span>✦ ENTERTAINMENT</span><span>✦ MARKETPLACE</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="gold-emblem">V<span>✦</span>H</div>
          <div className="floating-card card-a">✦ <small>DISCOVER MORE</small></div>
          <div className="floating-card card-b"><span className="mini-dot" /> COMMUNITY</div>
        </div>
      </section>

      <section className="trust-strip">
        <span>✧ COMMUNITY FIRST</span><span>✧ PRIVACY CONSCIOUS</span><span>✧ FREE & PREMIUM</span><span>✧ THREE LANGUAGES</span>
      </section>

      <section className="section" id="services">
        <div className="section-heading">
          <p className="eyebrow">EXPLORE VIVAHUB</p>
          <h2>Everything in <em>one place.</em></h2>
          <p>Hitamo serivisi ushaka gutangiriraho.</p>
        </div>
        <div className="service-grid">
          {services.map((service) => (
            <article className={`service-card ${service.color}`} key={service.key}>
              <div className="service-icon">{service.icon}</div>
              <h3>{t[service.key]}</h3>
              <p>{t[`${service.key}Text` as "datingText" | "videosText" | "shopText"]}</p>
              <a href="#join">Explore <span>↗</span></a>
            </article>
          ))}
        </div>
        <button className="adult-feature" onClick={() => setShowAgeInfo(true)}>
          <div><span className="adult-pill">18+</span><h3>{t.adult}</h3><p>{t.adultText}</p></div><span className="arrow">↗</span>
        </button>
      </section>

      <section className="premium-section" id="premium">
        <div className="premium-copy">
          <p className="eyebrow">GO BEYOND THE BASICS</p>
          <h2>{t.premium}</h2>
          <p>{t.premiumText}</p>
        </div>
        <div className="plans">
          <article className="plan">
            <span className="plan-label">{t.free}</span><h3>{t.free}</h3><p>{t.freeText}</p>
            <ul><li>✓ Basic profile</li><li>✓ Limited discovery</li><li>✓ Selected videos</li></ul>
            <a href="#join" className="button button-outline">Get started</a>
          </article>
          <article className="plan featured-plan">
            <span className="plan-label gold-label">VIVAHUB SELECT</span><h3>Premium</h3><p>{t.premiumPrice}</p>
            <ul><li>✓ More discovery features</li><li>✓ Premium content access</li><li>✓ Extra profile features</li></ul>
            <a href="#join" className="button button-gold">Choose Premium</a>
          </article>
        </div>
      </section>

      <section className="join-section" id="join">
        <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
        <h2>Be part of <em>VIVAHUB.</em></h2>
        <p>{t.notice}</p>
        <a className="button button-gold" href="mailto:hello@vivahub.example?subject=VIVAHUB%20account">Contact the VIVAHUB team ↗</a>
      </section>

      <footer><a className="brand" href="#"><span>VIVA</span>HUB<span className="brand-dot">.</span></a><p>{t.footer}</p><div><a href="#services">Services</a><a href="#premium">Premium</a><a href="mailto:hello@vivahub.example">Contact</a></div></footer>

      {showAgeInfo && (
        <div className="modal-backdrop" role="presentation" onClick={() => setShowAgeInfo(false)}>
          <section className="age-modal" role="dialog" aria-modal="true" aria-labelledby="age-title" onClick={(e) => e.stopPropagation()}>
            <span className="adult-pill">18+</span>
            <h2 id="age-title">{t.ageTitle}</h2>
            <p>{t.ageText}</p>
            <div className="modal-note">This section is currently locked during development. No adult material is displayed here.</div>
            <button className="button button-gold full-button" onClick={() => setShowAgeInfo(false)}>{t.close}</button>
          </section>
        </div>
      )}
    </main>
  );
}
