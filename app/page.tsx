
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

const services = [
  {
    icon: "♡",
    title: "Matching & Dating",
    description: "Meet new people, discover compatible connections and build meaningful relationships.",
    status: "Coming Soon",
  },
  {
    icon: "◎",
    title: "Community",
    description: "Join communities, share ideas, participate in discussions and connect with members.",
    status: "Coming Soon",
  },
  {
    icon: "▶",
    title: "Videos & Entertainment",
    description: "Watch entertaining videos, discover creators and explore engaging content.",
    status: "Coming Soon",
  },
  {
    icon: "✉",
    title: "Private Messaging",
    description: "Send private messages, share conversations and stay connected.",
    status: "Coming Soon",
  },
  {
    icon: "◉",
    title: "Voice & Video Calls",
    description: "Connect with people through voice and face-to-face video conversations.",
    status: "Coming Soon",
  },
  {
    icon: "◇",
    title: "Marketplace",
    description: "Discover products, services and opportunities from the VIVAHUB community.",
    status: "Coming Soon",
  },
  {
    icon: "✦",
    title: "Creator Studio",
    description: "Publish content, grow your audience and explore creator opportunities.",
    status: "Coming Soon",
  },
  {
    icon: "♛",
    title: "VIVAHUB Premium",
    description: "Explore enhanced features, exclusive benefits and premium experiences.",
    status: "Coming Soon",
  },
];

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showAgeInfo, setShowAgeInfo] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!mounted) return;

        if (!error) {
          setUser(data.session?.user ?? null);
        }
      } catch {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        alert(error.message);
        return;
      }

      setUser(null);
      window.location.href = "/";
    } catch {
      alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] text-white">
      <header className="sticky top-0 z-40 border-b border-[#C49A45]/20 bg-[#080808]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="shrink-0 text-xl font-black tracking-[0.14em] text-[#D6AD55] sm:text-2xl"
          >
            VIVA<span className="text-white">HUB</span>.
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-gray-300 md:flex">
            <a href="#dashboard" className="transition hover:text-[#D6AD55]">
              Home
            </a>
            <a href="#services" className="transition hover:text-[#D6AD55]">
              Services
            </a>
            <a href="#premium" className="transition hover:text-[#D6AD55]">
              Premium
            </a>
            <button
              type="button"
              onClick={() => setShowAgeInfo(true)}
              className="transition hover:text-[#D6AD55]"
            >
              Adults 18+
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {loading ? (
              <span className="text-xs text-gray-500">Loading...</span>
            ) : user ? (
              <>
                <Link
                  href="/account"
                  className="rounded-xl border border-[#C49A45]/40 px-3 py-2 text-xs font-semibold text-[#D6AD55] transition hover:bg-[#C49A45]/10 sm:px-4 sm:text-sm"
                >
                  My Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-xl bg-[#C49A45] px-3 py-2 text-xs font-bold text-black transition hover:bg-[#E0BD68] disabled:opacity-50 sm:px-4 sm:text-sm"
                >
                  {loggingOut ? "Please wait..." : "Log Out"}
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                className="rounded-xl bg-gradient-to-r from-[#B88A35] to-[#E0BD68] px-4 py-2 text-sm font-bold text-black transition hover:brightness-110"
              >
                Log In
              </Link>
            )}
          </div>
        </div>
      </header>

      <section
        id="dashboard"
        className="relative border-b border-[#C49A45]/15"
      >
        <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-[#C49A45]/10 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-[#C49A45]/5 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C49A45]/30 bg-[#C49A45]/10 px-4 py-2 text-xs font-semibold tracking-widest text-[#D6AD55]">
              <span className="h-2 w-2 rounded-full bg-[#D6AD55]" />
              YOUR WORLD. YOUR COMMUNITY.
            </div>

            <h1 className="text-5xl font-black leading-tight tracking-tight sm:text-7xl">
              WELCOME TO
              <span className="mt-2 block text-[#D6AD55]">VIVAHUB.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-300">
              Connect. Discover. Enjoy.
            </p>

            <p className="mt-3 max-w-xl leading-7 text-gray-400">
              One platform for meeting people, enjoying entertainment,
              building communities and discovering new experiences.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#services"
                className="rounded-xl bg-gradient-to-r from-[#B88A35] to-[#E0BD68] px-7 py-4 font-bold text-black transition hover:brightness-110"
              >
                Explore Services ↗
              </a>

              {!user && !loading && (
                <Link
                  href="/auth"
                  className="rounded-xl border border-[#C49A45]/50 px-7 py-4 font-semibold text-[#D6AD55] transition hover:bg-[#C49A45]/10"
                >
                  Create Account
                </Link>
              )}
            </div>

            {user && (
              <div className="mt-8 rounded-2xl border border-[#C49A45]/25 bg-[#111111] p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD55]">
                  Welcome Back
                </p>
                <p className="mt-2 break-all text-sm text-gray-300">
                  {user.email}
                </p>
                <Link
                  href="/account"
                  className="mt-3 inline-block text-sm font-semibold text-[#D6AD55] hover:underline"
                >
                  Manage your profile →
                </Link>
              </div>
            )}
          </div>

          <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
            <div className="absolute inset-5 rounded-full border border-[#C49A45]/20" />
            <div className="absolute inset-12 rounded-full border border-[#C49A45]/30" />
            <div className="absolute inset-20 rounded-full border border-[#C49A45]/40" />

            <div className="flex h-52 w-52 items-center justify-center rounded-full border border-[#D6AD55]/50 bg-gradient-to-br from-[#292014] to-[#080808] shadow-[0_0_100px_rgba(196,154,69,0.15)] sm:h-64 sm:w-64">
              <span className="text-6xl font-black tracking-widest text-[#D6AD55] sm:text-7xl">
                VH
              </span>
            </div>

            <div className="absolute right-2 top-12 rounded-xl border border-[#C49A45]/30 bg-[#15120D] px-4 py-3 text-xs font-semibold text-[#D6AD55] shadow-xl">
              ✦ DISCOVER MORE
            </div>

            <div className="absolute bottom-12 left-0 rounded-xl border border-[#C49A45]/30 bg-[#15120D] px-4 py-3 text-xs font-semibold text-[#D6AD55] shadow-xl">
              ✦ CONNECT TOGETHER
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#C49A45]/15 bg-[#0D0D0D]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 py-7 text-center text-xs font-semibold tracking-widest text-[#D6AD55] sm:grid-cols-4">
          <span>COMMUNITY FIRST</span>
          <span>PRIVACY CONSCIOUS</span>
          <span>FREE & PREMIUM</span>
          <span>CONNECT & DISCOVER</span>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-[#D6AD55]">
            THE VIVAHUB EXPERIENCE
          </p>
          <h2 className="mt-4 text-3xl font-black sm:text-5xl">
            All Your Experiences.
            <span className="block text-[#D6AD55]">One Platform.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
            Discover the services planned for the VIVAHUB community.
            Features will become available as they are built and tested.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <article
              key={service.title}
              className="group flex min-h-64 flex-col rounded-2xl border border-[#C49A45]/20 bg-[#111111] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#D6AD55]/70 hover:bg-[#17140F]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C49A45]/30 bg-[#C49A45]/10 text-2xl text-[#D6AD55]">
                {service.icon}
              </div>

              <h3 className="mt-6 text-lg font-bold text-white">
                {service.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-6 text-gray-400">
                {service.description}
              </p>

              <div className="mt-6 border-t border-[#C49A45]/15 pt-4">
                <span className="text-xs font-semibold tracking-wide text-[#D6AD55]">
                  {service.status}
                </span>
              </div>
            </article>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAgeInfo(true)}
          className="mt-8 flex w-full items-center justify-between gap-5 rounded-2xl border border-[#C49A45]/30 bg-gradient-to-r from-[#17130D] to-[#101010] p-6 text-left transition hover:border-[#D6AD55]/70"
        >
          <div>
            <span className="inline-flex rounded-md border border-[#D6AD55]/40 px-3 py-1 text-xs font-bold text-[#D6AD55]">
              18+
            </span>
            <h3 className="mt-3 text-lg font-bold text-white">
              Adults-Only Area
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-400">
              Restricted to verified adults, with consent protections,
              moderation and legal compliance.
            </p>
          </div>
          <span className="text-2xl text-[#D6AD55]">↗</span>
        </button>
      </section>

      <section
        id="premium"
        className="border-y border-[#C49A45]/20 bg-[#0D0D0D]"
      >
        <div className="mx-auto max-w-7xl px-5 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.3em] text-[#D6AD55]">
              MEMBERSHIP
            </p>
            <h2 className="mt-4 text-3xl font-black sm:text-5xl">
              VIVAHUB <span className="text-[#D6AD55]">PREMIUM</span>
            </h2>
            <p className="mt-5 leading-7 text-gray-400">
              Choose the membership that suits your experience.
              Premium features and pricing will be announced when ready.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-[#C49A45]/20 bg-[#111111] p-7">
              <p className="text-sm font-bold tracking-widest text-gray-400">
                FREE MEMBERSHIP
              </p>
              <h3 className="mt-4 text-3xl font-black text-white">Free</h3>
              <p className="mt-3 text-sm text-gray-400">
                Start exploring the VIVAHUB platform.
              </p>
              <ul className="mt-7 space-y-3 text-sm text-gray-300">
                <li>✓ Basic account</li>
                <li>✓ Member profile</li>
                <li>✓ Access to available services</li>
              </ul>
              {!user && !loading && (
                <Link
                  href="/auth"
                  className="mt-8 block rounded-xl border border-[#C49A45]/40 px-5 py-3 text-center font-semibold text-[#D6AD55] transition hover:bg-[#C49A45]/10"
                >
                  Create Account
                </Link>
              )}
            </article>

            <article className="rounded-2xl border border-[#D6AD55]/50 bg-gradient-to-b from-[#211A0E] to-[#111111] p-7 shadow-[0_0_45px_rgba(196,154,69,0.08)]">
              <p className="text-sm font-bold tracking-widest text-[#D6AD55]">
                VIVAHUB SELECT
              </p>
              <h3 className="mt-4 text-3xl font-black text-[#D6AD55]">
                Premium
              </h3>
              <p className="mt-3 text-sm text-gray-400">
                Additional membership features are being developed.
              </p>
              <ul className="mt-7 space-y-3 text-sm text-gray-300">
                <li>✦ Enhanced discovery features</li>
                <li>✦ Additional profile features</li>
                <li>✦ Premium content access</li>
              </ul>
              <p className="mt-8 rounded-xl border border-[#D6AD55]/30 px-5 py-3 text-center text-sm font-semibold text-[#D6AD55]">
                Membership details coming soon
              </p>
            </article>
          </div>
        </div>
      </section>

      <footer className="bg-[#080808]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="text-xl font-black tracking-widest text-[#D6AD55]"
          >
            VIVA<span className="text-white">HUB</span>.
          </Link>

          <p className="max-w-xl text-sm leading-6 text-gray-500">
            © 2026 VIVAHUB. All rights reserved. All services must respect
            the law, privacy and users&apos; rights.
          </p>

          <div className="flex flex-wrap gap-5 text-sm text-gray-400">
            <a href="#services" className="hover:text-[#D6AD55]">
              Services
            </a>
            <a href="#premium" className="hover:text-[#D6AD55]">
              Premium
            </a>
            <Link href="/account" className="hover:text-[#D6AD55]">
              Profile
            </Link>
          </div>
        </div>
      </footer>

      {showAgeInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-sm"
          onClick={() => setShowAgeInfo(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="age-title"
            className="w-full max-w-md rounded-3xl border border-[#C49A45]/40 bg-[#111111] p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="inline-flex rounded-md border border-[#D6AD55]/40 px-3 py-1 text-xs font-bold text-[#D6AD55]">
              18+
            </span>

            <h2
              id="age-title"
              className="mt-5 text-2xl font-black text-white"
            >
              Adults-Only Area
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-400">
              This area is restricted to adults aged 18 and above. Clicking
              below does not verify your age. Reliable age verification,
              consent protections and moderation must be implemented before
              this service is enabled.
            </p>

            <div className="mt-5 rounded-xl border border-[#C49A45]/20 bg-[#C49A45]/5 p-4 text-sm leading-6 text-[#D6AD55]">
              This section is currently locked during development. No adult
              material is available here.
            </div>

            <button
              type="button"
              onClick={() => setShowAgeInfo(false)}
              className="mt-7 w-full rounded-xl bg-gradient-to-r from-[#B88A35] to-[#E0BD68] px-5 py-3 font-bold text-black transition hover:brightness-110"
            >
              Close
            </button>
          </section>
        </div>
      )}
    </main>
  );
            }
                  
