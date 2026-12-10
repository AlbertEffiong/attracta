export async function uploadAdminImage(file) {
  const body = new FormData();
  body.append("file", file);

  const response = await fetch("/api/admin/uploads", {
    method: "POST",
    credentials: "include",
    body
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "image file too large .");
  }

  return data.url;
}
