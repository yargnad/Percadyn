import { toString, Record } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { record_type, int32_type, list_type, string_type, bool_type } from "../fable_modules/fable-library-js.4.24.0/Reflection.js";
import { empty, toArray, ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { map } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { DiscoveredPlugin, PluginParameterDesc } from "../Percadyn.Domain/Types.js";
import { formatFromString } from "../Percadyn.Domain/ProjectCodec.js";
import { trimEnd } from "../fable_modules/fable-library-js.4.24.0/String.js";

export class HostStatus extends Record {
    constructor(Connected, Version, Platform, SupportedFormats, AudioBackend, ScannedCount) {
        super();
        this.Connected = Connected;
        this.Version = Version;
        this.Platform = Platform;
        this.SupportedFormats = SupportedFormats;
        this.AudioBackend = AudioBackend;
        this.ScannedCount = (ScannedCount | 0);
    }
}

export function HostStatus_$reflection() {
    return record_type("Percadyn.App.Audio.NativeBridge.HostStatus", [], HostStatus, () => [["Connected", bool_type], ["Version", string_type], ["Platform", string_type], ["SupportedFormats", list_type(string_type)], ["AudioBackend", string_type], ["ScannedCount", int32_type]]);
}

function parsePlugin(p) {
    const parsedParams = ofArray(map((pr) => (new PluginParameterDesc(toString(pr.id), toString(pr.name), pr.min, pr.max, pr.defaultValue, (pr.unit == null) ? "" : toString(pr.unit))), (p.parameters == null) ? [] : p.parameters));
    return new DiscoveredPlugin(toString(p.pluginId), toString(p.name), (p.vendor == null) ? "Native Plugin" : toString(p.vendor), formatFromString(toString(p.format)), p.isInstrument, (p.category == null) ? "Effect" : toString(p.category), (p.binaryPath == null) ? undefined : toString(p.binaryPath), parsedParams);
}

function apiEndpoint(baseUrl, route) {
    const trimmed = trimEnd(baseUrl, "/");
    if ((trimmed === "http://127.0.0.1:47820") ? true : (trimmed === "http://localhost:47820")) {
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
                return new HostStatus(true, toString(data.version), toString(data.platform), ofArray(fmts), toString(data.audioBackend), data.scannedCount);
            });
        }
        else {
            return Promise.resolve(undefined);
        }
    });
    return p2.catch((_arg) => undefined);
}

export function scanPlugins(baseUrl, paths) {
    const url = apiEndpoint(baseUrl, "/plugins/scan");
    const body = JSON.stringify({
        vst3: toArray(paths.Vst3),
        au: toArray(paths.Au),
        clap: toArray(paths.Clap),
        lv2: toArray(paths.Lv2),
        ladspa: toArray(paths.Ladspa),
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

