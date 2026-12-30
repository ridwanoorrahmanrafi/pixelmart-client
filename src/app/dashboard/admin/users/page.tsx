"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { UserProfile, UserRole } from "@/types";

function AdminUsersContent() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<UserProfile | null>(null);

  const load = async (q = search) => {
    setLoading(true);
    try {
      const res = await apiFetch<UserProfile[]>(`/api/users/admin/all?limit=50${q ? `&search=${encodeURIComponent(q)}` : ""}`, { auth: true });
      setUsers(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load(""); });
    return () => cancelAnimationFrame(id);
  }, []);

  const changeRole = async (id: string, role: UserRole) => {
    try {
      await apiFetch(`/api/users/admin/${id}/role`, { method: "PATCH", auth: true, body: { role } });
      toast.success(`Role updated to ${role}`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change role.");
    }
  };

  const toggleBlock = async (u: UserProfile) => {
    const next = u.status === "blocked" ? "active" : "blocked";
    try {
      await apiFetch(`/api/users/admin/${u.id}/status`, { method: "PATCH", auth: true, body: { status: next } });
      toast.success(`User ${next}`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status.");
    }
  };

  return (
    <DashboardShell role="admin" title="User Management" subtitle="Control roles (sole active Admin protected) and block/unblock access">
      <div className="space-y-5">
        <div className="flex gap-2 max-w-md">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="pm-input" />
          <button type="button" onClick={() => void load(search)} className="pm-btn-primary text-xs">Search</button>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : (
          <div className="pm-card overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Registered</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-canvas/60">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={u.image || "/assets/avatars/buyer-1.svg"} alt={u.name} className="h-9 w-9 rounded-full object-cover border border-line shrink-0" />
                        <div>
                          <p className="font-semibold text-ink">{u.name}</p>
                          <p className="text-xs text-ink-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <select
                        value={u.role}
                        onChange={(e) => void changeRole(u.id, e.target.value as UserRole)}
                        className="pm-input w-auto py-1 text-xs"
                      >
                        <option value="buyer">buyer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="p-4"><StatusBadge status={u.status} /></td>
                    <td className="p-4 text-xs text-ink-secondary">{formatDate(u.createdAt)}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setSelected(u)} className="pm-btn-outline px-2.5 py-1 text-xs">Details</button>
                        <button
                          type="button"
                          onClick={() => void toggleBlock(u)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            u.status === "blocked" ? "border-emerald-200 bg-emerald-50 text-ok" : "border-rose-200 bg-rose-50 text-danger"
                          }`}
                        >
                          {u.status === "blocked" ? "Unblock" : "Block"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(selected)} title="User Details" onClose={() => setSelected(null)}>
        {selected && (
          <dl className="space-y-2 text-sm">
            <div><dt className="text-xs text-ink-muted">Name</dt><dd className="font-semibold">{selected.name}</dd></div>
            <div><dt className="text-xs text-ink-muted">Email</dt><dd>{selected.email}</dd></div>
            <div><dt className="text-xs text-ink-muted">Role / Status</dt><dd className="flex gap-2 mt-1"><StatusBadge status={selected.role} /><StatusBadge status={selected.status} /></dd></div>
            <div><dt className="text-xs text-ink-muted">Phone</dt><dd>{selected.phone || "—"}</dd></div>
            <div><dt className="text-xs text-ink-muted">Bio</dt><dd className="text-ink-secondary">{selected.bio || "—"}</dd></div>
          </dl>
        )}
      </Modal>
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminUsersContent />
    </ProtectedRoute>
  );
}
