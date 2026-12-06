
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const services = [
  {
    number: "01",
    icon: "♡",
    title: "Matching & Dating",
    description:
      "Meet people, discover connections and build meaningful relationships.",
    status: "Coming Soon",
  },
  {
    number: "02",
    icon: "◎",
    title: "Community",
    description:
      "Join communities, share ideas and connect with people who share your interests.",
    status: "Available",
    href: "/community",
  },
  {
    number: "03",
    icon: "▶",
    title: "Videos & Entertainment",
    description:
      "Discover videos, entertainment and content from creators.",
    status: "Coming Soon",
  },
  {
    number: "04",
    icon: "✉",
    title: "Private Messaging",
    description:
      "Chat, share messages and stay connected with other members.",
    status: "Coming Soon",
  },
  {
    number: "05",
    icon: "◉",
    title: "Voice & Video Calls",
    description:
      "Connect through voice conversations and video calls.",
    status: "Coming Soon",
  },
  {
    number: "06",
    icon: "▣",
    title: "Marketplace",
    description:
      "Discover products, services and opportunities from the community.",
    status: "Coming Soon",
  },
  {
    number: "07",
    icon: "★",
    title: "Creator Studio",
    description:
      "Build your audience, publish content and explore creator opportunities.",
    status: "Coming Soon",
  },
  {
    number: "08",
    icon: "18+",
    title: "Adults Only",
    description:
      "An age-restricted area with age verification, consent and safety controls.",
    status: "Age Restricted",
  },
];

const gold = "#D6AD55";

export default function HomePage() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user?.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setEmail(session?.user?.email ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const sectionStyle = {
    width: "100%",
    maxWidth: "1180px",
    margin: "0 auto",
    padding: "70px 24px",
    boxSizing: "border-box" as const,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#080808",
        color: "#F5F5F5",
        fontFamily: "Arial, Helvetica, sans-serif",
        overflowX: "hidden",
      }}
    >
      <header
        style={{
          width: "100%",
          background: "#101010",
          borderBottom: "1px solid #292316",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            padding: "18px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "18px",
          }}
        >
          <Link
            href="/"
            style={{
              color: gold,
              fontSize: "25px",
              fontWeight: 900,
              letterSpacing: "3px",
              textDecoration: "none",
            }}
          >
            VIVAHUB
          </Link>

          <nav
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "18px",
            }}
          >
            {["Home", "Services", "Premium", "Adults 18+"].map((item) => (
              <a
                key={item}
                href={
                  item === "Home"
                    ? "#home"
                    : item === "Services"
                    ? "#services"
                    : item === "Premium"
                    ? "#premium"
                    : "#adults"
                }
                style={{
                  color: "#E5E5E5",
                  textDecoration: "none",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                {item}
              </a>
            ))}

            {email ? (
              <>
                <Link
                  href="/account"
                  style={{
                    color: gold,
                    textDecoration: "none",
                    fontSize: "13px",
                    fontWeight: 700,
                  }}
                >
                  My Profile
                </Link>

                <button
                  onClick={handleLogout}
                  style={{
                    background: gold,
                    color: "#080808",
                    border: "none",
                    borderRadius: "7px",
                    padding: "10px 16px",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Log Out
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                style={{
                  background: gold,
                  color: "#080808",
                  textDecoration: "none",
                  borderRadius: "7px",
                  padding: "10px 17px",
                  fontSize: "13px",
                  fontWeight: 800,
                }}
              >
                Log In / Join
              </Link>
            )}
          </nav>
        </div>
      </header>

      <section
        id="home"
        style={{
          background:
            "radial-gradient(ellipse at 50% 20%, #30230D 0%, #11100D 38%, #080808 75%)",
          borderBottom: "1px solid #292316",
        }}
      >
        <div
          style={{
            ...sectionStyle,
            minHeight: "440px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              color: gold,
              fontSize: "12px",
              letterSpacing: "5px",
              fontWeight: 800,
              marginBottom: "22px",
            }}
          >
            WELCOME TO THE VIVAHUB
          </div>

          <h1
            style={{
              fontSize: "clamp(38px, 7vw, 72px)",
              lineHeight: 1.08,
              margin: "0",
              fontWeight: 900,
              maxWidth: "850px",
            }}
          >
            Connect. Discover.
            <span style={{ color: gold }}> Enjoy.</span>
          </h1>

          <p
            style={{
              color: "#BDB8AC",
              fontSize: "17px",
              lineHeight: 1.8,
              maxWidth: "650px",
              margin: "25px auto 30px",
            }}
          >
            One community. Endless possibilities. Discover connections,
            entertainment, communities and new opportunities in one place.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "14px",
            }}
          >
            <Link
              href={email ? "#services" : "/auth"}
              style={{
                background: gold,
                color: "#080808",
                padding: "15px 27px",
                borderRadius: "7px",
                textDecoration: "none",
                fontWeight: 900,
              }}
            >
              {email ? "Explore VIVAHUB" : "Create Your Account"}
            </Link>

            <a
              href="#services"
              style={{
                border: "1px solid #806B3F",
                color: "#F5F5F5",
                padding: "15px 27px",
                borderRadius: "7px",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Discover Services
            </a>
          </div>
        </div>
      </section>

      <section id="services" style={sectionStyle}>
        <div style={{ textAlign: "center", marginBottom: "42px" }}>
          <div
            style={{
              color: gold,
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "4px",
              marginBottom: "12px",
            }}
          >
            EXPLORE VIVAHUB
          </div>

          <h2
            style={{
              fontSize: "clamp(30px, 5vw, 43px)",
              margin: "0 0 14px",
              fontWeight: 900,
            }}
          >
            Everything in <span style={{ color: gold }}>One Place</span>
          </h2>

          <p style={{ color: "#A9A49A", lineHeight: 1.7 }}>
            Explore the services that make VIVAHUB your digital community.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 245px), 1fr))",
            gap: "22px",
          }}
        >
          {services.map((service) => {
            const cardStyle = {
              background:
                "linear-gradient(145deg, #191713 0%, #101010 100%)",
              border: "1px solid #40341F",
              borderRadius: "14px",
              padding: "27px 23px",
              minHeight: "245px",
              display: "flex",
              flexDirection: "column" as const,
              alignItems: "flex-start" as const,
              boxSizing: "border-box" as const,
              boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
              textDecoration: "none",
              cursor: service.href ? "pointer" : "default",
              transition: "border-color 0.2s ease",
              color: "inherit",
            };

            const cardContent = (
              <>
                <div
                  style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "12px",
                    background: "#30250F",
                    border: "1px solid #705A30",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: gold,
                    fontSize: "23px",
                    fontWeight: 900,
                    marginBottom: "22px",
                  }}
                >
                  {service.icon}
                </div>

                <div
                  style={{
                    color: gold,
                    fontSize: "10px",
                    letterSpacing: "2px",
                    marginBottom: "9px",
                  }}
                >
                  SERVICE {service.number}
                </div>

                <h3
                  style={{
                    color: "#FFFFFF",
                    fontSize: "19px",
                    margin: "0 0 12px",
                    fontWeight: 800,
                  }}
                >
                  {service.title}
                </h3>

                <p
                  style={{
                    color: "#B6B1A7",
                    fontSize: "13px",
                    lineHeight: 1.8,
                    margin: "0 0 22px",
                    flex: 1,
                  }}
                >
                  {service.description}
                </p>

                <span
                  style={{
                    color: service.href ? "#8BD49B" : gold,
                    borderTop: "1px solid #40341F",
                    paddingTop: "13px",
                    width: "100%",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "1px",
                  }}
                >
                  {service.href
                    ? "AVAILABLE — OPEN COMMUNITY →"
                    : service.status.toUpperCase()}
                </span>
              </>
            );

            return service.href ? (
              <Link
                key={service.number}
                href={service.href}
                aria-label={`Open ${service.title}`}
                style={cardStyle}
              >
                {cardContent}
              </Link>
            ) : (
              <article key={service.number} style={cardStyle}>
                {cardContent}
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="premium"
        style={{
          background: "#12100C",
          borderTop: "1px solid #302718",
          borderBottom: "1px solid #302718",
        }}
      >
        <div
          style={{
            ...sectionStyle,
            textAlign: "center",
          }}
        >
          <div
            style={{
              color: gold,
              fontSize: "12px",
              letterSpacing: "4px",
              fontWeight: 800,
            }}
          >
            VIVAHUB PREMIUM
          </div>

          <h2
            style={{
              fontSize: "clamp(29px, 5vw, 43px)",
              margin: "16px 0",
            }}
          >
            Experience More. <span style={{ color: gold }}>Unlock More.</span>
          </h2>

          <p
            style={{
              color: "#B6B1A7",
              maxWidth: "650px",
              margin: "0 auto 25px",
              lineHeight: 1.8,
            }}
          >
            Discover premium membership opportunities and exclusive
            experiences as VIVAHUB grows.
          </p>

          <Link
            href="/auth"
            style={{
              display: "inline-block",
              background: gold,
              color: "#080808",
              padding: "14px 28px",
              borderRadius: "7px",
              fontWeight: 900,
              textDecoration: "none",
            }}
          >
            Get Started
          </Link>
        </div>
      </section>

      <section id="adults" style={sectionStyle}>
        <div
          style={{
            background: "#17110E",
            border: "1px solid #70432E",
            borderRadius: "15px",
            padding: "35px 25px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              color: "#E6A078",
              fontSize: "13px",
              fontWeight: 900,
              letterSpacing: "3px",
            }}
          >
            AGE-RESTRICTED AREA
          </div>

          <h2 style={{ fontSize: "32px", margin: "15px 0" }}>
            Adults Only <span style={{ color: "#E6A078" }}>18+</span>
          </h2>

          <p
            style={{
              color: "#BDB3AC",
              maxWidth: "650px",
              lineHeight: 1.8,
              margin: "0 auto",
            }}
          >
            This area is reserved for verified adults. Access will require
            age verification and appropriate safety, consent and moderation
            controls.
          </p>
        </div>
      </section>

      <footer
        style={{
          background: "#101010",
          borderTop: "1px solid #302718",
          padding: "35px 24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: gold,
            fontSize: "22px",
            fontWeight: 900,
            letterSpacing: "3px",
          }}
        >
          VIVAHUB
        </div>

        <p style={{ color: "#8F8A80", fontSize: "12px", margin: "12px 0" }}>
          Connect. Discover. Enjoy.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "20px",
            margin: "20px 0",
          }}
        >
          <Link href="/account" style={{ color: "#BDB8AC", fontSize: "12px" }}>
            My Profile
          </Link>

          <Link href="/auth" style={{ color: "#BDB8AC", fontSize: "12px" }}>
            Sign In
          </Link>
        </div>

        <p style={{ color: "#68645D", fontSize: "11px" }}>
          © {new Date().getFullYear()} VIVAHUB. All rights reserved.
        </p>
      </footer>
    </main>
  );
  }
                
