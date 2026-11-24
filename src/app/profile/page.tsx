"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "../../components/AppShell";
import { useAuth } from "../../hooks/useAuth";
import { getSupabase } from "../../lib/supabase";
import {
  clearAllLocalData,
  loadAvatar,
  loadUserName,
  saveAvatar,
  saveUserName,
} from "../../lib/storage";

const EMOJIS = [
  "😀", "😎", "🤓", "😊", "🥳", "😴", "🚀", "💰",
  "🏦", "🐯", "🦁", "🐼", "🦊", "🐸", "🌸", "🌈",
  "⭐", "🔥", "💎", "🎯", "🏆", "👑", "💼", "⚽",
];

function initialOf(name: string | null, email: string | null): string {
  const from = (name ?? email ?? "?").trim();
  return from ? from.charAt(0).toUpperCase() : "?";
}

export default function ProfilePage() {
  const router = useRouter();
  const auth = useAuth();

  const [nameInput, setNameInput] = useState("");
  const [nameMsg, setNameMsg] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [avatarMsg, setAvatarMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);
  const [localAvatar, setLocalAvatar] = useState<{
    emoji: string | null;
    url: string | null;
  }>({ emoji: null, url: null });
  const fileRef = useRef<HTMLInputElement>(null);

  // Local-only fallback for the avatar when there is no cloud account.
  useEffect(() => {
    setLocalAvatar(loadAvatar());
  }, []);

  useEffect(() => {
    if (auth.displayName) setNameInput(auth.displayName);
    else if (!auth.user) setNameInput(loadUserName() ?? "");
  }, [auth.displayName, auth.user]);

  const signedIn = Boolean(auth.user);
  const avatarUrl = signedIn ? auth.avatarUrl : localAvatar.url;
  const avatarEmoji = signedIn ? auth.avatarEmoji : localAvatar.emoji;
  const displayName = auth.displayName ?? loadUserName();
  const email = auth.user?.email ?? null;

  async function saveName() {
    const name = nameInput.trim();
    if (!name) {
      setNameMsg("Please enter a name.");
      return;
    }
    setSaving(true);
    setNameMsg(null);
    saveUserName(name);
    if (signedIn) {
      const res = await auth.updateProfile({ displayName: name });
      setNameMsg(res.ok ? "Name updated." : (res.message ?? "Could not save."));
    } else {
      setNameMsg("Name saved on this device.");
    }
    setSaving(false);
  }

  async function changePassword() {
    if (newPassword.length < 6) {
      setPasswordMsg("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg("The two passwords do not match.");
      return;
    }
    setSaving(true);
    setPasswordMsg(null);
    const res = await auth.updatePassword(newPassword);
    setPasswordMsg(res.ok ? "Password changed." : (res.message ?? "Could not change password."));
    if (res.ok) {
      setNewPassword("");
      setConfirmPassword("");
    }
    setSaving(false);
  }

  async function pickEmoji(emoji: string | null) {
    setAvatarMsg(null);
    if (signedIn) {
      const res = await auth.updateProfile({ avatarEmoji: emoji });
      setAvatarMsg(res.ok ? "Emoji updated." : (res.message ?? "Could not save."));
    } else {
      const next = { emoji, url: localAvatar.url };
      saveAvatar(next);
      setLocalAvatar(next);
      setAvatarMsg("Emoji saved on this device.");
    }
  }

  async function uploadPhoto(file: File) {
    const supabase = getSupabase();
    if (!supabase || !auth.user) {
      setAvatarMsg("Sign in to upload a photo, or check cloud sync is set up.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setAvatarMsg("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarMsg("Please choose a photo smaller than 5 MB.");
      return;
    }
    setUploading(true);
    setAvatarMsg(null);
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${auth.user.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: file.type });
    if (error) {
      setAvatarMsg(`Upload failed: ${error.message}`);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const res = await auth.updateProfile({ avatarUrl: data.publicUrl });
    setAvatarMsg(
      res.ok ? "Photo updated." : (res.message ?? "Photo uploaded, but could not save it to your profile.")
    );
    setUploading(false);
  }

  async function removePhoto() {
    setAvatarMsg(null);
    if (signedIn) {
      const res = await auth.updateProfile({ avatarUrl: null });
      setAvatarMsg(res.ok ? "Photo removed." : (res.message ?? "Could not remove."));
    } else {
      const next = { emoji: localAvatar.emoji, url: null };
      saveAvatar(next);
      setLocalAvatar(next);
      setAvatarMsg("Photo removed from this device.");
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6 p-5">
        <h1 className="text-2xl font-bold">Profile</h1>

      {/* Who you are */}
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-800 text-3xl">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <span>{avatarEmoji ?? initialOf(displayName, email)}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">
              {displayName ?? "Welcome to WealthOS"}
            </p>
            <p className="truncate text-sm text-neutral-400">
              {email ?? "Not signed in"}
            </p>
            <p className="mt-1 text-xs text-green-400">
              {signedIn ? "✓ Account syncing" : "Local only — sign in to sync"}
            </p>
          </div>
        </div>

        {!signedIn && auth.configured ? (
          <Link
            href="/auth"
            className="mt-4 block rounded-lg bg-white px-3 py-2 text-center text-sm font-semibold text-black hover:bg-neutral-200"
          >
            Sign in to sync
          </Link>
        ) : null}
        {!auth.configured ? (
          <p className="mt-4 text-sm text-neutral-400">
            Cloud sync is not set up yet — your profile stays on this device
            for now.
          </p>
        ) : null}
      </section>

      {/* Display name */}
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
        <h2 className="font-bold">Display name</h2>
        <p className="mt-1 text-sm text-neutral-400">
          This is the name the app greets you with.
        </p>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your name"
            className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-white"
          />
          <button
            type="button"
            onClick={saveName}
            disabled={saving}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
          >
            Save
          </button>
        </div>
        {nameMsg ? <p className="mt-2 text-sm text-neutral-300">{nameMsg}</p> : null}
      </section>

      {/* Avatar: emoji + photo */}
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
        <h2 className="font-bold">Display emoji &amp; photo</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Pick an emoji, or upload a photo. The photo is used if you have
          both.
        </p>
        <div className="mt-3 grid grid-cols-8 gap-2">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => void pickEmoji(emoji)}
              aria-label={`Use ${emoji} as avatar`}
              className={`flex h-10 items-center justify-center rounded-lg text-2xl ${
                avatarEmoji === emoji
                  ? "bg-green-600"
                  : "bg-neutral-800 hover:bg-neutral-700"
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void pickEmoji(null)}
            className="rounded-lg border border-neutral-700 px-3 py-2 text-sm font-semibold hover:bg-neutral-800"
          >
            Remove emoji
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading || !signedIn}
            className="rounded-lg border border-neutral-700 px-3 py-2 text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50"
          >
            {uploading ? "Uploading…" : "Upload photo"}
          </button>
          {avatarUrl ? (
            <button
              type="button"
              onClick={() => void removePhoto()}
              className="rounded-lg border border-neutral-700 px-3 py-2 text-sm font-semibold hover:bg-neutral-800"
            >
              Remove photo
            </button>
          ) : null}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void uploadPhoto(file);
              e.target.value = "";
            }}
          />
        </div>
        {!signedIn ? (
          <p className="mt-2 text-sm text-neutral-400">
            Photo upload needs a signed-in account.
          </p>
        ) : null}
        {avatarMsg ? <p className="mt-2 text-sm text-neutral-300">{avatarMsg}</p> : null}
      </section>

      {/* Change password */}
      {signedIn ? (
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
          <h2 className="font-bold">Change password</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Signed in as {email}. Use at least 6 characters.
          </p>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password"
            autoComplete="new-password"
            className="mt-3 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-white"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            autoComplete="new-password"
            className="mt-2 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-white"
          />
          <button
            type="button"
            onClick={() => void changePassword()}
            disabled={saving}
            className="mt-3 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-200 disabled:opacity-50"
          >
            Change password
          </button>
          {passwordMsg ? (
            <p className="mt-2 text-sm text-neutral-300">{passwordMsg}</p>
          ) : null}
        </section>
      ) : null}

      {/* Log out */}
      {signedIn ? (
        <button
          type="button"
          onClick={() => {
            void auth.signOut().then(() => router.push("/"));
          }}
          className="w-full rounded-lg border border-neutral-700 px-3 py-2 text-sm font-semibold hover:bg-neutral-800"
        >
          Log out
        </button>
      ) : null}

      {/* Delete account — permanently removes the account, its synced
          data and the data on this device. */}
      {signedIn ? (
        <section className="rounded-2xl border border-red-900 bg-red-950/30 p-5">
          <h2 className="font-bold text-red-300">Delete my account</h2>
          <p className="mt-1 text-sm text-neutral-400">
            This permanently deletes your account, your synced data and the
            data on this device. This cannot be undone.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-3 rounded-lg border border-red-700 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-950"
            >
              Delete my account
            </button>
          ) : (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setSaving(true);
                  void auth.deleteAccount().then((result) => {
                    setSaving(false);
                    if (result.ok) {
                      clearAllLocalData();
                      router.push("/");
                    } else {
                      setDeleteMsg(
                        result.message ?? "Could not delete your account."
                      );
                    }
                  });
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                Yes, delete everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-neutral-600 px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
              >
                Keep my account
              </button>
            </div>
          )}
          {deleteMsg ? (
            <p className="mt-2 text-sm text-red-300">{deleteMsg}</p>
          ) : null}
          <p className="mt-3 text-xs text-neutral-500">
            You can also read how your data is handled in the{" "}
            <Link href="/privacy" className="underline hover:text-white">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      ) : null}
      </div>
    </AppShell>
  );
}
