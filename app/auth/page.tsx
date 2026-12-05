
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type AuthMode = "login" | "signup" | "forgot" | "reset";

const gold = "#D6AD55";

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("login");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState(false);

  function notify(value: string, isError = false) {
    setMessage(value);
    setErrorMessage(isError);
  }

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      if (data.session) {
        router.replace("/");
        return;
      }

      setChecking(false);
    }

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;

        if (event === "PASSWORD_RECOVERY") {
          setMode("reset");
          setMessage("");
          setChecking(false);
          return;
        }

        if (
          session &&
          (event === "SIGNED_IN" || event === "INITIAL_SESSION")
        ) {
          router.replace("/");
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  function changeMode(next: AuthMode) {
    setMode(next);
    setPassword("");
    setConfirmPassword("");
    notify("");
  }

  async function handleGoogleLogin() {
    setLoading(true);
    notify("");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      notify(error.message, true);
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    notify("");

    if (
      (mode === "signup" || mode === "reset") &&
      password !== confirmPassword
    ) {
      notify("Passwords do not match.", true);
      setLoading(false);
      return;
    }

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        notify(error.message, true);
        setLoading(false);
      } else {
        router.replace("/");
        router.refresh();
      }
      return;
    }

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (error) {
        notify(error.message, true);
      } else if (data.session) {
        router.replace("/");
        router.refresh();
      } else {
        notify("Check your email to confirm your account.");
      }
    }

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });

      if (error) {
        notify(error.message, true);
      } else {
        notify("Password reset instructions have been sent to your email.");
      }
    }

    if (mode === "reset") {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        notify(error.message, true);
      } else {
        notify("Your password has been updated successfully.");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      }
    }

    setLoading(false);
  }

  const page: React.CSSProperties = {
    minHeight: "100vh",
    width: "100%",
    background: "#080808",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "35px 18px",
    boxSizing: "border-box",
    fontFamily: "Arial, sans-serif",
  };

  const field: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    background: "#080808",
    border: "1px solid #51452F",
    borderRadius: "9px",
    padding: "14px",
    color: "#FFFFFF",
    fontSize: "15px",
    outline: "none",
  };

  const label: React.CSSProperties = {
    display: "block",
    color: "#D6D0C5",
    fontSize: "13px",
    marginBottom: "9px",
    fontWeight: 600,
  };

  const goldButton: React.CSSProperties = {
    width: "100%",
    padding: "15px",
    border: "none",
    borderRadius: "9px",
    background: "linear-gradient(90deg, #B88A35, #E0BD68)",
    color: "#080808",
    fontSize: "15px",
    fontWeight: 900,
    cursor: "pointer",
  };

  if (checking) {
    return (
      <main style={page}>
        <p style={{ color: gold }}>Loading VIVAHUB...</p>
      </main>
    );
  }

  return (
    <main style={page}>
      <section
        style={{
          width: "100%",
          maxWidth: "440px",
          background: "#111111",
          border: "1px solid #594728",
          borderRadius: "18px",
          padding: "32px 25px",
          boxSizing: "border-box",
          boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
        }}
      >
        <Link
          href="/"
          style={{
            display: "block",
            textAlign: "center",
            color: gold,
            fontSize: "30px",
            fontWeight: 900,
            letterSpacing: "4px",
            textDecoration: "none",
          }}
        >
          VIVAHUB
        </Link>

        <h1
          style={{
            textAlign: "center",
            fontSize: "25px",
            margin: "27px 0 9px",
            color: "#FFFFFF",
          }}
        >
          {mode === "login"
            ? "Welcome Back"
            : mode === "signup"
            ? "Create Your Account"
            : mode === "forgot"
            ? "Forgot Password?"
            : "Choose a New Password"}
        </h1>

        <p
          style={{
            textAlign: "center",
            color: "#AAA49A",
            fontSize: "13px",
            lineHeight: 1.7,
            marginBottom: "25px",
          }}
        >
          {mode === "login"
            ? "Log in to continue to VIVAHUB."
            : mode === "signup"
            ? "Join the VIVAHUB community today."
            : mode === "forgot"
            ? "Enter your email to receive a password reset link."
            : "Enter and confirm your new password."}
        </p>

        {(mode === "login" || mode === "signup") && (
          <>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px",
                background: "#191919",
                border: "1px solid #594728",
                borderRadius: "9px",
                color: "#FFFFFF",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <span style={{ color: gold, marginRight: "10px" }}>G</span>
              Continue with Google
            </button>

            <div
              style={{
                textAlign: "center",
                color: "#77716A",
                fontSize: "11px",
                margin: "22px 0",
                letterSpacing: "1px",
              }}
            >
              OR CONTINUE WITH EMAIL
            </div>
          </>
        )}

        <form onSubmit={handleSubmit}>
          {mode !== "reset" && (
            <div style={{ marginBottom: "19px" }}>
              <label style={label}>Email Address</label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                style={field}
              />
            </div>
          )}

          {mode !== "forgot" && (
            <div style={{ marginBottom: "19px" }}>
              <label style={label}>
                {mode === "reset" ? "New Password" : "Password"}
              </label>

              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  style={field}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    background: "#292215",
                    border: "1px solid #594728",
                    borderRadius: "9px",
                    color: gold,
                    padding: "0 12px",
                    cursor: "pointer",
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          )}

          {(mode === "signup" || mode === "reset") && (
            <div style={{ marginBottom: "19px" }}>
              <label style={label}>Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your password"
                style={field}
              />
            </div>
          )}

          {mode === "login" && (
            <div style={{ textAlign: "right", marginBottom: "20px" }}>
              <button
                type="button"
                onClick={() => changeMode("forgot")}
                style={{
                  background: "none",
                  border: "none",
                  color: gold,
                  cursor: "pointer",
                  fontSize: "13px",
                }}
              >
                Forgot Password?
              </button>
            </div>
          )}

          {message && (
            <p
              role="status"
              style={{
                padding: "12px",
                borderRadius: "8px",
                background: errorMessage ? "#351717" : "#292215",
                color: errorMessage ? "#FFAAAA" : "#E8CD8C",
                border: `1px solid ${errorMessage ? "#713333" : "#594728"}`,
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              {message}
            </p>
          )}

          <button type="submit" disabled={loading} style={goldButton}>
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Log In"
              : mode === "signup"
              ? "Create Account"
              : mode === "forgot"
              ? "Send Reset Link"
              : "Update Password"}
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            color: "#AAA49A",
            fontSize: "13px",
            marginTop: "24px",
          }}
        >
          {mode === "login" && (
            <>
              Don&apos;t have an account?{" "}
              <button
                onClick={() => changeMode("signup")}
                style={{
                  color: gold,
                  background: "none",
                  border: "none",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Sign Up
              </button>
            </>
          )}

          {mode === "signup" && (
            <>
              Already registered?{" "}
              <button
                onClick={() => changeMode("login")}
                style={{
                  color: gold,
                  background: "none",
                  border: "none",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Log In
              </button>
            </>
          )}

          {(mode === "forgot" || mode === "reset") && (
            <button
              onClick={() => changeMode("login")}
              style={{
                color: gold,
                background: "none",
                border: "none",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Back to Log In
            </button>
          )}
        </div>

        <div
          style={{
            borderTop: "1px solid #382F20",
            marginTop: "27px",
            paddingTop: "19px",
            textAlign: "center",
          }}
        >
          <Link
            href="/"
            style={{
              color: gold,
              textDecoration: "none",
              fontSize: "13px",
            }}
          >
            ← Return to VIVAHUB Home
          </Link>
          <p style={{ color: "#716B61", fontSize: "11px", marginTop: "17px" }}>
            © 2026 VIVAHUB. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
            }
        
