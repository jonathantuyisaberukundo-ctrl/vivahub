"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Video = {
id: string;
title: string;
description: string | null;
video_url: string;
created_at: string;
status?: string;
};

const gold = "#D6AD55";

const services = [
{
number: "01",
icon: "♡",
title: "Matching & Dating",
description: "Meet people, discover connections and build meaningful relationships.",
status: "Coming Soon",
},
{
number: "02",
icon: "◎",
title: "Community",
description: "Join communities, share ideas and connect with people who share your interests.",
status: "Available",
href: "/community",
},
{
number: "03",
icon: "▶",
title: "Videos & Entertainment",
description: "Discover videos, entertainment and content from creators.",
status: "Available",
href: "/videos",
},
{
number: "04",
icon: "✉",
title: "Private Messaging",
description: "Chat, share messages and stay connected with other members.",
status: "Coming Soon",
},
{
number: "05",
icon: "◉",
title: "Voice & Video Calls",
description: "Connect through voice conversations and video calls.",
status: "Coming Soon",
},
{
number: "06",
icon: "▣",
title: "Marketplace",
description: "Discover products, services and opportunities from the community.",
status: "Coming Soon",
},
{
number: "07",
icon: "★",
title: "Creator Studio",
description: "Build your audience, publish content and explore creator opportunities.",
status: "Coming Soon",
},
{
number: "08",
icon: "18+",
title: "Adults Only",
description: "An age-restricted area with age verification, consent and safety controls.",
status: "Age Restricted",
},
];

const sectionStyle: React.CSSProperties = {
width: "100%",
maxWidth: "1180px",
margin: "0 auto",
padding: "65px 22px",
boxSizing: "border-box",
};

export default function HomePage() {
const [email, setEmail] = useState<string | null>(null);
const [videos, setVideos] = useState<Video[]>([]);
const [videosLoading, setVideosLoading] = useState(true);

useEffect(() => {
let active = true;

async function loadVideos() {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(6);

  if (!active) return;

  if (!error && data) {
    setVideos(data as Video[]);
  }

  setVideosLoading(false);
}

async function loadSession() {
  const { data } = await supabase.auth.getSession();

  if (active) {
    setEmail(data.session?.user?.email ?? null);
  }
}

loadSession();
loadVideos();

const { data: listener } = supabase.auth.onAuthStateChange(
  (_event, session) => {
    setEmail(session?.user?.email ?? null);
  }
);

return () => {
  active = false;
  listener.subscription.unsubscribe();
};

}, []);

async function handleLogout() {
await supabase.auth.signOut();
window.location.href = "/";
}

const cardStyle: React.CSSProperties = {
background: "linear-gradient(145deg, #191713, #101010)",
border: "1px solid #40341F",
borderRadius: 14,
padding: 24,
minHeight: 235,
display: "flex",
flexDirection: "column",
textDecoration: "none",
color: "inherit",
boxSizing: "border-box",
};

return (
<main
style={{
minHeight: "100vh",
background: "#080808",
color: "#F5F5F5",
fontFamily: "Arial, Helvetica, sans-serif",
overflowX: "hidden",
}}
>
<header
style={{
background: "#101010",
borderBottom: "1px solid #292316",
position: "sticky",
top: 0,
zIndex: 50,
}}
>
<div
style={{
maxWidth: 1180,
margin: "auto",
padding: "17px 22px",
display: "flex",
alignItems: "center",
justifyContent: "space-between",
flexWrap: "wrap",
gap: 15,
}}
>
<Link
href="/"
style={{
color: gold,
fontSize: 25,
fontWeight: 900,
letterSpacing: 3,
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
          gap: 16,
        }}
      >
        <a href="#home" style={navStyle}>Home</a>
        <a href="#services" style={navStyle}>Services</a>
        <a href="#videos" style={navStyle}>Videos</a>
        <a href="#community" style={navStyle}>Community</a>
        <a href="#premium" style={navStyle}>Premium</a>

        {email ? (
          <>
            <Link href="/account" style={{ ...navStyle, color: gold }}>
              My Profile
            </Link>
            <button onClick={handleLogout} style={goldButton}>
              Log Out
            </button>
          </>
        ) : (
          <Link href="/auth" style={goldButton}>
            Log In / Join
          </Link>
        )}
      </nav>
    </div>
  </header>

  <section
    id="home"
    style={{
      background: "radial-gradient(ellipse at 50% 20%, #30230D 0%, #11100D 38%, #080808 75%)",
      borderBottom: "1px solid #292316",
    }}
  >
    <div
      style={{
        ...sectionStyle,
        minHeight: 440,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <div style={{ color: gold, fontSize: 12, letterSpacing: 5, fontWeight: 800 }}>
        WELCOME TO VIVAHUB
      </div>

      <h1 style={{ fontSize: "clamp(38px, 7vw, 72px)", lineHeight: 1.08, margin: "22px 0", fontWeight: 900 }}>
        Connect. Discover.
        <span style={{ color: gold }}> Enjoy.</span>
      </h1>

      <p style={{ color: "#BDB8AC", fontSize: 17, lineHeight: 1.8, maxWidth: 680 }}>
        Discover videos, community stories, connections, entertainment and new opportunities in one place.
        Explore VIVAHUB before creating an account.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 20 }}>
        <Link href="#videos" style={goldButton}>
          Explore Videos
        </Link>
        <Link href="#services" style={outlineButton}>
          Discover Services
        </Link>
        {!email && (
          <Link href="/auth" style={outlineButton}>
            Create Account
          </Link>
        )}
      </div>
    </div>
  </section>

  <section id="videos" style={sectionStyle}>
    <div style={{ marginBottom: 30 }}>
      <p style={eyebrow}>WATCH AND DISCOVER</p>
      <h2 style={headingStyle}>
        Latest <span style={{ color: gold }}>Videos</span>
      </h2>
      <p style={mutedText}>
        Explore published videos from VIVAHUB creators. You can watch public videos without signing in.
      </p>
    </div>

    {videosLoading ? (
      <p style={mutedText}>Loading videos...</p>
    ) : videos.length === 0 ? (
      <div style={{ ...cardStyle, minHeight: 150, textAlign: "center" }}>
        <h3 style={{ color: gold }}>No published videos yet</h3>
        <p style={mutedText}>
          New videos will appear here when creators publish them.
        </p>
      </div>
    ) : (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: 22,
        }}
      >
        {videos.map((video) => (
          <article key={video.id} style={cardStyle}>
            <video
              src={video.video_url}
              controls
              playsInline
              preload="metadata"
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "contain",
                background: "#000",
                borderRadius: 9,
              }}
            />
            <h3 style={{ color: gold, marginBottom: 5 }}>{video.title}</h3>
            {video.description && (
              <p style={{ ...mutedText, fontSize: 13 }}>
                {video.description}
              </p>
            )}
            <p style={{ color: "#777", fontSize: 11 }}>
              {new Date(video.created_at).toLocaleDateString()}
            </p>
            <Link href="/videos" style={{ ...navStyle, color: gold, marginTop: "auto" }}>
              Explore all videos →
            </Link>
          </article>
        ))}
      </div>
    )}

    <div style={{ marginTop: 25 }}>
      <Link href="/videos" style={goldButton}>
        Open Videos & Entertainment
      </Link>
    </div>
  </section>

  <section id="community" style={{ background: "#11100D", borderTop: "1px solid #302718", borderBottom: "1px solid #302718" }}>
    <div style={sectionStyle}>
      <p style={eyebrow}>CONNECT WITH PEOPLE</p>
      <h2 style={headingStyle}>
        VIVAHUB <span style={{ color: gold }}>Community</span>
      </h2>
      <p style={mutedText}>
        Discover conversations, ideas and shared interests from the VIVAHUB community.
      </p>
      <Link href="/community" style={goldButton}>
        Explore Community
      </Link>
    </div>
  </section>

  <section id="services" style={sectionStyle}>
    <div style={{ textAlign: "center", marginBottom: 40 }}>
      <p style={eyebrow}>EXPLORE VIVAHUB</p>
      <h2 style={headingStyle}>
        Everything in <span style={{ color: gold }}>One Place</span>
      </h2>
      <p style={mutedText}>
        Discover the services available and the experiences being developed.
      </p>
    </div>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 245px), 1fr))",
        gap: 22,
      }}
    >
      {services.map((service) => {
        const content = (
          <>
            <div style={serviceIconStyle}>{service.icon}</div>
            <p style={eyebrow}>SERVICE {service.number}</p>
            <h3 style={{ color: "#fff", fontSize: 19 }}>{service.title}</h3>
            <p style={{ ...mutedText, fontSize: 13, flex: 1 }}>
              {service.description}
            </p>
            <div
              style={{
                borderTop: "1px solid #40341F",
                paddingTop: 14,
                color: service.href ? "#8BD49B" : gold,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 1,
              }}
            >
              {service.href
                ? "AVAILABLE — OPEN SERVICE →"
                : service.status.toUpperCase()}
            </div>
          </>
        );

        return service.href ? (
          <Link key={service.number} href={service.href} style={cardStyle}>
            {content}
          </Link>
        ) : (
          <article key={service.number} style={cardStyle}>
            {content}
          </article>
        );
      })}
    </div>
  </section>

  <section id="premium" style={{ background: "#12100C", borderTop: "1px solid #302718", borderBottom: "1px solid #302718" }}>
    <div style={{ ...sectionStyle, textAlign: "center" }}>
      <p style={eyebrow}>VIVAHUB PREMIUM</p>
      <h2 style={headingStyle}>
        Experience More. <span style={{ color: gold }}>Unlock More.</span>
      </h2>
      <p style={{ ...mutedText, maxWidth: 650, margin: "auto auto 25px" }}>
        Discover premium membership opportunities and exclusive experiences as VIVAHUB grows.
      </p>
      <Link href="/auth" style={goldButton}>Get Started</Link>
    </div>
  </section>

  <section id="adults" style={sectionStyle}>
    <div style={{ background: "#17110E", border: "1px solid #70432E", borderRadius: 15, padding: 35, textAlign: "center" }}>
      <p style={{ color: "#E6A078", fontSize: 12, fontWeight: 900, letterSpacing: 3 }}>
        AGE-RESTRICTED AREA
      </p>
      <h2 style={{ fontSize: 32 }}>
        Adults Only <span style={{ color: "#E6A078" }}>18+</span>
      </h2>
      <p style={{ ...mutedText, maxWidth: 650, margin: "auto" }}>
        This area is reserved for verified adults. Access will require age verification and appropriate safety, consent and moderation controls.
      </p>
    </div>
  </section>

  <footer style={{ background: "#101010", borderTop: "1px solid #302718", padding: "35px 22px", textAlign: "center" }}>
    <h2 style={{ color: gold, letterSpacing: 3 }}>VIVAHUB</h2>
    <p style={{ color: "#8F8A80", fontSize: 12 }}>Connect. Discover. Enjoy.</p>
    <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 20, margin: 20 }}>
      <Link href="/videos" style={navStyle}>Videos</Link>
      <Link href="/community" style={navStyle}>Community</Link>
      <Link href="/account" style={navStyle}>My Profile</Link>
      <Link href="/auth" style={navStyle}>Sign In</Link>
    </div>
    <p style={{ color: "#68645D", fontSize: 11 }}>
      © {new Date().getFullYear()} VIVAHUB. All rights reserved.
    </p>
  </footer>
</main>

);
}

const navStyle: React.CSSProperties = {
color: "#E5E5E5",
textDecoration: "none",
fontSize: 13,
fontWeight: 600,
};

const goldButton: React.CSSProperties = {
display: "inline-block",
background: gold,
color: "#080808",
textDecoration: "none",
border: "none",
borderRadius: 7,
padding: "12px 18px",
fontWeight: 900,
cursor: "pointer",
};

const outlineButton: React.CSSProperties = {
display: "inline-block",
border: "1px solid #806B3F",
color: "#F5F5F5",
textDecoration: "none",
borderRadius: 7,
padding: "12px 18px",
fontWeight: 700,
};

const eyebrow: React.CSSProperties = {
color: gold,
fontSize: 11,
fontWeight: 800,
letterSpacing: 3,
};

const headingStyle: React.CSSProperties = {
fontSize: "clamp(29px, 5vw, 43px)",
margin: "12px 0",
fontWeight: 900,
};

const mutedText: React.CSSProperties = {
color: "#A9A49A",
lineHeight: 1.8,
};

const serviceIconStyle: React.CSSProperties = {
width: 52,
height: 52,
borderRadius: 12,
background: "#30250F",
border: "1px solid #705A30",
display: "flex",
alignItems: "center",
justifyContent: "center",
color: gold,
fontSize: 23,
fontWeight: 900,
marginBottom: 18,
};
