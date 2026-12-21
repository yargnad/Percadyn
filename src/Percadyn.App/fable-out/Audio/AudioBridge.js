import { audioEngine } from "../../js/audioEngine.js";
import { comparePrimitives, disposeSafe, getEnumerator } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { ofArray, map, toArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { formatToString } from "../Percadyn.Domain/ProjectCodec.js";
import { defaultArg } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { Record, toString } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { AudioClip } from "../Percadyn.Domain/Types.js";
import { map as map_1 } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { record_type, array_type, class_type, string_type, float64_type } from "../fable_modules/fable-library-js.4.24.0/Reflection.js";
import { ofList } from "../fable_modules/fable-library-js.4.24.0/Map.js";
import { videoSynth } from "../../js/videoSynth.js";

export function ensureContext(sampleRate) {
    audioEngine.ensureContext(sampleRate);
}

function paramsToJsObj(p) {
    const o = {};
    const enumerator = getEnumerator(p);
    try {
        while (enumerator["System.Collections.IEnumerator.MoveNext"]()) {
            const kv = enumerator["System.Collections.Generic.IEnumerator`1.get_Current"]();
            o[kv[0]] = kv[1];
        }
    }
    finally {
        disposeSafe(enumerator);
    }
    return o;
}

export function syncMixer(doc) {
    const encodeFxArr = (chain) => toArray(map((fx) => ({
        id: fx.Id,
        pluginId: fx.PluginId,
        format: formatToString(fx.Format),
        enabled: fx.Enabled,
        mix: fx.Mix,
        params: paramsToJsObj(fx.Params),
    }), chain));
    const payload = {
        masterVolumeDb: doc.Master.VolumeDb,
        limiterEnabled: doc.Master.LimiterEnabled,
        limiterCeilingDb: doc.Master.LimiterCeilingDb,
        groups: toArray(map((g) => ({
            id: g.Id,
            volumeDb: g.VolumeDb,
            mute: g.Mute,
            solo: g.Solo,
            fxChain: encodeFxArr(g.FxChain),
        }), doc.Groups)),
        tracks: toArray(map((t) => ({
            id: t.Id,
            groupId: defaultArg(t.GroupId, ""),
            volumeDb: t.Mixer.VolumeDb,
            pan: t.Mixer.Pan,
            mute: t.Mixer.Mute,
            solo: t.Mixer.Solo,
            sendReverb: t.Mixer.SendReverb,
            sendDelay: t.Mixer.SendDelay,
            fxChain: encodeFxArr(t.FxChain),
        }), doc.Tracks)),
    };
    audioEngine.syncMixerState(payload);
}

export function triggerNote(trackId, inst, freq, midiNote, velocity, scheduledTime, rowIndex) {
    audioEngine.triggerNote(trackId, inst.PluginId, formatToString(inst.Format), freq, midiNote, velocity, scheduledTime, paramsToJsObj(inst.Params), rowIndex, inst.MidiChannel, defaultArg(inst.MidiOutputId, ""));
}

export function startTransport(tr, lookaheadMs, direction, onStep) {
    const dirStr = (direction.tag === 1) ? "reverse" : "forward";
    audioEngine.startTransport(tr.Bpm, tr.Swing, lookaheadMs, tr.MetronomeEnabled, dirStr, ((delegateArg, delegateArg_1) => {
        onStep(delegateArg, delegateArg_1);
    }));
}

export function updateTransportParams(tr, lookaheadMs, direction) {
    const dirStr = (direction.tag === 1) ? "reverse" : "forward";
    audioEngine.updateTransportParams(tr.Bpm, tr.Swing, lookaheadMs, tr.MetronomeEnabled, dirStr);
}

export function stopTransport() {
    audioEngine.stopTransport();
}

export function resetStepIndex() {
    audioEngine.resetStepIndex();
}

export function startRecording(sourceMode, inputDeviceId, monitorInput) {
    const p = audioEngine.startRecording(sourceMode, inputDeviceId, monitorInput);
    return p.then((res) => {
        const ok = res.ok;
        return [ok, ok ? toString(res.mode) : toString(res.error)];
    });
}

export function stopRecording(clipId, clipName) {
    const res = audioEngine.stopRecording(clipId, clipName);
    if (res == null) {
        return undefined;
    }
    else {
        const peaks = res.peaks;
        return new AudioClip(toString(res.id), toString(res.name), toText(printf("recordings/%s.wav"))(clipId), 0, res.durationSec, res.sampleRate, 0, true, peaks);
    }
}

export function playAudioClip(trackId, clipId, loop, gainDb) {
    audioEngine.playAudioClip(trackId, clipId, loop, gainDb);
}

export function downloadLatestWav(filename) {
    return audioEngine.downloadLatestWav(filename);
}

export function listAudioDevices() {
    const p = audioEngine.listAudioDevices();
    return p.then((res) => {
        const ins = res.inputs;
        const outs = res.outputs;
        return [ofArray(map_1((d) => [toString(d.id), toString(d.label)], ins)), ofArray(map_1((d_1) => [toString(d_1.id), toString(d_1.label)], outs))];
    });
}

export function listMidiOutputs() {
    return ofArray(map_1((d) => [toString(d.id), toString(d.name)], audioEngine.listMidiOutputs()));
}

export class MeterSnapshot extends Record {
    constructor(Master, Tracks, Scope) {
        super();
        this.Master = Master;
        this.Tracks = Tracks;
        this.Scope = Scope;
    }
}

export function MeterSnapshot_$reflection() {
    return record_type("Percadyn.App.Audio.AudioBridge.MeterSnapshot", [], MeterSnapshot, () => [["Master", float64_type], ["Tracks", class_type("Microsoft.FSharp.Collections.FSharpMap`2", [string_type, float64_type])], ["Scope", array_type(float64_type)]]);
}

export function getMeters(trackIds) {
    const raw = audioEngine.getMeters();
    const master = raw.master;
    const tracksObj = raw.tracks;
    const scope = raw.scope;
    return new MeterSnapshot(master, ofList(map((id) => {
        const v = tracksObj[id];
        return [id, (v == null) ? 0 : v];
    }, trackIds), {
        Compare: comparePrimitives,
    }), scope);
}

export function startVideoRecording() {
    const res = videoSynth.startRecording();
    return [res.ok, toString(res.message)];
}

export function stopVideoRecording() {
    return videoSynth.stopRecording();
}

export function getVideoRendererBadge() {
    const res = videoSynth.getRendererBadge();
    if (res == null) {
        return "GPU WebGL2";
    }
    else {
        return toString(res);
    }
}

