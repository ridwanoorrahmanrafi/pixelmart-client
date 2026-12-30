"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Loader2, Save, Upload } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";

export function ProfileEditor() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Photo uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: { name, image, phone, bio },
      });
      await refreshUser();
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pm-card p-6 sm:p-8 space-y-6 max-w-2xl">
      <div className="flex flex-wrap items-center gap-4">
        <img
          src={image || "/assets/avatars/buyer-1.svg"}
          alt={name || "User"}
          className="h-16 w-16 rounded-full object-cover border border-line"
        />
        <div className="space-y-1">
          <p className="font-display text-lg font-bold text-ink">{user?.name}</p>
          <p className="text-xs text-ink-muted">{user?.email}</p>
          <div className="flex gap-2 pt-0.5">
            {user?.role && <StatusBadge status={user.role} />}
            {user?.status && <StatusBadge status={user.status} />}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Display Name</label>
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="pm-input" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Email (Read-only)</label>
          <input disabled value={user?.email || ""} className="pm-input bg-surface-alt text-ink-muted" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" className="pm-input" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ink">Profile Photo URL</label>
            <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline cursor-pointer">
              <Upload className="h-3 w-3" /> {uploading ? "Uploading..." : "ImgBB"}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
            </label>
          </div>
          <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." className="pm-input" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-ink">Bio</label>
        <textarea rows={3} maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell the community about yourself..." className="pm-input" />
      </div>

      <button type="submit" disabled={saving || uploading} className="pm-btn-primary">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Profile
      </button>
    </form>
  );
}
