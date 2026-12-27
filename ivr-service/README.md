# GTMC Intelligent Voice Assistant

An isolated IVR service for Greater Tomorrow Model College. It lives under `ivr-service/` so it can be deployed as a separate Vercel project with this directory as its Root Directory. It does not replace or modify the live portal frontend or its existing Apps Script backend.

## Current status

- [x] Isolated service foundation
- [x] Health endpoint
- [x] Signed inbound voice-webhook validation
- [x] First-stage keypad menu (school bill, admissions, results, staff, boarding, bus)
- [x] Environment-variable template
- [ ] Confirm existing school-number carrier and enable forwarding or carrier interconnect
- [ ] Configure Signals voice application and test number
- [ ] Connect secure GTMC Apps Script read-only adapter
- [ ] Implement verified student lookup and bill readout
- [ ] Implement published-result availability response
- [ ] Add full-duplex AI voice streaming and conversation controls
- [ ] Add staff transfer destinations and call outcome logging
- [ ] Add IVR admin settings and monitoring

The current bill and results options deliberately do not disclose student data. Those features remain disabled until the student-verification adapter is implemented and tested.

## Deploy separately

1. Create a new Vercel project from the existing `sheggun1/gtmcportal` Git repository.
2. Set **Root Directory** to `ivr-service`.
3. Keep the existing `greaterportal.vercel.app` Vercel project unchanged.
4. Add environment variables from `.env.example` in the new Vercel project.
5. Deploy a preview first and test `/api/health`.
6. Configure the voice provider only after the school-number routing plan is confirmed.

## Provider integration

The current adapter is designed for PressOne Signals Programmable Voice (Twilio-compatible call control). Its webhook requests must be validated using the Voice Account auth token. Never commit provider credentials or student data.

The current menu is a keypad-first safe foundation. The full conversational AI layer requires a persistent bidirectional audio/WebSocket service; it should not be implemented as a normal short-lived Vercel HTTP function. Keep that media service separate and connect it to the call-control layer.

## Privacy and safety

- Do not read out bills, balances, results, or personal student data until the caller has passed a verification flow.
- Do not log admission numbers, full bills, results, passwords, API keys, or raw transcripts by default.
- Store provider credentials only as encrypted deployment environment variables.
- Add an explicit recording notice and retention policy before enabling call recording.
- Keep call logs to metadata needed for operations and audit.
