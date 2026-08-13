"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { type PickedMedia } from "./MediaPicker";
import { AvatarCropEditor } from "./AvatarEditor";
import { Icon } from "./Icon";

export type AccountInitial = {
  fullName: string;
  email: string;
  avatar: PickedMedia | null;
  showInDirectory: boolean;
};

export function AccountForm({ initial }: { initial: AccountInitial }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initial.fullName);
  const [avatar, setAvatar] = useState<PickedMedia | null>(initial.avatar);
  const [showInDirectory, setShowInDirectory] = useState(initial.showInDirectory);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New state for avatar editing
  const [editorOpen, setEditorOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Password
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageToCrop(file);
      setEditorOpen(true);
    }
  };

  const handleAvatarSave = async (croppedImage: Blob) => {
    setEditorOpen(false);
    setBusy(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', croppedImage, `avatar-${Date.now()}.png`);
    formData.append('kind', 'avatar');
    formData.append('alt', 'User avatar');

    try {
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload image.');
      }
      
      const { media: newMedia } = await response.json();
      
      setAvatar(newMedia);
      
      // 3. Save profile with new avatar ID
      await saveProfile(newMedia.id);

    } catch (e) {
      setError(e instanceof Error ? e.message : "Avatar upload failed.");
    } finally {
      setBusy(false);
    }
  };

  async function saveProfile(newAvatarId?: string) {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const payload = {
        fullName,
        avatarMediaId: newAvatarId ?? avatar?.id ?? null,
        showInDirectory,
      };
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Save failed.");
      setSaved(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword() {
    setPwMsg(null);
    setPwBusy(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
      });
      const j = await res.json();
      setPwMsg(res.ok ? "Password updated." : j.error ?? "Failed.");
      if (res.ok) {
        setCurPw("");
        setNewPw("");
      }
    } catch {
      setPwMsg("Something went wrong. Please try again.");
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-box border border-base-300 bg-base-100 p-6">
        <h2 className="text-lg font-semibold">Profile</h2>
        {error && <div role="alert" className="alert alert-error mt-3 text-sm"><span>{error}</span></div>}
        {saved && <div role="status" className="alert alert-success mt-3 text-sm"><span>Saved.</span></div>}
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          
          {/* Avatar Section */}
          <div className="grid gap-2 content-start">
            <span className="text-sm font-medium">Profile picture</span>
            <div className="flex items-center gap-4">
              <div className="avatar">
                <div className="w-24 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                  <Image
                    src={avatar?.url || '/default-avatar.svg'}
                    alt="User avatar"
                    width={96}
                    height={96}
                    unoptimized
                    onError={(e) => { e.currentTarget.src = '/default-avatar.svg'; }}
                  />
                </div>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/png, image/jpeg"
              />
              <button 
                type="button" 
                className="btn btn-sm btn-outline" 
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
              >
                Change
              </button>
            </div>
          </div>

          <div className="grid content-start gap-4">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Full name</span>
              <input className="input input-bordered" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Email</span>
              <input className="input input-bordered" value={initial.email} disabled />
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="toggle toggle-primary mt-0.5"
                checked={showInDirectory}
                onChange={(e) => setShowInDirectory(e.target.checked)}
              />
              <span>
                <span className="font-medium">Show me in the member directory</span>
                <span className="mt-0.5 block text-base-content/60">
                  Your name, organisation, and membership plan become visible to fellow members in the portal.
                </span>
              </span>
            </label>
          </div>
        </div>
        <button type="button" className="btn btn-primary mt-5" onClick={() => saveProfile()} disabled={busy}>
          {busy ? <span className="loading loading-spinner loading-sm" /> : <Icon name="check" size={16} weight="bold" />}
          Save profile
        </button>
      </section>

      <section className="rounded-box border border-base-300 bg-base-100 p-6">
        <h2 className="text-lg font-semibold">Change password</h2>
        {pwMsg && <p className="mt-2 text-sm text-base-content/70">{pwMsg}</p>}
        <div className="mt-4 grid gap-4 sm:max-w-sm">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Current password</span>
            <input type="password" className="input input-bordered" value={curPw} onChange={(e) => setCurPw(e.target.value)} autoComplete="current-password" />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">New password</span>
            <input type="password" className="input input-bordered" value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" minLength={8} />
            <span className="text-xs text-base-content/70">At least 8 characters.</span>
          </label>
          <button type="button" className="btn btn-outline w-fit" onClick={changePassword} disabled={newPw.length < 8 || pwBusy}>
            {pwBusy ? <span className="loading loading-spinner loading-sm" /> : null}
            Update password
          </button>
        </div>
      </section>

      <AvatarCropEditor
        open={editorOpen}
        image={imageToCrop}
        onClose={() => setEditorOpen(false)}
        onSave={handleAvatarSave}
      />
    </div>
  );
}