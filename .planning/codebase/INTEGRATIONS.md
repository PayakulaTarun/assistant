# External Integrations

## Core AI Platform
- **Service Provider**: [Google Gemini Pro / Flash](https://aistudio.google.com/)
- **Protocol**: HTTPS / JSON via `ChatGoogleGenerativeAI`
- **Models**: `gemini-1.5-flash`, `gemini-1.5-pro`, `gemini-2.0-flash`
- **Capability**: Multimodal (Text + Image support)

## External Data Sources
- **Search Engine**: [DuckDuckGo](https://duckduckgo.com/) (via `duckduckgo-search` library)
- **Protocol**: HTTP/HTTPS
- **Role**: Supplemental real-time knowledge provider

## Service Integrations
- **GSD (Get Shit Done)**: Local meta-prompting framework for autonomous project management at `/mnt/data/assistant/.agent/`.
- **Environment**: Configuration values from `backend/.env`.

## Future Integrations (M3)
- [ ] Google Calendar API
- [ ] Gmail API
- [ ] Slack Webhooks
- [ ] Docker Hub (for deployment)
- [ ] Firebase (for cloud persistence + auth)
