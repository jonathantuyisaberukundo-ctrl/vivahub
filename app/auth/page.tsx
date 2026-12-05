
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) window.location.href = "/";
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) window.location.href = "/";
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleGoogleLogin() {
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth`,
      },
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
    }
  }

  async function handleEmailAuth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (!isLogin && password !== confirmPassword) {
      setMessage("Amagambo banga ntiyahuye.");
      setLoading(false);
      return;
    }

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) setMessage(error.message);
      else window.location.href = "/";
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      if (error) {
        setMessage(error.message);
      } else if (data.session) {
        window.location.href = "/";
      } else {
        setMessage(
          "Reba muri email yawe ukande kuri link yo kwemeza konti ya VIVAHUB."
        );
      }
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-yellow-600/30 bg-[#111] p-7 shadow-2xl">
        <Link href="/" className="block text-center text-3xl font-black tracking-widest text-yellow-400">
          VIVAHUB
        </Link>

        <h1 className="mt-6 text-center text-2xl font-bold">
          {isLogin ? "Injira muri konti yawe" : "Fungura konti"}
        </h1>

        <p className="mt-2 text-center text-sm text-gray-400">
          {isLogin
            ? "Ongera winjire muri VIVAHUB."
            : "Iyandikishe muri VIVAHUB."}
        </p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 font-semibold text-black hover:bg-gray-200 disabled:opacity-50"
        >
          <span className="text-xl font-bold">G</span>
          Komeza na Google
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-gray-500">
          <div className="h-px flex-1 bg-gray-700" />
          CYANGWA KOMEZA NA EMAIL
          <div className="h-px flex-1 bg-gray-700" />
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-gray-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Andika email yawe"
              className="w-full rounded-xl border border-gray-700 bg-black px-4 py-3 text-white outline-none focus:border-yellow-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Ijambo banga
            </label>
            <div className="flex rounded-xl border border-gray-700 bg-black focus-within:border-yellow-500">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Andika ijambo banga"
                className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="px-4 text-yellow-400"
              >
                {showPassword ? "Hisha" : "Reba"}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Emeza ijambo banga
              </label>
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ongera wandike ijambo banga"
                className="w-full rounded-xl border border-gray-700 bg-black px-4 py-3 text-white outline-none focus:border-yellow-500"
              />
            </div>
          )}

          {message && (
            <p className="rounded-lg border border-yellow-600/30 bg-yellow-500/10 p-3 text-sm text-yellow-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-yellow-400 px-4 py-3 font-bold text-black hover:bg-yellow-300 disabled:opacity-50"
          >
            {loading
              ? "Tegereza..."
              : isLogin
              ? "Injira"
              : "Fungura konti"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          {isLogin ? "Nta konti uragira?" : "Usanzwe ufite konti?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
            className="font-bold text-yellow-400"
          >
            {isLogin ? "Iyandikishe" : "Injira hano"}
          </button>
        </p>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-gray-500 hover:text-yellow-400"
        >
          ← Subira kuri VIVAHUB
        </Link>
      </div>
    </main>
  );
            }
