// constants/translate-api.ts

type Lang = "en" | "ne";

// 1) Primary: LibreTranslate (sometimes rate-limits / blocks)
// 2) Fallback: MyMemory (free, no key, good for demos)
const PRIMARY = "https://libretranslate.de/translate";
const FALLBACK = "https://api.mymemory.translated.net/get";

function timeout(ms: number) {
  return new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Request timed out")), ms)
  );
}

async function postLibreTranslate(text: string, source: Lang, target: Lang) {
  const res = await Promise.race([
    fetch(PRIMARY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        source,
        target,
        format: "text",
      }),
    }),
    timeout(12000),
  ]);

  // If server returns HTML or non-JSON, this will throw, and we’ll fallback
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`);
  }

  const translated = data?.translatedText;
  if (!translated) throw new Error("No translatedText returned");

  return translated as string;
}

async function getMyMemory(text: string, source: Lang, target: Lang) {
  const url =
    `${FALLBACK}?q=${encodeURIComponent(text)}` +
    `&langpair=${source}|${target}`;

  const res = await Promise.race([fetch(url), timeout(12000)]);
  const data = await res.json();

  const translated = data?.responseData?.translatedText;
  if (!translated) throw new Error("Fallback translation failed");

  return translated as string;
}

export async function translateText(text: string, source: Lang, target: Lang) {
  // Try primary first, then fallback
  try {
    return await postLibreTranslate(text, source, target);
  } catch {
    return await getMyMemory(text, source, target);
  }
}
