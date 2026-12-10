export function enquiryEmailHref(email: string, subject: string, body?: string) {
  const message = body ? `&body=${encodeURIComponent(body)}` : "";
  return `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(subject)}${message}`;
}
