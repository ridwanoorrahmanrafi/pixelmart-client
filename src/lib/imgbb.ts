export async function uploadImageToImgBB(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) {
    throw new Error("ImgBB upload is not configured. Please paste a direct image URL instead.");
  }
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
    method: "POST",
    body: form,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.data?.url) {
    throw new Error(data?.error?.message || "Image upload failed.");
  }
  return String(data.data.url);
}
