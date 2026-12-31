// Both provider adapters and the browser bound incoming bytes before parsing.
export async function* lines(response, limit = 262144) {
    const reader = response.body?.getReader();
    if (!reader)
        throw Error('Missing response body');
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let pending = '', bytes = 0;
    try {
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            bytes += value.byteLength;
            if (bytes > limit)
                throw Error('Response too large');
            pending += decoder.decode(value, { stream: true });
            const rows = pending.split(/\r?\n/);
            pending = rows.pop();
            for (const row of rows)
                if (row.trim())
                    yield row;
        }
        pending += decoder.decode();
        if (pending.trim())
            yield pending;
    }
    finally {
        await reader.cancel().catch(() => { });
    }
}
export function isLocalModel(id) {
    return typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127}$/.test(id) &&
        !/cloud|\.\.|\/\//i.test(id);
}
