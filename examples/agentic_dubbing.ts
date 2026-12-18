
import { CambApi, CambClient } from "@camb-ai/browser-sdk";

const client = new CambClient({
    apiKey: process.env.CAMB_API_KEY!,
});

async function main() {
    const response = await client.dub.endToEndDubbing({
        video_url: "https://github.com/Camb-ai/cambai-python-sdk/raw/main/tests/data/test_video.mp4",
        source_language: CambApi.Languages.EN_US,
        target_languages: [CambApi.Languages.FR_FR],
        mode: "agentic",
        prompt: "Keep the tone formal. Preserve product names.",
    });

    const taskId = response.task_id;
    if (taskId == null) {
        throw new Error("Dubbing creation returned no task_id.");
    }
    console.log("Agentic dubbing task created:", taskId);

    // Agentic tasks take minutes even for short clips. Poll until a terminal status.
    while (true) {
        const status = await client.dub.getEndToEndDubbingStatus({ task_id: taskId });
        if (status.status === "ERROR") {
            console.error("Dubbing failed:", status.message, status.exception_reason);
            return;
        }
        if (status.status === "SUCCESS") {
            if (status.run_id == null) {
                throw new Error("Dubbing succeeded without a run_id.");
            }
            const result = await client.dub.getDubbedRunInfo({ run_id: status.run_id });
            console.log("Dubbing result:", result);
            return;
        }
        await new Promise((resolve) => setTimeout(resolve, 5000));
    }
}

main();
