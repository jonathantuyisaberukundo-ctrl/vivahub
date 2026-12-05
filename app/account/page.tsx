
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  country: string;
};

const initialProfile: Profile = {
  id: "",
  username: "",
  display_name: "",
  bio: "",
  avatar_url: "",
  country: "Rwanda",
};

export default function AccountPage() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) {
          setMessage("Please log in to access your account.");
          setLoading(false);
          return;
        }

        const user = authData.user;
        setUserEmail(user.email || "");

        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (error) {
          setMessage(error.message);
        } else if (data) {
          setProfile({
            id: user.id,
            username: data.username || "",
            display_name: data.display_name || "",
            bio: data.bio || "",
            avatar_url: data.avatar_url || "",
            country: data.country || "Rwanda",
          });
        } else {
          setProfile((current) => ({
            ...current,
            id: user.id,
          }));
        }
      } catch {
        setMessage("Unable to load your profile. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function updateField(field: keyof Profile, value: string) {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!profile.display_name.trim()) {
      setMessage("Please enter your display name.");
      return;
    }

    if (!profile.username.trim()) {
      setMessage("Please enter a username.");
      return;
    }

    setSaving(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        setMessage("Your session has expired. Please log in again.");
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .upsert(
          {
            id: authData.user.id,
            username: profile.username.trim().toLowerCase(),
            display_name: profile.display_name.trim(),
            bio: profile.bio.trim(),
            avatar_url: profile.avatar_url.trim(),
            country: profile.country.trim(),
          },
          { onConflict: "id" }
        );

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Your profile has been saved successfully.");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <p className="text-[#D4AF37]">Loading your profile...</p>
      </main>
    );
  }

  if (!profile.id) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
        <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/40 bg-[#111111] p-8 text-center">
          <h1 className="text-3xl font-bold text-[#D4AF37]">
            VIVAHUB
          </h1>
          <p className="mt-4 text-gray-300">{message}</p>
          <Link
            href="/auth"
            className="mt-6 inline-block rounded-lg bg-[#D4AF37] px-6 py-3 font-bold text-black"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-8 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-extrabold tracking-wider text-[#D4AF37]"
          >
            VIVAHUB
          </Link>

          <Link
            href="/"
            className="rounded-lg border border-[#D4AF37]/50 px-4 py-2 text-sm text-[#D4AF37]"
          >
            Home
          </Link>
        </header>

        <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#111111] p-6 shadow-2xl sm:p-8">
          <div className="mb-8 text-center">
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#D4AF37] bg-[#222222]">
              {profile.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt="Profile"
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-[#D4AF37]">
                  {profile.display_name.charAt(0).toUpperCase() || "V"}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold text-[#D4AF37]">
              My Account
            </h1>

            <p className="mt-2 break-all text-sm text-gray-400">
              {userEmail}
            </p>

            <p className="mt-2 text-sm text-gray-300">
              Manage your VIVAHUB profile.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Display Name
              </label>
              <input
                type="text"
                value={profile.display_name}
                onChange={(e) =>
                  updateField("display_name", e.target.value)
                }
                placeholder="Your name"
                className="w-full rounded-lg border border-gray-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Username
              </label>
              <input
                type="text"
                value={profile.username}
                onChange={(e) =>
                  updateField("username", e.target.value)
                }
                placeholder="Choose a username"
                className="w-full rounded-lg border border-gray-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                About Me
              </label>
              <textarea
                value={profile.bio}
                onChange={(e) =>
                  updateField("bio", e.target.value)
                }
                placeholder="Tell the community about yourself..."
                rows={4}
                className="w-full rounded-lg border border-gray-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Profile Picture URL
              </label>
              <input
                type="url"
                value={profile.avatar_url}
                onChange={(e) =>
                  updateField("avatar_url", e.target.value)
                }
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-lg border border-gray-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]"
              />
              <p className="mt-2 text-xs text-gray-500">
                Image upload will be added when profile storage is configured.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Country
              </label>
              <select
                value={profile.country}
                onChange={(e) =>
                  updateField("country", e.target.value)
                }
                className="w-full rounded-lg border border-gray-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]"
              >
                <option value="Rwanda">Rwanda</option>
                <option value="Uganda">Uganda</option>
                <option value="Kenya">Kenya</option>
                <option value="Tanzania">Tanzania</option>
                <option value="Burundi">Burundi</option>
                <option value="DR Congo">DR Congo</option>
                <option value="Nigeria">Nigeria</option>
                <option value="Ghana">Ghana</option>
                <option value="South Africa">South Africa</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {message && (
              <div className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-3 text-sm text-[#D4AF37]">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#D4AF37] px-6 py-4 font-bold text-black transition hover:bg-[#f0cf65] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        <footer className="mt-8 text-center text-sm text-gray-500">
          VIVAHUB — Connect. Discover. Enjoy.
        </footer>
      </div>
    </main>
  );
    }
    
