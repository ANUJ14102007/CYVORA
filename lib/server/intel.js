import { sources, validCatalog, publisher } from "../src/utils/kev.js";
import { levels, nvdSource, updateSource, recentLimit, validBulletins, timestamp } from "../src/utils/intelSources.js";
export function normalize(raw, source, checked) {
    const data = raw;
    if (!Array.isArray(data?.vulnerabilities) || data.count !== data.vulnerabilities.length || data.count > 10000 ||
        typeof data.dateReleased !== 'string' || !data.dateReleased.includes('T'))
        throw Error('Invalid KEV catalogue');
    const unique = new Map();
    for (const v of data.vulnerabilities) {
        const refs = (v.notes?.match(/https:\/\/[^\s;<>"']+/g) ?? []).map(x => x.replace(/[.,)]+$/, '')).filter(publisher);
        unique.set(v.cveID, { id: v.cveID, vendor: v.vendorProject, product: v.product, title: v.vulnerabilityName,
            added: v.dateAdded, action: v.requiredAction, summary: v.shortDescription, refs: [...new Set(refs)].slice(0, 3) });
    }
    const result = { released: data.dateReleased, source, checked, entries: [...unique.values()] };
    if (!validCatalog(result))
        throw Error('Malformed KEV entry');
    result.entries.sort((a, b) => b.added.localeCompare(a.added) || b.id.localeCompare(a.id));
    return result;
}
async function read(response, limit = 12 * 1024 * 1024) {
    if (!response.ok || !response.body) {
        await response.body?.cancel();
        throw Error('Source unavailable');
    }
    const reader = response.body.getReader(), decoder = new TextDecoder();
    let bytes = 0, text = '';
    try {
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            if ((bytes += value.byteLength) > limit)
                throw Error('Catalogue size limit');
            text += decoder.decode(value, { stream: true });
        }
        return JSON.parse(text + decoder.decode());
    }
    finally {
        await reader.cancel().catch(() => { });
    }
}
// A separate cache and failure budget for each source. No background timers.
function cached(load, now, minutes) {
    let last, next = 0, failures = 0, pending;
    async function refresh() {
        try {
            const snapshot = await load(last);
            if (last && Date.parse(snapshot.released) < Date.parse(last.released))
                throw Error('Older release');
            last = snapshot;
            failures = 0;
            next = now() + minutes * 60000;
        }
        catch {
            next = now() + Math.min(1800000, 60000 * 2 ** Math.min(failures++, 5));
        }
    }
    return async () => {
        if (now() >= next)
            pending ??= refresh().finally(() => { pending = undefined; });
        await pending;
        return { catalog: last ?? null, stale: failures > 0, next };
    };
}
export function intelligence(send = fetch, now = Date.now) {
    return cached(async (last) => {
        for (const source of sources) {
            try {
                const raw = await read(await send(source, { redirect: 'error', signal: AbortSignal.timeout(12000) }));
                const snapshot = normalize(raw, source, now());
                if (!last || Date.parse(snapshot.released) >= Date.parse(last.released))
                    return snapshot;
            }
            catch {
                continue;
            }
        }
        throw Error('No current KEV source');
    }, now, 30);
}
function checkedFeed(source, released, checked, rows) {
    const unique = new Map();
    for (const row of rows) {
        const previous = unique.get(row.id);
        if (!previous || Date.parse(previous.modified) < Date.parse(row.modified))
            unique.set(row.id, row);
    }
    const entries = [...unique.values()].sort((a, b) => Date.parse(b.modified) - Date.parse(a.modified));
    const feed = { source, released, checked, entries: source === updateSource ? entries.slice(0, 12) : entries };
    if (!validBulletins(feed, source))
        throw Error('Invalid feed');
    return feed;
}
// The request is derived exclusively from the public catalogue, never a reader's selection.
export function enrichment(kev, send = fetch, now = Date.now) {
    return cached(async () => {
        const { catalog } = await kev();
        if (!catalog)
            throw Error('No KEV records');
        const ids = new Set(catalog.entries.slice(0, recentLimit).map(e => e.id));
        const url = nvdSource + '?cveIds=' + [...ids].join(',');
        const raw = await read(await send(url, { redirect: 'error', signal: AbortSignal.timeout(12000) }), 4 * 1024 * 1024);
        if (!Array.isArray(raw.vulnerabilities) || raw.vulnerabilities.length > ids.size ||
            raw.totalResults !== raw.vulnerabilities.length)
            throw Error('Invalid NVD batch');
        const rows = [];
        const utc = (s) => s.endsWith('Z') ? s : s + 'Z';
        for (const { cve } of raw.vulnerabilities) {
            if (!ids.has(cve.id))
                throw Error('Unexpected CVE');
            if (cve.vulnStatus === 'Rejected')
                continue;
            const description = cve.descriptions.find((d) => d.lang === 'en');
            const primary = ['cvssMetricV40', 'cvssMetricV31', 'cvssMetricV30'].flatMap(key => cve.metrics?.[key] ?? [])
                .find(metric => metric?.type === 'Primary' && levels.some(level => level === metric.cvssData?.baseSeverity));
            if (description)
                rows.push({ id: cve.id, severity: primary?.cvssData.baseSeverity, text: description.value, published: utc(cve.published), modified: utc(cve.lastModified) });
        }
        return checkedFeed(nvdSource, utc(raw.timestamp), now(), rows);
    }, now, 120);
}
export function updates(send = fetch, now = Date.now) {
    return cached(async () => {
        const raw = await read(await send(updateSource, { headers: { Accept: 'application/json' }, redirect: 'error',
            signal: AbortSignal.timeout(12000) }), 1024 * 1024);
        if (!Array.isArray(raw.value) || raw.value.length > 2000)
            throw Error('Invalid update index');
        const rows = [];
        for (const entry of raw.value) {
            if (!timestamp(entry.CurrentReleaseDate) || !timestamp(entry.InitialReleaseDate))
                throw Error('Invalid release date');
            rows.push({ id: entry.ID, text: entry.DocumentTitle, published: entry.InitialReleaseDate, modified: entry.CurrentReleaseDate });
        }
        const latest = Math.max(...rows.map(row => Date.parse(row.modified)));
        return checkedFeed(updateSource, new Date(latest).toISOString(), now(), rows);
    }, now, 120);
}
