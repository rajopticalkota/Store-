
const crypto = require("crypto");

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const suppliedPassword = req.headers["x-upload-password"];
  const savedPassword = process.env.IMAGEKIT_UPLOAD_PASSWORD;

  if (!savedPassword || suppliedPassword !== savedPassword) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!privateKey) {
    return res.status(500).json({ error: "ImageKit is not configured" });
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 2400;

  const signature = crypto
    .createHmac("sha1", privateKey)
    .update(token + expire)
    .digest("hex");

  return res.status(200).json({
    token,
    expire,
    signature
  });
};
