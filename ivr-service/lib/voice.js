const { twiml: { VoiceResponse } } = require("twilio");

function xmlResponse(res, voice) {
  res.status(200);
  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(voice.toString());
}

function verifySignalsRequest(req) {
  const token = process.env.SIGNALS_AUTH_TOKEN;
  const baseUrl = process.env.PUBLIC_BASE_URL;
  const signature = req.headers["x-twilio-signature"];
  if (!token || !baseUrl || !signature) return false;

  const url = new URL(req.url, baseUrl).toString();
  const params = req.method === "GET" ? {} : (req.body || {});
  return require("twilio").validateRequest(token, signature, url, params);
}

function requireValidCall(req, res) {
  if (!verifySignalsRequest(req)) {
    res.status(403).end();
    return false;
  }
  const expectedSid = process.env.SIGNALS_ACCOUNT_SID;
  if (expectedSid && req.body?.AccountSid !== expectedSid) {
    res.status(403).end();
    return false;
  }
  return true;
}

module.exports = { VoiceResponse, xmlResponse, requireValidCall };
