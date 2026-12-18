import { CambApi, CambClient } from "../src/index.js";

const client = new CambClient({ apiKey: "test-key" });
const request: CambApi.EndToEndDubbingRequestPayload = {
    video_url: "https://example.com/video.mp4",
    source_language: CambApi.Languages.EN_US,
    target_languages: [CambApi.Languages.FR_FR],
};
client.dub.endToEndDubbing(request);
client.dub.endToEndDubbing({ ...request, mode: "standard" });
client.dub.endToEndDubbing({ ...request, mode: "agentic", prompt: "Keep the tone formal." });
client.dub.endToEndDubbing({ ...request, prompt: null });
// @ts-expect-error Only standard and agentic are valid modes.
client.dub.endToEndDubbing({ ...request, mode: "automatic" });
// @ts-expect-error Prompt must be a string or null.
client.dub.endToEndDubbing({ ...request, prompt: 123 });
const status: CambApi.OrchestratorPipelineResult = {
    status: "ERROR",
    message: { side: "run", detail: "Render failed", agent: { runs: [] } },
};
client.dub.getEndToEndDubbingStatus({ task_id: "agent_example" });
client.dub.getDubbedRunInfo({ run_id: 123 });
void status;
