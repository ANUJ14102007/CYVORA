import { localPatch } from "./utils/localContract.js";
export const openAIModels = ['gpt-4.1-mini', 'gpt-4.1-nano'];
export function parseInference(raw) {
    const input = raw;
    if (!input || typeof input !== 'object' || Object.keys(input).length !== 4 ||
        !openAIModels.includes(input.model) || !['chat', 'scene'].includes(input.task) ||
        input.consent !== true || typeof input.prompt !== 'string' || !input.prompt.trim() || input.prompt.length > 600)
        throw Error('Invalid selection or missing consent');
    return input;
}
export function verifiedOutput(selection, raw) {
    const data = raw;
    if (data?.provider !== 'OpenAI' || data.task !== selection.task || typeof data.model !== 'string' ||
        !(data.model === selection.model || new RegExp('^' + selection.model.replace('.', '\\.') + '-\\d{4}-\\d{2}-\\d{2}$').test(data.model)))
        throw Error('Unexpected response source');
    const source = { provider: 'OpenAI', model: data.model };
    if (selection.task === 'scene')
        return { ...source, task: 'scene', output: localPatch(data.output) };
    if (typeof data.output !== 'string' || !data.output.trim() || data.output.length > 6000)
        throw Error('Invalid response');
    return { ...source, task: 'chat', output: data.output };
}
