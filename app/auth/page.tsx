
"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [waitingConfirmation, setWaitingConfirmation] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Kwakira umuntu uvuye kuri email confirmation link
  useEffect(() => {
    let active = true;

    async function checkConfirmation() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        setMessage("Email yawe yemejwe neza! Murakaza neza muri VIVAHUB.");

        router.replace("/");
      }
    }

    checkConfirmation();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "SIGNED_IN" && session) {
        setMessage("Winjiye muri VIVAHUB neza!");
        router.replace("/");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (mode === "signup" && password !== confirmPassword) {
      setError("Amagambo y'ibanga ntabwo ahura.");
      return;
    }

    setLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/auth`;

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Konti yawe yakozwe neza!");
          router.replace("/");
        } else {
          setWaitingConfirmation(true);
          setMessage(
            "Twohereje link yo kwemeza konti kuri email yawe. Yifungure kugira ngo urangize kwiyandikisha."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        setMessage("Winjiye muri VIVAHUB neza!");
        router.replace("/");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Habaye ikibazo. Ongera ugerageze."
      );
    } finally {
      setLoading(false);
    }
  }

  async function resendConfirmation() {
    setError("");
    setMessage("");

    if (!email) {
      setError("Banza wandike email yawe.");
      return;
    }

    setResending(true);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      if (error) throw error;

      setMessage("Twohereje indi link kuri email yawe. Reba inbox.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ntibyashobotse kohereza link. Ongera ugerageze."
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#090909",
        color: "#fff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "430px",
          background: "#151515",
          border: "1px solid #a98235",
          borderRadius: "18px",
          padding: "30px 24px",
          boxShadow: "0 10px 45px #000",
        }}
      >
        <Link
          href="/"
          style={{
            color: "#d9ad55",
            textDecoration: "none",
            fontWeight: "bold",
          }}
        >
          ← VIVAHUB
        </Link>

        <h1
          style={{
            textAlign: "center",
            fontSize: "32px",
            marginTop: "25px",
            color: "#e5bd69",
          }}
        >
          VIVA<span style={{ color: "#fff" }}>HUB</span>
        </h1>

        <h2 style={{ textAlign: "center", marginBottom: "8px" }}>
          {mode === "signup" ? "Fungura konti" : "Injira muri konti"}
        </h2>

        <p
          style={{
            textAlign: "center",
            color: "#aaa",
            fontSize: "14px",
            marginBottom: "25px",
          }}
        >
          {mode === "signup"
            ? "Iyandikishe muri VIVAHUB utangire urugendo rushya."
            : "Ongera winjire muri konti yawe ya VIVAHUB."}
        </p>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", marginBottom: "8px" }}>
            Email
          </label>

          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Andika email yawe"
            style={inputStyle}
          />

          <label style={{ display: "block", marginBottom: "8px" }}>
            Ijambo ry&apos;ibanga
          </label>

          <div style={passwordWrapper}>
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nibura inyuguti 6"
              style={passwordInput}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={eyeButton}
              aria-label={showPassword ? "Hisha password" : "Erekana password"}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          {mode === "signup" && (
            <>
              <label style={{ display: "block", marginBottom: "8px" }}>
                Emeza ijambo ry&apos;ibanga
              </label>

              <div style={passwordWrapper}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ongera wandike ijambo ry'ibanga"
                  style={passwordInput}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  style={eyeButton}
                  aria-label={
                    showConfirmPassword
                      ? "Hisha password"
                      : "Erekana password"
                  }
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </>
          )}

          {error && (
            <p style={{ color: "#ff7777", fontSize: "14px" }}>
              {error}
            </p>
          )}

          {message && (
            <p style={{ color: "#72d69b", fontSize: "14px" }}>
              {message}
            </p>
          )}

          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading
              ? "Tegereza..."
              : mode === "signup"
                ? "Fungura konti"
                : "Injira"}
          </button>
        </form>

        {waitingConfirmation && mode === "signup" && (
          <button
            type="button"
            onClick={resendConfirmation}
            disabled={resending}
            style={resendButton}
          >
            {resending ? "Tegereza..." : "Ongera wohereze email"}
          </button>
        )}

        <p
          style={{
            textAlign: "center",
            color: "#bbb",
            fontSize: "14px",
            marginTop: "22px",
          }}
        >
          {mode === "signup"
            ? "Usanzwe ufite konti?"
            : "Ntabwo urafungura konti?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signup" ? "login" : "signup");
              setError("");
              setMessage("");
              setWaitingConfirmation(false);
            }}
            style={{
              background: "none",
              border: "none",
              color: "#e5bd69",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {mode === "signup" ? "Injira hano" : "Iyandikishe"}
          </button>
        </p>
      </section>
    </main>
  );
}

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginBottom: "18px",
  borderRadius: "9px",
  border: "1px solid #555",
  background: "#222",
  color: "#fff",
  fontSize: "16px",
  boxSizing: "border-box" as const,
};

const passwordWrapper = {
  position: "relative" as const,
  width: "100%",
  marginBottom: "18px",
};

const passwordInput = {
  ...inputStyle,
  marginBottom: "0",
  paddingRight: "52px",
};

const eyeButton = {
  position: "absolute" as const,
  right: "12px",
  top: "50%",
  transform: "translateY(-50%)",
  background: "none",
  border: "none",
  color: "#e5bd69",
  cursor: "pointer",
  fontSize: "19px",
};

const buttonStyle = {
  width: "100%",
  padding: "15px",
  borderRadius: "9px",
  border: "none",
  background: "linear-gradient(135deg, #f0cf83, #a87928)",
  color: "#111",
  fontSize: "16px",
  fontWeight: "bold" as const,
  cursor: "pointer",
};

const resendButton = {
  width: "100%",
  marginTop: "12px",
  padding: "12px",
  borderRadius: "9px",
  border: "1px solid #a98235",
  background: "transparent",
  color: "#e5bd69",
  fontSize: "14px",
  cursor: "pointer",
};
          
