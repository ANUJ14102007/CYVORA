import { openAIChat } from "./chat.js";
import { ENVIRONMENTS, MATERIALS, SCENE_OBJECTS } from "../src/types.js";
import { openAIModels, verifiedOutput } from "../src/intelligence.js";
const choice = (values) => ({ type: ['string', 'null'], enum: [...values, null] });
const numeric = { type: ['number', 'null'] };
const properties = {
    object: choice(SCENE_OBJECTS), material: choice(MATERIALS), environment: choice(ENVIRONMENTS),
    color: { type: ['string', 'null'] }, secondaryColor: { type: ['string', 'null'] },
    particlesEnabled: { type: ['boolean', 'null'] }, animationSpeed: numeric, rotationSpeed: numeric,
    cameraZoom: numeric, size: numeric, lightingIntensity: numeric, glowIntensity: numeric,
    backgroundBrightness: numeric, transparency: numeric
};
const format = { type: 'json_schema', name: 'scene_edits', strict: true, schema: {
        type: 'object', properties, required: Object.keys(properties), additionalProperties: false
    } };
const instructions = 'Return only requested edits. Use null for unchanged fields. Colors are #rrggbb. ' +
    'Speeds and lighting 0 to 2, glow 0 to 1.5, size 0.55 to 1.55, zoom 3.2 to 8, brightness and transparency 0.1 to 1.';
export class InferenceError extends Error {
    status;
    constructor(status) { super('Inference unavailable'); this.status = status; }
}
async function readOutput(response, selection) {
    const reader = response.body?.getReader();
    if (!reader)
        throw new InferenceError(502);
    const decoder = new TextDecoder();
    let body = '', bytes = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done)
                break;
            if ((bytes += value.byteLength) > 65536)
                throw new InferenceError(502);
            body += decoder.decode(value, { stream: true });
        }
    }
    finally {
        await reader.cancel().catch(() => { });
    }
    const data = JSON.parse(body + decoder.decode());
    const message = data?.output?.[0];
    const content = message?.content?.[0];
    if (data?.status !== 'completed' || data.output.length !== 1 || message?.type !== 'message' ||
        message.role !== 'assistant' || message.content?.length !== 1 || content?.type !== 'output_text' ||
        typeof content.text !== 'string')
        throw new InferenceError(502);
    let output = content.text;
    if (selection.task === 'scene') {
        const parsed = JSON.parse(output);
        if (!parsed || Object.keys(parsed).length !== Object.keys(properties).length ||
            !Object.keys(properties).every(k => Object.hasOwn(parsed, k)))
            throw new InferenceError(502);
        output = Object.fromEntries(Object.entries(parsed).filter(([, v]) => v !== null));
    }
    return verifiedOutput(selection, { provider: 'OpenAI', model: data.model, task: selection.task, output });
}
// One explicit paid attempt per enabled process. Never retry, switch models or refund on abort.
export function openAI(key = '', allowOne = false, send = fetch) {
    let spent = false;
    function access() {
        if (!key.trim())
            return 'missing-key';
        if (!allowOne)
            return 'blocked';
        return spent ? 'exhausted' : 'configured';
    }
    return {
        discover: () => ({ provider: 'OpenAI', models: openAIModels, tasks: ['chat', 'scene'], access: access() }),
        async generate(input, signal, delta) {
            signal.throwIfAborted();
            if (access() !== 'configured')
                throw new InferenceError(spent ? 429 : 503);
            spent = true;
            try {
                const scene = input.task === 'scene';
                const response = await send('https://api.openai.com/v1/responses', {
                    method: 'POST', signal, redirect: 'error',
                    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model: input.model, input: input.prompt, store: false, max_output_tokens: 512,
                        instructions: scene ? instructions : 'Help with creative 3D work in CYVORA. Answer concisely in plain text. You cannot see or change the current project.',
                        ...(scene ? { text: { format } } : delta ? { stream: true } : {})
                    })
                });
                if (!response.ok) {
                    await response.body?.cancel();
                    throw new InferenceError(response.status === 429 ? 429 : 502);
                }
                const result = delta && !scene ? await openAIChat(response, input, delta) : await readOutput(response, input);
                signal.throwIfAborted();
                return result;
            }
            catch (error) {
                if (signal.aborted)
                    throw new InferenceError(504);
                if (error instanceof InferenceError)
                    throw error;
                throw new InferenceError(502);
            }
        }
    };
}
