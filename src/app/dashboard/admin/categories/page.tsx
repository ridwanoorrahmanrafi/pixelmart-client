"use client";

import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types";

function AdminCategoriesContent() {
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Category[]>("/api/categories/admin/all", { auth: true });
      setCats(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load(); });
    return () => cancelAnimationFrame(id);
  }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/categories", { method: "POST", auth: true, body: { name, description } });
      setName("");
      setDescription("");
      toast.success("Category created");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create category.");
    }
  };

  const toggle = async (c: Category) => {
    try {
      await apiFetch(`/api/categories/${c.id}`, { method: "PATCH", auth: true, body: { isActive: !c.isActive } });
      toast.success("Category updated");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const remove = async (id: string) => {
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE", auth: true });
      toast.success("Category deleted");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <DashboardShell role="admin" title="Categories" subtitle="Create, toggle visibility, or remove unused marketplace categories">
      <div className="space-y-6">
        <form onSubmit={create} className="pm-card p-5 grid gap-3 sm:grid-cols-12 items-end">
          <div className="sm:col-span-4 space-y-1">
            <label className="text-xs font-semibold text-ink">Category Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="3D Models" className="pm-input" />
          </div>
          <div className="sm:col-span-6 space-y-1">
            <label className="text-xs font-semibold text-ink">Description</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short summary..." className="pm-input" />
          </div>
          <button type="submit" className="sm:col-span-2 pm-btn-primary py-2.5 text-xs"><Plus className="h-4 w-4" /> Add</button>
        </form>

        {loading ? (
          <div className="py-16 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : (
          <div className="pm-card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {cats.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 font-semibold text-ink">{c.name}</td>
                    <td className="p-4 font-mono text-xs text-ink-muted">{c.slug}</td>
                    <td className="p-4"><StatusBadge status={c.isActive ? "active" : "archived"} label={c.isActive ? "active" : "hidden"} /></td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => void toggle(c)} className="pm-btn-outline px-2.5 py-1 text-xs">{c.isActive ? "Disable" : "Enable"}</button>
                        <button type="button" onClick={() => void remove(c.id)} className="rounded-lg border border-line p-1.5 text-danger hover:bg-rose-50 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export default function AdminCategoriesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminCategoriesContent />
    </ProtectedRoute>
  );
}
