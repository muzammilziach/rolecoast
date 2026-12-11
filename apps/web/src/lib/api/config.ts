export function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;

  if (!url) {
    throw new Error(
      "The API is not configured. Set NEXT_PUBLIC_API_URL (for example http://localhost:3001/api/v1).",
    );
  }

  return url.replace(/\/+$/, "");
}
