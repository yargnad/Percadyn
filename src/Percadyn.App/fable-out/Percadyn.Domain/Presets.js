import { BrushTool, ProjectDocument, MasterBus, VideoTrackConfig, VideoBus, Track, TrackKind, InstrumentConfig, PcaTrackConfig, TriggerMode, RuleKind, TrackMixer, TrackGroup, TransportSettings, ScaleKind, PitchClass, TimeSignature, AudioSettings, AudioBackendMode, ProjectMeta, PluginSlot, PluginPaths, DiscoveredPlugin, PluginParameterDesc, PluginFormat, VideoBlendMode, VideoSynthEngine, VideoMasterConfig, OscSettings } from "./Types.js";
import { map, empty as empty_1, singleton, ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { printf, toText, substring, split, trimStart } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { tryParse } from "../fable_modules/fable-library-js.4.24.0/Int32.js";
import { item } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { FSharpRef } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { equals, comparePrimitives, compareArrays } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { ofSeq, ofList } from "../fable_modules/fable-library-js.4.24.0/Map.js";
import { createEmpty, stampPattern, fromAsciiRows } from "./Margolus.js";

export const appVersion = "1.3.0";

export const githubRepo = "yargnad/Percadyn";

export const defaultOsc = new OscSettings(false, 8000, "127.0.0.1", 9000, true, true);

export const defaultVideoMaster = new VideoMasterConfig(true, 0.35, "track-video-synth", false, 4, 1.6, 0.45, 0.18);

export const allVideoEngines = ofArray([new VideoSynthEngine(0, []), new VideoSynthEngine(1, []), new VideoSynthEngine(2, []), new VideoSynthEngine(3, []), new VideoSynthEngine(4, []), new VideoSynthEngine(5, []), new VideoSynthEngine(6, [])]);

export const allBlendModes = ofArray([new VideoBlendMode(0, []), new VideoBlendMode(1, []), new VideoBlendMode(2, []), new VideoBlendMode(3, []), new VideoBlendMode(4, []), new VideoBlendMode(5, [])]);

export function videoEngineName(_arg) {
    switch (_arg.tag) {
        case 1:
            return "Kaleido Scope";
        case 2:
            return "Oscillo Lissajous";
        case 3:
            return "Spectral Terrain";
        case 4:
            return "Cyber Feedback";
        case 5:
            return "Raymarch Orb 3D";
        case 6:
            return "Plasma Fluid";
        default:
            return "Reaction Lattice";
    }
}

export function videoEngineDescription(_arg) {
    switch (_arg.tag) {
        case 1:
            return "GPU N-fold polar kaleidoscope with audio-reactive prismatic bands";
        case 2:
            return "GPU SDF phosphor CRT Lissajous & live stereo waveform scope";
        case 3:
            return "GPU 3D perspective FFT wireframe terrain with PCA horizon beacons";
        case 4:
            return "GPU ping-pong FBO recursive analog zoom/rotate feedback tunnel";
        case 5:
            return "Real-time GPU 3D raymarched audio-reactive metaball & gyroid sculpture";
        case 6:
            return "GPU domain-warped fBM plasma & fluid currents perturbed by PCA cells";
        default:
            return "GPU cellular wave interference driven directly by Margolus PCA texture";
    }
}

export function parseSemver(raw) {
    let matchValue;
    const cleaned = trimStart(raw.trim(), "v", "V");
    const parts = split((matchValue = (cleaned.indexOf("-") | 0), (matchValue >= 0) ? substring(cleaned, 0, matchValue) : cleaned), ["."], undefined, 0);
    const read = (i_2) => {
        if (i_2 < parts.length) {
            let matchValue_1;
            let outArg = 0;
            matchValue_1 = [tryParse(item(i_2, parts), 511, false, 32, new FSharpRef(() => outArg, (v) => {
                outArg = (v | 0);
            })), outArg];
            if (matchValue_1[0]) {
                return matchValue_1[1] | 0;
            }
            else {
                return 0;
            }
        }
        else {
            return 0;
        }
    };
    return [read(0), read(1), read(2)];
}

export function isNewerVersion(currentVer, candidateVer) {
    const patternInput = parseSemver(currentVer);
    const patternInput_1 = parseSemver(candidateVer);
    return compareArrays([patternInput_1[0], patternInput_1[1], patternInput_1[2]], [patternInput[0], patternInput[1], patternInput[2]]) > 0;
}

export const builtInPlugins = ofArray([new DiscoveredPlugin("percadyn.synth.fm-bell", "FM Glass Pluck", "Percadyn", new PluginFormat(0, []), true, "FM Synthesizer", undefined, ofArray([new PluginParameterDesc("harmonicity", "Harmonicity", 0.5, 6, 2, "x"), new PluginParameterDesc("modIndex", "FM Index", 0, 10, 3.2, ""), new PluginParameterDesc("attack", "Attack", 0.002, 0.5, 0.005, "s"), new PluginParameterDesc("decay", "Decay", 0.05, 2, 0.42, "s"), new PluginParameterDesc("release", "Release", 0.05, 2.5, 0.55, "s"), new PluginParameterDesc("cutoff", "Brightness", 200, 12000, 4200, "Hz")])), new DiscoveredPlugin("percadyn.synth.analog", "Analog Sub Mono", "Percadyn", new PluginFormat(0, []), true, "Subtractive Synth", undefined, ofArray([new PluginParameterDesc("detune", "Detune", 0, 40, 8, "ct"), new PluginParameterDesc("cutoff", "Filter Cutoff", 80, 9000, 680, "Hz"), new PluginParameterDesc("resonance", "Resonance", 0.5, 16, 3.5, "Q"), new PluginParameterDesc("attack", "Attack", 0.002, 0.6, 0.01, "s"), new PluginParameterDesc("decay", "Decay", 0.04, 1.5, 0.28, "s"), new PluginParameterDesc("release", "Release", 0.04, 2, 0.22, "s")])), new DiscoveredPlugin("percadyn.synth.percussion", "Kinetic Perc Kit", "Percadyn", new PluginFormat(0, []), true, "Drum Synthesizer", undefined, ofArray([new PluginParameterDesc("punch", "Punch", 0, 1, 0.78, ""), new PluginParameterDesc("tone", "Tone", 0, 1, 0.52, ""), new PluginParameterDesc("decay", "Decay", 0.05, 1.2, 0.32, "s")])), new DiscoveredPlugin("percadyn.synth.pad", "Harmonic Pad", "Percadyn", new PluginFormat(0, []), true, "Wavetable Synth", undefined, ofArray([new PluginParameterDesc("detune", "Spread", 2, 35, 16, "ct"), new PluginParameterDesc("cutoff", "Warmth", 200, 8000, 2100, "Hz"), new PluginParameterDesc("attack", "Attack", 0.02, 1.5, 0.18, "s"), new PluginParameterDesc("release", "Release", 0.1, 3.5, 1.1, "s")])), new DiscoveredPlugin("percadyn.midi.out", "External MIDI Out", "Web MIDI", new PluginFormat(7, []), true, "Hardware / DAW MIDI", undefined, singleton(new PluginParameterDesc("gateMs", "Note Gate", 30, 1000, 180, "ms"))), new DiscoveredPlugin("percadyn.fx.eq3", "3-Band Parametric EQ", "Percadyn", new PluginFormat(0, []), false, "Equalizer", undefined, ofArray([new PluginParameterDesc("lowGain", "Low Shelf", -15, 15, 0, "dB"), new PluginParameterDesc("midGain", "Mid Bell", -15, 15, 0, "dB"), new PluginParameterDesc("midFreq", "Mid Freq", 250, 6000, 1400, "Hz"), new PluginParameterDesc("highGain", "High Shelf", -15, 15, 0, "dB")])), new DiscoveredPlugin("percadyn.fx.filter", "Resonant Filter", "Percadyn", new PluginFormat(0, []), false, "Filter", undefined, ofArray([new PluginParameterDesc("cutoff", "Cutoff", 80, 14000, 2800, "Hz"), new PluginParameterDesc("resonance", "Resonance", 0.5, 18, 2.5, "Q")])), new DiscoveredPlugin("percadyn.fx.saturation", "Tape Saturation", "Percadyn", new PluginFormat(0, []), false, "Drive / Saturation", undefined, ofArray([new PluginParameterDesc("drive", "Drive", 0, 1, 0.35, ""), new PluginParameterDesc("tone", "Tone", 400, 10000, 2400, "Hz")])), new DiscoveredPlugin("percadyn.fx.compressor", "Studio Compressor", "Percadyn", new PluginFormat(0, []), false, "Dynamics", undefined, ofArray([new PluginParameterDesc("threshold", "Threshold", -48, 0, -16, "dB"), new PluginParameterDesc("ratio", "Ratio", 1, 20, 4, ":1"), new PluginParameterDesc("attack", "Attack", 0.001, 0.2, 0.01, "s"), new PluginParameterDesc("release", "Release", 0.02, 1, 0.15, "s")])), new DiscoveredPlugin("percadyn.fx.delay", "Ping-Pong Delay", "Percadyn", new PluginFormat(0, []), false, "Time / Delay", undefined, ofArray([new PluginParameterDesc("time", "Delay Time", 0.05, 1.2, 0.375, "s"), new PluginParameterDesc("feedback", "Feedback", 0, 0.88, 0.42, ""), new PluginParameterDesc("tone", "LP Damping", 400, 12000, 3200, "Hz")])), new DiscoveredPlugin("percadyn.fx.reverb", "Algorithmic Hall", "Percadyn", new PluginFormat(0, []), false, "Space / Reverb", undefined, ofArray([new PluginParameterDesc("decay", "Decay", 0.3, 6, 2.4, "s"), new PluginParameterDesc("damping", "Damping", 600, 10000, 4200, "Hz")])), new DiscoveredPlugin("percadyn.fx.chorus", "Ensemble Chorus", "Percadyn", new PluginFormat(0, []), false, "Modulation", undefined, ofArray([new PluginParameterDesc("rate", "LFO Rate", 0.1, 6, 1.1, "Hz"), new PluginParameterDesc("depth", "Depth", 0.001, 0.015, 0.004, "s")])), new DiscoveredPlugin("wam2.webaudiomodules.faust.overdrive", "WAM2 Faust Overdrive", "WebAudioModules (Open Source)", new PluginFormat(6, []), false, "WAM2 Open Plugin", undefined, ofArray([new PluginParameterDesc("drive", "Drive", 0, 1, 0.4, ""), new PluginParameterDesc("tone", "Tone", 500, 9000, 3000, "Hz")]))]);

export const defaultPluginPaths = new PluginPaths(ofArray(["/Library/Audio/Plug-Ins/VST3", "~/.vst3", "/usr/lib/vst3", "C:\\Program Files\\Common Files\\VST3"]), ofArray(["/Library/Audio/Plug-Ins/Components", "~/Library/Audio/Plug-Ins/Components"]), ofArray(["/Library/Audio/Plug-Ins/CLAP", "~/.clap", "/usr/lib/clap", "C:\\Program Files\\Common Files\\CLAP"]), ofArray(["/Library/Audio/Plug-Ins/LV2", "~/.lv2", "/usr/lib/lv2"]), ofArray(["/usr/lib/ladspa", "~/.ladspa"]), empty_1());

export function createPluginSlot(id, desc) {
    return new PluginSlot(id, desc.Format, desc.PluginId, desc.Name, desc.Vendor, desc.BinaryPath, true, ((desc.Category.indexOf("Delay") >= 0) ? true : (desc.Category.indexOf("Reverb") >= 0)) ? 0.3 : 1, ofList(map((p) => [p.Id, p.DefaultValue], desc.Parameters), {
        Compare: comparePrimitives,
    }));
}

export function defaultProject() {
    const latticeGrid = fromAsciiRows(16, 12, ofArray(["................", "..8.......7.....", "....8...W.......", "......8...8.....", ".7..............", ".......W....8...", "...8............", ".........8......", ".....7........7.", "..........W.....", "..8.............", "................"]));
    const bassGrid = fromAsciiRows(16, 12, ofArray(["................", "................", "................", "................", "................", "................", "....7.......7...", "................", ".9......8.......", "............8...", "....9...........", "................"]));
    const percGrid = fromAsciiRows(16, 12, ofArray(["................", "................", ".7...7...7...7..", "................", "....8.......8...", "................", "..6.....6...6...", "................", "....9.......9...", "................", "9.......9.......", "................"]));
    return new ProjectDocument("1.0.0", new ProjectMeta("Orbital Polyrhythm", "Percadyn Studio", "Time-symmetric 3-voice Permutation Cellular Automata composition with reversible Margolus physics.", ofArray(["percadyn", "pca", "margolus", "generative", "reversible"]), "2026-12-21T16:00:00Z", "2026-12-21T16:00:00Z"), new AudioSettings(new AudioBackendMode(2, []), "http://127.0.0.1:47820", 48000, 256, 24, 100, "default", "default", 440, true, empty_1(), defaultPluginPaths, defaultOsc), new TransportSettings(118, new TimeSignature(4, 4), 0.08, new PitchClass(2, []), new ScaleKind(5, []), false, 1), singleton(new TrackGroup("group-visual-stage", "Visual Stage", "#C8A86B", false, 0, false, false, empty_1(), false, 4, 1.6)), ofArray([new Track("track-fm-bells", "Harmonic Lattice", "#E89B3C", undefined, new TrackMixer(-3.5, -0.15, false, false, false, false, 0.38, 0.28), new TrackKind(0, [new PcaTrackConfig(new RuleKind(1, []), new TriggerMode(2, []), 4, 4, 4, latticeGrid, latticeGrid), new InstrumentConfig(new PluginFormat(0, []), "percadyn.synth.fm-bell", "FM Glass Pluck", 1, undefined, ofSeq([["harmonicity", 2], ["modIndex", 3.2], ["attack", 0.005], ["decay", 0.42], ["release", 0.55], ["cutoff", 4200]], {
        Compare: comparePrimitives,
    }))]), ofArray([new PluginSlot("fx-bells-eq", new PluginFormat(0, []), "percadyn.fx.eq3", "3-Band Parametric EQ", "Percadyn", undefined, true, 1, ofSeq([["lowGain", -2], ["midGain", 1.5], ["midFreq", 1400], ["highGain", 2.5]], {
        Compare: comparePrimitives,
    })), new PluginSlot("fx-bells-delay", new PluginFormat(0, []), "percadyn.fx.delay", "Ping-Pong Delay", "Percadyn", undefined, true, 0.28, ofSeq([["time", 0.375], ["feedback", 0.42], ["tone", 3200]], {
        Compare: comparePrimitives,
    }))])), new Track("track-analog-bass", "Sub Orbit", "#6BA3C7", undefined, new TrackMixer(-2, 0, false, false, false, false, 0.08, 0.05), new TrackKind(0, [new PcaTrackConfig(new RuleKind(0, []), new TriggerMode(0, []), 2, 4, 8, bassGrid, bassGrid), new InstrumentConfig(new PluginFormat(0, []), "percadyn.synth.analog", "Analog Sub Mono", 2, undefined, ofSeq([["detune", 8], ["cutoff", 680], ["resonance", 3.5], ["attack", 0.01], ["decay", 0.28], ["release", 0.22]], {
        Compare: comparePrimitives,
    }))]), singleton(new PluginSlot("fx-bass-drive", new PluginFormat(0, []), "percadyn.fx.saturation", "Tape Saturation", "Percadyn", undefined, true, 0.45, ofSeq([["drive", 0.35], ["tone", 1800]], {
        Compare: comparePrimitives,
    })))), new Track("track-kinetic-perc", "Kinetic Kit", "#5BB98C", undefined, new TrackMixer(-1.5, 0.1, false, false, false, false, 0.18, 0.14), new TrackKind(0, [new PcaTrackConfig(new RuleKind(2, []), new TriggerMode(0, []), 3, 4, 16, percGrid, percGrid), new InstrumentConfig(new PluginFormat(0, []), "percadyn.synth.percussion", "Kinetic Perc Kit", 10, undefined, ofSeq([["punch", 0.78], ["tone", 0.52], ["decay", 0.32]], {
        Compare: comparePrimitives,
    }))]), singleton(new PluginSlot("fx-perc-comp", new PluginFormat(0, []), "percadyn.fx.compressor", "Studio Compressor", "Percadyn", undefined, true, 0.85, ofSeq([["threshold", -18], ["ratio", 4], ["attack", 0.008], ["release", 0.12]], {
        Compare: comparePrimitives,
    })))), new Track("track-audio-rec", "Live Overdub", "#D9534F", undefined, new TrackMixer(0, 0, false, false, true, false, 0.25, 0.12), new TrackKind(1, [empty_1()]), singleton(new PluginSlot("fx-rec-eq", new PluginFormat(0, []), "percadyn.fx.eq3", "3-Band Parametric EQ", "Percadyn", undefined, true, 1, ofSeq([["lowGain", -1.5], ["midGain", 0.5], ["midFreq", 2200], ["highGain", 1.5]], {
        Compare: comparePrimitives,
    })))), new Track("track-video-synth", "Visual Deck A", "#C8A86B", "group-visual-stage", new TrackMixer(0, 0, false, false, false, false, 0, 0), new TrackKind(2, [new VideoTrackConfig(new VideoSynthEngine(0, []), undefined, 0.95, 1, 0.78, 6, 1, 32, 0.22, 0.58, 1, new VideoBlendMode(0, []), new VideoBus(0, []), 0.16, 0)]), empty_1()), new Track("track-video-orb", "Visual Deck B", "#6BA3C7", "group-visual-stage", new TrackMixer(0, 0, false, false, false, false, 0, 0), new TrackKind(2, [new VideoTrackConfig(new VideoSynthEngine(5, []), undefined, 1.05, 0.9, 0.65, 5, 0.95, 200, 0.18, 0.62, 0.85, new VideoBlendMode(1, []), new VideoBus(1, []), 0.22, 0)]), empty_1())]), new MasterBus(-0.5, true, -0.3, 2.6, "1/8D", singleton(new PluginSlot("fx-master-comp", new PluginFormat(0, []), "percadyn.fx.compressor", "Master Glue Comp", "Percadyn", undefined, true, 0.6, ofSeq([["threshold", -12], ["ratio", 2.5], ["attack", 0.015], ["release", 0.18]], {
        Compare: comparePrimitives,
    })))), defaultVideoMaster);
}

export function createNewGroup(index) {
    const palette = ["#C8A86B", "#6BA3C7", "#5BB98C", "#E89B3C", "#D97B54"];
    return new TrackGroup(toText(printf("group-%d"))(index), toText(printf("Bus Group %d"))(index), item(index % palette.length, palette), false, 0, false, false, empty_1(), false, 4, 1.6);
}

export function createNewPcaTrack(index) {
    const palette = ["#E89B3C", "#6BA3C7", "#5BB98C", "#C8A86B", "#D97B54"];
    const seeded = stampPattern(new BrushTool(6, [5, 16, 0]), 0, 5, createEmpty(16, 12));
    return new Track(toText(printf("track-pca-%d"))(index), toText(printf("PCA Voice %d"))(index), item(index % palette.length, palette), undefined, new TrackMixer(-4, 0, false, false, false, false, 0.25, 0.15), new TrackKind(0, [new PcaTrackConfig(new RuleKind(3, []), new TriggerMode(2, []), 3, 4, 4, seeded, seeded), new InstrumentConfig(new PluginFormat(0, []), "percadyn.synth.pad", "Harmonic Pad", (index % 15) + 1, undefined, ofSeq([["detune", 16], ["cutoff", 2100], ["attack", 0.18], ["release", 1.1]], {
        Compare: comparePrimitives,
    }))]), empty_1());
}

export function createNewAudioTrack(index) {
    return new Track(toText(printf("track-audio-%d"))(index), toText(printf("Audio Track %d"))(index), "#D9534F", undefined, new TrackMixer(0, 0, false, false, true, false, 0.2, 0.1), new TrackKind(1, [empty_1()]), empty_1());
}

export function createNewVideoTrack(index, groupId) {
    const engines = [new VideoSynthEngine(0, []), new VideoSynthEngine(5, []), new VideoSynthEngine(1, []), new VideoSynthEngine(6, []), new VideoSynthEngine(2, []), new VideoSynthEngine(3, []), new VideoSynthEngine(4, [])];
    const bus = ((index % 2) === 0) ? (new VideoBus(0, [])) : (new VideoBus(1, []));
    return new Track(toText(printf("track-video-%d"))(index), toText(printf("Video Deck %d"))(index), equals(bus, new VideoBus(0, [])) ? "#C8A86B" : "#6BA3C7", groupId, new TrackMixer(0, 0, false, false, false, false, 0, 0), new TrackKind(2, [new VideoTrackConfig(item(index % engines.length, engines), undefined, 0.95, 0.95, 0.72, 6, 1, ((index * 53) + 28) % 360, 0.2, 0.58, 0.9, new VideoBlendMode(1, []), bus, 0.16, 0)]), empty_1());
}

