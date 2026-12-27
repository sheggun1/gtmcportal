const { VoiceResponse, xmlResponse, requireValidCall } = require("../../lib/voice");

function sayAndRepeat(voice, message) {
  voice.say({ language: "en-NG" }, message);
  voice.redirect({ method: "POST" }, "/api/voice/incoming");
}

module.exports = function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  if (!requireValidCall(req, res)) return;

  const digit = String(req.body?.Digits || "");
  const voice = new VoiceResponse();

  switch (digit) {
    case "1":
      sayAndRepeat(voice, "For your child's school bill, we will first need to verify the student. " +
        "The secure student bill enquiry service is being connected. Please use the parent portal or speak to the bursar for now.");
      break;
    case "2":
      sayAndRepeat(voice, "For admission enquiries, please speak to our admissions office. " +
        "Our staff will be available to assist you.");
      break;
    case "3":
      sayAndRepeat(voice, "Results information is available after the school publishes the result. " +
        "Student result enquiries will require student verification.");
      break;
    case "4": {
      const destination = process.env.SCHOOL_ADMIN_PHONE;
      if (destination) {
        voice.say("Please hold while we transfer your call to the school representative.");
        voice.dial(destination);
      } else {
        sayAndRepeat(voice, "The school representative transfer line has not yet been configured.");
      }
      break;
    }
    case "5":
      sayAndRepeat(voice, "For boarding house information, please contact the school administration.");
      break;
    case "6":
      sayAndRepeat(voice, "For school bus service information, please contact the school administration.");
      break;
    default:
      sayAndRepeat(voice, "Sorry, that is not a valid selection.");
  }

  return xmlResponse(res, voice);
};
