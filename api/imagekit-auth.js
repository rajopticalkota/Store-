
module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store, max-age=0");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY || "").trim();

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

    if (!file || !fileName) {
      return res.status(400).json({
        error: "Missing file or fileName"
      });
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", String(fileName));
    formData.append(
      "folder",
      folder || "/raj-optical-kota/products"
    );
    formData.append("useUniqueFileName", "true");

    const basicAuth = Buffer
      .from(`${privateKey}:`)
      .toString("base64");

    const uploadRes = await fetch(
      "https://upload.imagekit.io/api/v1/files/upload",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`
        },
        body: formData
      }
    );

    const data = await uploadRes.json().catch(() => ({}));

    if (!uploadRes.ok || !data.url) {
      return res.status(uploadRes.status || 500).json({
        error: data.message || data.help ||
          `ImageKit rejected upload (${uploadRes.status})`
      });
    }

    return res.status(200).json({ url: data.url });

  } catch (err) {
    return res.status(500).json({
      error: err.message || "Server upload failed"
    });
  }
};
