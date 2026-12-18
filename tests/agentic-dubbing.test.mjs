// HTTP regression tests use a stub fetch, not the backend or an AI agent.
import assert from "node:assert/strict";
import test from "node:test";
import { CambApi, CambClient } from "../dist/src/index.js";

const baseUrl = "https://example.com/apis";
const payload = {
    video_url: "https://example.com/video.mp4",
    source_language: CambApi.Languages.EN_US,
    target_languages: [CambApi.Languages.FR_FR],
};

function stubClient(response) {
    const requests = [];
    const client = new CambClient({
        apiKey: "test-key",
        baseUrl,
        maxRetries: 0,
        fetch: async (url, init) => {
            requests.push({ url: String(url), ...init });
            return new Response(JSON.stringify(response), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            });
        },
    });
    return { client, requests };
}

for (const [name, options] of [
    ["omitted", {}],
    ["undefined", { mode: undefined, prompt: undefined }],
    ["standard", { mode: "standard" }],
    ["agentic", { mode: "agentic", prompt: "Keep the tone formal. Preserve café names." }],
    ["agentic without prompt", { mode: "agentic" }],
    ["empty prompt", { mode: "agentic", prompt: "" }],
    ["null prompt", { mode: "agentic", prompt: null }],
    ["prompt only", { prompt: "Ignored by standard mode." }],
]) {
    test(`dub create serializes ${name} options without adding defaults`, async () => {
        const response = { task_id: "agent_example" };
        const { client, requests } = stubClient(response);
        assert.deepEqual(await client.dub.endToEndDubbing({ ...payload, ...options }), response);
        assert.equal(requests.length, 1);
        assert.equal(requests[0].url, `${baseUrl}/dub`);
        assert.equal(requests[0].method, "POST");
        assert.deepEqual(JSON.parse(requests[0].body), JSON.parse(JSON.stringify({ ...payload, ...options })));
    });
}

for (const status of ["PENDING", "SUCCESS", "ERROR"]) {
    test(`agent_ polling preserves ${status} and structured message`, async () => {
        const response = {
            status,
            run_id: status === "PENDING" ? null : 123,
            exception_reason: null,
            message: {
                side: status === "ERROR" ? "agent" : null,
                detail: status === "ERROR" ? "stopped without output" : "",
                agent: { agent: { turnRunning: status === "PENDING" }, runs: [] },
            },
        };
        const { client, requests } = stubClient(response);
        assert.deepEqual(await client.dub.getEndToEndDubbingStatus({ task_id: "agent_example" }), response);
        assert.equal(requests[0].url, `${baseUrl}/dub/agent_example`);
        assert.equal(requests[0].method, "GET");
    });
}

test("standard status string message stays supported", async () => {
    const response = { status: "ERROR", message: "Pipeline failed" };
    const { client } = stubClient(response);
    assert.deepEqual(await client.dub.getEndToEndDubbingStatus({ task_id: "standard-task" }), response);
});

test("dub result route is unchanged", async () => {
    const response = { video_url: "https://example.com/output.mp4" };
    const { client, requests } = stubClient(response);
    assert.deepEqual(await client.dub.getDubbedRunInfo({ run_id: 123 }), response);
    assert.equal(requests[0].url, `${baseUrl}/dub-result/123`);
    assert.equal(requests[0].method, "GET");
});
