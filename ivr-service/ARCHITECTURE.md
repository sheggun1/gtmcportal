# GTMC IVR Architecture

## Call path

```text
Existing GTMC school number
  -> current mobile carrier
  -> conditional call forwarding OR carrier interconnect / SIP BYOC
  -> PressOne Signals Programmable Voice
  -> Vercel HTTP call-control endpoints
  -> GTMC portal adapter (read-only, authenticated)
  -> existing Apps Script API and Google Sheets
```

For natural AI conversation, the call provider's bidirectional media stream connects to a dedicated persistent WebSocket service. That service connects to the OpenAI Realtime API. A separate authenticated sideband/control path invokes narrowly scoped GTMC data tools. The model must never receive unrestricted spreadsheet access.

## Existing-number constraint

The school number remains with its current carrier. The selected provider must support one of:
- Call forwarding from the existing line to a provider-hosted Nigerian number; or
- A carrier connection that routes the existing number to the provider (BYOC/SIP).

A number-forwarding arrangement can incur forwarding charges and may not preserve the existing number as outbound caller ID. Confirm carrier support, number type, call-forwarding activation and billing before switching any live route.

## Data access boundary

The portal adapter must expose narrowly scoped read-only operations only:
- Verify student identity using admission number plus an additional challenge known to the parent.
- Return a minimal bill summary for the active term.
- Confirm whether a result has been published, and only then return the approved result summary.
- Return school-level admission, boarding and bus information.
- Never expose staff/admin functions, raw sheets, or write operations to the voice agent.

Verified in the current `code.gs`: the portal already exposes `parentGetFeeStatement`, `parentGetResult`, `parentGetWards`, `parentGetDebts`, and `parentGetPublishedBoardingHouseFees`. The first two are parent-session protected: they call `requireRole(token, ['parent'])` and enforce the linked-parent/student relationship. `parentGetResult` also checks the publication state before returning a result. These are not public IVR endpoints and cannot safely be called with only an admission number. The IVR therefore needs a small, additive service-to-service Apps Script action protected by a separate high-entropy secret and strict read-only allowlist; it must not weaken or alter the existing parent actions. Before that addition, inspect the exact parent-account and student-link fields to choose the second verification factor.

## AI conversation rules

- Start with a short welcome and clear keypad fallback.
- Allow callers to speak naturally or use keypad options.
- Confirm the student's name/class before reading private data.
- Refuse to disclose private data when verification fails.
- Keep responses short and repeatable over a phone connection.
- Offer transfer to the relevant staff member when confidence is low or the caller asks.
- End gracefully and write a minimal call outcome record.

## Deployment separation

Deploy this directory as its own Vercel project using `ivr-service` as the root directory. Do not add IVR routes to the existing portal deployment and do not edit the current `Code.gs` until the read-only integration has been reviewed and separately approved.
