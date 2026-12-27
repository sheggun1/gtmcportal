const { VoiceResponse, xmlResponse, requireValidCall } = require("../../lib/voice");

module.exports = function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  if (!requireValidCall(req, res)) return;

  const voice = new VoiceResponse();
  voice.say(
    { language: "en-NG" },
    "Welcome to Greater Tomorrow Model College. Thank you for calling. " +
    "For school bill enquiries, press 1. For admission enquiries, press 2. " +
    "For results enquiries, press 3. To speak to a school representative, press 4. " +
    "For boarding house enquiries, press 5. For bus service enquiries, press 6."
  );

  const gather = voice.gather({
    numDigits: 1,
    action: "/api/voice/menu",
    method: "POST",
    timeout: 7
  });
  gather.say("Please enter your selection now.");

  voice.redirect({ method: "POST" }, "/api/voice/incoming");
  return xmlResponse(res, voice);
};
