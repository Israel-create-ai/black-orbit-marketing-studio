# BLACK ØRBIT — V3 visual refinement

This is a refinement of the uploaded Grok workspace, not a clean-room replacement.

## Design direction

- **Homepage:** cinematic obsidian environment, liquid-chrome sculptural orb, restrained orbital accents, editorial typography and a clearer two-column desktop composition.
- **Mobile homepage:** the brand proposition and calls to action appear before the orb, so the first screen communicates the purpose immediately.
- **Passage section:** a reflective corridor-inspired visual treatment introduces the process section.
- **AI Studio:** remains a separate dark workspace with emerald ambient lighting. Its welcome headline and six prompt shortcuts have been updated to the supplied reference direction.
- **Command Centre:** existing route and functionality are preserved.

## What was preserved

- React + TanStack application structure and routes.
- Existing Three.js / React Three Fiber orb scene, enhanced with procedural liquid-metal surface displacement.
- Existing AI server function and NVIDIA Nemotron model selection.
- Existing server-side credential handling. Do not put API keys in browser code.
- Existing local conversation history and studio interactions.

## Run locally

Use Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (the project defaults to port 8080).

For a production build:

```bash
npm run build
```

## AI configuration

Configure `NVIDIA_API_KEY` as a server-side environment variable in the deployment platform. The application calls NVIDIA's chat-completions endpoint from the server and uses `nvidia/nemotron-3-ultra-550b-a55b`.

Do not commit `.env` files or API credentials. AI availability and any provider charges depend on the NVIDIA account and its current plan/limits.

## Important deployment note

This is a React/TanStack Start application with server functions, not a plain static HTML export. Deploy it to a host that supports the project's server runtime and environment variables. A static-only host will publish the visual frontend but will not run the AI server function correctly.

The `.vercel/output` folder from the source archive was intentionally excluded from this refreshed source package because it was a previously generated build output and would be stale after these edits. Build fresh on the deployment host.
