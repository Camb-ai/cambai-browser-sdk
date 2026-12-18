# Dub API

## Create a dub

`client.dub.endToEndDubbing(request)` calls `POST /apis/dub`.
The optional [request fields](EndToEndDubbingRequestPayload.md) `mode` and `prompt`
enable agentic dubbing without changing existing standard requests.

The response remains `{ task_id: string }`. Agentic task IDs start with `agent_`.

## Poll status

`client.dub.getEndToEndDubbingStatus({ task_id })` calls `GET /apis/dub/{task_id}`.
Pass the task ID unchanged, including the `agent_` prefix.

| Status | Meaning for agentic tasks |
| --- | --- |
| `PENDING` | The agent or a run is working. Keep polling; short clips can take minutes. |
| `SUCCESS` | Every requested target language has a final render. Retrieve the result using `run_id`. |
| `ERROR` | The task has stopped without all requested renders. Inspect `message`. |

The response still contains `status`, optional `run_id`, `exception_reason`, and
`message`. A `run_id` appears once the agent creates a run, so its presence alone
is not proof of completion. Agentic `message` is an object containing:

- `side`: `"agent"`, `"run"`, or `null`.
- `detail`: a string describing the failure, empty when there is no error verdict.
- `agent`: the agent status object.

The existing SDK type already accepts object and string messages; no response type
change is needed. Standard string messages remain supported.

## Get the result

`client.dub.getDubbedRunInfo({ run_id })` calls `GET /apis/dub-result/{run_id}`.
This endpoint and its result shape are unchanged. Call it after `SUCCESS`.

See the [complete agentic example](../examples/agentic_dubbing.ts) for creation,
polling, error handling and result retrieval. Backend production rollout is pending;
SDK release must wait for that rollout.
