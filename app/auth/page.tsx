
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type AuthMode = "login" | "signup" | "forgot" | "reset";

export default function AuthPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("login");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  function showMessage(
    text: string,
    type: "success" | "error" = "success"
  ) {
    setMessage(text);
    setMessageType(type);
  }

  function goToDashboard() {
    router.replace("/");
    router.refresh();
  }

  async function handleGoogleLogin() {
    setSubmitting(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`
      }
    });

    if (error) {
      showMessage(error.message, "error");
      setSubmitting(false);
    }
  }

  async function handleEmailAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    if (
      (mode === "signup" || mode === "reset") &&
      password !== confirmPassword
    ) {
      showMessage("Passwords do not match.", "error");
      setSubmitting(false);
      return;
    }

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) {
          showMessage(error.message, "error");
          setSubmitting(false);
          return;
        }

        goToDashboard();
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`
          }
        });

        if (error) {
          showMessage(error.message, "error");
        } else if (data.session) {
          goToDashboard();
          return;
        } else {
          showMessage(
            "Your account has been created. Check your email and click the confirmation link to activate your account."
          );
        }
      }

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth`
        });

        if (error) {
          showMessage(error.message, "error");
        } else {
          showMessage(
            "Password reset instructions have been sent to your email."
          );
        }
      }

      if (mode === "reset") {
        const { error } = await supabase.auth.updateUser({
          password
        });

        if (error) {
          showMessage(error.message, "error");
        } else {
          showMessage("Your password has been updated successfully.");
          setPassword("");
          setConfirmPassword("");
          setMode("login");
        }
      }
    } catch {
      showMessage("Something went wrong. Please try again.", "error");
    }

    setSubmitting(false);
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setMessage("");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-3xl border border-[#C49A45]/40 bg-[#111111] p-6 shadow-2xl shadow-black sm:p-8">
        <Link
          href="/"
          className="block text-center text-3xl font-black tracking-[0.2em] text-[#D6AD55]"
        >
          VIVAHUB<span className="text-white">.</span>
        </Link>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-bold text-white">
            {mode === "login"
              ? "Welcome Back"
              : mode === "signup"
              ? "Create Your Account"
              : mode === "forgot"
              ? "Reset Your Password"
              : "Choose a New Password"}
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            {mode === "login"
              ? "Log in to continue to VIVAHUB."
              : mode === "signup"
              ? "Join the VIVAHUB community today."
              : mode === "forgot"
              ? "Enter your email to receive a password reset link."
              : "Enter and confirm your new password."}
          </p>
        </div>

        {mode !== "forgot" && mode !== "reset" && (
          <>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-[#C49A45]/40 bg-[#1A1A1A] px-4 py-3 font-semibold text-white transition hover:bg-[#252525] disabled:opacity-50"
            >
              <span className="text-xl font-bold">G</span>
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-gray-500">
              <div className="h-px flex-1 bg-gray-700" />
              OR CONTINUE WITH EMAIL
              <div className="h-px flex-1 bg-gray-700" />
            </div>
          </>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4">
          {mode !== "reset" && (
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className="w-full rounded-xl border border-gray-700 bg-[#080808] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-[#D6AD55]"
              />
            </div>
          )}

          {mode !== "forgot" && (
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                {mode === "reset" ? "New Password" : "Password"}
              </label>

              <div className="flex rounded-xl border border-gray-700 bg-[#080808] transition focus-within:border-[#D6AD55]">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-white outline-none placeholder:text-gray-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="px-4 text-sm text-[#D6AD55]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          )}

          {(mode === "signup" || mode === "reset") && (
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Confirm Password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your password"
                className="w-full rounded-xl border border-gray-700 bg-[#080808] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-[#D6AD55]"
              />
            </div>
          )}

          {mode === "login" && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => changeMode("forgot")}
                className="text-sm text-[#D6AD55] transition hover:text-yellow-300"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {message && (
            <p
              role="status"
              className={`rounded-xl border p-3 text-sm ${
                messageType === "error"
                  ? "border-red-500/30 bg-red-500/10 text-red-300"
                  : "border-[#C49A45]/30 bg-[#C49A45]/10 text-[#E4C77D]"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-[#B88A35] to-[#E0BD68] px-4 py-3 font-bold text-black transition hover:brightness-110 disabled:opacity-50"
          >
            {submitting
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

        <div className="mt-6 text-center text-sm text-gray-400">
          {mode === "login" && (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => changeMode("signup")}
                className="font-bold text-[#D6AD55] hover:text-yellow-300"
              >
                Create Account
              </button>
            </>
          )}

          {mode === "signup" && (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => changeMode("login")}
                className="font-bold text-[#D6AD55] hover:text-yellow-300"
              >
                Log In
              </button>
            </>
          )}

          {mode === "forgot" && (
            <button
              type="button"
              onClick={() => changeMode("login")}
              className="font-bold text-[#D6AD55] hover:text-yellow-300"
            >
              Back to Log In
            </button>
          )}

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => changeMode("login")}
              className="font-bold text-[#D6AD55] hover:text-yellow-300"
            >
              Back to Log In
            </button>
          )}
        </div>

        <div className="mt-8 border-t border-[#C49A45]/20 pt-5">
          <Link
            href="/"
            className="block text-center text-sm text-gray-500 transition hover:text-[#D6AD55]"
          >
            Return to VIVAHUB Home
          </Link>

          <p className="mt-4 text-center text-xs text-gray-600">
            © 2026 VIVAHUB. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  );
}
  
