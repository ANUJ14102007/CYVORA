import { isLocalModel, lines } from "../src/utils/chatWire.js";
import { verifiedOutput } from "../src/intelligence.js";
const base = 'http://127.0.0.1:11434/api/';
export async function installed(signal, send = fetch) {
    const response = await send(base + 'tags', { signal, redirect: 'error' });
    if (!response.ok) {
        await response.body?.cancel();
        throw Error('Ollama unavailable');
    }
    let body = '';
    for await (const line of lines(response))
        body += line;
    const data = JSON.parse(body);
    if (!Array.isArray(data?.models))
        throw Error('Invalid model list');
    const names = new Set();
    for (const m of data.models) {
        if (isLocalModel(m?.name) && !m.remote_model && !m.remote_host && m.size > 0 && m.details?.format === 'gguf')
            names.add(m.name);
    }
    return [...names].slice(0, 64);
}
export async function localChat(model, prompt, signal, delta, send = fetch) {
    if (!(await installed(signal, send)).includes(model))
        throw Error('Model unavailable');
    const res = await send(base + 'chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        signal, redirect: 'error', body: JSON.stringify({ model, stream: true, keep_alive: '1m',
            options: { num_predict: 384, num_ctx: 2048 }, messages: [{ role: 'user', content: prompt }] }) });
    if (!res.ok) {
        await res.body?.cancel();
        throw Error('Local generation unavailable');
    }
    let text = '';
    for await (const line of lines(res)) {
        signal.throwIfAborted();
        const row = JSON.parse(line);
        if (row.error || row.model !== model || row.message?.role !== 'assistant' || typeof row.message.content !== 'string' ||
            typeof row.done !== 'boolean')
            throw Error('Invalid local response');
        text += row.message.content;
        if (text.length > 6000)
            throw Error('Output limit reached');
        if (row.message.content)
            delta(row.message.content);
        if (row.done && text.trim())
            return { provider: 'Ollama', model, task: 'chat', output: text };
    }
    throw Error('Incomplete response');
}
export async function openAIChat(response, input, delta) {
    let text = '';
    for await (const line of lines(response, 524288)) {
        if (!line.startsWith('data:'))
            continue;
        const item = JSON.parse(line.slice(5));
        if (item.type === 'response.output_text.delta') {
            if (typeof item.delta !== 'string' || text.length + item.delta.length > 6000)
                throw Error('Invalid delta');
            text += item.delta;
            delta(item.delta);
        }
        if (item.type === 'response.completed') {
            const data = item.response;
            const msg = data?.output?.[0];
            if (data?.status !== 'completed' || data.output?.length !== 1 || msg?.type !== 'message' || msg.role !== 'assistant' ||
                msg.content?.length !== 1 || msg.content[0].type !== 'output_text' || msg.content[0].text !== text)
                throw Error('Incomplete output');
            return verifiedOutput(input, { provider: 'OpenAI', model: data.model, task: 'chat', output: text });
        }
        if (['response.failed', 'error', 'response.incomplete'].includes(item.type))
            break;
    }
    throw Error('Missing completion');
}
// Only disclose capability flags for models from the local GGUF allowlist.
export async function describe(model, signal, send = fetch) {
    if (!(await installed(signal, send)).includes(model))
        throw Error('Model unavailable');
    const res = await send(base + 'show', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal, redirect: 'error', body: JSON.stringify({ model }) });
    if (!res.ok)
        throw Error('Metadata unavailable');
    let body = '';
    for await (const line of lines(res, 1048576))
        body += line;
    const data = JSON.parse(body);
    const caps = Array.isArray(data.capabilities) ? data.capabilities : [];
    const context = Object.entries(data.model_info ?? {}).find(([key]) => key.endsWith('.context_length'))?.[1];
    return { chat: caps.includes('completion') && /\.Messages\b/.test(data.template ?? ''),
        vision: caps.includes('vision'), embedding: caps.includes('embedding'),
        completion: caps.includes('completion'), context: typeof context === 'number' && Number.isSafeInteger(context) && context > 0 ? context : null };
}
