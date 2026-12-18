# EndToEndDubbingRequestPayload

Request for `client.dub.endToEndDubbing`, `POST /apis/dub`.

## Agentic dubbing options

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `mode` | `"standard" \| "agentic"` | No | Omit for the standard pipeline. Agentic mode lets an AI agent create the project, translate, voice, review and render. |
| `prompt` | `string \| null` | No | Additional direction for agentic mode, such as tone, audience or names to preserve. Ignored in standard mode. |

The SDK does not insert either field when omitted. The backend defaults `mode` to
`standard`. Prompt text does not replace the target language. Agentic mode requires
`target_language` or a nonempty `target_languages`; otherwise the backend returns
HTTP 400 with `invalid_input: Provide \`target_language\` or \`target_languages\`.`
All other existing fields keep their meaning.

See [dub API](DubClient.md) and the [agentic example](../examples/agentic_dubbing.ts).
