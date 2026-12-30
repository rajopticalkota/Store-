const ALLOWED_ORIGINS = new Set([
  "https://rajoptical-kota.netlify.app",
  "https://optical-kota.netlify.app",
  "https://rajopticalkotaa.netlify.app",
  "https://store-rouge-nine.vercel.app",
  "https://store-qi2d-lzzqlp7q5-raj-optical-kota.vercel.app"
]);

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || "";

  if (ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!ALLOWED_ORIGINS.has(origin)) {
    return res.status(403).json({ error: "Origin not allowed" });
  }

  const privateKey = String(
    process.env.IMAGEKIT_PRIVATE_KEY || ""
  ).trim();

  if (!privateKey) {
    return res.status(500).json({
      error: "IMAGEKIT_PRIVATE_KEY missing in Vercel"
    });
  }

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body || "{}")
      : (req.body || {});

    const { file, fileName, folder } = body;

    if (typeof file !== "string" || !file.startsWith("data:image/")) {
      return res.status(400).json({
        error: "Valid image file required"
      });
    }

    if (!fileName || typeof fileName !== "string") {
      return res.status(400).json({
        error: "Missing fileName"
      });
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", fileName);
    formData.append(
      "folder",
      typeof folder === "string" && folder.startsWith("/")
        ? folder
        : "/raj-optical-kota/products"
    );
    formData.append("useUniqueFileName", "true");

    const basicAuth = Buffer
      .from(`${privateKey}:`)
      .toString("base64");

    const response = await fetch(
      "https://upload.imagekit.io/api/v1/files/upload",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`
        },
        body: formData
      }
    );

    const responseText = await response.text();
    let data = {};

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      data = {};
    }

    if (!response.ok || !data.url) {
      return res.status(response.status || 502).json({
        error: data.message || data.help ||
          `ImageKit upload failed (${response.status})`
      });
    }

    return res.status(200).json({
      url: data.url
    });

  } catch (error) {
    console.error("ImageKit upload error:", error);

    return res.status(500).json({
      error: error.message || "Server upload failed"
    });
  }
};
