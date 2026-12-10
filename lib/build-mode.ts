export function isStaticExport(env: Record<string, string | undefined> = process.env) {
  return env.VERCEL !== "1" && env.STUDIO_DALO_STATIC_EXPORT === "1";
}
