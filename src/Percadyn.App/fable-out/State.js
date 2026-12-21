import { Record, Union } from "./fable_modules/fable-library-js.4.24.0/Types.js";
import { array_type, class_type, tuple_type, list_type, record_type, float64_type, int32_type, union_type, option_type, bool_type, string_type } from "./fable_modules/fable-library-js.4.24.0/Reflection.js";
import { PluginPaths, AudioSettings, ProjectMeta, AudioClip, PluginSlot, InstrumentConfig, PluginFormat, TrackMixer, PcaGrid, CellState, TransportSettings, BrushTool, PlayDirection, PcaTrackConfig, MasterBus, Track, TrackKind, ProjectDocument, AudioBackendMode_$reflection, TriggerMode_$reflection, RuleKind_$reflection, ScaleKind_$reflection, PitchClass_$reflection, DiscoveredPlugin_$reflection, BrushTool_$reflection, PlayDirection_$reflection, ProjectDocument_$reflection } from "./Percadyn.Domain/Types.js";
import { triggerNativeUpdate, checkLatestRelease, scanPlugins, checkHealth, setPluginParameter, ReleaseInfo_$reflection, HostStatus_$reflection } from "./Audio/NativeBridge.js";
import { getMeters, downloadLatestWav, playAudioClip, startRecording, stopRecording, resetStepIndex, stopTransport, updateTransportParams, startTransport, ensureContext, syncMixer, listMidiOutputs, listAudioDevices, triggerNote, MeterSnapshot_$reflection } from "./Audio/AudioBridge.js";
import { toFloat64 } from "./fable_modules/fable-library-js.4.24.0/BigInt.js";
import { utcNow, toUnixTimeMilliseconds } from "./fable_modules/fable-library-js.4.24.0/DateOffset.js";
import { isEmpty, toArray as toArray_1, head, length, tryFind, append, ofArray, singleton, tryHead, filter, truncate, iterate, empty as empty_1, exists, map } from "./fable_modules/fable-library-js.4.24.0/List.js";
import { min, max } from "./fable_modules/fable-library-js.4.24.0/Double.js";
import { createEmpty, stampPattern, setCell, getCell, step } from "./Percadyn.Domain/Margolus.js";
import { velocityToGain, midiToFreq, rowToMidiNote } from "./Percadyn.Domain/Theory.js";
import { iterate as iterate_1, toList } from "./fable_modules/fable-library-js.4.24.0/Seq.js";
import { appVersion, isNewerVersion, githubRepo, createPluginSlot, createNewAudioTrack, createNewPcaTrack, builtInPlugins, defaultProject } from "./Percadyn.Domain/Presets.js";
import { orElseWith, toArray, bind, map as map_1, defaultArg } from "./fable_modules/fable-library-js.4.24.0/Option.js";
import { ofList, add, empty as empty_2 } from "./fable_modules/fable-library-js.4.24.0/Map.js";
import { equals, comparePrimitives } from "./fable_modules/fable-library-js.4.24.0/Util.js";
import { map as map_2, setItem, item, tryFindIndex, initialize, fill } from "./fable_modules/fable-library-js.4.24.0/Array.js";
import { Cmd_ofEffect, Cmd_none, Cmd_OfPromise_perform, Cmd_batch } from "./fable_modules/Fable.Elmish.4.2.0/cmd.fs.js";
import { split, replace, printf, toText } from "./fable_modules/fable-library-js.4.24.0/String.js";
import { nonSeeded } from "./fable_modules/fable-library-js.4.24.0/Random.js";
import { decode, encode, formatToString } from "./Percadyn.Domain/ProjectCodec.js";
import { downloadTextFile } from "../js/audioEngine.js";

export class ActiveModal extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["NoModal", "PluginBrowserModal", "SettingsModal", "ProjectJsonModal", "UpdateModal"];
    }
}

export function ActiveModal_$reflection() {
    return union_type("Percadyn.App.State.ActiveModal", [], ActiveModal, () => [[], [["targetTrackId", string_type], ["forInstrument", bool_type], ["formatFilter", string_type], ["searchQuery", string_type]], [["activeTab", string_type]], [["draftJson", string_type], ["validationError", option_type(string_type)]], []]);
}

export class RecordSource extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["RecordMasterBus", "RecordMicrophone"];
    }
}

export function RecordSource_$reflection() {
    return union_type("Percadyn.App.State.RecordSource", [], RecordSource, () => [[], []]);
}

export class MobileTab extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["TabLattice", "TabTracks", "TabRack", "TabMixer"];
    }
}

export function MobileTab_$reflection() {
    return union_type("Percadyn.App.State.MobileTab", [], MobileTab, () => [[], [], [], []]);
}

export class TriggerFlash extends Record {
    constructor(TrackId, X, Y, CreatedAtMs) {
        super();
        this.TrackId = TrackId;
        this.X = (X | 0);
        this.Y = (Y | 0);
        this.CreatedAtMs = CreatedAtMs;
    }
}

export function TriggerFlash_$reflection() {
    return record_type("Percadyn.App.State.TriggerFlash", [], TriggerFlash, () => [["TrackId", string_type], ["X", int32_type], ["Y", int32_type], ["CreatedAtMs", float64_type]]);
}

export class Model extends Record {
    constructor(Project, SelectedTrackId, IsPlaying, Direction, PlayheadStep, ActiveBrush, BrushVelocity, EucBeats, EucSteps, EucRotation, ShowPhaseOverlay, ShowMixer, InspectorTargetMaster, ActiveMobileTab, IsRecording, RecordSource, RecordError, LastWavAvailable, ClipCounter, NativeHost, PluginCatalog, IsScanningPlugins, AvailableUpdate, LatestRelease, IsCheckingUpdate, IsUpdating, UpdateStatusMsg, AudioInputs, AudioOutputs, MidiOutputs, MasterLevel, TrackLevels, ScopeSamples, TriggerFlashes, Modal, Toast, NextIdCounter) {
        super();
        this.Project = Project;
        this.SelectedTrackId = SelectedTrackId;
        this.IsPlaying = IsPlaying;
        this.Direction = Direction;
        this.PlayheadStep = (PlayheadStep | 0);
        this.ActiveBrush = ActiveBrush;
        this.BrushVelocity = (BrushVelocity | 0);
        this.EucBeats = (EucBeats | 0);
        this.EucSteps = (EucSteps | 0);
        this.EucRotation = (EucRotation | 0);
        this.ShowPhaseOverlay = ShowPhaseOverlay;
        this.ShowMixer = ShowMixer;
        this.InspectorTargetMaster = InspectorTargetMaster;
        this.ActiveMobileTab = ActiveMobileTab;
        this.IsRecording = IsRecording;
        this.RecordSource = RecordSource;
        this.RecordError = RecordError;
        this.LastWavAvailable = LastWavAvailable;
        this.ClipCounter = (ClipCounter | 0);
        this.NativeHost = NativeHost;
        this.PluginCatalog = PluginCatalog;
        this.IsScanningPlugins = IsScanningPlugins;
        this.AvailableUpdate = AvailableUpdate;
        this.LatestRelease = LatestRelease;
        this.IsCheckingUpdate = IsCheckingUpdate;
        this.IsUpdating = IsUpdating;
        this.UpdateStatusMsg = UpdateStatusMsg;
        this.AudioInputs = AudioInputs;
        this.AudioOutputs = AudioOutputs;
        this.MidiOutputs = MidiOutputs;
        this.MasterLevel = MasterLevel;
        this.TrackLevels = TrackLevels;
        this.ScopeSamples = ScopeSamples;
        this.TriggerFlashes = TriggerFlashes;
        this.Modal = Modal;
        this.Toast = Toast;
        this.NextIdCounter = (NextIdCounter | 0);
    }
}

export function Model_$reflection() {
    return record_type("Percadyn.App.State.Model", [], Model, () => [["Project", ProjectDocument_$reflection()], ["SelectedTrackId", string_type], ["IsPlaying", bool_type], ["Direction", PlayDirection_$reflection()], ["PlayheadStep", int32_type], ["ActiveBrush", BrushTool_$reflection()], ["BrushVelocity", int32_type], ["EucBeats", int32_type], ["EucSteps", int32_type], ["EucRotation", int32_type], ["ShowPhaseOverlay", bool_type], ["ShowMixer", bool_type], ["InspectorTargetMaster", bool_type], ["ActiveMobileTab", MobileTab_$reflection()], ["IsRecording", bool_type], ["RecordSource", RecordSource_$reflection()], ["RecordError", option_type(string_type)], ["LastWavAvailable", bool_type], ["ClipCounter", int32_type], ["NativeHost", option_type(HostStatus_$reflection())], ["PluginCatalog", list_type(DiscoveredPlugin_$reflection())], ["IsScanningPlugins", bool_type], ["AvailableUpdate", option_type(ReleaseInfo_$reflection())], ["LatestRelease", option_type(ReleaseInfo_$reflection())], ["IsCheckingUpdate", bool_type], ["IsUpdating", bool_type], ["UpdateStatusMsg", option_type(string_type)], ["AudioInputs", list_type(tuple_type(string_type, string_type))], ["AudioOutputs", list_type(tuple_type(string_type, string_type))], ["MidiOutputs", list_type(tuple_type(string_type, string_type))], ["MasterLevel", float64_type], ["TrackLevels", class_type("Microsoft.FSharp.Collections.FSharpMap`2", [string_type, float64_type])], ["ScopeSamples", array_type(float64_type)], ["TriggerFlashes", list_type(TriggerFlash_$reflection())], ["Modal", ActiveModal_$reflection()], ["Toast", option_type(string_type)], ["NextIdCounter", int32_type]]);
}

export class Msg extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["TogglePlay", "PlayInDirection", "StopTransport", "ManualStep", "ResetToSeeds", "ScheduledStep", "SetBpm", "SetSwing", "SetRootNote", "SetScale", "ToggleMetronome", "SelectTrack", "AddPcaTrack", "AddAudioTrack", "DuplicateTrack", "DeleteTrack", "RenameTrack", "PaintCell", "EraseCell", "AuditionRow", "SetBrush", "SetBrushVelocity", "SetEuclideanParams", "SetTrackRule", "SetTrackTriggerMode", "SetTrackOctave", "SetTrackEvolveEvery", "ClearTrackGrid", "RandomizeTrackGrid", "SaveTrackSeed", "TogglePhaseOverlay", "SetTrackVolume", "SetTrackPan", "ToggleTrackMute", "ToggleTrackSolo", "ToggleTrackRecordArm", "ToggleTrackMonitor", "SetTrackSendReverb", "SetTrackSendDelay", "SetMasterVolume", "ToggleMasterLimiter", "SetMasterCeiling", "SetAuxReverbDecay", "SetAuxDelayDivision", "SetMobileTab", "SetInstrumentParam", "SetInstrumentMidiChannel", "SetInstrumentMidiOutput", "ToggleFxEnabled", "SetFxMix", "SetFxParam", "MoveFxSlot", "RemoveFxSlot", "InstallPlugin", "ToggleMixer", "SetInspectorMaster", "SetRecordSource", "ToggleRecording", "RecordingStarted", "PlayAudioClip", "ToggleClipLoop", "DeleteAudioClip", "DownloadLatestWav", "PollNativeHost", "NativeHostChecked", "ScanNativePlugins", "NativePluginsScanned", "DevicesLoaded", "UpdateMeters", "SetProjectTitle", "SetAudioBackend", "SetNativeHostUrl", "SetSampleRate", "SetBufferSize", "SetBitDepth", "SetLookaheadMs", "SetTuningHz", "SetInputDevice", "SetOutputDevice", "UpdatePluginPathText", "OpenPluginBrowser", "SetPluginBrowserFilter", "OpenSettings", "OpenProjectJson", "UpdateProjectJsonDraft", "ApplyProjectJsonDraft", "DownloadProjectJson", "ImportProjectJsonFile", "CheckForUpdates", "LatestReleaseChecked", "OpenUpdateModal", "TriggerAutoUpdate", "AutoUpdateTriggered", "PollAfterUpdate", "CopyText", "CloseModal", "ClearToast"];
    }
}

export function Msg_$reflection() {
    return union_type("Percadyn.App.State.Msg", [], Msg, () => [[], [["Item", PlayDirection_$reflection()]], [], [["Item", PlayDirection_$reflection()]], [], [["stepIndex", int32_type], ["audioTime", float64_type]], [["Item", float64_type]], [["Item", float64_type]], [["Item", PitchClass_$reflection()]], [["Item", ScaleKind_$reflection()]], [], [["Item", string_type]], [], [], [["Item", string_type]], [["Item", string_type]], [["Item1", string_type], ["Item2", string_type]], [["trackId", string_type], ["x", int32_type], ["y", int32_type], ["isToggle", bool_type]], [["trackId", string_type], ["x", int32_type], ["y", int32_type]], [["trackId", string_type], ["row", int32_type]], [["Item", BrushTool_$reflection()]], [["Item", int32_type]], [["beats", int32_type], ["steps", int32_type], ["rotation", int32_type]], [["Item1", string_type], ["Item2", RuleKind_$reflection()]], [["Item1", string_type], ["Item2", TriggerMode_$reflection()]], [["Item1", string_type], ["Item2", int32_type]], [["Item1", string_type], ["Item2", int32_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [], [["Item1", string_type], ["Item2", float64_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item", float64_type]], [], [["Item", float64_type]], [["Item", float64_type]], [["Item", string_type]], [["Item", MobileTab_$reflection()]], [["trackId", string_type], ["paramId", string_type], ["value", float64_type]], [["trackId", string_type], ["channel", int32_type]], [["trackId", string_type], ["outputId", option_type(string_type)]], [["trackId", option_type(string_type)], ["fxId", string_type]], [["trackId", option_type(string_type)], ["fxId", string_type], ["mix", float64_type]], [["trackId", option_type(string_type)], ["fxId", string_type], ["paramId", string_type], ["value", float64_type]], [["trackId", option_type(string_type)], ["fxId", string_type], ["delta", int32_type]], [["trackId", option_type(string_type)], ["fxId", string_type]], [["trackId", option_type(string_type)], ["forInstrument", bool_type], ["Item3", DiscoveredPlugin_$reflection()]], [], [["Item", bool_type]], [["Item", RecordSource_$reflection()]], [], [["Item1", bool_type], ["Item2", string_type]], [["trackId", string_type], ["clipId", string_type]], [["trackId", string_type], ["clipId", string_type]], [["trackId", string_type], ["clipId", string_type]], [], [], [["Item", option_type(HostStatus_$reflection())]], [], [["Item", list_type(DiscoveredPlugin_$reflection())]], [["Item1", list_type(tuple_type(string_type, string_type))], ["Item2", list_type(tuple_type(string_type, string_type))], ["Item3", list_type(tuple_type(string_type, string_type))]], [["Item", MeterSnapshot_$reflection()]], [["Item", string_type]], [["Item", AudioBackendMode_$reflection()]], [["Item", string_type]], [["Item", int32_type]], [["Item", int32_type]], [["Item", int32_type]], [["Item", float64_type]], [["Item", float64_type]], [["Item", string_type]], [["Item", string_type]], [["format", string_type], ["pathsMultiline", string_type]], [["trackId", string_type], ["forInstrument", bool_type]], [["format", string_type], ["query", string_type]], [["tab", string_type]], [], [["Item", string_type]], [], [], [["Item", string_type]], [], [["Item", option_type(ReleaseInfo_$reflection())]], [], [], [["Item", bool_type]], [], [["label", string_type], ["text", string_type]], [], []]);
}

let latestModelRef = undefined;

let dispatchRef = undefined;

function nowMs() {
    return toFloat64(toUnixTimeMilliseconds(utcNow()));
}

function updateTrack(trackId, f, doc) {
    return new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, map((t) => {
        if (t.Id === trackId) {
            return f(t);
        }
        else {
            return t;
        }
    }, doc.Tracks), doc.Master);
}

function updatePca(trackId, f, doc) {
    return updateTrack(trackId, (t) => {
        const matchValue = t.Kind;
        return (matchValue.tag === 1) ? t : (new Track(t.Id, t.Name, t.Color, t.Mixer, new TrackKind(0, [f(matchValue.fields[0]), matchValue.fields[1]]), t.FxChain));
    }, doc);
}

function updateFxList(trackIdOpt, f, doc) {
    let bind$0040;
    if (trackIdOpt != null) {
        return updateTrack(trackIdOpt, (t) => (new Track(t.Id, t.Name, t.Color, t.Mixer, t.Kind, f(t.FxChain))), doc);
    }
    else {
        return new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, doc.Tracks, (bind$0040 = doc.Master, new MasterBus(bind$0040.VolumeDb, bind$0040.LimiterEnabled, bind$0040.LimiterCeilingDb, bind$0040.AuxReverbDecay, bind$0040.AuxDelayDivision, f(doc.Master.FxChain))));
    }
}

function stepAllPcaTracks(direction, stepIndex, audioTime, model) {
    const doc = model.Project;
    const anySolo = exists((t) => t.Mixer.Solo, doc.Tracks);
    const flashes = [];
    const now = nowMs();
    return [new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, map((track) => {
        const matchValue = track.Kind;
        if (matchValue.tag === 0) {
            const pca = matchValue.fields[0];
            const inst = matchValue.fields[1];
            const audible = !track.Mixer.Mute && (!anySolo ? true : track.Mixer.Solo);
            const col = (((stepIndex % pca.Grid.Width) + pca.Grid.Width) % pca.Grid.Width) | 0;
            let patternInput;
            if ((Math.abs(stepIndex) % max(1, pca.EvolveEvery)) === 0) {
                const res = step(direction, pca.Rule, pca.Grid);
                patternInput = [res.Grid, res.ChangedCoords];
            }
            else {
                patternInput = [pca.Grid, empty_1()];
            }
            const evolvedGrid = patternInput[0];
            const changedCells = patternInput[1];
            if (audible) {
                const fireCell = (x, y, vel) => {
                    const midi = rowToMidiNote(doc.Transport.RootNote, doc.Transport.Scale, pca.BaseOctave, evolvedGrid.Height, y) | 0;
                    triggerNote(track.Id, inst, midiToFreq(doc.Audio.TuningHz, midi), midi, velocityToGain(vel), audioTime, y);
                    void (flashes.push(new TriggerFlash(track.Id, x, y, now)));
                };
                const matchValue_1 = pca.TriggerMode;
                switch (matchValue_1.tag) {
                    case 1: {
                        iterate((tupledArg) => {
                            fireCell(tupledArg[0], tupledArg[1], tupledArg[2]);
                        }, truncate(6, changedCells));
                        break;
                    }
                    case 2: {
                        for (let y_3 = 0; y_3 <= (evolvedGrid.Height - 1); y_3++) {
                            const matchValue_3 = getCell(evolvedGrid, col, y_3);
                            if (matchValue_3.tag === 1) {
                                fireCell(col, y_3, matchValue_3.fields[0]);
                            }
                        }
                        iterate((tupledArg_2) => {
                            fireCell(tupledArg_2[0], tupledArg_2[1], max(1, tupledArg_2[2] - 2));
                        }, truncate(2, filter((tupledArg_1) => (tupledArg_1[0] !== col), changedCells)));
                        break;
                    }
                    default:
                        for (let y_1 = 0; y_1 <= (evolvedGrid.Height - 1); y_1++) {
                            const matchValue_2 = getCell(evolvedGrid, col, y_1);
                            if (matchValue_2.tag === 1) {
                                fireCell(col, y_1, matchValue_2.fields[0]);
                            }
                        }
                }
            }
            return new Track(track.Id, track.Name, track.Color, track.Mixer, new TrackKind(0, [new PcaTrackConfig(pca.Rule, pca.TriggerMode, pca.BaseOctave, pca.StepDivision, pca.EvolveEvery, evolvedGrid, pca.SeedGrid), inst]), track.FxChain);
        }
        else {
            return track;
        }
    }, doc.Tracks), doc.Master), toList(flashes)];
}

export function init() {
    const proj = defaultProject();
    const model = new Model(proj, defaultArg(map_1((t) => t.Id, tryHead(proj.Tracks)), ""), false, new PlayDirection(0, []), 0, new BrushTool(0, [8]), 8, 5, 16, 0, true, true, false, new MobileTab(0, []), false, new RecordSource(0, []), undefined, false, 1, undefined, builtInPlugins, false, undefined, undefined, false, false, undefined, singleton(["default", "System Default Input"]), singleton(["default", "System Default Output"]), empty_1(), 0, empty_2({
        Compare: comparePrimitives,
    }), fill(new Float64Array(64), 0, 64, 0), empty_1(), new ActiveModal(0, []), undefined, 10);
    latestModelRef = model;
    return [model, Cmd_batch(ofArray([singleton((dispatch) => {
        dispatch(new Msg(63, []));
    }), singleton((dispatch_1) => {
        dispatch_1(new Msg(88, []));
    }), Cmd_OfPromise_perform(listAudioDevices, undefined, (tupledArg) => (new Msg(67, [tupledArg[0], tupledArg[1], listMidiOutputs()])))]))];
}

function syncAndStore(model) {
    latestModelRef = model;
    syncMixer(model.Project);
    return model;
}

function startAudioScheduler(model, direction) {
    ensureContext(model.Project.Audio.SampleRate);
    syncMixer(model.Project);
    startTransport(model.Project.Transport, model.Project.Audio.LookaheadMs, direction, (stepIdx, audioTime) => {
        if (dispatchRef == null) {
        }
        else {
            dispatchRef(new Msg(5, [stepIdx, audioTime]));
        }
    });
}

export function update(msg, model) {
    let bind$0040, bind$0040_2, bind$0040_4, bind$0040_6, bind$0040_5, bind$0040_8, bind$0040_7, bind$0040_10, bind$0040_11, bind$0040_12, bind$0040_13, bind$0040_14, matchValue_9, bind$0040_24, bind$0040_25, bind$0040_26, bind$0040_27, bind$0040_28, bind$0040_29, bind$0040_30, bind$0040_31, bind$0040_32, bind$0040_33, NextIdCounter_3, slot, arg_4, bind$0040_35, arg_12, bind$0040_36, bind$0040_37, bind$0040_38, bind$0040_39, bind$0040_40, bind$0040_41, bind$0040_42, bind$0040_43, bind$0040_44, bind$0040_45, bind$0040_46, bind$0040_47, bind$0040_48, bind$0040_49, bind$0040_50, bind$0040_51, bind$0040_52, bind$0040_53, bind$0040_54, bind$0040_55, array_2, bind$0040_56, bind$0040_57;
    switch (msg.tag) {
        case 1: {
            const dir = msg.fields[0];
            updateTransportParams(model.Project.Transport, model.Project.Audio.LookaheadMs, dir);
            if (!model.IsPlaying) {
                startAudioScheduler(model, dir);
            }
            const m_2 = new Model(model.Project, model.SelectedTrackId, true, dir, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_2;
            return [m_2, Cmd_none()];
        }
        case 2: {
            stopTransport();
            resetStepIndex();
            const m_3 = new Model(model.Project, model.SelectedTrackId, false, model.Direction, 0, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, empty_1(), model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_3;
            return [m_3, Cmd_none()];
        }
        case 3: {
            const dir_1 = msg.fields[0];
            ensureContext(model.Project.Audio.SampleRate);
            syncMixer(model.Project);
            const nextStep = (model.PlayheadStep + ((dir_1.tag === 1) ? -1 : 1)) | 0;
            let patternInput;
            const doc = model.Project;
            const anySolo = exists((t) => t.Mixer.Solo, doc.Tracks);
            const flashes = [];
            const now = nowMs();
            patternInput = [new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, map((t_1) => {
                const matchValue = t_1.Kind;
                if (matchValue.tag === 0) {
                    const pca = matchValue.fields[0];
                    const inst = matchValue.fields[1];
                    const res = step(dir_1, pca.Rule, pca.Grid);
                    if (!t_1.Mixer.Mute && (!anySolo ? true : t_1.Mixer.Solo)) {
                        iterate((tupledArg) => {
                            const y = tupledArg[1] | 0;
                            const midi = rowToMidiNote(doc.Transport.RootNote, doc.Transport.Scale, pca.BaseOctave, res.Grid.Height, y) | 0;
                            triggerNote(t_1.Id, inst, midiToFreq(doc.Audio.TuningHz, midi), midi, velocityToGain(tupledArg[2]), 0, y);
                            void (flashes.push(new TriggerFlash(t_1.Id, tupledArg[0], y, now)));
                        }, truncate(5, res.ChangedCoords));
                    }
                    return new Track(t_1.Id, t_1.Name, t_1.Color, t_1.Mixer, new TrackKind(0, [new PcaTrackConfig(pca.Rule, pca.TriggerMode, pca.BaseOctave, pca.StepDivision, pca.EvolveEvery, res.Grid, pca.SeedGrid), inst]), t_1.FxChain);
                }
                else {
                    return t_1;
                }
            }, doc.Tracks), doc.Master), toList(flashes)];
            const m_4 = new Model(patternInput[0], model.SelectedTrackId, model.IsPlaying, dir_1, nextStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, patternInput[1], model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_4;
            return [m_4, Cmd_none()];
        }
        case 4: {
            resetStepIndex();
            const m_5 = new Model((bind$0040 = model.Project, new ProjectDocument(bind$0040.SchemaVersion, bind$0040.Meta, bind$0040.Audio, bind$0040.Transport, map((t_2) => {
                const matchValue_1 = t_2.Kind;
                if (matchValue_1.tag === 1) {
                    return t_2;
                }
                else {
                    const pca_1 = matchValue_1.fields[0];
                    return new Track(t_2.Id, t_2.Name, t_2.Color, t_2.Mixer, new TrackKind(0, [new PcaTrackConfig(pca_1.Rule, pca_1.TriggerMode, pca_1.BaseOctave, pca_1.StepDivision, pca_1.EvolveEvery, pca_1.SeedGrid, pca_1.SeedGrid), matchValue_1.fields[1]]), t_2.FxChain);
                }
            }, model.Project.Tracks), bind$0040.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, 0, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Reset all PCA lattices to Seed (Generation 0)", model.NextIdCounter);
            latestModelRef = m_5;
            return [m_5, Cmd_none()];
        }
        case 5: {
            const stepIdx = msg.fields[0] | 0;
            const patternInput_1 = stepAllPcaTracks(model.Direction, stepIdx, msg.fields[1], model);
            const now_1 = nowMs();
            const m_6 = new Model(patternInput_1[0], model.SelectedTrackId, model.IsPlaying, model.Direction, stepIdx, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, truncate(48, filter((f) => ((now_1 - f.CreatedAtMs) < 360), append(patternInput_1[1], model.TriggerFlashes))), model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_6;
            return [m_6, Cmd_none()];
        }
        case 6: {
            let tr;
            const bind$0040_1 = model.Project.Transport;
            tr = (new TransportSettings(max(20, min(300, msg.fields[0])), bind$0040_1.TimeSignature, bind$0040_1.Swing, bind$0040_1.RootNote, bind$0040_1.Scale, bind$0040_1.MetronomeEnabled, bind$0040_1.CountInBars));
            updateTransportParams(tr, model.Project.Audio.LookaheadMs, model.Direction);
            const m_7 = new Model((bind$0040_2 = model.Project, new ProjectDocument(bind$0040_2.SchemaVersion, bind$0040_2.Meta, bind$0040_2.Audio, tr, bind$0040_2.Tracks, bind$0040_2.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_7;
            return [m_7, Cmd_none()];
        }
        case 7: {
            let tr_1;
            const bind$0040_3 = model.Project.Transport;
            tr_1 = (new TransportSettings(bind$0040_3.Bpm, bind$0040_3.TimeSignature, max(0, min(0.75, msg.fields[0])), bind$0040_3.RootNote, bind$0040_3.Scale, bind$0040_3.MetronomeEnabled, bind$0040_3.CountInBars));
            updateTransportParams(tr_1, model.Project.Audio.LookaheadMs, model.Direction);
            const m_8 = new Model((bind$0040_4 = model.Project, new ProjectDocument(bind$0040_4.SchemaVersion, bind$0040_4.Meta, bind$0040_4.Audio, tr_1, bind$0040_4.Tracks, bind$0040_4.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_8;
            return [m_8, Cmd_none()];
        }
        case 8: {
            const m_9 = new Model((bind$0040_6 = model.Project, new ProjectDocument(bind$0040_6.SchemaVersion, bind$0040_6.Meta, bind$0040_6.Audio, (bind$0040_5 = model.Project.Transport, new TransportSettings(bind$0040_5.Bpm, bind$0040_5.TimeSignature, bind$0040_5.Swing, msg.fields[0], bind$0040_5.Scale, bind$0040_5.MetronomeEnabled, bind$0040_5.CountInBars)), bind$0040_6.Tracks, bind$0040_6.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_9;
            return [m_9, Cmd_none()];
        }
        case 9: {
            const m_10 = new Model((bind$0040_8 = model.Project, new ProjectDocument(bind$0040_8.SchemaVersion, bind$0040_8.Meta, bind$0040_8.Audio, (bind$0040_7 = model.Project.Transport, new TransportSettings(bind$0040_7.Bpm, bind$0040_7.TimeSignature, bind$0040_7.Swing, bind$0040_7.RootNote, msg.fields[0], bind$0040_7.MetronomeEnabled, bind$0040_7.CountInBars)), bind$0040_8.Tracks, bind$0040_8.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_10;
            return [m_10, Cmd_none()];
        }
        case 10: {
            let tr_4;
            const bind$0040_9 = model.Project.Transport;
            tr_4 = (new TransportSettings(bind$0040_9.Bpm, bind$0040_9.TimeSignature, bind$0040_9.Swing, bind$0040_9.RootNote, bind$0040_9.Scale, !model.Project.Transport.MetronomeEnabled, bind$0040_9.CountInBars));
            updateTransportParams(tr_4, model.Project.Audio.LookaheadMs, model.Direction);
            const m_11 = new Model((bind$0040_10 = model.Project, new ProjectDocument(bind$0040_10.SchemaVersion, bind$0040_10.Meta, bind$0040_10.Audio, tr_4, bind$0040_10.Tracks, bind$0040_10.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_11;
            return [m_11, Cmd_none()];
        }
        case 11:
            return [new Model(model.Project, msg.fields[0], model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, false, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 12: {
            const newTrack = createNewPcaTrack(model.NextIdCounter);
            return [syncAndStore(new Model((bind$0040_11 = model.Project, new ProjectDocument(bind$0040_11.SchemaVersion, bind$0040_11.Meta, bind$0040_11.Audio, bind$0040_11.Transport, append(model.Project.Tracks, singleton(newTrack)), bind$0040_11.Master)), newTrack.Id, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, false, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter + 1)), Cmd_none()];
        }
        case 13: {
            const newTrack_1 = createNewAudioTrack(model.NextIdCounter);
            return [syncAndStore(new Model((bind$0040_12 = model.Project, new ProjectDocument(bind$0040_12.SchemaVersion, bind$0040_12.Meta, bind$0040_12.Audio, bind$0040_12.Transport, append(model.Project.Tracks, singleton(newTrack_1)), bind$0040_12.Master)), newTrack_1.Id, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, false, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter + 1)), Cmd_none()];
        }
        case 14: {
            const matchValue_2 = tryFind((t_3) => (t_3.Id === msg.fields[0]), model.Project.Tracks);
            if (matchValue_2 != null) {
                const src = matchValue_2;
                const copy = new Track(toText(printf("%s-copy-%d"))(src.Id)(model.NextIdCounter), src.Name + " II", src.Color, src.Mixer, src.Kind, src.FxChain);
                return [syncAndStore(new Model((bind$0040_13 = model.Project, new ProjectDocument(bind$0040_13.SchemaVersion, bind$0040_13.Meta, bind$0040_13.Audio, bind$0040_13.Transport, append(model.Project.Tracks, singleton(copy)), bind$0040_13.Master)), copy.Id, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter + 1)), Cmd_none()];
            }
            else {
                return [model, Cmd_none()];
            }
        }
        case 15: {
            const tid_2 = msg.fields[0];
            if (length(model.Project.Tracks) <= 1) {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "At least one track is required.", model.NextIdCounter), Cmd_none()];
            }
            else {
                const remaining = filter((t_4) => (t_4.Id !== tid_2), model.Project.Tracks);
                return [syncAndStore(new Model((bind$0040_14 = model.Project, new ProjectDocument(bind$0040_14.SchemaVersion, bind$0040_14.Meta, bind$0040_14.Audio, bind$0040_14.Transport, remaining, bind$0040_14.Master)), (model.SelectedTrackId === tid_2) ? head(remaining).Id : model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
            }
        }
        case 16:
            return [new Model(updateTrack(msg.fields[0], (t_5) => (new Track(t_5.Id, msg.fields[1], t_5.Color, t_5.Mixer, t_5.Kind, t_5.FxChain)), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 17: {
            const y_1 = msg.fields[2] | 0;
            const x_1 = msg.fields[1] | 0;
            const tid_4 = msg.fields[0];
            const isToggle = msg.fields[3];
            ensureContext(model.Project.Audio.SampleRate);
            syncMixer(model.Project);
            let auditionEvent = undefined;
            const doc_5 = updateTrack(tid_4, (t_6) => {
                const matchValue_3 = t_6.Kind;
                if (matchValue_3.tag === 0) {
                    const pca_2 = matchValue_3.fields[0];
                    const inst_2 = matchValue_3.fields[1];
                    let nextGrid;
                    const matchValue_4 = model.ActiveBrush;
                    let matchResult, v_2, v_3, other;
                    switch (matchValue_4.tag) {
                        case 0: {
                            if (isToggle) {
                                matchResult = 0;
                                v_2 = matchValue_4.fields[0];
                            }
                            else {
                                matchResult = 1;
                                v_3 = matchValue_4.fields[0];
                            }
                            break;
                        }
                        case 1: {
                            if (isToggle) {
                                matchResult = 2;
                            }
                            else {
                                matchResult = 3;
                                other = matchValue_4;
                            }
                            break;
                        }
                        default: {
                            matchResult = 3;
                            other = matchValue_4;
                        }
                    }
                    switch (matchResult) {
                        case 0: {
                            if (getCell(pca_2.Grid, x_1, y_1).tag === 1) {
                                nextGrid = setCell(pca_2.Grid, x_1, y_1, new CellState(0, []));
                            }
                            else {
                                auditionEvent = [inst_2, y_1, pca_2.BaseOctave, v_2];
                                nextGrid = setCell(pca_2.Grid, x_1, y_1, new CellState(1, [v_2]));
                            }
                            break;
                        }
                        case 1: {
                            auditionEvent = [inst_2, y_1, pca_2.BaseOctave, v_3];
                            nextGrid = setCell(pca_2.Grid, x_1, y_1, new CellState(1, [v_3]));
                            break;
                        }
                        case 2: {
                            nextGrid = ((getCell(pca_2.Grid, x_1, y_1).tag === 2) ? setCell(pca_2.Grid, x_1, y_1, new CellState(0, [])) : setCell(pca_2.Grid, x_1, y_1, new CellState(2, [])));
                            break;
                        }
                        default: {
                            auditionEvent = [inst_2, y_1, pca_2.BaseOctave, model.BrushVelocity];
                            nextGrid = stampPattern(other, x_1, y_1, pca_2.Grid);
                        }
                    }
                    return new Track(t_6.Id, t_6.Name, t_6.Color, t_6.Mixer, new TrackKind(0, [new PcaTrackConfig(pca_2.Rule, pca_2.TriggerMode, pca_2.BaseOctave, pca_2.StepDivision, pca_2.EvolveEvery, nextGrid, (pca_2.Grid.Generation === 0) ? nextGrid : pca_2.SeedGrid), inst_2]), t_6.FxChain);
                }
                else {
                    return t_6;
                }
            }, model.Project);
            if (auditionEvent == null) {
            }
            else {
                const vel = auditionEvent[3] | 0;
                const row = auditionEvent[1] | 0;
                const oct = auditionEvent[2] | 0;
                const inst_3 = auditionEvent[0];
                const midi_1 = rowToMidiNote(doc_5.Transport.RootNote, doc_5.Transport.Scale, oct, defaultArg(bind((t_8) => {
                    const matchValue_7 = t_8.Kind;
                    if (matchValue_7.tag === 0) {
                        return matchValue_7.fields[0].Grid.Height;
                    }
                    else {
                        return undefined;
                    }
                }, tryFind((t_7) => (t_7.Id === tid_4), doc_5.Tracks)), 12), row) | 0;
                triggerNote(tid_4, inst_3, midiToFreq(doc_5.Audio.TuningHz, midi_1), midi_1, velocityToGain(vel), 0, row);
            }
            const m_16 = new Model(doc_5, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_16;
            return [m_16, Cmd_none()];
        }
        case 18: {
            const m_17 = new Model(updatePca(msg.fields[0], (pca_3) => {
                const g = setCell(pca_3.Grid, msg.fields[1], msg.fields[2], new CellState(0, []));
                return new PcaTrackConfig(pca_3.Rule, pca_3.TriggerMode, pca_3.BaseOctave, pca_3.StepDivision, pca_3.EvolveEvery, g, (g.Generation === 0) ? g : pca_3.SeedGrid);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_17;
            return [m_17, Cmd_none()];
        }
        case 19: {
            const row_1 = msg.fields[1] | 0;
            ensureContext(model.Project.Audio.SampleRate);
            syncMixer(model.Project);
            iterate_1((t_10) => {
                const matchValue_8 = t_10.Kind;
                if (matchValue_8.tag === 0) {
                    const pca_4 = matchValue_8.fields[0];
                    const midi_2 = rowToMidiNote(model.Project.Transport.RootNote, model.Project.Transport.Scale, pca_4.BaseOctave, pca_4.Grid.Height, row_1) | 0;
                    triggerNote(t_10.Id, matchValue_8.fields[1], midiToFreq(model.Project.Audio.TuningHz, midi_2), midi_2, 0.78, 0, row_1);
                }
            }, toArray(tryFind((t_9) => (t_9.Id === msg.fields[0]), model.Project.Tracks)));
            return [model, Cmd_none()];
        }
        case 20:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, msg.fields[0], model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 21: {
            const clamped_2 = max(1, min(9, msg.fields[0])) | 0;
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, (matchValue_9 = model.ActiveBrush, (matchValue_9.tag === 0) ? (new BrushTool(0, [clamped_2])) : matchValue_9), clamped_2, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 22: {
            const steps = max(2, min(16, msg.fields[1])) | 0;
            const beats = max(1, min(steps, msg.fields[0])) | 0;
            const rot = max(0, min(steps - 1, msg.fields[2])) | 0;
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, new BrushTool(6, [beats, steps, rot]), model.BrushVelocity, beats, steps, rot, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 23: {
            const m_18 = new Model(updatePca(msg.fields[0], (p_1) => (new PcaTrackConfig(msg.fields[1], p_1.TriggerMode, p_1.BaseOctave, p_1.StepDivision, p_1.EvolveEvery, p_1.Grid, p_1.SeedGrid)), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_18;
            return [m_18, Cmd_none()];
        }
        case 24: {
            const m_19 = new Model(updatePca(msg.fields[0], (p_2) => (new PcaTrackConfig(p_2.Rule, msg.fields[1], p_2.BaseOctave, p_2.StepDivision, p_2.EvolveEvery, p_2.Grid, p_2.SeedGrid)), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_19;
            return [m_19, Cmd_none()];
        }
        case 25: {
            const m_20 = new Model(updatePca(msg.fields[0], (p_3) => (new PcaTrackConfig(p_3.Rule, p_3.TriggerMode, max(1, min(6, msg.fields[1])), p_3.StepDivision, p_3.EvolveEvery, p_3.Grid, p_3.SeedGrid)), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_20;
            return [m_20, Cmd_none()];
        }
        case 26: {
            const m_21 = new Model(updatePca(msg.fields[0], (p_4) => (new PcaTrackConfig(p_4.Rule, p_4.TriggerMode, p_4.BaseOctave, p_4.StepDivision, max(1, min(32, msg.fields[1])), p_4.Grid, p_4.SeedGrid)), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_21;
            return [m_21, Cmd_none()];
        }
        case 27: {
            const m_22 = new Model(updatePca(msg.fields[0], (p_5) => {
                const empty = createEmpty(p_5.Grid.Width, p_5.Grid.Height);
                return new PcaTrackConfig(p_5.Rule, p_5.TriggerMode, p_5.BaseOctave, p_5.StepDivision, p_5.EvolveEvery, empty, empty);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_22;
            return [m_22, Cmd_none()];
        }
        case 28: {
            const rng = nonSeeded();
            const m_23 = new Model(updatePca(msg.fields[0], (p_6) => {
                const w = p_6.Grid.Width | 0;
                const h_1 = p_6.Grid.Height | 0;
                const g_1 = new PcaGrid(w, h_1, initialize(w * h_1, (_arg) => {
                    const r_1 = rng.Next1(100) | 0;
                    return (r_1 < 11) ? (new CellState(1, [rng.Next2(5, 10)])) : ((r_1 < 14) ? (new CellState(2, [])) : (new CellState(0, [])));
                }), 0);
                return new PcaTrackConfig(p_6.Rule, p_6.TriggerMode, p_6.BaseOctave, p_6.StepDivision, p_6.EvolveEvery, g_1, g_1);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_23;
            return [m_23, Cmd_none()];
        }
        case 29: {
            const m_24 = new Model(updatePca(msg.fields[0], (p_7) => {
                let g0;
                const bind$0040_15 = p_7.Grid;
                g0 = (new PcaGrid(bind$0040_15.Width, bind$0040_15.Height, bind$0040_15.Cells, 0));
                return new PcaTrackConfig(p_7.Rule, p_7.TriggerMode, p_7.BaseOctave, p_7.StepDivision, p_7.EvolveEvery, g0, g0);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Current lattice snapshot saved as Seed (Gen 0)", model.NextIdCounter);
            latestModelRef = m_24;
            return [m_24, Cmd_none()];
        }
        case 30:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, !model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 31:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_11) => {
                let bind$0040_16;
                return new Track(t_11.Id, t_11.Name, t_11.Color, (bind$0040_16 = t_11.Mixer, new TrackMixer(max(-60, min(12, msg.fields[1])), bind$0040_16.Pan, bind$0040_16.Mute, bind$0040_16.Solo, bind$0040_16.RecordArm, bind$0040_16.MonitorInput, bind$0040_16.SendReverb, bind$0040_16.SendDelay)), t_11.Kind, t_11.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 32:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_12) => {
                let bind$0040_17;
                return new Track(t_12.Id, t_12.Name, t_12.Color, (bind$0040_17 = t_12.Mixer, new TrackMixer(bind$0040_17.VolumeDb, max(-1, min(1, msg.fields[1])), bind$0040_17.Mute, bind$0040_17.Solo, bind$0040_17.RecordArm, bind$0040_17.MonitorInput, bind$0040_17.SendReverb, bind$0040_17.SendDelay)), t_12.Kind, t_12.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 33:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_13) => {
                let bind$0040_18;
                return new Track(t_13.Id, t_13.Name, t_13.Color, (bind$0040_18 = t_13.Mixer, new TrackMixer(bind$0040_18.VolumeDb, bind$0040_18.Pan, !t_13.Mixer.Mute, bind$0040_18.Solo, bind$0040_18.RecordArm, bind$0040_18.MonitorInput, bind$0040_18.SendReverb, bind$0040_18.SendDelay)), t_13.Kind, t_13.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 34:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_14) => {
                let bind$0040_19;
                return new Track(t_14.Id, t_14.Name, t_14.Color, (bind$0040_19 = t_14.Mixer, new TrackMixer(bind$0040_19.VolumeDb, bind$0040_19.Pan, bind$0040_19.Mute, !t_14.Mixer.Solo, bind$0040_19.RecordArm, bind$0040_19.MonitorInput, bind$0040_19.SendReverb, bind$0040_19.SendDelay)), t_14.Kind, t_14.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 35:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_15) => {
                let bind$0040_20;
                return new Track(t_15.Id, t_15.Name, t_15.Color, (bind$0040_20 = t_15.Mixer, new TrackMixer(bind$0040_20.VolumeDb, bind$0040_20.Pan, bind$0040_20.Mute, bind$0040_20.Solo, !t_15.Mixer.RecordArm, bind$0040_20.MonitorInput, bind$0040_20.SendReverb, bind$0040_20.SendDelay)), t_15.Kind, t_15.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 36:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_16) => {
                let bind$0040_21;
                return new Track(t_16.Id, t_16.Name, t_16.Color, (bind$0040_21 = t_16.Mixer, new TrackMixer(bind$0040_21.VolumeDb, bind$0040_21.Pan, bind$0040_21.Mute, bind$0040_21.Solo, bind$0040_21.RecordArm, !t_16.Mixer.MonitorInput, bind$0040_21.SendReverb, bind$0040_21.SendDelay)), t_16.Kind, t_16.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 37:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_17) => {
                let bind$0040_22;
                return new Track(t_17.Id, t_17.Name, t_17.Color, (bind$0040_22 = t_17.Mixer, new TrackMixer(bind$0040_22.VolumeDb, bind$0040_22.Pan, bind$0040_22.Mute, bind$0040_22.Solo, bind$0040_22.RecordArm, bind$0040_22.MonitorInput, max(0, min(1, msg.fields[1])), bind$0040_22.SendDelay)), t_17.Kind, t_17.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 38:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_18) => {
                let bind$0040_23;
                return new Track(t_18.Id, t_18.Name, t_18.Color, (bind$0040_23 = t_18.Mixer, new TrackMixer(bind$0040_23.VolumeDb, bind$0040_23.Pan, bind$0040_23.Mute, bind$0040_23.Solo, bind$0040_23.RecordArm, bind$0040_23.MonitorInput, bind$0040_23.SendReverb, max(0, min(1, msg.fields[1])))), t_18.Kind, t_18.FxChain);
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 39:
            return [syncAndStore(new Model((bind$0040_24 = model.Project, new ProjectDocument(bind$0040_24.SchemaVersion, bind$0040_24.Meta, bind$0040_24.Audio, bind$0040_24.Transport, bind$0040_24.Tracks, (bind$0040_25 = model.Project.Master, new MasterBus(max(-60, min(6, msg.fields[0])), bind$0040_25.LimiterEnabled, bind$0040_25.LimiterCeilingDb, bind$0040_25.AuxReverbDecay, bind$0040_25.AuxDelayDivision, bind$0040_25.FxChain)))), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 40:
            return [syncAndStore(new Model((bind$0040_26 = model.Project, new ProjectDocument(bind$0040_26.SchemaVersion, bind$0040_26.Meta, bind$0040_26.Audio, bind$0040_26.Transport, bind$0040_26.Tracks, (bind$0040_27 = model.Project.Master, new MasterBus(bind$0040_27.VolumeDb, !model.Project.Master.LimiterEnabled, bind$0040_27.LimiterCeilingDb, bind$0040_27.AuxReverbDecay, bind$0040_27.AuxDelayDivision, bind$0040_27.FxChain)))), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 41:
            return [syncAndStore(new Model((bind$0040_28 = model.Project, new ProjectDocument(bind$0040_28.SchemaVersion, bind$0040_28.Meta, bind$0040_28.Audio, bind$0040_28.Transport, bind$0040_28.Tracks, (bind$0040_29 = model.Project.Master, new MasterBus(bind$0040_29.VolumeDb, bind$0040_29.LimiterEnabled, max(-12, min(0, msg.fields[0])), bind$0040_29.AuxReverbDecay, bind$0040_29.AuxDelayDivision, bind$0040_29.FxChain)))), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 42:
            return [syncAndStore(new Model((bind$0040_30 = model.Project, new ProjectDocument(bind$0040_30.SchemaVersion, bind$0040_30.Meta, bind$0040_30.Audio, bind$0040_30.Transport, bind$0040_30.Tracks, (bind$0040_31 = model.Project.Master, new MasterBus(bind$0040_31.VolumeDb, bind$0040_31.LimiterEnabled, bind$0040_31.LimiterCeilingDb, max(0.2, min(8, msg.fields[0])), bind$0040_31.AuxDelayDivision, bind$0040_31.FxChain)))), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 43:
            return [syncAndStore(new Model((bind$0040_32 = model.Project, new ProjectDocument(bind$0040_32.SchemaVersion, bind$0040_32.Meta, bind$0040_32.Audio, bind$0040_32.Transport, bind$0040_32.Tracks, (bind$0040_33 = model.Project.Master, new MasterBus(bind$0040_33.VolumeDb, bind$0040_33.LimiterEnabled, bind$0040_33.LimiterCeilingDb, bind$0040_33.AuxReverbDecay, msg.fields[0], bind$0040_33.FxChain)))), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 44:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, msg.fields[0], model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 45: {
            const value_1 = msg.fields[2];
            const pid = msg.fields[1];
            const m_25 = new Model(updateTrack(msg.fields[0], (t_19) => {
                const matchValue_12 = t_19.Kind;
                if (matchValue_12.tag === 1) {
                    return t_19;
                }
                else {
                    const inst_5 = matchValue_12.fields[1];
                    if ((!equals(inst_5.Format, new PluginFormat(0, [])) && !equals(inst_5.Format, new PluginFormat(7, []))) && (model.NativeHost != null)) {
                        setPluginParameter(model.Project.Audio.NativeHostUrl, t_19.Id, inst_5.PluginId, pid, value_1);
                    }
                    return new Track(t_19.Id, t_19.Name, t_19.Color, t_19.Mixer, new TrackKind(0, [matchValue_12.fields[0], new InstrumentConfig(inst_5.Format, inst_5.PluginId, inst_5.Name, inst_5.MidiChannel, inst_5.MidiOutputId, add(pid, value_1, inst_5.Params))]), t_19.FxChain);
                }
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_25;
            return [m_25, Cmd_none()];
        }
        case 46:
            return [new Model(updateTrack(msg.fields[0], (t_20) => {
                const matchValue_13 = t_20.Kind;
                if (matchValue_13.tag === 0) {
                    const inst_6 = matchValue_13.fields[1];
                    return new Track(t_20.Id, t_20.Name, t_20.Color, t_20.Mixer, new TrackKind(0, [matchValue_13.fields[0], new InstrumentConfig(inst_6.Format, inst_6.PluginId, inst_6.Name, max(1, min(16, msg.fields[1])), inst_6.MidiOutputId, inst_6.Params)]), t_20.FxChain);
                }
                else {
                    return t_20;
                }
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 47:
            return [new Model(updateTrack(msg.fields[0], (t_21) => {
                const matchValue_14 = t_21.Kind;
                if (matchValue_14.tag === 0) {
                    const inst_7 = matchValue_14.fields[1];
                    return new Track(t_21.Id, t_21.Name, t_21.Color, t_21.Mixer, new TrackKind(0, [matchValue_14.fields[0], new InstrumentConfig(inst_7.Format, inst_7.PluginId, inst_7.Name, inst_7.MidiChannel, msg.fields[1], inst_7.Params)]), t_21.FxChain);
                }
                else {
                    return t_21;
                }
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 48:
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_11) => map((fx) => {
                if (fx.Id === msg.fields[1]) {
                    return new PluginSlot(fx.Id, fx.Format, fx.PluginId, fx.Name, fx.Vendor, fx.BinaryPath, !fx.Enabled, fx.Mix, fx.Params);
                }
                else {
                    return fx;
                }
            }, list_11), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 49:
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_12) => map((fx_1) => {
                if (fx_1.Id === msg.fields[1]) {
                    return new PluginSlot(fx_1.Id, fx_1.Format, fx_1.PluginId, fx_1.Name, fx_1.Vendor, fx_1.BinaryPath, fx_1.Enabled, max(0, min(1, msg.fields[2])), fx_1.Params);
                }
                else {
                    return fx_1;
                }
            }, list_12), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 50: {
            const value_2 = msg.fields[3];
            const pid_1 = msg.fields[2];
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_13) => map((fx_2) => {
                if (fx_2.Id === msg.fields[1]) {
                    if ((!equals(fx_2.Format, new PluginFormat(0, [])) && !equals(fx_2.Format, new PluginFormat(6, []))) && (model.NativeHost != null)) {
                        setPluginParameter(model.Project.Audio.NativeHostUrl, fx_2.Id, fx_2.PluginId, pid_1, value_2);
                    }
                    return new PluginSlot(fx_2.Id, fx_2.Format, fx_2.PluginId, fx_2.Name, fx_2.Vendor, fx_2.BinaryPath, fx_2.Enabled, fx_2.Mix, add(pid_1, value_2, fx_2.Params));
                }
                else {
                    return fx_2;
                }
            }, list_13), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        }
        case 51:
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_14) => {
                const arr = toArray_1(list_14);
                const matchValue_15 = tryFindIndex((f_1) => (f_1.Id === msg.fields[1]), arr);
                if (matchValue_15 == null) {
                    return list_14;
                }
                else {
                    const i = matchValue_15 | 0;
                    const j = max(0, min(arr.length - 1, i + msg.fields[2])) | 0;
                    if (i !== j) {
                        const tmp = item(i, arr);
                        setItem(arr, i, item(j, arr));
                        setItem(arr, j, tmp);
                    }
                    return ofArray(arr);
                }
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 52:
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_15) => filter((fx_3) => (fx_3.Id !== msg.fields[1]), list_15), model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 53: {
            const tidOpt_5 = msg.fields[0];
            const desc = msg.fields[2];
            const slotId = toText(printf("slot-%d"))(model.NextIdCounter);
            return [syncAndStore((NextIdCounter_3 = ((model.NextIdCounter + 1) | 0), new Model(msg.fields[1] ? ((tidOpt_5 == null) ? model.Project : updateTrack(tidOpt_5, (t_22) => {
                const matchValue_16 = t_22.Kind;
                if (matchValue_16.tag === 0) {
                    const prev = matchValue_16.fields[1];
                    return new Track(t_22.Id, t_22.Name, t_22.Color, t_22.Mixer, new TrackKind(0, [matchValue_16.fields[0], new InstrumentConfig(desc.Format, desc.PluginId, desc.Name, prev.MidiChannel, prev.MidiOutputId, ofList(map((p_8) => [p_8.Id, p_8.DefaultValue], desc.Parameters), {
                        Compare: comparePrimitives,
                    }))]), t_22.FxChain);
                }
                else {
                    return t_22;
                }
            }, model.Project)) : ((slot = createPluginSlot(slotId, desc), updateFxList(tidOpt_5, (xs) => append(xs, singleton(slot)), model.Project))), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(0, []), (arg_4 = formatToString(desc.Format), toText(printf("Loaded %s (%s)"))(desc.Name)(arg_4)), NextIdCounter_3))), Cmd_none()];
        }
        case 54:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, !model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 55:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, msg.fields[0], model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 56:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, msg.fields[0], undefined, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 57:
            if (model.IsRecording) {
                const clipId = toText(printf("clip-%d"))(model.ClipCounter);
                const srcLabel = (model.RecordSource.tag === 1) ? "Mic Take" : "Master Bounce";
                const matchValue_18 = stopRecording(clipId, toText(printf("%s #%d"))(srcLabel)(model.ClipCounter));
                if (matchValue_18 != null) {
                    const clip = matchValue_18;
                    const targetAudioTrack = orElseWith(tryFind((t_23) => {
                        let matchResult_1;
                        if (t_23.Kind.tag === 1) {
                            if (t_23.Mixer.RecordArm) {
                                matchResult_1 = 0;
                            }
                            else {
                                matchResult_1 = 1;
                            }
                        }
                        else {
                            matchResult_1 = 1;
                        }
                        switch (matchResult_1) {
                            case 0:
                                return true;
                            default:
                                return false;
                        }
                    }, model.Project.Tracks), () => tryFind((t_24) => {
                        if (t_24.Kind.tag === 1) {
                            return true;
                        }
                        else {
                            return false;
                        }
                    }, model.Project.Tracks));
                    let patternInput_3;
                    if (targetAudioTrack == null) {
                        let newTrack_2;
                        const bind$0040_34 = createNewAudioTrack(model.NextIdCounter);
                        newTrack_2 = (new Track(bind$0040_34.Id, bind$0040_34.Name, bind$0040_34.Color, bind$0040_34.Mixer, new TrackKind(1, [singleton(clip)]), bind$0040_34.FxChain));
                        patternInput_3 = [(bind$0040_35 = model.Project, new ProjectDocument(bind$0040_35.SchemaVersion, bind$0040_35.Meta, bind$0040_35.Audio, bind$0040_35.Transport, append(model.Project.Tracks, singleton(newTrack_2)), bind$0040_35.Master)), newTrack_2.Id];
                    }
                    else {
                        const at = targetAudioTrack;
                        patternInput_3 = [updateTrack(at.Id, (t_25) => {
                            const matchValue_21 = t_25.Kind;
                            return (matchValue_21.tag === 1) ? (new Track(t_25.Id, t_25.Name, t_25.Color, t_25.Mixer, new TrackKind(1, [append(matchValue_21.fields[0], singleton(clip))]), t_25.FxChain)) : t_25;
                        }, model.Project), at.Id];
                    }
                    return [syncAndStore(new Model(patternInput_3[0], patternInput_3[1], model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, false, model.RecordSource, model.RecordError, true, model.ClipCounter + 1, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Captured \'%s\' (%.2fs WAV ready)"))(clip.Name)(clip.DurationSec), model.NextIdCounter)), Cmd_none()];
                }
                else {
                    return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, false, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Recording stopped (no audio captured)", model.NextIdCounter), Cmd_none()];
                }
            }
            else {
                const srcStr = (model.RecordSource.tag === 1) ? "mic" : "master";
                const monitor = exists((t_26) => {
                    if (t_26.Mixer.RecordArm) {
                        return t_26.Mixer.MonitorInput;
                    }
                    else {
                        return false;
                    }
                }, model.Project.Tracks);
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, undefined, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(() => startRecording(srcStr, model.Project.Audio.InputDeviceId, monitor), undefined, (tupledArg_1) => (new Msg(58, [tupledArg_1[0], tupledArg_1[1]])))];
            }
        case 58: {
            const info = msg.fields[1];
            if (msg.fields[0]) {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, true, model.RecordSource, undefined, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Recording active (%s)"))(info), model.NextIdCounter), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, false, model.RecordSource, info, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, info, model.NextIdCounter), Cmd_none()];
            }
        }
        case 59: {
            const tid_26 = msg.fields[0];
            const clipId_1 = msg.fields[1];
            iterate_1((t_28) => {
                const matchValue_23 = t_28.Kind;
                if (matchValue_23.tag === 1) {
                    iterate_1((c_1) => {
                        playAudioClip(tid_26, clipId_1, c_1.Loop, c_1.GainDb);
                    }, toArray(tryFind((c) => (c.Id === clipId_1), matchValue_23.fields[0])));
                }
            }, toArray(tryFind((t_27) => (t_27.Id === tid_26), model.Project.Tracks)));
            return [model, Cmd_none()];
        }
        case 60:
            return [new Model(updateTrack(msg.fields[0], (t_29) => {
                const matchValue_24 = t_29.Kind;
                return (matchValue_24.tag === 1) ? (new Track(t_29.Id, t_29.Name, t_29.Color, t_29.Mixer, new TrackKind(1, [map((c_2) => {
                    if (c_2.Id === msg.fields[1]) {
                        return new AudioClip(c_2.Id, c_2.Name, c_2.FilePath, c_2.StartStep, c_2.DurationSec, c_2.SampleRate, c_2.GainDb, !c_2.Loop, c_2.WaveformPeaks);
                    }
                    else {
                        return c_2;
                    }
                }, matchValue_24.fields[0])]), t_29.FxChain)) : t_29;
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 61:
            return [new Model(updateTrack(msg.fields[0], (t_30) => {
                const matchValue_25 = t_30.Kind;
                return (matchValue_25.tag === 1) ? (new Track(t_30.Id, t_30.Name, t_30.Color, t_30.Mixer, new TrackKind(1, [filter((c_3) => (c_3.Id !== msg.fields[1]), matchValue_25.fields[0])]), t_30.FxChain)) : t_30;
            }, model.Project), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 62: {
            let filename;
            const arg_11 = replace(model.Project.Meta.Title.toLowerCase(), " ", "-");
            filename = toText(printf("%s-take.wav"))(arg_11);
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, downloadLatestWav(filename) ? ("Downloaded " + filename) : "Record a take first to export WAV.", model.NextIdCounter), Cmd_none()];
        }
        case 63:
            return [model, Cmd_OfPromise_perform(checkHealth, model.Project.Audio.NativeHostUrl, (Item_2) => (new Msg(64, [Item_2])))];
        case 64: {
            const statusOpt = msg.fields[0];
            if (statusOpt == null) {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, undefined, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, statusOpt, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), singleton((dispatch) => {
                    dispatch(new Msg(65, []));
                })];
            }
        }
        case 65:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, true, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(() => scanPlugins(model.Project.Audio.NativeHostUrl, model.Project.Audio.PluginPaths), undefined, (Item_3) => (new Msg(66, [Item_3])))];
        case 66: {
            const nativePlugins = msg.fields[0];
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, append(builtInPlugins, nativePlugins), false, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, isEmpty(nativePlugins) ? model.Toast : ((arg_12 = (length(nativePlugins) | 0), toText(printf("Native host indexed %d plugins (VST3/AU/CLAP/LV2/LADSPA)"))(arg_12))), model.NextIdCounter), Cmd_none()];
        }
        case 67:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, msg.fields[0], msg.fields[1], msg.fields[2], model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 68: {
            const snap = msg.fields[0];
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, snap.Master, snap.Tracks, snap.Scope, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 69:
            return [new Model((bind$0040_36 = model.Project, new ProjectDocument(bind$0040_36.SchemaVersion, (bind$0040_37 = model.Project.Meta, new ProjectMeta(msg.fields[0], bind$0040_37.Author, bind$0040_37.Description, bind$0040_37.Tags, bind$0040_37.CreatedAt, bind$0040_37.UpdatedAt)), bind$0040_36.Audio, bind$0040_36.Transport, bind$0040_36.Tracks, bind$0040_36.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 70:
            return [new Model((bind$0040_38 = model.Project, new ProjectDocument(bind$0040_38.SchemaVersion, bind$0040_38.Meta, (bind$0040_39 = model.Project.Audio, new AudioSettings(msg.fields[0], bind$0040_39.NativeHostUrl, bind$0040_39.SampleRate, bind$0040_39.BufferSize, bind$0040_39.BitDepth, bind$0040_39.LookaheadMs, bind$0040_39.InputDeviceId, bind$0040_39.OutputDeviceId, bind$0040_39.TuningHz, bind$0040_39.PluginPaths)), bind$0040_38.Transport, bind$0040_38.Tracks, bind$0040_38.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 71:
            return [new Model((bind$0040_40 = model.Project, new ProjectDocument(bind$0040_40.SchemaVersion, bind$0040_40.Meta, (bind$0040_41 = model.Project.Audio, new AudioSettings(bind$0040_41.Backend, msg.fields[0], bind$0040_41.SampleRate, bind$0040_41.BufferSize, bind$0040_41.BitDepth, bind$0040_41.LookaheadMs, bind$0040_41.InputDeviceId, bind$0040_41.OutputDeviceId, bind$0040_41.TuningHz, bind$0040_41.PluginPaths)), bind$0040_40.Transport, bind$0040_40.Tracks, bind$0040_40.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 72:
            return [new Model((bind$0040_42 = model.Project, new ProjectDocument(bind$0040_42.SchemaVersion, bind$0040_42.Meta, (bind$0040_43 = model.Project.Audio, new AudioSettings(bind$0040_43.Backend, bind$0040_43.NativeHostUrl, msg.fields[0], bind$0040_43.BufferSize, bind$0040_43.BitDepth, bind$0040_43.LookaheadMs, bind$0040_43.InputDeviceId, bind$0040_43.OutputDeviceId, bind$0040_43.TuningHz, bind$0040_43.PluginPaths)), bind$0040_42.Transport, bind$0040_42.Tracks, bind$0040_42.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 73:
            return [new Model((bind$0040_44 = model.Project, new ProjectDocument(bind$0040_44.SchemaVersion, bind$0040_44.Meta, (bind$0040_45 = model.Project.Audio, new AudioSettings(bind$0040_45.Backend, bind$0040_45.NativeHostUrl, bind$0040_45.SampleRate, msg.fields[0], bind$0040_45.BitDepth, bind$0040_45.LookaheadMs, bind$0040_45.InputDeviceId, bind$0040_45.OutputDeviceId, bind$0040_45.TuningHz, bind$0040_45.PluginPaths)), bind$0040_44.Transport, bind$0040_44.Tracks, bind$0040_44.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 74:
            return [new Model((bind$0040_46 = model.Project, new ProjectDocument(bind$0040_46.SchemaVersion, bind$0040_46.Meta, (bind$0040_47 = model.Project.Audio, new AudioSettings(bind$0040_47.Backend, bind$0040_47.NativeHostUrl, bind$0040_47.SampleRate, bind$0040_47.BufferSize, msg.fields[0], bind$0040_47.LookaheadMs, bind$0040_47.InputDeviceId, bind$0040_47.OutputDeviceId, bind$0040_47.TuningHz, bind$0040_47.PluginPaths)), bind$0040_46.Transport, bind$0040_46.Tracks, bind$0040_46.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 75: {
            const clamped_3 = max(20, min(500, msg.fields[0]));
            updateTransportParams(model.Project.Transport, clamped_3, model.Direction);
            return [new Model((bind$0040_48 = model.Project, new ProjectDocument(bind$0040_48.SchemaVersion, bind$0040_48.Meta, (bind$0040_49 = model.Project.Audio, new AudioSettings(bind$0040_49.Backend, bind$0040_49.NativeHostUrl, bind$0040_49.SampleRate, bind$0040_49.BufferSize, bind$0040_49.BitDepth, clamped_3, bind$0040_49.InputDeviceId, bind$0040_49.OutputDeviceId, bind$0040_49.TuningHz, bind$0040_49.PluginPaths)), bind$0040_48.Transport, bind$0040_48.Tracks, bind$0040_48.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 76:
            return [new Model((bind$0040_50 = model.Project, new ProjectDocument(bind$0040_50.SchemaVersion, bind$0040_50.Meta, (bind$0040_51 = model.Project.Audio, new AudioSettings(bind$0040_51.Backend, bind$0040_51.NativeHostUrl, bind$0040_51.SampleRate, bind$0040_51.BufferSize, bind$0040_51.BitDepth, bind$0040_51.LookaheadMs, bind$0040_51.InputDeviceId, bind$0040_51.OutputDeviceId, max(415, min(466, msg.fields[0])), bind$0040_51.PluginPaths)), bind$0040_50.Transport, bind$0040_50.Tracks, bind$0040_50.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 77:
            return [new Model((bind$0040_52 = model.Project, new ProjectDocument(bind$0040_52.SchemaVersion, bind$0040_52.Meta, (bind$0040_53 = model.Project.Audio, new AudioSettings(bind$0040_53.Backend, bind$0040_53.NativeHostUrl, bind$0040_53.SampleRate, bind$0040_53.BufferSize, bind$0040_53.BitDepth, bind$0040_53.LookaheadMs, msg.fields[0], bind$0040_53.OutputDeviceId, bind$0040_53.TuningHz, bind$0040_53.PluginPaths)), bind$0040_52.Transport, bind$0040_52.Tracks, bind$0040_52.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 78:
            return [new Model((bind$0040_54 = model.Project, new ProjectDocument(bind$0040_54.SchemaVersion, bind$0040_54.Meta, (bind$0040_55 = model.Project.Audio, new AudioSettings(bind$0040_55.Backend, bind$0040_55.NativeHostUrl, bind$0040_55.SampleRate, bind$0040_55.BufferSize, bind$0040_55.BitDepth, bind$0040_55.LookaheadMs, bind$0040_55.InputDeviceId, msg.fields[0], bind$0040_55.TuningHz, bind$0040_55.PluginPaths)), bind$0040_54.Transport, bind$0040_54.Tracks, bind$0040_54.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 79: {
            const fmt = msg.fields[0];
            const lines = ofArray((array_2 = map_2((s_1) => s_1.trim(), split(msg.fields[1], ["\r", "\n"], undefined, 1)), array_2.filter((s_2) => (s_2.length > 0))));
            const p_9 = model.Project.Audio.PluginPaths;
            return [new Model((bind$0040_56 = model.Project, new ProjectDocument(bind$0040_56.SchemaVersion, bind$0040_56.Meta, (bind$0040_57 = model.Project.Audio, new AudioSettings(bind$0040_57.Backend, bind$0040_57.NativeHostUrl, bind$0040_57.SampleRate, bind$0040_57.BufferSize, bind$0040_57.BitDepth, bind$0040_57.LookaheadMs, bind$0040_57.InputDeviceId, bind$0040_57.OutputDeviceId, bind$0040_57.TuningHz, (fmt === "VST3") ? (new PluginPaths(lines, p_9.Au, p_9.Clap, p_9.Lv2, p_9.Ladspa, p_9.Wam2)) : ((fmt === "AU") ? (new PluginPaths(p_9.Vst3, lines, p_9.Clap, p_9.Lv2, p_9.Ladspa, p_9.Wam2)) : ((fmt === "CLAP") ? (new PluginPaths(p_9.Vst3, p_9.Au, lines, p_9.Lv2, p_9.Ladspa, p_9.Wam2)) : ((fmt === "LV2") ? (new PluginPaths(p_9.Vst3, p_9.Au, p_9.Clap, lines, p_9.Ladspa, p_9.Wam2)) : ((fmt === "LADSPA") ? (new PluginPaths(p_9.Vst3, p_9.Au, p_9.Clap, p_9.Lv2, lines, p_9.Wam2)) : (new PluginPaths(p_9.Vst3, p_9.Au, p_9.Clap, p_9.Lv2, p_9.Ladspa, lines)))))))), bind$0040_56.Transport, bind$0040_56.Tracks, bind$0040_56.Master)), model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 80:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(1, [msg.fields[0], msg.fields[1], "ALL", ""]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 81: {
            const matchValue_26 = model.Modal;
            if (matchValue_26.tag === 1) {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(1, [matchValue_26.fields[0], matchValue_26.fields[1], msg.fields[0], msg.fields[1]]), model.Toast, model.NextIdCounter), Cmd_none()];
            }
            else {
                return [model, Cmd_none()];
            }
        }
        case 82:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(2, [msg.fields[0]]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 83:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(3, [encode(model.Project), undefined]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 84:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(3, [msg.fields[0], undefined]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 85: {
            const matchValue_27 = model.Modal;
            if (matchValue_27.tag === 3) {
                const draft = matchValue_27.fields[0];
                const matchValue_28 = decode(draft);
                if (matchValue_28.tag === 0) {
                    const doc_38 = matchValue_28.fields[0];
                    return [syncAndStore(new Model(doc_38, defaultArg(map_1((t_31) => t_31.Id, tryHead(doc_38.Tracks)), ""), model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(0, []), "Loaded project: " + doc_38.Meta.Title, model.NextIdCounter)), Cmd_none()];
                }
                else {
                    return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(3, [draft, matchValue_28.fields[0]]), model.Toast, model.NextIdCounter), Cmd_none()];
                }
            }
            else {
                return [model, Cmd_none()];
            }
        }
        case 86: {
            const json_1 = encode(model.Project);
            const slug = replace(model.Project.Meta.Title.toLowerCase(), " ", "_");
            downloadTextFile(slug + ".percadyn.json", json_1, "application/json");
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, ("Exported " + slug) + ".percadyn.json (VS Code JSON Schema ready)", model.NextIdCounter), Cmd_none()];
        }
        case 87: {
            const matchValue_29 = decode(msg.fields[0]);
            if (matchValue_29.tag === 0) {
                const doc_39 = matchValue_29.fields[0];
                return [syncAndStore(new Model(doc_39, defaultArg(map_1((t_32) => t_32.Id, tryHead(doc_39.Tracks)), ""), model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(0, []), "Imported project: " + doc_39.Meta.Title, model.NextIdCounter)), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Import error: " + matchValue_29.fields[0], model.NextIdCounter), Cmd_none()];
            }
        }
        case 88:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, true, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(checkLatestRelease, githubRepo, (Item_4) => (new Msg(89, [Item_4])))];
        case 89: {
            const relOpt = msg.fields[0];
            if (relOpt == null) {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, false, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
            else if (isNewerVersion(appVersion, relOpt.TagName)) {
                const rel_1 = relOpt;
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, rel_1, rel_1, false, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Update available: %s — click the glowing Percadyn logo to install"))(rel_1.TagName), model.NextIdCounter), Cmd_none()];
            }
            else {
                const rel_2 = relOpt;
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, undefined, rel_2, false, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
        }
        case 90:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(4, []), model.Toast, model.NextIdCounter), Cmd_none()];
        case 91:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, true, "Launching detached updater on local host...", model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(triggerNativeUpdate, model.Project.Audio.NativeHostUrl, (Item_5) => (new Msg(92, [Item_5])))];
        case 92:
            if (msg.fields[0]) {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, true, "Updater is running in a separate window. Waiting for the updated Percadyn Studio host to come back online...", model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_ofEffect((dispatch_1) => {
                    window.setTimeout(() => {
                        dispatch_1(new Msg(93, []));
                    }, 4500);
                })];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, false, "Could not reach percadyn-host /api/update. Copy and run the one-line command below to update manually.", model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
        case 93:
            if (!model.IsUpdating) {
                return [model, Cmd_none()];
            }
            else {
                return [model, Cmd_ofEffect((dispatch_2) => {
                    const p_10 = checkHealth(model.Project.Audio.NativeHostUrl);
                    p_10.then((statusOpt_1) => {
                        if (statusOpt_1 == null) {
                            window.setTimeout(() => {
                                dispatch_2(new Msg(93, []));
                            }, 2500);
                        }
                        else {
                            window.location.reload();
                        }
                    });
                })];
            }
        case 94: {
            navigator.clipboard && navigator.clipboard.writeText(msg.fields[1]);
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, ("Copied " + msg.fields[0]) + " to clipboard", model.NextIdCounter), Cmd_none()];
        }
        case 95:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(0, []), model.Toast, model.NextIdCounter), Cmd_none()];
        case 96:
            return [new Model(model.Project, model.SelectedTrackId, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, undefined, model.NextIdCounter), Cmd_none()];
        default:
            if (model.IsPlaying) {
                stopTransport();
                const m = new Model(model.Project, model.SelectedTrackId, false, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
                latestModelRef = m;
                return [m, Cmd_none()];
            }
            else {
                startAudioScheduler(model, model.Direction);
                const m_1 = new Model(model.Project, model.SelectedTrackId, true, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
                latestModelRef = m_1;
                return [m_1, Cmd_none()];
            }
    }
}

/**
 * Elmish subscription for real-time 20Hz metering & registering the global dispatch ref.
 */
export function subscribe(_model) {
    return singleton([singleton("meters"), (dispatch) => {
        dispatchRef = dispatch;
        const timerId = window.setInterval(() => {
            if (latestModelRef == null) {
            }
            else {
                dispatch(new Msg(68, [getMeters(map((t) => t.Id, latestModelRef.Project.Tracks))]));
            }
        }, 55);
        return {
            Dispose() {
                window.clearInterval(timerId);
            },
        };
    }]);
}

