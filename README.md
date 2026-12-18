# Camb.ai Browser SDK

<div id="top" align="center">

   ![Banner](assets/banner5_720.jpg)
   <h3>
   <a href="https://camb.ai/"> Camb AI Website </a></h3>

</div>

The official Browser SDK for interacting with [Camb.ai](https://camb.ai)'s powerful voice and audio generation APIs directly from client-side applications.

## ✨ Features

- **Text-to-Speech (TTS)**: Generate high-fidelity speech from text.
- **Dubbing**: End-to-end video dubbing and translation.
- **Generative Voices**: Create new unique voices from text descriptions.
- **Custom Providers**: Extensible architecture to support custom TTS providers.
- **Type-Safe**: Fully typed with TypeScript for a robust development experience.
- **Browser Optimized**: Designed for client-side usage with native `fetch` and `FormData`.

## 📦 Installation

```bash
npm install @camb-ai/browser-sdk@v1.0.1
```

## 🔑 Authentication

Initialize the client with your API key.

```typescript
import { CambClient } from "@camb-ai/browser-sdk";

const client = new CambClient({
  apiKey: "YOUR_CAMB_API_KEY", // Ideally from process.env or a secure source
});
```

## 🚀 Examples

### 1. Text-to-Speech (TTS)

Generate audio from text.

```typescript
import { CambClient, Languages } from "@camb-ai/browser-sdk";

const client = new CambClient({ apiKey: "..." });

async function generateSpeech() {
  const response = await client.tts.create({
    text: "Hello from the Browser SDK!",
    voice_id: 20303, // Standard Voice
    language: Languages.EN_US,
  });

  console.log("TTS Task ID:", response.task_id);
}
```

### 2. End-to-End Dubbing

Dub a video from one language to another.

```typescript
import { CambApi, CambClient } from "@camb-ai/browser-sdk";

const client = new CambClient({ apiKey: "..." });

async function dubVideo() {
  const response = await client.dub.endToEndDubbing({
    video_url: "https://example.com/video.mp4",
    source_language: CambApi.Languages.EN_US,
    target_languages: [CambApi.Languages.FR_FR],
  });

  console.log("Dubbing Task ID:", response.task_id);
}
```

### Agentic dubbing

Set `mode: "agentic"` to let an AI agent translate, voice, review and render the dub.
Omitting `mode` keeps the standard pipeline. Both `mode` and `prompt` are optional
and are sent only when supplied.

```typescript
const response = await client.dub.endToEndDubbing({
  video_url: "https://example.com/video.mp4",
  source_language: CambApi.Languages.EN_US,
  target_languages: [CambApi.Languages.FR_FR],
  mode: "agentic",
  prompt: "Keep the tone formal. Preserve product names.",
});
```

Agentic mode requires `target_language` or `target_languages`; missing targets return
HTTP 400. The prompt adds direction, never replaces the target language, and is
ignored in standard mode. All other options retain their meaning.

Poll `client.dub.getEndToEndDubbingStatus({ task_id: response.task_id })` for the
returned `agent_` task ID. Agentic tasks can take minutes even for short clips.
On `SUCCESS`, pass `run_id` to `client.dub.getDubbedRunInfo({ run_id })` as usual.
On `ERROR`, `message` can be an object containing `side`, `detail`, and `agent`.

See the [complete polling example](examples/agentic_dubbing.ts),
[request model](docs/EndToEndDubbingRequestPayload.md), and [dub API](docs/DubClient.md).
Backend production rollout is pending; SDK release must wait for that rollout.

## 🛠️ Custom Providers

The SDK supports custom TTS providers through the `TtsProvider` interface. This allows you to integrate third-party services (like Baseten or Vertex AI) while keeping a unified API surface.

### Implementing a Custom Provider

Create a class that implements the `TtsProvider` interface:

```typescript
import { TtsProvider, CambClient } from "@camb-ai/browser-sdk";

class MyCustomProvider implements TtsProvider {
  // Implementation details...
  async generate(text: string, options: any): Promise<any> {
     // specific implementation
  }
}

// Pass provider specific options if supported
const client = new CambClient({
    apiKey: "...",
    // custom settings if extended
});
```

*(Note: Full custom provider integration details typically involve configuring the client to delegate requests, which may vary based on exact SDK version features.)*

## License

MIT
