# n8n-nodes-quorumpulse

Official zero-dependency **QuorumPulse** community node for **n8n** (`usableAsTool: true` — works both as a regular workflow node **and** as a native AI Agent Tool).

## 5 Included Operations

1. **Read Clean Web Page** (`POST /api/v1/guard/read`) — SSRF-safe Web-to-Markdown reader that strips hidden HTML prompt injections before your AI Agent sees the page.
2. **Scan & Redact Payload** (`POST /api/v1/guard/scan`) — Deterministic `<10ms` prompt-injection detector and secret/PII redactor (zero LLM tokens burned).
3. **Check Provider Health** (`GET /api/v1/stack-health`) — Real-time operational status and direct API divergence probes across 56 AI and cloud providers (`openai`, `anthropic`, `cloudflare`, `stripe`, `aws`, etc.) before routing LLM calls.
4. **Compare Live LLM Pricing** (`GET /api/v1/llm-models`) — Auto-updating per-1M-token LLM pricing joined with active provider health to pick the cheapest healthy fallback model.
5. **Loop & Budget Circuit Breaker** (`POST /api/v1/guard/loop-check`) — Stops recursive AI Agent tool-calling loops and provider outage retry storms before draining API budgets.

## Credentials (Free 500 Calls/Month Key in 5 Seconds)

1. Visit **[https://quorumpulse.com/n8n](https://quorumpulse.com/n8n)** and enter your email to receive a free `sc_free_...` API key (500 calls/month, no credit card, Zero Data Retention).
2. In n8n, create a **QuorumPulse API** credential and paste your key. Click **Test** to verify via `/api/v1/account/usage`.
3. If you ever upgrade via Stripe using the same email (€5 one-time Starter Pack for 10,000 never-expiring calls, €9/mo Indie, or €29/mo Pro), your existing key upgrades **in-place** with zero n8n credential changes.

## Using as an AI Agent Tool

- **n8n Cloud:** Install directly from the Verified Community Nodes panel and connect **QuorumPulse** to the **Tools** port of any AI Agent node.
- **Self-Hosted n8n:** Set `N8N_COMMUNITY_PACKAGES_ALLOW_TOOL_USAGE=true` in your n8n environment variables so community nodes with `usableAsTool: true` appear in the AI Agent Tools picker.

## Zero Runtime Dependencies & Privacy

- `dependencies: {}` (uses n8n's built-in declarative HTTP transport).
- EU-built (Vilnius) on Cloudflare Workers with strict Zero Data Retention (ZDR) — tool payloads are never logged or stored.
- Support: [hello@quorumpulse.com](mailto:hello@quorumpulse.com) · [https://quorumpulse.com/n8n](https://quorumpulse.com/n8n)
