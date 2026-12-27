const key = "valthor-utm";
const names = ["utm_source", "utm_medium", "utm_campaign"];

export function rememberUtm() {
  const q = new URLSearchParams(location.search);
  const found = Object.fromEntries(
    names.filter((n) => q.get(n)).map((n) => [n, q.get(n)!.slice(0, 100)]),
  );
  if (!Object.keys(found).length) return;
  try {
    sessionStorage.setItem(key, JSON.stringify(found));
  } catch {}
}

export function submissionMeta(): Record<string, string> {
  let utm: Record<string, string> = {};
  try {
    utm = JSON.parse(sessionStorage.getItem(key) || "{}");
  } catch {}
  return { ...utm, source: location.pathname };
}
