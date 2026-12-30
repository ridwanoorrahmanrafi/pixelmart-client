"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Upload } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types";

function AddProductContent() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [previewImages, setPreviewImages] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tags, setTags] = useState("");
  const [software, setSoftware] = useState("");
  const [fileType, setFileType] = useState("ZIP");
  const [fileSize, setFileSize] = useState("");
  const [productFile, setProductFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<Category[]>("/api/categories").then((res) => {
      const list = res.data || [];
      setCategories(list);
      if (list[0]) setCategoryId(list[0].id);
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!productFile) {
      toast.error("Please select the downloadable digital product file.");
      return;
    }
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("title", title);
      form.append("categoryId", categoryId);
      form.append("shortDescription", shortDescription);
      form.append("fullDescription", fullDescription);
      form.append("thumbnailUrl", thumbnailUrl);
      form.append("previewImages", previewImages);
      form.append("price", price);
      if (discountPrice) form.append("discountPrice", discountPrice);
      form.append("tags", tags);
      form.append("software", software);
      form.append("fileType", fileType);
      if (fileSize) form.append("fileSize", fileSize);
      form.append("productFile", productFile);

      await apiFetch("/api/products/seller", { method: "POST", auth: true, isFormData: true, body: form });
      toast.success("Product submitted with Pending status for Admin review!");
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell role="seller" title="Add Product" subtitle="New listings enter Pending status until approved by an Admin">
      <form onSubmit={handleSubmit} className="pm-card p-6 sm:p-8 space-y-5 max-w-3xl">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Product Name *</label>
            <input required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nova SaaS UI Kit" className="pm-input" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Category *</label>
            <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="pm-input">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Short Description *</label>
          <input required minLength={10} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Concise one-line pitch for marketplace cards" className="pm-input" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Full Description *</label>
          <textarea required minLength={20} rows={4} value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} placeholder="Explain what is included, licensing, and software requirements..." className="pm-input" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Thumbnail Image URL *</label>
            <input required value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://..." className="pm-input" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Preview Images (comma-separated)</label>
            <input value={previewImages} onChange={(e) => setPreviewImages(e.target.value)} placeholder="https://..., https://..." className="pm-input" />
          </div>
        </div>

        <div className="grid sm:grid-cols-4 gap-4">
          <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Price ($) *</label><input type="number" step="0.01" min={1} required value={price} onChange={(e) => setPrice(e.target.value)} className="pm-input" /></div>
          <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Discount ($)</label><input type="number" step="0.01" min={1} value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} className="pm-input" /></div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">File Type *</label>
            <select value={fileType} onChange={(e) => setFileType(e.target.value)} className="pm-input">
              {["ZIP", "FIG", "PDF", "SVG", "PPTX", "KEY", "PNG", "PSD", "EPUB"].map((ft) => <option key={ft}>{ft}</option>)}
            </select>
          </div>
          <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">File Size Label</label><input value={fileSize} onChange={(e) => setFileSize(e.target.value)} placeholder="Auto" className="pm-input" /></div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Tags (comma-separated)</label><input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="saas, ui kit, figma" className="pm-input" /></div>
          <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Software (comma-separated)</label><input value={software} onChange={(e) => setSoftware(e.target.value)} placeholder="Figma, Next.js" className="pm-input" /></div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Digital Product File (Private Storage) *</label>
          <input
            type="file"
            required
            onChange={(e) => setProductFile(e.target.files?.[0] || null)}
            className="pm-input cursor-pointer"
          />
          <p className="text-[11px] text-ink-muted">Stored privately outside public web paths; only verified buyers, you, and admins can download it.</p>
        </div>

        <button type="submit" disabled={submitting} className="pm-btn-primary">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Submit for Admin Approval
        </button>
      </form>
    </DashboardShell>
  );
}

export default function AddProductPage() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <AddProductContent />
    </ProtectedRoute>
  );
}
