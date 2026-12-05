
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

const copy = {
  tagline: "Connect. Discover. Enjoy.",
  intro: "Your space to meet people, enjoy entertainment and discover something new.",
  join: "Create Account",
  explore: "Explore Services",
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
  adult: "Adults Area (18+)",
  adultText: "A restricted area available only after reliable age verification and legal compliance.",
  ageTitle: "Adults-Only Area",
  ageText: "You must be at least 18 years old. Clicking below does not prove your age. Reliable age verification must be implemented before this area is enabled.",
  close: "Close",
  footer: "© 2026 VIVAHUB. All services must respect the law and users' rights.",
  account: "Your Account",
  logout: "Log Out",
  welcome: "Welcome to VIVAHUB",
  login: "Log In",
  member: "VIVAHUB Member"
};

const services = [
  {
    icon: "♡",
    title: "dating",
    description: "datingText",
    color: "pink"
  },
  {
    icon: "▶",
    title: "videos",
    description: "videosText",
    color: "purple"
  },
  {
    icon: "◇",
    title: "shop",
    description: "shopText",
    color: "green"
  }
] as const;

export default function Home() {
  const [showAgeInfo, setShowAgeInfo] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUser(session?.user ?? null);
        setAuthLoading(false);
      }
    });

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (!error) {
        setUser(data.session?.user ?? null);
      }

      setAuthLoading(false);
    };

    loadSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setLoggingOut(false);
      return;
    }

    setUser(null);
    setLoggingOut(false);
    window.location.href = "/";
  }

  return (
    <main>
      <header className="topbar">
        <Link className="brand" href="/" aria-label="VIVAHUB home">
          <span>VIVA</span>HUB<span className="brand-dot">.</span>
        </Link>

        <nav className="nav">
          <a href="#services">{copy.explore}</a>
          <a href="#premium">Premium</a>

          <button
            className="adult-nav"
            onClick={() => setShowAgeInfo(true)}
          >
            18+
          </button>

          {!authLoading && (
            user ? (
              <button
                className="adult-nav"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "Please wait..." : copy.logout}
              </button>
            ) : (
              <Link href="/auth" className="adult-nav">
                {copy.login}
              </Link>
            )
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-glow" />

        <div className="hero-content">
          <div className="eyebrow">
            <span className="live-dot" />
            YOUR WORLD. YOUR COMMUNITY.
          </div>

          <h1>
            VIVA<span>HUB</span>
          </h1>

          <p className="tagline">{copy.tagline}</p>
          <p className="intro">{copy.intro}</p>

          <div className="hero-actions">
            {user ? (
              <a className="button button-gold" href="#join">
                {copy.account} <span>↗</span>
              </a>
            ) : (
              <Link className="button button-gold" href="/auth">
                {copy.join} <span>↗</span>
              </Link>
            )}

            <a className="button button-outline" href="#services">
              {copy.explore}
            </a>
          </div>

          {user ? (
            <div className="hero-meta">
              <span>✦ {copy.member}</span>
              <span>✦ {user.email}</span>
            </div>
          ) : (
            <div className="hero-meta">
              <span>✦ SOCIAL</span>
              <span>✦ ENTERTAINMENT</span>
              <span>✦ MARKETPLACE</span>
            </div>
          )}
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />

          <div className="gold-emblem">
            V<span>✦</span>H
          </div>

          <div className="floating-card card-a">
            ✦ <small>DISCOVER MORE</small>
          </div>

          <div className="floating-card card-b">
            <span className="mini-dot" /> COMMUNITY
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <span>✧ COMMUNITY FIRST</span>
        <span>✧ PRIVACY CONSCIOUS</span>
        <span>✧ FREE & PREMIUM</span>
        <span>✧ CONNECT AND DISCOVER</span>
      </section>

      <section className="section" id="services">
        <div className="section-heading">
          <p className="eyebrow">EXPLORE VIVAHUB</p>
          <h2>
            Everything in <em>one place.</em>
          </h2>
          <p>Choose a service to get started.</p>
        </div>

        <div className="service-grid">
          {services.map((service) => (
            <article
              className={`service-card ${service.color}`}
              key={service.title}
            >
              <div className="service-icon">{service.icon}</div>

              <h3>
                {copy[service.title]}
              </h3>

              <p>
                {copy[service.description]}
              </p>

              <Link href="/auth">
                Explore <span>↗</span>
              </Link>
            </article>
          ))}
        </div>

        <button
          className="adult-feature"
          onClick={() => setShowAgeInfo(true)}
        >
          <div>
            <span className="adult-pill">18+</span>
            <h3>{copy.adult}</h3>
            <p>{copy.adultText}</p>
          </div>

          <span className="arrow">↗</span>
        </button>
      </section>

      <section className="premium-section" id="premium">
        <div className="premium-copy">
          <p className="eyebrow">GO BEYOND THE BASICS</p>
          <h2>{copy.premium}</h2>
          <p>{copy.premiumText}</p>
        </div>

        <div className="plans">
          <article className="plan">
            <span className="plan-label">{copy.free}</span>
            <h3>{copy.free}</h3>
            <p>{copy.freeText}</p>

            <ul>
              <li>✓ Basic profile</li>
              <li>✓ Limited discovery</li>
              <li>✓ Selected videos</li>
            </ul>

            <Link href="/auth" className="button button-outline">
              Get Started
            </Link>
          </article>

          <article className="plan featured-plan">
            <span className="plan-label gold-label">
              VIVAHUB SELECT
            </span>

            <h3>Premium</h3>
            <p>{copy.premiumPrice}</p>

            <ul>
              <li>✓ More discovery features</li>
              <li>✓ Premium content access</li>
              <li>✓ Extra profile features</li>
            </ul>

            <Link href="/auth" className="button button-gold">
              Choose Premium
            </Link>
          </article>
        </div>
      </section>

      <section className="join-section" id="join">
        {user ? (
          <>
            <p className="eyebrow">VIVAHUB MEMBER ACCOUNT</p>

            <h2>{copy.welcome}</h2>

            <p>{user.email}</p>

            <button
              className="button button-gold"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Please wait..." : copy.logout}
            </button>
          </>
        ) : (
          <>
            <p className="eyebrow">
              YOUR NEXT CHAPTER STARTS HERE
            </p>

            <h2>
              Be part of <em>VIVAHUB.</em>
            </h2>

            <p>{copy.intro}</p>

            <Link className="button button-gold" href="/auth">
              {copy.join} ↗
            </Link>
          </>
        )}
      </section>

      <footer>
        <Link className="brand" href="/">
          <span>VIVA</span>HUB<span className="brand-dot">.</span>
        </Link>

        <p>{copy.footer}</p>

        <div>
          <a href="#services">Services</a>
          <a href="#premium">Premium</a>
          <Link href="/auth">Account</Link>
        </div>
      </footer>

      {showAgeInfo && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setShowAgeInfo(false)}
        >
          <section
            className="age-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="age-title"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="adult-pill">18+</span>

            <h2 id="age-title">{copy.ageTitle}</h2>

            <p>{copy.ageText}</p>

            <div className="modal-note">
              This section is currently locked during development.
              No adult material is displayed here.
            </div>

            <button
              className="button button-gold full-button"
              onClick={() => setShowAgeInfo(false)}
            >
              {copy.close}
            </button>
          </section>
        </div>
      )}
    </main>
  );
      }
            
