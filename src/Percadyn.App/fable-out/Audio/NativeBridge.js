import { toString, Record } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { record_type, int32_type, list_type, string_type, bool_type } from "../fable_modules/fable-library-js.4.24.0/Reflection.js";
import { empty, toArray, ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { choose, map } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { DiscoveredPlugin, PluginParameterDesc } from "../Percadyn.Domain/Types.js";
import { formatFromString } from "../Percadyn.Domain/ProjectCodec.js";
import { isNullOrWhiteSpace, printf, toText, trimEnd } from "../fable_modules/fable-library-js.4.24.0/String.js";

export class HostStatus extends Record {
    constructor(Connected, Version, Platform, SupportedFormats, AudioBackend, ScannedCount, IgnoredCount, LocalUri, HasLocalDomain, OscListening, OscListenPort) {
        super();
        this.Connected = Connected;
        this.Version = Version;
        this.Platform = Platform;
        this.SupportedFormats = SupportedFormats;
        this.AudioBackend = AudioBackend;
        this.ScannedCount = (ScannedCount | 0);
        this.IgnoredCount = (IgnoredCount | 0);
        this.LocalUri = LocalUri;
        this.HasLocalDomain = HasLocalDomain;
        this.OscListening = OscListening;
        this.OscListenPort = (OscListenPort | 0);
    }
}

export function HostStatus_$reflection() {
    return record_type("Percadyn.App.Audio.NativeBridge.HostStatus", [], HostStatus, () => [["Connected", bool_type], ["Version", string_type], ["Platform", string_type], ["SupportedFormats", list_type(string_type)], ["AudioBackend", string_type], ["ScannedCount", int32_type], ["IgnoredCount", int32_type], ["LocalUri", string_type], ["HasLocalDomain", bool_type], ["OscListening", bool_type], ["OscListenPort", int32_type]]);
}

function parsePlugin(p) {
    const parsedParams = ofArray(map((pr) => (new PluginParameterDesc(toString(pr.id), toString(pr.name), pr.min, pr.max, pr.defaultValue, (pr.unit == null) ? "" : toString(pr.unit))), (p.parameters == null) ? [] : p.parameters));
    return new DiscoveredPlugin(toString(p.pluginId), toString(p.name), (p.vendor == null) ? "Native Plugin" : toString(p.vendor), formatFromString(toString(p.format)), p.isInstrument, (p.category == null) ? "Effect" : toString(p.category), (p.binaryPath == null) ? undefined : toString(p.binaryPath), parsedParams);
}

function apiEndpoint(baseUrl, route) {
    const trimmed = trimEnd(baseUrl, "/");
    if (((trimmed === "http://127.0.0.1:47820") ? true : (trimmed === "http://localhost:47820")) ? true : (trimmed === "http://percadyn.local:47820")) {
        return "/native-api" + route;
    }
    else {
        return (trimmed + "/api") + route;
    }
}

export function checkHealth(baseUrl) {
    const url = apiEndpoint(baseUrl, "/health");
    const opts = {
        method: "GET",
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => {
        if (resp.ok) {
            const jp = resp.json();
            return jp.then((data) => {
                const fmts = (data.supportedFormats == null) ? [] : data.supportedFormats;
                return new HostStatus(true, toString(data.version), toString(data.platform), ofArray(fmts), toString(data.audioBackend), (data.scannedCount == null) ? 0 : data.scannedCount, (data.ignoredCount == null) ? 0 : data.ignoredCount, (data.localUri == null) ? "http://127.0.0.1:47820" : toString(data.localUri), (data.hasLocalDomain == null) ? false : data.hasLocalDomain, (data.oscListening == null) ? false : data.oscListening, (data.oscListenPort == null) ? 8000 : data.oscListenPort);
            });
        }
        else {
            return Promise.resolve(undefined);
        }
    });
    return p2.catch((_arg) => undefined);
}

export function scanPlugins(baseUrl, paths, safeScan, ignored) {
    const url = apiEndpoint(baseUrl, "/plugins/scan");
    const body = JSON.stringify({
        vst3: toArray(paths.Vst3),
        au: toArray(paths.Au),
        clap: toArray(paths.Clap),
        lv2: toArray(paths.Lv2),
        ladspa: toArray(paths.Ladspa),
        safeScan: safeScan,
        ignored: toArray(ignored),
    });
    const opts = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: body,
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => {
        if (resp.ok) {
            const jp = resp.json();
            return jp.then((data) => ofArray(map(parsePlugin, (data.plugins == null) ? [] : data.plugins)));
        }
        else {
            return Promise.resolve(empty());
        }
    });
    return p2.catch((_arg) => empty());
}

export function fetchIgnoredPlugins(baseUrl) {
    const url = apiEndpoint(baseUrl, "/plugins/ignore");
    const opts = {
        method: "GET",
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => {
        if (resp.ok) {
            const jp = resp.json();
            return jp.then((data) => ofArray((data.ignored == null) ? [] : data.ignored));
        }
        else {
            return Promise.resolve(empty());
        }
    });
    return p2.catch((_arg) => empty());
}

export function mutateIgnoredPlugins(baseUrl, action, pattern) {
    const url = apiEndpoint(baseUrl, "/plugins/ignore");
    const body = JSON.stringify({
        action: action,
        pattern: pattern,
    });
    const opts = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: body,
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => {
        if (resp.ok) {
            const jp = resp.json();
            return jp.then((data) => ofArray((data.ignored == null) ? [] : data.ignored));
        }
        else {
            return Promise.resolve(empty());
        }
    });
    return p2.catch((_arg) => empty());
}

export function configureOsc(baseUrl, osc) {
    const url = apiEndpoint(baseUrl, "/osc/config");
    const body = JSON.stringify({
        enabled: osc.Enabled,
        listenPort: osc.ListenPort,
        targetHost: osc.TargetHost,
        targetPort: osc.TargetPort,
    });
    const opts = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: body,
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => resp.ok);
    return p2.catch((_arg) => false);
}

export function pollOscEvents(baseUrl) {
    const url = apiEndpoint(baseUrl, "/osc/events");
    const opts = {
        method: "GET",
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => {
        if (resp.ok) {
            const jp = resp.json();
            return jp.then((data) => ofArray(map((ev) => [toString(ev.address), ofArray(choose((a) => {
                if ((typeof a) === "number") {
                    return a;
                }
                else {
                    return undefined;
                }
            }, (ev.args == null) ? [] : ev.args, Float64Array))], (data.events == null) ? [] : data.events)));
        }
        else {
            return Promise.resolve(empty());
        }
    });
    return p2.catch((_arg) => empty());
}

export function sendOsc(baseUrl, address, args) {
    const url = apiEndpoint(baseUrl, "/osc/send");
    const body = JSON.stringify({
        address: address,
        args: toArray(args),
    });
    const opts = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: body,
    };
    const p = fetch(url, opts);
    p.catch((_arg) => {
    });
}

export class ReleaseInfo extends Record {
    constructor(TagName, Title, Body, HtmlUrl, PublishedAt) {
        super();
        this.TagName = TagName;
        this.Title = Title;
        this.Body = Body;
        this.HtmlUrl = HtmlUrl;
        this.PublishedAt = PublishedAt;
    }
}

export function ReleaseInfo_$reflection() {
    return record_type("Percadyn.App.Audio.NativeBridge.ReleaseInfo", [], ReleaseInfo, () => [["TagName", string_type], ["Title", string_type], ["Body", string_type], ["HtmlUrl", string_type], ["PublishedAt", string_type]]);
}

export function checkLatestRelease(repo) {
    const url = toText(printf("https://api.github.com/repos/%s/releases/latest"))(repo);
    const opts = {
        method: "GET",
        headers: {
            Accept: "application/vnd.github+json",
        },
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => {
        if (resp.ok) {
            const jp = resp.json();
            return jp.then((data) => {
                const tag = (data.tag_name == null) ? "" : toString(data.tag_name);
                return isNullOrWhiteSpace(tag) ? undefined : (new ReleaseInfo(tag, ((data.name == null) ? true : (toString(data.name) === "")) ? tag : toString(data.name), (data.body == null) ? "" : toString(data.body), (data.html_url == null) ? toText(printf("https://github.com/%s/releases"))(repo) : toString(data.html_url), (data.published_at == null) ? "" : toString(data.published_at)));
            });
        }
        else {
            return Promise.resolve(undefined);
        }
    });
    return p2.catch((_arg) => undefined);
}

export function triggerNativeUpdate(baseUrl) {
    const url = apiEndpoint(baseUrl, "/update");
    const opts = {
        method: "POST",
    };
    const p = fetch(url, opts);
    const p2 = p.then((resp) => resp.ok);
    return p2.catch((_arg) => false);
}

export function setPluginParameter(baseUrl, slotId, pluginId, paramId, value) {
    const url = apiEndpoint(baseUrl, "/plugins/param");
    const body = JSON.stringify({
        slotId: slotId,
        pluginId: pluginId,
        paramId: paramId,
        value: value,
    });
    const opts = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: body,
    };
    const p = fetch(url, opts);
    p.catch((_arg) => {
    });
}

