module.exports = function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  return res.status(200).json({
    ok: true,
    service: "GTMC Intelligent Voice Assistant",
    version: "0.1.0",
    mode: "foundation",
    portalIntegration: "not_configured"
  });
};
