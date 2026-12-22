import { FSharpRef, Record, Union } from "./fable_modules/fable-library-js.4.24.0/Types.js";
import { lambda_type, array_type, class_type, tuple_type, list_type, record_type, float64_type, int32_type, union_type, option_type, bool_type, string_type } from "./fable_modules/fable-library-js.4.24.0/Reflection.js";
import { PluginPaths, ProjectMeta, AudioSettings, AudioClip, PluginSlot, InstrumentConfig, PluginFormat, TrackMixer, PcaGrid, CellState, TransportSettings, BrushTool, PlayDirection, VideoMasterConfig, PcaTrackConfig, MasterBus, TrackGroup, Track, TrackKind, ProjectDocument, AudioBackendMode_$reflection, OscSettings_$reflection, TriggerMode_$reflection, RuleKind_$reflection, VideoMasterConfig_$reflection, VideoTrackConfig_$reflection, ScaleKind_$reflection, PitchClass_$reflection, DiscoveredPlugin_$reflection, BrushTool_$reflection, PlayDirection_$reflection, ProjectDocument_$reflection } from "./Percadyn.Domain/Types.js";
import { pollOscEvents, triggerNativeUpdate, checkLatestRelease, mutateIgnoredPlugins, scanPlugins, configureOsc, fetchIgnoredPlugins, checkHealth, setPluginParameter, sendOsc, ReleaseInfo_$reflection, HostStatus_$reflection } from "./Audio/NativeBridge.js";
import { getMeters, downloadLatestWav, playAudioClip, startRecording, stopRecording, startVideoRecording, stopVideoRecording, resetStepIndex, stopTransport, updateTransportParams, startTransport, ensureContext, syncMixer, listMidiOutputs, listAudioDevices, triggerNote, MeterSnapshot_$reflection } from "./Audio/AudioBridge.js";
import { toInt32, toFloat64 } from "./fable_modules/fable-library-js.4.24.0/BigInt.js";
import { toUnixTimeSeconds, utcNow, toUnixTimeMilliseconds } from "./fable_modules/fable-library-js.4.24.0/DateOffset.js";
import { reverse, last, toArray as toArray_1, append, singleton, tryHead, tail, length, item, head, tryFindIndex, filter, iterate, mapIndexed, ofArray, tryFind, exists, map, cons, truncate, empty as empty_1, isEmpty } from "./fable_modules/fable-library-js.4.24.0/List.js";
import { split, join, compare, isNullOrWhiteSpace, replace, printf, toText, substring } from "./fable_modules/fable-library-js.4.24.0/String.js";
import { toArray, orElse, orElseWith, filter as filter_1, map as map_1, defaultArg, bind } from "./fable_modules/fable-library-js.4.24.0/Option.js";
import { min, max } from "./fable_modules/fable-library-js.4.24.0/Double.js";
import { createEmpty, stampPattern, setCell, getCell, step } from "./Percadyn.Domain/Margolus.js";
import { velocityToGain, midiToFreq, rowToMidiNote } from "./Percadyn.Domain/Theory.js";
import { empty as empty_3, singleton as singleton_1, append as append_1, delay, iterate as iterate_1, toList } from "./fable_modules/fable-library-js.4.24.0/Seq.js";
import { disposeSafe, getEnumerator, stringHash, comparePrimitives, equals } from "./fable_modules/fable-library-js.4.24.0/Util.js";
import { appVersion, isNewerVersion, githubRepo, createPluginSlot, createNewGroup, createNewVideoTrack, createNewAudioTrack, createNewPcaTrack, builtInPlugins, defaultProject } from "./Percadyn.Domain/Presets.js";
import { ofList, add, empty as empty_2 } from "./fable_modules/fable-library-js.4.24.0/Map.js";
import { map as map_2, setItem, item as item_1, tryFindIndex as tryFindIndex_1, initialize, fill } from "./fable_modules/fable-library-js.4.24.0/Array.js";
import { Cmd_ofEffect, Cmd_none, Cmd_OfPromise_perform, Cmd_batch } from "./fable_modules/Fable.Elmish.4.2.0/cmd.fs.js";
import { nonSeeded } from "./fable_modules/fable-library-js.4.24.0/Random.js";
import { decode, encode, formatToString } from "./Percadyn.Domain/ProjectCodec.js";
import { List_distinctBy } from "./fable_modules/fable-library-js.4.24.0/Seq2.js";
import { tryParse } from "./fable_modules/fable-library-js.4.24.0/Int32.js";
import { downloadTextFile } from "../js/audioEngine.js";

export class ActiveModal extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["NoModal", "PluginBrowserModal", "SettingsModal", "ProjectJsonModal", "UpdateModal", "ShortcutsModal"];
    }
}

export function ActiveModal_$reflection() {
    return union_type("Percadyn.App.State.ActiveModal", [], ActiveModal, () => [[], [["targetTrackId", string_type], ["forInstrument", bool_type], ["formatFilter", string_type], ["searchQuery", string_type]], [["activeTab", string_type]], [["draftJson", string_type], ["validationError", option_type(string_type)]], [], []]);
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
    constructor(Project, SelectedTrackId, SelectedGroupId, UndoStack, RedoStack, LastUndoKey, LastUndoMs, IsPlaying, Direction, PlayheadStep, ActiveBrush, BrushVelocity, EucBeats, EucSteps, EucRotation, ShowPhaseOverlay, ShowMixer, InspectorTargetMaster, ActiveMobileTab, IsRecording, IsRecordingVideo, RecordSource, RecordError, LastWavAvailable, ClipCounter, NativeHost, PluginCatalog, IsScanningPlugins, NewIgnoreDraft, LastOscMessage, AvailableUpdate, LatestRelease, IsCheckingUpdate, IsUpdating, UpdateStatusMsg, AudioInputs, AudioOutputs, MidiOutputs, MasterLevel, TrackLevels, ScopeSamples, TriggerFlashes, Modal, Toast, NextIdCounter) {
        super();
        this.Project = Project;
        this.SelectedTrackId = SelectedTrackId;
        this.SelectedGroupId = SelectedGroupId;
        this.UndoStack = UndoStack;
        this.RedoStack = RedoStack;
        this.LastUndoKey = LastUndoKey;
        this.LastUndoMs = LastUndoMs;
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
        this.IsRecordingVideo = IsRecordingVideo;
        this.RecordSource = RecordSource;
        this.RecordError = RecordError;
        this.LastWavAvailable = LastWavAvailable;
        this.ClipCounter = (ClipCounter | 0);
        this.NativeHost = NativeHost;
        this.PluginCatalog = PluginCatalog;
        this.IsScanningPlugins = IsScanningPlugins;
        this.NewIgnoreDraft = NewIgnoreDraft;
        this.LastOscMessage = LastOscMessage;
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
    return record_type("Percadyn.App.State.Model", [], Model, () => [["Project", ProjectDocument_$reflection()], ["SelectedTrackId", string_type], ["SelectedGroupId", option_type(string_type)], ["UndoStack", list_type(ProjectDocument_$reflection())], ["RedoStack", list_type(ProjectDocument_$reflection())], ["LastUndoKey", string_type], ["LastUndoMs", float64_type], ["IsPlaying", bool_type], ["Direction", PlayDirection_$reflection()], ["PlayheadStep", int32_type], ["ActiveBrush", BrushTool_$reflection()], ["BrushVelocity", int32_type], ["EucBeats", int32_type], ["EucSteps", int32_type], ["EucRotation", int32_type], ["ShowPhaseOverlay", bool_type], ["ShowMixer", bool_type], ["InspectorTargetMaster", bool_type], ["ActiveMobileTab", MobileTab_$reflection()], ["IsRecording", bool_type], ["IsRecordingVideo", bool_type], ["RecordSource", RecordSource_$reflection()], ["RecordError", option_type(string_type)], ["LastWavAvailable", bool_type], ["ClipCounter", int32_type], ["NativeHost", option_type(HostStatus_$reflection())], ["PluginCatalog", list_type(DiscoveredPlugin_$reflection())], ["IsScanningPlugins", bool_type], ["NewIgnoreDraft", string_type], ["LastOscMessage", option_type(string_type)], ["AvailableUpdate", option_type(ReleaseInfo_$reflection())], ["LatestRelease", option_type(ReleaseInfo_$reflection())], ["IsCheckingUpdate", bool_type], ["IsUpdating", bool_type], ["UpdateStatusMsg", option_type(string_type)], ["AudioInputs", list_type(tuple_type(string_type, string_type))], ["AudioOutputs", list_type(tuple_type(string_type, string_type))], ["MidiOutputs", list_type(tuple_type(string_type, string_type))], ["MasterLevel", float64_type], ["TrackLevels", class_type("Microsoft.FSharp.Collections.FSharpMap`2", [string_type, float64_type])], ["ScopeSamples", array_type(float64_type)], ["TriggerFlashes", list_type(TriggerFlash_$reflection())], ["Modal", ActiveModal_$reflection()], ["Toast", option_type(string_type)], ["NextIdCounter", int32_type]]);
}

export class Msg extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Undo", "Redo", "OpenShortcuts", "TogglePlay", "PlayInDirection", "StopTransport", "ManualStep", "ResetToSeeds", "ScheduledStep", "SetBpm", "SetSwing", "SetRootNote", "SetScale", "ToggleMetronome", "SelectTrack", "AddPcaTrack", "AddAudioTrack", "AddVideoTrack", "DuplicateTrack", "DeleteTrack", "RenameTrack", "AddGroup", "SelectGroup", "DeleteGroup", "ToggleGroupCollapsed", "ToggleGroupMute", "ToggleGroupSolo", "SetGroupVolume", "SetGroupAutoCrossfade", "SetGroupCrossfadeBars", "SetGroupCrossfadeDuration", "RenameGroup", "AssignTrackGroup", "UpdateVideoConfig", "UpdateVideoMaster", "SwitchVideoScene", "ToggleVideoRecording", "PaintCell", "EraseCell", "AuditionRow", "SetBrush", "SetBrushVelocity", "SetEuclideanParams", "SetTrackRule", "SetTrackTriggerMode", "SetTrackOctave", "SetTrackEvolveEvery", "ClearTrackGrid", "RandomizeTrackGrid", "SaveTrackSeed", "TogglePhaseOverlay", "SetTrackVolume", "SetTrackPan", "ToggleTrackMute", "ToggleTrackSolo", "ToggleTrackRecordArm", "ToggleTrackMonitor", "SetTrackSendReverb", "SetTrackSendDelay", "SetMasterVolume", "ToggleMasterLimiter", "SetMasterCeiling", "SetAuxReverbDecay", "SetAuxDelayDivision", "SetMobileTab", "SetInstrumentParam", "SetInstrumentMidiChannel", "SetInstrumentMidiOutput", "ToggleFxEnabled", "SetFxMix", "SetFxParam", "MoveFxSlot", "RemoveFxSlot", "InstallPlugin", "ToggleMixer", "SetInspectorMaster", "SetRecordSource", "ToggleRecording", "RecordingStarted", "PlayAudioClip", "ToggleClipLoop", "DeleteAudioClip", "DownloadLatestWav", "PollNativeHost", "NativeHostChecked", "ScanNativePlugins", "DeepProbeNativePlugins", "NativePluginsScanned", "ToggleSafePluginScan", "SkipPluginPattern", "UnskipPluginPattern", "IgnoredPluginsLoaded", "SetNewIgnoreDraft", "UpdateOscSettings", "ApplyOscConfig", "OscConfigApplied", "OscEventsReceived", "SendOscTest", "DevicesLoaded", "UpdateMeters", "SetProjectTitle", "SetAudioBackend", "SetNativeHostUrl", "SetSampleRate", "SetBufferSize", "SetBitDepth", "SetLookaheadMs", "SetTuningHz", "SetInputDevice", "SetOutputDevice", "UpdatePluginPathText", "OpenPluginBrowser", "SetPluginBrowserFilter", "OpenSettings", "OpenProjectJson", "UpdateProjectJsonDraft", "ApplyProjectJsonDraft", "DownloadProjectJson", "ImportProjectJsonFile", "CheckForUpdates", "LatestReleaseChecked", "OpenUpdateModal", "TriggerAutoUpdate", "AutoUpdateTriggered", "PollAfterUpdate", "CopyText", "CloseModal", "ClearToast"];
    }
}

export function Msg_$reflection() {
    return union_type("Percadyn.App.State.Msg", [], Msg, () => [[], [], [], [], [["Item", PlayDirection_$reflection()]], [], [["Item", PlayDirection_$reflection()]], [], [["stepIndex", int32_type], ["audioTime", float64_type]], [["Item", float64_type]], [["Item", float64_type]], [["Item", PitchClass_$reflection()]], [["Item", ScaleKind_$reflection()]], [], [["Item", string_type]], [], [], [], [["Item", string_type]], [["Item", string_type]], [["Item1", string_type], ["Item2", string_type]], [], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item1", string_type], ["Item2", bool_type]], [["Item1", string_type], ["Item2", int32_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item1", string_type], ["Item2", string_type]], [["trackId", string_type], ["groupId", option_type(string_type)]], [["trackId", string_type], ["Item2", lambda_type(VideoTrackConfig_$reflection(), VideoTrackConfig_$reflection())]], [["Item", lambda_type(VideoMasterConfig_$reflection(), VideoMasterConfig_$reflection())]], [["trackId", string_type]], [], [["trackId", string_type], ["x", int32_type], ["y", int32_type], ["isToggle", bool_type]], [["trackId", string_type], ["x", int32_type], ["y", int32_type]], [["trackId", string_type], ["row", int32_type]], [["Item", BrushTool_$reflection()]], [["Item", int32_type]], [["beats", int32_type], ["steps", int32_type], ["rotation", int32_type]], [["Item1", string_type], ["Item2", RuleKind_$reflection()]], [["Item1", string_type], ["Item2", TriggerMode_$reflection()]], [["Item1", string_type], ["Item2", int32_type]], [["Item1", string_type], ["Item2", int32_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [], [["Item1", string_type], ["Item2", float64_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item1", string_type], ["Item2", float64_type]], [["Item", float64_type]], [], [["Item", float64_type]], [["Item", float64_type]], [["Item", string_type]], [["Item", MobileTab_$reflection()]], [["trackId", string_type], ["paramId", string_type], ["value", float64_type]], [["trackId", string_type], ["channel", int32_type]], [["trackId", string_type], ["outputId", option_type(string_type)]], [["trackId", option_type(string_type)], ["fxId", string_type]], [["trackId", option_type(string_type)], ["fxId", string_type], ["mix", float64_type]], [["trackId", option_type(string_type)], ["fxId", string_type], ["paramId", string_type], ["value", float64_type]], [["trackId", option_type(string_type)], ["fxId", string_type], ["delta", int32_type]], [["trackId", option_type(string_type)], ["fxId", string_type]], [["trackId", option_type(string_type)], ["forInstrument", bool_type], ["Item3", DiscoveredPlugin_$reflection()]], [], [["Item", bool_type]], [["Item", RecordSource_$reflection()]], [], [["Item1", bool_type], ["Item2", string_type]], [["trackId", string_type], ["clipId", string_type]], [["trackId", string_type], ["clipId", string_type]], [["trackId", string_type], ["clipId", string_type]], [], [], [["Item", option_type(HostStatus_$reflection())]], [], [], [["Item", list_type(DiscoveredPlugin_$reflection())]], [], [["pattern", string_type]], [["pattern", string_type]], [["Item", list_type(string_type)]], [["Item", string_type]], [["Item", lambda_type(OscSettings_$reflection(), OscSettings_$reflection())]], [], [["Item", bool_type]], [["Item", list_type(tuple_type(string_type, list_type(float64_type)))]], [], [["Item1", list_type(tuple_type(string_type, string_type))], ["Item2", list_type(tuple_type(string_type, string_type))], ["Item3", list_type(tuple_type(string_type, string_type))]], [["Item", MeterSnapshot_$reflection()]], [["Item", string_type]], [["Item", AudioBackendMode_$reflection()]], [["Item", string_type]], [["Item", int32_type]], [["Item", int32_type]], [["Item", int32_type]], [["Item", float64_type]], [["Item", float64_type]], [["Item", string_type]], [["Item", string_type]], [["format", string_type], ["pathsMultiline", string_type]], [["trackId", string_type], ["forInstrument", bool_type]], [["format", string_type], ["query", string_type]], [["tab", string_type]], [], [["Item", string_type]], [], [], [["Item", string_type]], [], [["Item", option_type(ReleaseInfo_$reflection())]], [], [], [["Item", bool_type]], [], [["label", string_type], ["text", string_type]], [], []]);
}

let latestModelRef = undefined;

let dispatchRef = undefined;

function nowMs() {
    return toFloat64(toUnixTimeMilliseconds(utcNow()));
}

function pushUndo(key, coalesceMs, model) {
    const now = nowMs();
    if ((((coalesceMs > 0) && (model.LastUndoKey === key)) && ((now - model.LastUndoMs) < coalesceMs)) && !isEmpty(model.UndoStack)) {
        return new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, empty_1(), model.LastUndoKey, now, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
    }
    else {
        return new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, truncate(60, cons(model.Project, model.UndoStack)), empty_1(), key, now, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
    }
}

function updateTrack(trackId, f, doc) {
    return new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, doc.Groups, map((t) => {
        if (t.Id === trackId) {
            return f(t);
        }
        else {
            return t;
        }
    }, doc.Tracks), doc.Master, doc.VideoMaster);
}

function updateGroup(groupId, f, doc) {
    return new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, map((g) => {
        if (g.Id === groupId) {
            return f(g);
        }
        else {
            return g;
        }
    }, doc.Groups), doc.Tracks, doc.Master, doc.VideoMaster);
}

function updatePca(trackId, f, doc) {
    return updateTrack(trackId, (t) => {
        const matchValue = t.Kind;
        switch (matchValue.tag) {
            case 1:
            case 2:
                return t;
            default:
                return new Track(t.Id, t.Name, t.Color, t.GroupId, t.Mixer, new TrackKind(0, [f(matchValue.fields[0]), matchValue.fields[1]]), t.FxChain);
        }
    }, doc);
}

function updateVideo(trackId, f, doc) {
    return updateTrack(trackId, (t) => {
        const matchValue = t.Kind;
        switch (matchValue.tag) {
            case 0:
            case 1:
                return t;
            default:
                return new Track(t.Id, t.Name, t.Color, t.GroupId, t.Mixer, new TrackKind(2, [f(matchValue.fields[0])]), t.FxChain);
        }
    }, doc);
}

function updateFxList(trackIdOpt, f, doc) {
    let tid, bind$0040;
    if (trackIdOpt != null) {
        if ((tid = trackIdOpt, tid.startsWith("__group__:"))) {
            const tid_1 = trackIdOpt;
            return updateGroup(substring(tid_1, "__group__:".length), (g) => (new TrackGroup(g.Id, g.Name, g.Color, g.Collapsed, g.VolumeDb, g.Mute, g.Solo, f(g.FxChain), g.AutoCrossfadeVideo, g.CrossfadeBars, g.CrossfadeDurationSec)), doc);
        }
        else {
            const tid_2 = trackIdOpt;
            return updateTrack(tid_2, (t) => (new Track(t.Id, t.Name, t.Color, t.GroupId, t.Mixer, t.Kind, f(t.FxChain))), doc);
        }
    }
    else {
        return new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, doc.Groups, doc.Tracks, (bind$0040 = doc.Master, new MasterBus(bind$0040.VolumeDb, bind$0040.LimiterEnabled, bind$0040.LimiterCeilingDb, bind$0040.AuxReverbDecay, bind$0040.AuxDelayDivision, f(doc.Master.FxChain))), doc.VideoMaster);
    }
}

function isTrackAudible(doc, track) {
    const anyTrackSolo = exists((t) => t.Mixer.Solo, doc.Tracks);
    const anyGroupSolo = exists((g) => g.Solo, doc.Groups);
    const grpOpt = bind((gid) => tryFind((g_1) => (g_1.Id === gid), doc.Groups), track.GroupId);
    if (!track.Mixer.Mute && (!anyTrackSolo ? true : track.Mixer.Solo)) {
        if (!defaultArg(map_1((g_2) => g_2.Mute, grpOpt), false)) {
            if (!anyGroupSolo ? true : defaultArg(map_1((g_3) => g_3.Solo, grpOpt), false)) {
                return true;
            }
            else {
                return track.Mixer.Solo;
            }
        }
        else {
            return false;
        }
    }
    else {
        return false;
    }
}

function stepAllPcaTracks(direction, stepIndex, audioTime, model) {
    const doc = model.Project;
    const flashes = [];
    const now = nowMs();
    const oscActive = (model.NativeHost != null) && doc.Audio.Osc.Enabled;
    let oscNotesSent = 0;
    if (oscActive && doc.Audio.Osc.SendClock) {
        sendOsc(doc.Audio.NativeHostUrl, "/percadyn/step", ofArray([stepIndex, doc.Transport.Bpm]));
    }
    return [new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, doc.Groups, mapIndexed((trackIdx, track) => {
        const matchValue = track.Kind;
        switch (matchValue.tag) {
            case 0: {
                const pca = matchValue.fields[0];
                const inst = matchValue.fields[1];
                const audible = isTrackAudible(doc, track);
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
                        const freq = midiToFreq(doc.Audio.TuningHz, midi);
                        const gain = velocityToGain(vel);
                        triggerNote(track.Id, inst, freq, midi, gain, audioTime, y);
                        void (flashes.push(new TriggerFlash(track.Id, x, y, now)));
                        if ((oscActive && doc.Audio.Osc.SendNotes) && (oscNotesSent < 6)) {
                            oscNotesSent = ((oscNotesSent + 1) | 0);
                            sendOsc(doc.Audio.NativeHostUrl, "/percadyn/note", ofArray([midi, gain, trackIdx]));
                        }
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
                return new Track(track.Id, track.Name, track.Color, track.GroupId, track.Mixer, new TrackKind(0, [new PcaTrackConfig(pca.Rule, pca.TriggerMode, pca.BaseOctave, pca.StepDivision, pca.EvolveEvery, evolvedGrid, pca.SeedGrid), inst]), track.FxChain);
            }
            default:
                return track;
        }
    }, doc.Tracks), doc.Master, doc.VideoMaster), toList(flashes)];
}

function maybeAutoCycleVideoScene(stepIndex, doc) {
    if (stepIndex === 0) {
        return doc;
    }
    else {
        const stepsPerBar = max(1, doc.Transport.TimeSignature.Numerator * 4) | 0;
        const cycleFrom = (candidates, transSec) => {
            let bind$0040, matchValue;
            let matchResult;
            if (!isEmpty(candidates)) {
                if (isEmpty(tail(candidates))) {
                    matchResult = 0;
                }
                else {
                    matchResult = 1;
                }
            }
            else {
                matchResult = 0;
            }
            switch (matchResult) {
                case 0:
                    return doc;
                default: {
                    const curId = defaultArg(doc.VideoMaster.ActiveSceneTrackId, "");
                    return new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, doc.Groups, doc.Tracks, doc.Master, (bind$0040 = doc.VideoMaster, new VideoMasterConfig(bind$0040.CompositeAll, bind$0040.Crossfader, ((matchValue = tryFindIndex((t) => (t.Id === curId), candidates), (matchValue == null) ? head(candidates) : item((matchValue + 1) % length(candidates), candidates))).Id, bind$0040.AutoCycleEnabled, bind$0040.AutoCycleBars, transSec, bind$0040.MasterBloom, bind$0040.MasterScanlines)));
                }
            }
        };
        const activeGroupOpt = tryFind((g) => {
            if (!g.AutoCrossfadeVideo ? true : g.Mute) {
                return false;
            }
            else {
                return length(filter((t_1) => {
                    if (equals(t_1.GroupId, g.Id) && !t_1.Mixer.Mute) {
                        if (t_1.Kind.tag === 2) {
                            return true;
                        }
                        else {
                            return false;
                        }
                    }
                    else {
                        return false;
                    }
                }, doc.Tracks)) >= 2;
            }
        }, doc.Groups);
        if (activeGroupOpt == null) {
            if (doc.VideoMaster.AutoCycleEnabled) {
                const period_1 = (max(1, doc.VideoMaster.AutoCycleBars) * stepsPerBar) | 0;
                if ((Math.abs(stepIndex) % period_1) === 0) {
                    return cycleFrom(filter((t_3) => {
                        if (!t_3.Mixer.Mute) {
                            if (t_3.Kind.tag === 2) {
                                return true;
                            }
                            else {
                                return false;
                            }
                        }
                        else {
                            return false;
                        }
                    }, doc.Tracks), doc.VideoMaster.TransitionSec);
                }
                else {
                    return doc;
                }
            }
            else {
                return doc;
            }
        }
        else {
            const grp = activeGroupOpt;
            const period = (max(1, grp.CrossfadeBars) * stepsPerBar) | 0;
            if ((Math.abs(stepIndex) % period) === 0) {
                return cycleFrom(filter((t_2) => {
                    if (equals(t_2.GroupId, grp.Id) && !t_2.Mixer.Mute) {
                        if (t_2.Kind.tag === 2) {
                            return true;
                        }
                        else {
                            return false;
                        }
                    }
                    else {
                        return false;
                    }
                }, doc.Tracks), grp.CrossfadeDurationSec);
            }
            else {
                return doc;
            }
        }
    }
}

export function init() {
    const proj = defaultProject();
    const model = new Model(proj, defaultArg(map_1((t) => t.Id, tryHead(proj.Tracks)), ""), undefined, empty_1(), empty_1(), "", 0, false, new PlayDirection(0, []), 0, new BrushTool(0, [8]), 8, 5, 16, 0, true, true, false, new MobileTab(0, []), false, false, new RecordSource(0, []), undefined, false, 1, undefined, builtInPlugins, false, "", undefined, undefined, undefined, false, false, undefined, singleton(["default", "System Default Input"]), singleton(["default", "System Default Output"]), empty_1(), 0, empty_2({
        Compare: comparePrimitives,
    }), fill(new Float64Array(64), 0, 64, 0), empty_1(), new ActiveModal(0, []), undefined, 10);
    latestModelRef = model;
    return [model, Cmd_batch(ofArray([singleton((dispatch) => {
        dispatch(new Msg(83, []));
    }), singleton((dispatch_1) => {
        dispatch_1(new Msg(119, []));
    }), Cmd_OfPromise_perform(listAudioDevices, undefined, (tupledArg) => (new Msg(98, [tupledArg[0], tupledArg[1], listMidiOutputs()])))]))];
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
            dispatchRef(new Msg(8, [stepIdx, audioTime]));
        }
    });
}

export function update(msg, model) {
    let arg_2, arg_3, bind$0040, bind$0040_2, bind$0040_4, bind$0040_6, bind$0040_5, bind$0040_8, bind$0040_7, bind$0040_10, bind$0040_12, bind$0040_14, bind$0040_15, bind$0040_16, bind$0040_17, bind$0040_18, bind$0040_19, bind$0040_20, bind$0040_22, bind$0040_21, bind$0040_23, bind$0040_24, matchValue_12, bind$0040_34, bind$0040_35, bind$0040_36, bind$0040_37, bind$0040_38, bind$0040_39, bind$0040_40, bind$0040_41, bind$0040_42, bind$0040_43, NextIdCounter_5, slot, arg_8, bind$0040_45, arg_16, arg_17, bind$0040_46, bind$0040_47, bind$0040_49, bind$0040_51, bind$0040_52, bind$0040_53, bind$0040_55, clo_27, msg_9, idx, bind$0040_56, bind$0040_57, bind$0040_58, bind$0040_59, bind$0040_60, bind$0040_61, bind$0040_62, bind$0040_63, bind$0040_64, bind$0040_65, bind$0040_66, bind$0040_67, bind$0040_68, bind$0040_69, bind$0040_70, bind$0040_71, bind$0040_72, bind$0040_73, bind$0040_74, bind$0040_75, array_2, bind$0040_76, bind$0040_77, arg, arg_1;
    switch (msg.tag) {
        case 1: {
            const matchValue_1 = model.RedoStack;
            if (!isEmpty(matchValue_1)) {
                const rest_1 = tail(matchValue_1);
                const nextDoc = head(matchValue_1);
                const nextSel_1 = exists((t_2) => (t_2.Id === model.SelectedTrackId), nextDoc.Tracks) ? model.SelectedTrackId : defaultArg(map_1((t_3) => t_3.Id, tryHead(nextDoc.Tracks)), "");
                const nextGrp_1 = filter_1((gid_1) => exists((g_1) => (g_1.Id === gid_1), nextDoc.Groups), model.SelectedGroupId);
                updateTransportParams(nextDoc.Transport, nextDoc.Audio.LookaheadMs, model.Direction);
                return [syncAndStore(new Model(nextDoc, nextSel_1, nextGrp_1, truncate(60, cons(model.Project, model.UndoStack)), rest_1, "", model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, (arg_2 = (length(rest_1) | 0), (arg_3 = ((length(rest_1) === 1) ? "" : "s"), toText(printf("Redo (%d step%s remaining)"))(arg_2)(arg_3))), model.NextIdCounter)), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Nothing to redo", model.NextIdCounter), Cmd_none()];
            }
        }
        case 2:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(5, []), model.Toast, model.NextIdCounter), Cmd_none()];
        case 3:
            if (model.IsPlaying) {
                stopTransport();
                const m_2 = new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, false, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
                latestModelRef = m_2;
                return [m_2, Cmd_none()];
            }
            else {
                startAudioScheduler(model, model.Direction);
                const m_3 = new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, true, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
                latestModelRef = m_3;
                return [m_3, Cmd_none()];
            }
        case 4: {
            const dir = msg.fields[0];
            updateTransportParams(model.Project.Transport, model.Project.Audio.LookaheadMs, dir);
            if (!model.IsPlaying) {
                startAudioScheduler(model, dir);
            }
            const m_4 = new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, true, dir, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_4;
            return [m_4, Cmd_none()];
        }
        case 5: {
            stopTransport();
            resetStepIndex();
            const m_5 = new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, false, model.Direction, 0, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, empty_1(), model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_5;
            return [m_5, Cmd_none()];
        }
        case 6: {
            const dir_1 = msg.fields[0];
            ensureContext(model.Project.Audio.SampleRate);
            syncMixer(model.Project);
            const nextStep = (model.PlayheadStep + ((dir_1.tag === 1) ? -1 : 1)) | 0;
            let patternInput;
            const doc = model.Project;
            const flashes = [];
            const now = nowMs();
            patternInput = [new ProjectDocument(doc.SchemaVersion, doc.Meta, doc.Audio, doc.Transport, doc.Groups, map((t_4) => {
                const matchValue_2 = t_4.Kind;
                switch (matchValue_2.tag) {
                    case 0: {
                        const pca = matchValue_2.fields[0];
                        const inst = matchValue_2.fields[1];
                        const res = step(dir_1, pca.Rule, pca.Grid);
                        if (isTrackAudible(doc, t_4)) {
                            iterate((tupledArg) => {
                                const y = tupledArg[1] | 0;
                                const midi = rowToMidiNote(doc.Transport.RootNote, doc.Transport.Scale, pca.BaseOctave, res.Grid.Height, y) | 0;
                                triggerNote(t_4.Id, inst, midiToFreq(doc.Audio.TuningHz, midi), midi, velocityToGain(tupledArg[2]), 0, y);
                                void (flashes.push(new TriggerFlash(t_4.Id, tupledArg[0], y, now)));
                            }, truncate(5, res.ChangedCoords));
                        }
                        return new Track(t_4.Id, t_4.Name, t_4.Color, t_4.GroupId, t_4.Mixer, new TrackKind(0, [new PcaTrackConfig(pca.Rule, pca.TriggerMode, pca.BaseOctave, pca.StepDivision, pca.EvolveEvery, res.Grid, pca.SeedGrid), inst]), t_4.FxChain);
                    }
                    default:
                        return t_4;
                }
            }, doc.Tracks), doc.Master, doc.VideoMaster), toList(flashes)];
            const m_6 = new Model(patternInput[0], model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, dir_1, nextStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, patternInput[1], model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_6;
            return [m_6, Cmd_none()];
        }
        case 7: {
            resetStepIndex();
            const m_7 = new Model((bind$0040 = model.Project, new ProjectDocument(bind$0040.SchemaVersion, bind$0040.Meta, bind$0040.Audio, bind$0040.Transport, bind$0040.Groups, map((t_5) => {
                const matchValue_3 = t_5.Kind;
                switch (matchValue_3.tag) {
                    case 1:
                    case 2:
                        return t_5;
                    default: {
                        const pca_1 = matchValue_3.fields[0];
                        return new Track(t_5.Id, t_5.Name, t_5.Color, t_5.GroupId, t_5.Mixer, new TrackKind(0, [new PcaTrackConfig(pca_1.Rule, pca_1.TriggerMode, pca_1.BaseOctave, pca_1.StepDivision, pca_1.EvolveEvery, pca_1.SeedGrid, pca_1.SeedGrid), matchValue_3.fields[1]]), t_5.FxChain);
                    }
                }
            }, model.Project.Tracks), bind$0040.Master, bind$0040.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, 0, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Reset all PCA lattices to Seed (Generation 0)", model.NextIdCounter);
            latestModelRef = m_7;
            return [m_7, Cmd_none()];
        }
        case 8: {
            const stepIdx = msg.fields[0] | 0;
            const patternInput_1 = stepAllPcaTracks(model.Direction, stepIdx, msg.fields[1], model);
            const nextDoc_2 = maybeAutoCycleVideoScene(stepIdx, patternInput_1[0]);
            const now_1 = nowMs();
            const m_8 = new Model(nextDoc_2, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, stepIdx, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, truncate(48, filter((f) => ((now_1 - f.CreatedAtMs) < 360), append(patternInput_1[1], model.TriggerFlashes))), model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_8;
            return [m_8, Cmd_none()];
        }
        case 9: {
            const model_1 = pushUndo("bpm", 500, model);
            let tr;
            const bind$0040_1 = model_1.Project.Transport;
            tr = (new TransportSettings(max(20, min(300, msg.fields[0])), bind$0040_1.TimeSignature, bind$0040_1.Swing, bind$0040_1.RootNote, bind$0040_1.Scale, bind$0040_1.MetronomeEnabled, bind$0040_1.CountInBars));
            updateTransportParams(tr, model_1.Project.Audio.LookaheadMs, model_1.Direction);
            const m_9 = new Model((bind$0040_2 = model_1.Project, new ProjectDocument(bind$0040_2.SchemaVersion, bind$0040_2.Meta, bind$0040_2.Audio, tr, bind$0040_2.Groups, bind$0040_2.Tracks, bind$0040_2.Master, bind$0040_2.VideoMaster)), model_1.SelectedTrackId, model_1.SelectedGroupId, model_1.UndoStack, model_1.RedoStack, model_1.LastUndoKey, model_1.LastUndoMs, model_1.IsPlaying, model_1.Direction, model_1.PlayheadStep, model_1.ActiveBrush, model_1.BrushVelocity, model_1.EucBeats, model_1.EucSteps, model_1.EucRotation, model_1.ShowPhaseOverlay, model_1.ShowMixer, model_1.InspectorTargetMaster, model_1.ActiveMobileTab, model_1.IsRecording, model_1.IsRecordingVideo, model_1.RecordSource, model_1.RecordError, model_1.LastWavAvailable, model_1.ClipCounter, model_1.NativeHost, model_1.PluginCatalog, model_1.IsScanningPlugins, model_1.NewIgnoreDraft, model_1.LastOscMessage, model_1.AvailableUpdate, model_1.LatestRelease, model_1.IsCheckingUpdate, model_1.IsUpdating, model_1.UpdateStatusMsg, model_1.AudioInputs, model_1.AudioOutputs, model_1.MidiOutputs, model_1.MasterLevel, model_1.TrackLevels, model_1.ScopeSamples, model_1.TriggerFlashes, model_1.Modal, model_1.Toast, model_1.NextIdCounter);
            latestModelRef = m_9;
            return [m_9, Cmd_none()];
        }
        case 10: {
            const model_2 = pushUndo("swing", 500, model);
            let tr_1;
            const bind$0040_3 = model_2.Project.Transport;
            tr_1 = (new TransportSettings(bind$0040_3.Bpm, bind$0040_3.TimeSignature, max(0, min(0.75, msg.fields[0])), bind$0040_3.RootNote, bind$0040_3.Scale, bind$0040_3.MetronomeEnabled, bind$0040_3.CountInBars));
            updateTransportParams(tr_1, model_2.Project.Audio.LookaheadMs, model_2.Direction);
            const m_10 = new Model((bind$0040_4 = model_2.Project, new ProjectDocument(bind$0040_4.SchemaVersion, bind$0040_4.Meta, bind$0040_4.Audio, tr_1, bind$0040_4.Groups, bind$0040_4.Tracks, bind$0040_4.Master, bind$0040_4.VideoMaster)), model_2.SelectedTrackId, model_2.SelectedGroupId, model_2.UndoStack, model_2.RedoStack, model_2.LastUndoKey, model_2.LastUndoMs, model_2.IsPlaying, model_2.Direction, model_2.PlayheadStep, model_2.ActiveBrush, model_2.BrushVelocity, model_2.EucBeats, model_2.EucSteps, model_2.EucRotation, model_2.ShowPhaseOverlay, model_2.ShowMixer, model_2.InspectorTargetMaster, model_2.ActiveMobileTab, model_2.IsRecording, model_2.IsRecordingVideo, model_2.RecordSource, model_2.RecordError, model_2.LastWavAvailable, model_2.ClipCounter, model_2.NativeHost, model_2.PluginCatalog, model_2.IsScanningPlugins, model_2.NewIgnoreDraft, model_2.LastOscMessage, model_2.AvailableUpdate, model_2.LatestRelease, model_2.IsCheckingUpdate, model_2.IsUpdating, model_2.UpdateStatusMsg, model_2.AudioInputs, model_2.AudioOutputs, model_2.MidiOutputs, model_2.MasterLevel, model_2.TrackLevels, model_2.ScopeSamples, model_2.TriggerFlashes, model_2.Modal, model_2.Toast, model_2.NextIdCounter);
            latestModelRef = m_10;
            return [m_10, Cmd_none()];
        }
        case 11: {
            const model_3 = pushUndo("root", 0, model);
            const m_11 = new Model((bind$0040_6 = model_3.Project, new ProjectDocument(bind$0040_6.SchemaVersion, bind$0040_6.Meta, bind$0040_6.Audio, (bind$0040_5 = model_3.Project.Transport, new TransportSettings(bind$0040_5.Bpm, bind$0040_5.TimeSignature, bind$0040_5.Swing, msg.fields[0], bind$0040_5.Scale, bind$0040_5.MetronomeEnabled, bind$0040_5.CountInBars)), bind$0040_6.Groups, bind$0040_6.Tracks, bind$0040_6.Master, bind$0040_6.VideoMaster)), model_3.SelectedTrackId, model_3.SelectedGroupId, model_3.UndoStack, model_3.RedoStack, model_3.LastUndoKey, model_3.LastUndoMs, model_3.IsPlaying, model_3.Direction, model_3.PlayheadStep, model_3.ActiveBrush, model_3.BrushVelocity, model_3.EucBeats, model_3.EucSteps, model_3.EucRotation, model_3.ShowPhaseOverlay, model_3.ShowMixer, model_3.InspectorTargetMaster, model_3.ActiveMobileTab, model_3.IsRecording, model_3.IsRecordingVideo, model_3.RecordSource, model_3.RecordError, model_3.LastWavAvailable, model_3.ClipCounter, model_3.NativeHost, model_3.PluginCatalog, model_3.IsScanningPlugins, model_3.NewIgnoreDraft, model_3.LastOscMessage, model_3.AvailableUpdate, model_3.LatestRelease, model_3.IsCheckingUpdate, model_3.IsUpdating, model_3.UpdateStatusMsg, model_3.AudioInputs, model_3.AudioOutputs, model_3.MidiOutputs, model_3.MasterLevel, model_3.TrackLevels, model_3.ScopeSamples, model_3.TriggerFlashes, model_3.Modal, model_3.Toast, model_3.NextIdCounter);
            latestModelRef = m_11;
            return [m_11, Cmd_none()];
        }
        case 12: {
            const model_4 = pushUndo("scale", 0, model);
            const m_12 = new Model((bind$0040_8 = model_4.Project, new ProjectDocument(bind$0040_8.SchemaVersion, bind$0040_8.Meta, bind$0040_8.Audio, (bind$0040_7 = model_4.Project.Transport, new TransportSettings(bind$0040_7.Bpm, bind$0040_7.TimeSignature, bind$0040_7.Swing, bind$0040_7.RootNote, msg.fields[0], bind$0040_7.MetronomeEnabled, bind$0040_7.CountInBars)), bind$0040_8.Groups, bind$0040_8.Tracks, bind$0040_8.Master, bind$0040_8.VideoMaster)), model_4.SelectedTrackId, model_4.SelectedGroupId, model_4.UndoStack, model_4.RedoStack, model_4.LastUndoKey, model_4.LastUndoMs, model_4.IsPlaying, model_4.Direction, model_4.PlayheadStep, model_4.ActiveBrush, model_4.BrushVelocity, model_4.EucBeats, model_4.EucSteps, model_4.EucRotation, model_4.ShowPhaseOverlay, model_4.ShowMixer, model_4.InspectorTargetMaster, model_4.ActiveMobileTab, model_4.IsRecording, model_4.IsRecordingVideo, model_4.RecordSource, model_4.RecordError, model_4.LastWavAvailable, model_4.ClipCounter, model_4.NativeHost, model_4.PluginCatalog, model_4.IsScanningPlugins, model_4.NewIgnoreDraft, model_4.LastOscMessage, model_4.AvailableUpdate, model_4.LatestRelease, model_4.IsCheckingUpdate, model_4.IsUpdating, model_4.UpdateStatusMsg, model_4.AudioInputs, model_4.AudioOutputs, model_4.MidiOutputs, model_4.MasterLevel, model_4.TrackLevels, model_4.ScopeSamples, model_4.TriggerFlashes, model_4.Modal, model_4.Toast, model_4.NextIdCounter);
            latestModelRef = m_12;
            return [m_12, Cmd_none()];
        }
        case 13: {
            let tr_4;
            const bind$0040_9 = model.Project.Transport;
            tr_4 = (new TransportSettings(bind$0040_9.Bpm, bind$0040_9.TimeSignature, bind$0040_9.Swing, bind$0040_9.RootNote, bind$0040_9.Scale, !model.Project.Transport.MetronomeEnabled, bind$0040_9.CountInBars));
            updateTransportParams(tr_4, model.Project.Audio.LookaheadMs, model.Direction);
            const m_13 = new Model((bind$0040_10 = model.Project, new ProjectDocument(bind$0040_10.SchemaVersion, bind$0040_10.Meta, bind$0040_10.Audio, tr_4, bind$0040_10.Groups, bind$0040_10.Tracks, bind$0040_10.Master, bind$0040_10.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_13;
            return [m_13, Cmd_none()];
        }
        case 14:
            return [new Model(model.Project, msg.fields[0], undefined, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, false, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 15: {
            const model_5 = pushUndo("add-pca", 0, model);
            let newTrack;
            const bind$0040_11 = createNewPcaTrack(model_5.NextIdCounter);
            newTrack = (new Track(bind$0040_11.Id, bind$0040_11.Name, bind$0040_11.Color, model_5.SelectedGroupId, bind$0040_11.Mixer, bind$0040_11.Kind, bind$0040_11.FxChain));
            return [syncAndStore(new Model((bind$0040_12 = model_5.Project, new ProjectDocument(bind$0040_12.SchemaVersion, bind$0040_12.Meta, bind$0040_12.Audio, bind$0040_12.Transport, bind$0040_12.Groups, append(model_5.Project.Tracks, singleton(newTrack)), bind$0040_12.Master, bind$0040_12.VideoMaster)), newTrack.Id, undefined, model_5.UndoStack, model_5.RedoStack, model_5.LastUndoKey, model_5.LastUndoMs, model_5.IsPlaying, model_5.Direction, model_5.PlayheadStep, model_5.ActiveBrush, model_5.BrushVelocity, model_5.EucBeats, model_5.EucSteps, model_5.EucRotation, model_5.ShowPhaseOverlay, model_5.ShowMixer, false, model_5.ActiveMobileTab, model_5.IsRecording, model_5.IsRecordingVideo, model_5.RecordSource, model_5.RecordError, model_5.LastWavAvailable, model_5.ClipCounter, model_5.NativeHost, model_5.PluginCatalog, model_5.IsScanningPlugins, model_5.NewIgnoreDraft, model_5.LastOscMessage, model_5.AvailableUpdate, model_5.LatestRelease, model_5.IsCheckingUpdate, model_5.IsUpdating, model_5.UpdateStatusMsg, model_5.AudioInputs, model_5.AudioOutputs, model_5.MidiOutputs, model_5.MasterLevel, model_5.TrackLevels, model_5.ScopeSamples, model_5.TriggerFlashes, model_5.Modal, model_5.Toast, model_5.NextIdCounter + 1)), Cmd_none()];
        }
        case 16: {
            const model_6 = pushUndo("add-audio", 0, model);
            let newTrack_1;
            const bind$0040_13 = createNewAudioTrack(model_6.NextIdCounter);
            newTrack_1 = (new Track(bind$0040_13.Id, bind$0040_13.Name, bind$0040_13.Color, model_6.SelectedGroupId, bind$0040_13.Mixer, bind$0040_13.Kind, bind$0040_13.FxChain));
            return [syncAndStore(new Model((bind$0040_14 = model_6.Project, new ProjectDocument(bind$0040_14.SchemaVersion, bind$0040_14.Meta, bind$0040_14.Audio, bind$0040_14.Transport, bind$0040_14.Groups, append(model_6.Project.Tracks, singleton(newTrack_1)), bind$0040_14.Master, bind$0040_14.VideoMaster)), newTrack_1.Id, undefined, model_6.UndoStack, model_6.RedoStack, model_6.LastUndoKey, model_6.LastUndoMs, model_6.IsPlaying, model_6.Direction, model_6.PlayheadStep, model_6.ActiveBrush, model_6.BrushVelocity, model_6.EucBeats, model_6.EucSteps, model_6.EucRotation, model_6.ShowPhaseOverlay, model_6.ShowMixer, false, model_6.ActiveMobileTab, model_6.IsRecording, model_6.IsRecordingVideo, model_6.RecordSource, model_6.RecordError, model_6.LastWavAvailable, model_6.ClipCounter, model_6.NativeHost, model_6.PluginCatalog, model_6.IsScanningPlugins, model_6.NewIgnoreDraft, model_6.LastOscMessage, model_6.AvailableUpdate, model_6.LatestRelease, model_6.IsCheckingUpdate, model_6.IsUpdating, model_6.UpdateStatusMsg, model_6.AudioInputs, model_6.AudioOutputs, model_6.MidiOutputs, model_6.MasterLevel, model_6.TrackLevels, model_6.ScopeSamples, model_6.TriggerFlashes, model_6.Modal, model_6.Toast, model_6.NextIdCounter + 1)), Cmd_none()];
        }
        case 17: {
            const model_7 = pushUndo("add-video", 0, model);
            const newTrack_2 = createNewVideoTrack(model_7.NextIdCounter, orElseWith(model_7.SelectedGroupId, () => map_1((g_3) => g_3.Id, tryFind((g_2) => (g_2.Id === "group-visual-stage"), model_7.Project.Groups))));
            return [syncAndStore(new Model((bind$0040_15 = model_7.Project, new ProjectDocument(bind$0040_15.SchemaVersion, bind$0040_15.Meta, bind$0040_15.Audio, bind$0040_15.Transport, bind$0040_15.Groups, append(model_7.Project.Tracks, singleton(newTrack_2)), bind$0040_15.Master, bind$0040_15.VideoMaster)), newTrack_2.Id, undefined, model_7.UndoStack, model_7.RedoStack, model_7.LastUndoKey, model_7.LastUndoMs, model_7.IsPlaying, model_7.Direction, model_7.PlayheadStep, model_7.ActiveBrush, model_7.BrushVelocity, model_7.EucBeats, model_7.EucSteps, model_7.EucRotation, model_7.ShowPhaseOverlay, model_7.ShowMixer, false, model_7.ActiveMobileTab, model_7.IsRecording, model_7.IsRecordingVideo, model_7.RecordSource, model_7.RecordError, model_7.LastWavAvailable, model_7.ClipCounter, model_7.NativeHost, model_7.PluginCatalog, model_7.IsScanningPlugins, model_7.NewIgnoreDraft, model_7.LastOscMessage, model_7.AvailableUpdate, model_7.LatestRelease, model_7.IsCheckingUpdate, model_7.IsUpdating, model_7.UpdateStatusMsg, model_7.AudioInputs, model_7.AudioOutputs, model_7.MidiOutputs, model_7.MasterLevel, model_7.TrackLevels, model_7.ScopeSamples, model_7.TriggerFlashes, model_7.Modal, "Added GPU Video Synth track: " + newTrack_2.Name, model_7.NextIdCounter + 1)), Cmd_none()];
        }
        case 21: {
            const model_8 = pushUndo("add-group", 0, model);
            const grp = createNewGroup(model_8.NextIdCounter);
            return [syncAndStore(new Model((bind$0040_16 = model_8.Project, new ProjectDocument(bind$0040_16.SchemaVersion, bind$0040_16.Meta, bind$0040_16.Audio, bind$0040_16.Transport, append(model_8.Project.Groups, singleton(grp)), bind$0040_16.Tracks, bind$0040_16.Master, bind$0040_16.VideoMaster)), model_8.SelectedTrackId, grp.Id, model_8.UndoStack, model_8.RedoStack, model_8.LastUndoKey, model_8.LastUndoMs, model_8.IsPlaying, model_8.Direction, model_8.PlayheadStep, model_8.ActiveBrush, model_8.BrushVelocity, model_8.EucBeats, model_8.EucSteps, model_8.EucRotation, model_8.ShowPhaseOverlay, model_8.ShowMixer, false, model_8.ActiveMobileTab, model_8.IsRecording, model_8.IsRecordingVideo, model_8.RecordSource, model_8.RecordError, model_8.LastWavAvailable, model_8.ClipCounter, model_8.NativeHost, model_8.PluginCatalog, model_8.IsScanningPlugins, model_8.NewIgnoreDraft, model_8.LastOscMessage, model_8.AvailableUpdate, model_8.LatestRelease, model_8.IsCheckingUpdate, model_8.IsUpdating, model_8.UpdateStatusMsg, model_8.AudioInputs, model_8.AudioOutputs, model_8.MidiOutputs, model_8.MasterLevel, model_8.TrackLevels, model_8.ScopeSamples, model_8.TriggerFlashes, model_8.Modal, "Created Group Bus: " + grp.Name, model_8.NextIdCounter + 1)), Cmd_none()];
        }
        case 22:
            return [new Model(model.Project, model.SelectedTrackId, msg.fields[0], model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, false, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 23: {
            const gid_3 = msg.fields[0];
            const model_9 = pushUndo("del-group", 0, model);
            return [syncAndStore(new Model((bind$0040_17 = model_9.Project, new ProjectDocument(bind$0040_17.SchemaVersion, bind$0040_17.Meta, bind$0040_17.Audio, bind$0040_17.Transport, filter((g_4) => (g_4.Id !== gid_3), model_9.Project.Groups), map((t_6) => {
                if (equals(t_6.GroupId, gid_3)) {
                    return new Track(t_6.Id, t_6.Name, t_6.Color, undefined, t_6.Mixer, t_6.Kind, t_6.FxChain);
                }
                else {
                    return t_6;
                }
            }, model_9.Project.Tracks), bind$0040_17.Master, bind$0040_17.VideoMaster)), model_9.SelectedTrackId, equals(model_9.SelectedGroupId, gid_3) ? undefined : model_9.SelectedGroupId, model_9.UndoStack, model_9.RedoStack, model_9.LastUndoKey, model_9.LastUndoMs, model_9.IsPlaying, model_9.Direction, model_9.PlayheadStep, model_9.ActiveBrush, model_9.BrushVelocity, model_9.EucBeats, model_9.EucSteps, model_9.EucRotation, model_9.ShowPhaseOverlay, model_9.ShowMixer, model_9.InspectorTargetMaster, model_9.ActiveMobileTab, model_9.IsRecording, model_9.IsRecordingVideo, model_9.RecordSource, model_9.RecordError, model_9.LastWavAvailable, model_9.ClipCounter, model_9.NativeHost, model_9.PluginCatalog, model_9.IsScanningPlugins, model_9.NewIgnoreDraft, model_9.LastOscMessage, model_9.AvailableUpdate, model_9.LatestRelease, model_9.IsCheckingUpdate, model_9.IsUpdating, model_9.UpdateStatusMsg, model_9.AudioInputs, model_9.AudioOutputs, model_9.MidiOutputs, model_9.MasterLevel, model_9.TrackLevels, model_9.ScopeSamples, model_9.TriggerFlashes, model_9.Modal, "Ungrouped bus folder (subtracks preserved)", model_9.NextIdCounter)), Cmd_none()];
        }
        case 24: {
            const m_19 = new Model(updateGroup(msg.fields[0], (g_5) => (new TrackGroup(g_5.Id, g_5.Name, g_5.Color, !g_5.Collapsed, g_5.VolumeDb, g_5.Mute, g_5.Solo, g_5.FxChain, g_5.AutoCrossfadeVideo, g_5.CrossfadeBars, g_5.CrossfadeDurationSec)), model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_19;
            return [m_19, Cmd_none()];
        }
        case 25: {
            const gid_5 = msg.fields[0];
            const model_10 = pushUndo("grp-mute-" + gid_5, 0, model);
            return [syncAndStore(new Model(updateGroup(gid_5, (g_6) => (new TrackGroup(g_6.Id, g_6.Name, g_6.Color, g_6.Collapsed, g_6.VolumeDb, !g_6.Mute, g_6.Solo, g_6.FxChain, g_6.AutoCrossfadeVideo, g_6.CrossfadeBars, g_6.CrossfadeDurationSec)), model_10.Project), model_10.SelectedTrackId, model_10.SelectedGroupId, model_10.UndoStack, model_10.RedoStack, model_10.LastUndoKey, model_10.LastUndoMs, model_10.IsPlaying, model_10.Direction, model_10.PlayheadStep, model_10.ActiveBrush, model_10.BrushVelocity, model_10.EucBeats, model_10.EucSteps, model_10.EucRotation, model_10.ShowPhaseOverlay, model_10.ShowMixer, model_10.InspectorTargetMaster, model_10.ActiveMobileTab, model_10.IsRecording, model_10.IsRecordingVideo, model_10.RecordSource, model_10.RecordError, model_10.LastWavAvailable, model_10.ClipCounter, model_10.NativeHost, model_10.PluginCatalog, model_10.IsScanningPlugins, model_10.NewIgnoreDraft, model_10.LastOscMessage, model_10.AvailableUpdate, model_10.LatestRelease, model_10.IsCheckingUpdate, model_10.IsUpdating, model_10.UpdateStatusMsg, model_10.AudioInputs, model_10.AudioOutputs, model_10.MidiOutputs, model_10.MasterLevel, model_10.TrackLevels, model_10.ScopeSamples, model_10.TriggerFlashes, model_10.Modal, model_10.Toast, model_10.NextIdCounter)), Cmd_none()];
        }
        case 26: {
            const gid_6 = msg.fields[0];
            const model_11 = pushUndo("grp-solo-" + gid_6, 0, model);
            return [syncAndStore(new Model(updateGroup(gid_6, (g_7) => (new TrackGroup(g_7.Id, g_7.Name, g_7.Color, g_7.Collapsed, g_7.VolumeDb, g_7.Mute, !g_7.Solo, g_7.FxChain, g_7.AutoCrossfadeVideo, g_7.CrossfadeBars, g_7.CrossfadeDurationSec)), model_11.Project), model_11.SelectedTrackId, model_11.SelectedGroupId, model_11.UndoStack, model_11.RedoStack, model_11.LastUndoKey, model_11.LastUndoMs, model_11.IsPlaying, model_11.Direction, model_11.PlayheadStep, model_11.ActiveBrush, model_11.BrushVelocity, model_11.EucBeats, model_11.EucSteps, model_11.EucRotation, model_11.ShowPhaseOverlay, model_11.ShowMixer, model_11.InspectorTargetMaster, model_11.ActiveMobileTab, model_11.IsRecording, model_11.IsRecordingVideo, model_11.RecordSource, model_11.RecordError, model_11.LastWavAvailable, model_11.ClipCounter, model_11.NativeHost, model_11.PluginCatalog, model_11.IsScanningPlugins, model_11.NewIgnoreDraft, model_11.LastOscMessage, model_11.AvailableUpdate, model_11.LatestRelease, model_11.IsCheckingUpdate, model_11.IsUpdating, model_11.UpdateStatusMsg, model_11.AudioInputs, model_11.AudioOutputs, model_11.MidiOutputs, model_11.MasterLevel, model_11.TrackLevels, model_11.ScopeSamples, model_11.TriggerFlashes, model_11.Modal, model_11.Toast, model_11.NextIdCounter)), Cmd_none()];
        }
        case 27: {
            const gid_7 = msg.fields[0];
            const model_12 = pushUndo("grp-vol-" + gid_7, 450, model);
            return [syncAndStore(new Model(updateGroup(gid_7, (g_8) => (new TrackGroup(g_8.Id, g_8.Name, g_8.Color, g_8.Collapsed, max(-60, min(12, msg.fields[1])), g_8.Mute, g_8.Solo, g_8.FxChain, g_8.AutoCrossfadeVideo, g_8.CrossfadeBars, g_8.CrossfadeDurationSec)), model_12.Project), model_12.SelectedTrackId, model_12.SelectedGroupId, model_12.UndoStack, model_12.RedoStack, model_12.LastUndoKey, model_12.LastUndoMs, model_12.IsPlaying, model_12.Direction, model_12.PlayheadStep, model_12.ActiveBrush, model_12.BrushVelocity, model_12.EucBeats, model_12.EucSteps, model_12.EucRotation, model_12.ShowPhaseOverlay, model_12.ShowMixer, model_12.InspectorTargetMaster, model_12.ActiveMobileTab, model_12.IsRecording, model_12.IsRecordingVideo, model_12.RecordSource, model_12.RecordError, model_12.LastWavAvailable, model_12.ClipCounter, model_12.NativeHost, model_12.PluginCatalog, model_12.IsScanningPlugins, model_12.NewIgnoreDraft, model_12.LastOscMessage, model_12.AvailableUpdate, model_12.LatestRelease, model_12.IsCheckingUpdate, model_12.IsUpdating, model_12.UpdateStatusMsg, model_12.AudioInputs, model_12.AudioOutputs, model_12.MidiOutputs, model_12.MasterLevel, model_12.TrackLevels, model_12.ScopeSamples, model_12.TriggerFlashes, model_12.Modal, model_12.Toast, model_12.NextIdCounter)), Cmd_none()];
        }
        case 28: {
            const gid_8 = msg.fields[0];
            const enabled = msg.fields[1];
            const model_13 = pushUndo("grp-xf-" + gid_8, 0, model);
            const doc_9 = updateGroup(gid_8, (g_9) => (new TrackGroup(g_9.Id, g_9.Name, g_9.Color, g_9.Collapsed, g_9.VolumeDb, g_9.Mute, g_9.Solo, g_9.FxChain, enabled, g_9.CrossfadeBars, g_9.CrossfadeDurationSec)), model_13.Project);
            const m_20 = new Model(enabled ? (new ProjectDocument(doc_9.SchemaVersion, doc_9.Meta, doc_9.Audio, doc_9.Transport, doc_9.Groups, doc_9.Tracks, doc_9.Master, (bind$0040_18 = doc_9.VideoMaster, new VideoMasterConfig(false, bind$0040_18.Crossfader, orElse(map_1((t_8) => t_8.Id, tryFind((t_7) => {
                if (equals(t_7.GroupId, gid_8)) {
                    if (t_7.Kind.tag === 2) {
                        return true;
                    }
                    else {
                        return false;
                    }
                }
                else {
                    return false;
                }
            }, doc_9.Tracks)), doc_9.VideoMaster.ActiveSceneTrackId), bind$0040_18.AutoCycleEnabled, bind$0040_18.AutoCycleBars, bind$0040_18.TransitionSec, bind$0040_18.MasterBloom, bind$0040_18.MasterScanlines)))) : doc_9, model_13.SelectedTrackId, model_13.SelectedGroupId, model_13.UndoStack, model_13.RedoStack, model_13.LastUndoKey, model_13.LastUndoMs, model_13.IsPlaying, model_13.Direction, model_13.PlayheadStep, model_13.ActiveBrush, model_13.BrushVelocity, model_13.EucBeats, model_13.EucSteps, model_13.EucRotation, model_13.ShowPhaseOverlay, model_13.ShowMixer, model_13.InspectorTargetMaster, model_13.ActiveMobileTab, model_13.IsRecording, model_13.IsRecordingVideo, model_13.RecordSource, model_13.RecordError, model_13.LastWavAvailable, model_13.ClipCounter, model_13.NativeHost, model_13.PluginCatalog, model_13.IsScanningPlugins, model_13.NewIgnoreDraft, model_13.LastOscMessage, model_13.AvailableUpdate, model_13.LatestRelease, model_13.IsCheckingUpdate, model_13.IsUpdating, model_13.UpdateStatusMsg, model_13.AudioInputs, model_13.AudioOutputs, model_13.MidiOutputs, model_13.MasterLevel, model_13.TrackLevels, model_13.ScopeSamples, model_13.TriggerFlashes, model_13.Modal, enabled ? "Group Auto-Crossfade Video ON (bar-synced OBS transitions)" : "Group Auto-Crossfade Video OFF", model_13.NextIdCounter);
            latestModelRef = m_20;
            return [m_20, Cmd_none()];
        }
        case 29: {
            const gid_9 = msg.fields[0];
            const model_14 = pushUndo("grp-bars-" + gid_9, 0, model);
            const m_21 = new Model(updateGroup(gid_9, (g_10) => (new TrackGroup(g_10.Id, g_10.Name, g_10.Color, g_10.Collapsed, g_10.VolumeDb, g_10.Mute, g_10.Solo, g_10.FxChain, g_10.AutoCrossfadeVideo, max(1, min(32, msg.fields[1])), g_10.CrossfadeDurationSec)), model_14.Project), model_14.SelectedTrackId, model_14.SelectedGroupId, model_14.UndoStack, model_14.RedoStack, model_14.LastUndoKey, model_14.LastUndoMs, model_14.IsPlaying, model_14.Direction, model_14.PlayheadStep, model_14.ActiveBrush, model_14.BrushVelocity, model_14.EucBeats, model_14.EucSteps, model_14.EucRotation, model_14.ShowPhaseOverlay, model_14.ShowMixer, model_14.InspectorTargetMaster, model_14.ActiveMobileTab, model_14.IsRecording, model_14.IsRecordingVideo, model_14.RecordSource, model_14.RecordError, model_14.LastWavAvailable, model_14.ClipCounter, model_14.NativeHost, model_14.PluginCatalog, model_14.IsScanningPlugins, model_14.NewIgnoreDraft, model_14.LastOscMessage, model_14.AvailableUpdate, model_14.LatestRelease, model_14.IsCheckingUpdate, model_14.IsUpdating, model_14.UpdateStatusMsg, model_14.AudioInputs, model_14.AudioOutputs, model_14.MidiOutputs, model_14.MasterLevel, model_14.TrackLevels, model_14.ScopeSamples, model_14.TriggerFlashes, model_14.Modal, model_14.Toast, model_14.NextIdCounter);
            latestModelRef = m_21;
            return [m_21, Cmd_none()];
        }
        case 30: {
            const gid_10 = msg.fields[0];
            const model_15 = pushUndo("grp-dur-" + gid_10, 450, model);
            const clamped_2 = max(0.15, min(8, msg.fields[1]));
            const doc_11 = updateGroup(gid_10, (g_11) => (new TrackGroup(g_11.Id, g_11.Name, g_11.Color, g_11.Collapsed, g_11.VolumeDb, g_11.Mute, g_11.Solo, g_11.FxChain, g_11.AutoCrossfadeVideo, g_11.CrossfadeBars, clamped_2)), model_15.Project);
            const m_22 = new Model(new ProjectDocument(doc_11.SchemaVersion, doc_11.Meta, doc_11.Audio, doc_11.Transport, doc_11.Groups, doc_11.Tracks, doc_11.Master, (bind$0040_19 = doc_11.VideoMaster, new VideoMasterConfig(bind$0040_19.CompositeAll, bind$0040_19.Crossfader, bind$0040_19.ActiveSceneTrackId, bind$0040_19.AutoCycleEnabled, bind$0040_19.AutoCycleBars, clamped_2, bind$0040_19.MasterBloom, bind$0040_19.MasterScanlines))), model_15.SelectedTrackId, model_15.SelectedGroupId, model_15.UndoStack, model_15.RedoStack, model_15.LastUndoKey, model_15.LastUndoMs, model_15.IsPlaying, model_15.Direction, model_15.PlayheadStep, model_15.ActiveBrush, model_15.BrushVelocity, model_15.EucBeats, model_15.EucSteps, model_15.EucRotation, model_15.ShowPhaseOverlay, model_15.ShowMixer, model_15.InspectorTargetMaster, model_15.ActiveMobileTab, model_15.IsRecording, model_15.IsRecordingVideo, model_15.RecordSource, model_15.RecordError, model_15.LastWavAvailable, model_15.ClipCounter, model_15.NativeHost, model_15.PluginCatalog, model_15.IsScanningPlugins, model_15.NewIgnoreDraft, model_15.LastOscMessage, model_15.AvailableUpdate, model_15.LatestRelease, model_15.IsCheckingUpdate, model_15.IsUpdating, model_15.UpdateStatusMsg, model_15.AudioInputs, model_15.AudioOutputs, model_15.MidiOutputs, model_15.MasterLevel, model_15.TrackLevels, model_15.ScopeSamples, model_15.TriggerFlashes, model_15.Modal, model_15.Toast, model_15.NextIdCounter);
            latestModelRef = m_22;
            return [m_22, Cmd_none()];
        }
        case 31: {
            const m_23 = new Model(updateGroup(msg.fields[0], (g_12) => (new TrackGroup(g_12.Id, msg.fields[1], g_12.Color, g_12.Collapsed, g_12.VolumeDb, g_12.Mute, g_12.Solo, g_12.FxChain, g_12.AutoCrossfadeVideo, g_12.CrossfadeBars, g_12.CrossfadeDurationSec)), model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_23;
            return [m_23, Cmd_none()];
        }
        case 32: {
            const tid_1 = msg.fields[0];
            const model_16 = pushUndo("assign-grp-" + tid_1, 0, model);
            return [syncAndStore(new Model(updateTrack(tid_1, (t_9) => (new Track(t_9.Id, t_9.Name, t_9.Color, msg.fields[1], t_9.Mixer, t_9.Kind, t_9.FxChain)), model_16.Project), model_16.SelectedTrackId, model_16.SelectedGroupId, model_16.UndoStack, model_16.RedoStack, model_16.LastUndoKey, model_16.LastUndoMs, model_16.IsPlaying, model_16.Direction, model_16.PlayheadStep, model_16.ActiveBrush, model_16.BrushVelocity, model_16.EucBeats, model_16.EucSteps, model_16.EucRotation, model_16.ShowPhaseOverlay, model_16.ShowMixer, model_16.InspectorTargetMaster, model_16.ActiveMobileTab, model_16.IsRecording, model_16.IsRecordingVideo, model_16.RecordSource, model_16.RecordError, model_16.LastWavAvailable, model_16.ClipCounter, model_16.NativeHost, model_16.PluginCatalog, model_16.IsScanningPlugins, model_16.NewIgnoreDraft, model_16.LastOscMessage, model_16.AvailableUpdate, model_16.LatestRelease, model_16.IsCheckingUpdate, model_16.IsUpdating, model_16.UpdateStatusMsg, model_16.AudioInputs, model_16.AudioOutputs, model_16.MidiOutputs, model_16.MasterLevel, model_16.TrackLevels, model_16.ScopeSamples, model_16.TriggerFlashes, model_16.Modal, model_16.Toast, model_16.NextIdCounter)), Cmd_none()];
        }
        case 33: {
            const tid_2 = msg.fields[0];
            const model_17 = pushUndo("vid-cfg-" + tid_2, 450, model);
            const m_24 = new Model(updateVideo(tid_2, msg.fields[1], model_17.Project), model_17.SelectedTrackId, model_17.SelectedGroupId, model_17.UndoStack, model_17.RedoStack, model_17.LastUndoKey, model_17.LastUndoMs, model_17.IsPlaying, model_17.Direction, model_17.PlayheadStep, model_17.ActiveBrush, model_17.BrushVelocity, model_17.EucBeats, model_17.EucSteps, model_17.EucRotation, model_17.ShowPhaseOverlay, model_17.ShowMixer, model_17.InspectorTargetMaster, model_17.ActiveMobileTab, model_17.IsRecording, model_17.IsRecordingVideo, model_17.RecordSource, model_17.RecordError, model_17.LastWavAvailable, model_17.ClipCounter, model_17.NativeHost, model_17.PluginCatalog, model_17.IsScanningPlugins, model_17.NewIgnoreDraft, model_17.LastOscMessage, model_17.AvailableUpdate, model_17.LatestRelease, model_17.IsCheckingUpdate, model_17.IsUpdating, model_17.UpdateStatusMsg, model_17.AudioInputs, model_17.AudioOutputs, model_17.MidiOutputs, model_17.MasterLevel, model_17.TrackLevels, model_17.ScopeSamples, model_17.TriggerFlashes, model_17.Modal, model_17.Toast, model_17.NextIdCounter);
            latestModelRef = m_24;
            return [m_24, Cmd_none()];
        }
        case 34: {
            const model_18 = pushUndo("vid-master", 450, model);
            const m_25 = new Model((bind$0040_20 = model_18.Project, new ProjectDocument(bind$0040_20.SchemaVersion, bind$0040_20.Meta, bind$0040_20.Audio, bind$0040_20.Transport, bind$0040_20.Groups, bind$0040_20.Tracks, bind$0040_20.Master, msg.fields[0](model_18.Project.VideoMaster))), model_18.SelectedTrackId, model_18.SelectedGroupId, model_18.UndoStack, model_18.RedoStack, model_18.LastUndoKey, model_18.LastUndoMs, model_18.IsPlaying, model_18.Direction, model_18.PlayheadStep, model_18.ActiveBrush, model_18.BrushVelocity, model_18.EucBeats, model_18.EucSteps, model_18.EucRotation, model_18.ShowPhaseOverlay, model_18.ShowMixer, model_18.InspectorTargetMaster, model_18.ActiveMobileTab, model_18.IsRecording, model_18.IsRecordingVideo, model_18.RecordSource, model_18.RecordError, model_18.LastWavAvailable, model_18.ClipCounter, model_18.NativeHost, model_18.PluginCatalog, model_18.IsScanningPlugins, model_18.NewIgnoreDraft, model_18.LastOscMessage, model_18.AvailableUpdate, model_18.LatestRelease, model_18.IsCheckingUpdate, model_18.IsUpdating, model_18.UpdateStatusMsg, model_18.AudioInputs, model_18.AudioOutputs, model_18.MidiOutputs, model_18.MasterLevel, model_18.TrackLevels, model_18.ScopeSamples, model_18.TriggerFlashes, model_18.Modal, model_18.Toast, model_18.NextIdCounter);
            latestModelRef = m_25;
            return [m_25, Cmd_none()];
        }
        case 35: {
            const tid_3 = msg.fields[0];
            const model_19 = pushUndo("vid-scene", 0, model);
            const m_26 = new Model((bind$0040_22 = model_19.Project, new ProjectDocument(bind$0040_22.SchemaVersion, bind$0040_22.Meta, bind$0040_22.Audio, bind$0040_22.Transport, bind$0040_22.Groups, bind$0040_22.Tracks, bind$0040_22.Master, (bind$0040_21 = model_19.Project.VideoMaster, new VideoMasterConfig(false, bind$0040_21.Crossfader, tid_3, bind$0040_21.AutoCycleEnabled, bind$0040_21.AutoCycleBars, bind$0040_21.TransitionSec, bind$0040_21.MasterBloom, bind$0040_21.MasterScanlines)))), model_19.SelectedTrackId, model_19.SelectedGroupId, model_19.UndoStack, model_19.RedoStack, model_19.LastUndoKey, model_19.LastUndoMs, model_19.IsPlaying, model_19.Direction, model_19.PlayheadStep, model_19.ActiveBrush, model_19.BrushVelocity, model_19.EucBeats, model_19.EucSteps, model_19.EucRotation, model_19.ShowPhaseOverlay, model_19.ShowMixer, model_19.InspectorTargetMaster, model_19.ActiveMobileTab, model_19.IsRecording, model_19.IsRecordingVideo, model_19.RecordSource, model_19.RecordError, model_19.LastWavAvailable, model_19.ClipCounter, model_19.NativeHost, model_19.PluginCatalog, model_19.IsScanningPlugins, model_19.NewIgnoreDraft, model_19.LastOscMessage, model_19.AvailableUpdate, model_19.LatestRelease, model_19.IsCheckingUpdate, model_19.IsUpdating, model_19.UpdateStatusMsg, model_19.AudioInputs, model_19.AudioOutputs, model_19.MidiOutputs, model_19.MasterLevel, model_19.TrackLevels, model_19.ScopeSamples, model_19.TriggerFlashes, model_19.Modal, "Scene Crossfade → " + defaultArg(map_1((t_11) => t_11.Name, tryFind((t_10) => (t_10.Id === tid_3), model_19.Project.Tracks)), tid_3), model_19.NextIdCounter);
            latestModelRef = m_26;
            return [m_26, Cmd_none()];
        }
        case 36:
            if (model.IsRecordingVideo) {
                stopVideoRecording();
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, false, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Saved GPU Video Synth capture", model.NextIdCounter), Cmd_none()];
            }
            else {
                const patternInput_2 = startVideoRecording();
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, patternInput_2[0], model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, patternInput_2[1], model.NextIdCounter), Cmd_none()];
            }
        case 18: {
            const matchValue_5 = tryFind((t_12) => (t_12.Id === msg.fields[0]), model.Project.Tracks);
            if (matchValue_5 != null) {
                const src = matchValue_5;
                const model_20 = pushUndo("dup-track", 0, model);
                const copy = new Track(toText(printf("%s-copy-%d"))(src.Id)(model_20.NextIdCounter), src.Name + " II", src.Color, src.GroupId, src.Mixer, src.Kind, src.FxChain);
                return [syncAndStore(new Model((bind$0040_23 = model_20.Project, new ProjectDocument(bind$0040_23.SchemaVersion, bind$0040_23.Meta, bind$0040_23.Audio, bind$0040_23.Transport, bind$0040_23.Groups, append(model_20.Project.Tracks, singleton(copy)), bind$0040_23.Master, bind$0040_23.VideoMaster)), copy.Id, undefined, model_20.UndoStack, model_20.RedoStack, model_20.LastUndoKey, model_20.LastUndoMs, model_20.IsPlaying, model_20.Direction, model_20.PlayheadStep, model_20.ActiveBrush, model_20.BrushVelocity, model_20.EucBeats, model_20.EucSteps, model_20.EucRotation, model_20.ShowPhaseOverlay, model_20.ShowMixer, model_20.InspectorTargetMaster, model_20.ActiveMobileTab, model_20.IsRecording, model_20.IsRecordingVideo, model_20.RecordSource, model_20.RecordError, model_20.LastWavAvailable, model_20.ClipCounter, model_20.NativeHost, model_20.PluginCatalog, model_20.IsScanningPlugins, model_20.NewIgnoreDraft, model_20.LastOscMessage, model_20.AvailableUpdate, model_20.LatestRelease, model_20.IsCheckingUpdate, model_20.IsUpdating, model_20.UpdateStatusMsg, model_20.AudioInputs, model_20.AudioOutputs, model_20.MidiOutputs, model_20.MasterLevel, model_20.TrackLevels, model_20.ScopeSamples, model_20.TriggerFlashes, model_20.Modal, model_20.Toast, model_20.NextIdCounter + 1)), Cmd_none()];
            }
            else {
                return [model, Cmd_none()];
            }
        }
        case 19: {
            const tid_5 = msg.fields[0];
            if (length(model.Project.Tracks) <= 1) {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "At least one track is required.", model.NextIdCounter), Cmd_none()];
            }
            else {
                const model_21 = pushUndo("del-track", 0, model);
                const remaining = filter((t_13) => (t_13.Id !== tid_5), model_21.Project.Tracks);
                return [syncAndStore(new Model((bind$0040_24 = model_21.Project, new ProjectDocument(bind$0040_24.SchemaVersion, bind$0040_24.Meta, bind$0040_24.Audio, bind$0040_24.Transport, bind$0040_24.Groups, remaining, bind$0040_24.Master, bind$0040_24.VideoMaster)), (model_21.SelectedTrackId === tid_5) ? head(remaining).Id : model_21.SelectedTrackId, model_21.SelectedGroupId, model_21.UndoStack, model_21.RedoStack, model_21.LastUndoKey, model_21.LastUndoMs, model_21.IsPlaying, model_21.Direction, model_21.PlayheadStep, model_21.ActiveBrush, model_21.BrushVelocity, model_21.EucBeats, model_21.EucSteps, model_21.EucRotation, model_21.ShowPhaseOverlay, model_21.ShowMixer, model_21.InspectorTargetMaster, model_21.ActiveMobileTab, model_21.IsRecording, model_21.IsRecordingVideo, model_21.RecordSource, model_21.RecordError, model_21.LastWavAvailable, model_21.ClipCounter, model_21.NativeHost, model_21.PluginCatalog, model_21.IsScanningPlugins, model_21.NewIgnoreDraft, model_21.LastOscMessage, model_21.AvailableUpdate, model_21.LatestRelease, model_21.IsCheckingUpdate, model_21.IsUpdating, model_21.UpdateStatusMsg, model_21.AudioInputs, model_21.AudioOutputs, model_21.MidiOutputs, model_21.MasterLevel, model_21.TrackLevels, model_21.ScopeSamples, model_21.TriggerFlashes, model_21.Modal, model_21.Toast, model_21.NextIdCounter)), Cmd_none()];
            }
        }
        case 20:
            return [new Model(updateTrack(msg.fields[0], (t_14) => (new Track(t_14.Id, msg.fields[1], t_14.Color, t_14.GroupId, t_14.Mixer, t_14.Kind, t_14.FxChain)), model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 37: {
            const y_1 = msg.fields[2] | 0;
            const x_1 = msg.fields[1] | 0;
            const tid_7 = msg.fields[0];
            const isToggle = msg.fields[3];
            const model_22 = pushUndo("paint-" + tid_7, isToggle ? 0 : 400, model);
            ensureContext(model_22.Project.Audio.SampleRate);
            syncMixer(model_22.Project);
            let auditionEvent = undefined;
            const doc_19 = updateTrack(tid_7, (t_15) => {
                const matchValue_6 = t_15.Kind;
                switch (matchValue_6.tag) {
                    case 0: {
                        const pca_2 = matchValue_6.fields[0];
                        const inst_2 = matchValue_6.fields[1];
                        let nextGrid;
                        const matchValue_7 = model_22.ActiveBrush;
                        let matchResult, v_2, v_3, other;
                        switch (matchValue_7.tag) {
                            case 0: {
                                if (isToggle) {
                                    matchResult = 0;
                                    v_2 = matchValue_7.fields[0];
                                }
                                else {
                                    matchResult = 1;
                                    v_3 = matchValue_7.fields[0];
                                }
                                break;
                            }
                            case 1: {
                                if (isToggle) {
                                    matchResult = 2;
                                }
                                else {
                                    matchResult = 3;
                                    other = matchValue_7;
                                }
                                break;
                            }
                            default: {
                                matchResult = 3;
                                other = matchValue_7;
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
                                auditionEvent = [inst_2, y_1, pca_2.BaseOctave, model_22.BrushVelocity];
                                nextGrid = stampPattern(other, x_1, y_1, pca_2.Grid);
                            }
                        }
                        return new Track(t_15.Id, t_15.Name, t_15.Color, t_15.GroupId, t_15.Mixer, new TrackKind(0, [new PcaTrackConfig(pca_2.Rule, pca_2.TriggerMode, pca_2.BaseOctave, pca_2.StepDivision, pca_2.EvolveEvery, nextGrid, (pca_2.Grid.Generation === 0) ? nextGrid : pca_2.SeedGrid), inst_2]), t_15.FxChain);
                    }
                    default:
                        return t_15;
                }
            }, model_22.Project);
            if (auditionEvent == null) {
            }
            else {
                const vel = auditionEvent[3] | 0;
                const row = auditionEvent[1] | 0;
                const oct = auditionEvent[2] | 0;
                const inst_3 = auditionEvent[0];
                const midi_1 = rowToMidiNote(doc_19.Transport.RootNote, doc_19.Transport.Scale, oct, defaultArg(bind((t_17) => {
                    const matchValue_10 = t_17.Kind;
                    if (matchValue_10.tag === 0) {
                        return matchValue_10.fields[0].Grid.Height;
                    }
                    else {
                        return undefined;
                    }
                }, tryFind((t_16) => (t_16.Id === tid_7), doc_19.Tracks)), 12), row) | 0;
                triggerNote(tid_7, inst_3, midiToFreq(doc_19.Audio.TuningHz, midi_1), midi_1, velocityToGain(vel), 0, row);
            }
            const m_29 = new Model(doc_19, model_22.SelectedTrackId, model_22.SelectedGroupId, model_22.UndoStack, model_22.RedoStack, model_22.LastUndoKey, model_22.LastUndoMs, model_22.IsPlaying, model_22.Direction, model_22.PlayheadStep, model_22.ActiveBrush, model_22.BrushVelocity, model_22.EucBeats, model_22.EucSteps, model_22.EucRotation, model_22.ShowPhaseOverlay, model_22.ShowMixer, model_22.InspectorTargetMaster, model_22.ActiveMobileTab, model_22.IsRecording, model_22.IsRecordingVideo, model_22.RecordSource, model_22.RecordError, model_22.LastWavAvailable, model_22.ClipCounter, model_22.NativeHost, model_22.PluginCatalog, model_22.IsScanningPlugins, model_22.NewIgnoreDraft, model_22.LastOscMessage, model_22.AvailableUpdate, model_22.LatestRelease, model_22.IsCheckingUpdate, model_22.IsUpdating, model_22.UpdateStatusMsg, model_22.AudioInputs, model_22.AudioOutputs, model_22.MidiOutputs, model_22.MasterLevel, model_22.TrackLevels, model_22.ScopeSamples, model_22.TriggerFlashes, model_22.Modal, model_22.Toast, model_22.NextIdCounter);
            latestModelRef = m_29;
            return [m_29, Cmd_none()];
        }
        case 38: {
            const tid_8 = msg.fields[0];
            const model_23 = pushUndo("erase-" + tid_8, 400, model);
            const m_30 = new Model(updatePca(tid_8, (pca_3) => {
                const g_13 = setCell(pca_3.Grid, msg.fields[1], msg.fields[2], new CellState(0, []));
                return new PcaTrackConfig(pca_3.Rule, pca_3.TriggerMode, pca_3.BaseOctave, pca_3.StepDivision, pca_3.EvolveEvery, g_13, (g_13.Generation === 0) ? g_13 : pca_3.SeedGrid);
            }, model_23.Project), model_23.SelectedTrackId, model_23.SelectedGroupId, model_23.UndoStack, model_23.RedoStack, model_23.LastUndoKey, model_23.LastUndoMs, model_23.IsPlaying, model_23.Direction, model_23.PlayheadStep, model_23.ActiveBrush, model_23.BrushVelocity, model_23.EucBeats, model_23.EucSteps, model_23.EucRotation, model_23.ShowPhaseOverlay, model_23.ShowMixer, model_23.InspectorTargetMaster, model_23.ActiveMobileTab, model_23.IsRecording, model_23.IsRecordingVideo, model_23.RecordSource, model_23.RecordError, model_23.LastWavAvailable, model_23.ClipCounter, model_23.NativeHost, model_23.PluginCatalog, model_23.IsScanningPlugins, model_23.NewIgnoreDraft, model_23.LastOscMessage, model_23.AvailableUpdate, model_23.LatestRelease, model_23.IsCheckingUpdate, model_23.IsUpdating, model_23.UpdateStatusMsg, model_23.AudioInputs, model_23.AudioOutputs, model_23.MidiOutputs, model_23.MasterLevel, model_23.TrackLevels, model_23.ScopeSamples, model_23.TriggerFlashes, model_23.Modal, model_23.Toast, model_23.NextIdCounter);
            latestModelRef = m_30;
            return [m_30, Cmd_none()];
        }
        case 39: {
            const row_1 = msg.fields[1] | 0;
            ensureContext(model.Project.Audio.SampleRate);
            syncMixer(model.Project);
            iterate_1((t_19) => {
                const matchValue_11 = t_19.Kind;
                if (matchValue_11.tag === 0) {
                    const pca_4 = matchValue_11.fields[0];
                    const midi_2 = rowToMidiNote(model.Project.Transport.RootNote, model.Project.Transport.Scale, pca_4.BaseOctave, pca_4.Grid.Height, row_1) | 0;
                    triggerNote(t_19.Id, matchValue_11.fields[1], midiToFreq(model.Project.Audio.TuningHz, midi_2), midi_2, 0.78, 0, row_1);
                }
            }, toArray(tryFind((t_18) => (t_18.Id === msg.fields[0]), model.Project.Tracks)));
            return [model, Cmd_none()];
        }
        case 40:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, msg.fields[0], model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 41: {
            const clamped_3 = max(1, min(9, msg.fields[0])) | 0;
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, (matchValue_12 = model.ActiveBrush, (matchValue_12.tag === 0) ? (new BrushTool(0, [clamped_3])) : matchValue_12), clamped_3, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 42: {
            const steps = max(2, min(16, msg.fields[1])) | 0;
            const beats = max(1, min(steps, msg.fields[0])) | 0;
            const rot = max(0, min(steps - 1, msg.fields[2])) | 0;
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, new BrushTool(6, [beats, steps, rot]), model.BrushVelocity, beats, steps, rot, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 43: {
            const tid_10 = msg.fields[0];
            const model_24 = pushUndo("rule-" + tid_10, 0, model);
            const m_31 = new Model(updatePca(tid_10, (p_1) => (new PcaTrackConfig(msg.fields[1], p_1.TriggerMode, p_1.BaseOctave, p_1.StepDivision, p_1.EvolveEvery, p_1.Grid, p_1.SeedGrid)), model_24.Project), model_24.SelectedTrackId, model_24.SelectedGroupId, model_24.UndoStack, model_24.RedoStack, model_24.LastUndoKey, model_24.LastUndoMs, model_24.IsPlaying, model_24.Direction, model_24.PlayheadStep, model_24.ActiveBrush, model_24.BrushVelocity, model_24.EucBeats, model_24.EucSteps, model_24.EucRotation, model_24.ShowPhaseOverlay, model_24.ShowMixer, model_24.InspectorTargetMaster, model_24.ActiveMobileTab, model_24.IsRecording, model_24.IsRecordingVideo, model_24.RecordSource, model_24.RecordError, model_24.LastWavAvailable, model_24.ClipCounter, model_24.NativeHost, model_24.PluginCatalog, model_24.IsScanningPlugins, model_24.NewIgnoreDraft, model_24.LastOscMessage, model_24.AvailableUpdate, model_24.LatestRelease, model_24.IsCheckingUpdate, model_24.IsUpdating, model_24.UpdateStatusMsg, model_24.AudioInputs, model_24.AudioOutputs, model_24.MidiOutputs, model_24.MasterLevel, model_24.TrackLevels, model_24.ScopeSamples, model_24.TriggerFlashes, model_24.Modal, model_24.Toast, model_24.NextIdCounter);
            latestModelRef = m_31;
            return [m_31, Cmd_none()];
        }
        case 44: {
            const tid_11 = msg.fields[0];
            const model_25 = pushUndo("trig-" + tid_11, 0, model);
            const m_32 = new Model(updatePca(tid_11, (p_2) => (new PcaTrackConfig(p_2.Rule, msg.fields[1], p_2.BaseOctave, p_2.StepDivision, p_2.EvolveEvery, p_2.Grid, p_2.SeedGrid)), model_25.Project), model_25.SelectedTrackId, model_25.SelectedGroupId, model_25.UndoStack, model_25.RedoStack, model_25.LastUndoKey, model_25.LastUndoMs, model_25.IsPlaying, model_25.Direction, model_25.PlayheadStep, model_25.ActiveBrush, model_25.BrushVelocity, model_25.EucBeats, model_25.EucSteps, model_25.EucRotation, model_25.ShowPhaseOverlay, model_25.ShowMixer, model_25.InspectorTargetMaster, model_25.ActiveMobileTab, model_25.IsRecording, model_25.IsRecordingVideo, model_25.RecordSource, model_25.RecordError, model_25.LastWavAvailable, model_25.ClipCounter, model_25.NativeHost, model_25.PluginCatalog, model_25.IsScanningPlugins, model_25.NewIgnoreDraft, model_25.LastOscMessage, model_25.AvailableUpdate, model_25.LatestRelease, model_25.IsCheckingUpdate, model_25.IsUpdating, model_25.UpdateStatusMsg, model_25.AudioInputs, model_25.AudioOutputs, model_25.MidiOutputs, model_25.MasterLevel, model_25.TrackLevels, model_25.ScopeSamples, model_25.TriggerFlashes, model_25.Modal, model_25.Toast, model_25.NextIdCounter);
            latestModelRef = m_32;
            return [m_32, Cmd_none()];
        }
        case 45: {
            const tid_12 = msg.fields[0];
            const model_26 = pushUndo("oct-" + tid_12, 0, model);
            const m_33 = new Model(updatePca(tid_12, (p_3) => (new PcaTrackConfig(p_3.Rule, p_3.TriggerMode, max(1, min(6, msg.fields[1])), p_3.StepDivision, p_3.EvolveEvery, p_3.Grid, p_3.SeedGrid)), model_26.Project), model_26.SelectedTrackId, model_26.SelectedGroupId, model_26.UndoStack, model_26.RedoStack, model_26.LastUndoKey, model_26.LastUndoMs, model_26.IsPlaying, model_26.Direction, model_26.PlayheadStep, model_26.ActiveBrush, model_26.BrushVelocity, model_26.EucBeats, model_26.EucSteps, model_26.EucRotation, model_26.ShowPhaseOverlay, model_26.ShowMixer, model_26.InspectorTargetMaster, model_26.ActiveMobileTab, model_26.IsRecording, model_26.IsRecordingVideo, model_26.RecordSource, model_26.RecordError, model_26.LastWavAvailable, model_26.ClipCounter, model_26.NativeHost, model_26.PluginCatalog, model_26.IsScanningPlugins, model_26.NewIgnoreDraft, model_26.LastOscMessage, model_26.AvailableUpdate, model_26.LatestRelease, model_26.IsCheckingUpdate, model_26.IsUpdating, model_26.UpdateStatusMsg, model_26.AudioInputs, model_26.AudioOutputs, model_26.MidiOutputs, model_26.MasterLevel, model_26.TrackLevels, model_26.ScopeSamples, model_26.TriggerFlashes, model_26.Modal, model_26.Toast, model_26.NextIdCounter);
            latestModelRef = m_33;
            return [m_33, Cmd_none()];
        }
        case 46: {
            const tid_13 = msg.fields[0];
            const model_27 = pushUndo("ev-" + tid_13, 0, model);
            const m_34 = new Model(updatePca(tid_13, (p_4) => (new PcaTrackConfig(p_4.Rule, p_4.TriggerMode, p_4.BaseOctave, p_4.StepDivision, max(1, min(32, msg.fields[1])), p_4.Grid, p_4.SeedGrid)), model_27.Project), model_27.SelectedTrackId, model_27.SelectedGroupId, model_27.UndoStack, model_27.RedoStack, model_27.LastUndoKey, model_27.LastUndoMs, model_27.IsPlaying, model_27.Direction, model_27.PlayheadStep, model_27.ActiveBrush, model_27.BrushVelocity, model_27.EucBeats, model_27.EucSteps, model_27.EucRotation, model_27.ShowPhaseOverlay, model_27.ShowMixer, model_27.InspectorTargetMaster, model_27.ActiveMobileTab, model_27.IsRecording, model_27.IsRecordingVideo, model_27.RecordSource, model_27.RecordError, model_27.LastWavAvailable, model_27.ClipCounter, model_27.NativeHost, model_27.PluginCatalog, model_27.IsScanningPlugins, model_27.NewIgnoreDraft, model_27.LastOscMessage, model_27.AvailableUpdate, model_27.LatestRelease, model_27.IsCheckingUpdate, model_27.IsUpdating, model_27.UpdateStatusMsg, model_27.AudioInputs, model_27.AudioOutputs, model_27.MidiOutputs, model_27.MasterLevel, model_27.TrackLevels, model_27.ScopeSamples, model_27.TriggerFlashes, model_27.Modal, model_27.Toast, model_27.NextIdCounter);
            latestModelRef = m_34;
            return [m_34, Cmd_none()];
        }
        case 47: {
            const tid_14 = msg.fields[0];
            const model_28 = pushUndo("clear-" + tid_14, 0, model);
            const m_35 = new Model(updatePca(tid_14, (p_5) => {
                const empty = createEmpty(p_5.Grid.Width, p_5.Grid.Height);
                return new PcaTrackConfig(p_5.Rule, p_5.TriggerMode, p_5.BaseOctave, p_5.StepDivision, p_5.EvolveEvery, empty, empty);
            }, model_28.Project), model_28.SelectedTrackId, model_28.SelectedGroupId, model_28.UndoStack, model_28.RedoStack, model_28.LastUndoKey, model_28.LastUndoMs, model_28.IsPlaying, model_28.Direction, model_28.PlayheadStep, model_28.ActiveBrush, model_28.BrushVelocity, model_28.EucBeats, model_28.EucSteps, model_28.EucRotation, model_28.ShowPhaseOverlay, model_28.ShowMixer, model_28.InspectorTargetMaster, model_28.ActiveMobileTab, model_28.IsRecording, model_28.IsRecordingVideo, model_28.RecordSource, model_28.RecordError, model_28.LastWavAvailable, model_28.ClipCounter, model_28.NativeHost, model_28.PluginCatalog, model_28.IsScanningPlugins, model_28.NewIgnoreDraft, model_28.LastOscMessage, model_28.AvailableUpdate, model_28.LatestRelease, model_28.IsCheckingUpdate, model_28.IsUpdating, model_28.UpdateStatusMsg, model_28.AudioInputs, model_28.AudioOutputs, model_28.MidiOutputs, model_28.MasterLevel, model_28.TrackLevels, model_28.ScopeSamples, model_28.TriggerFlashes, model_28.Modal, model_28.Toast, model_28.NextIdCounter);
            latestModelRef = m_35;
            return [m_35, Cmd_none()];
        }
        case 48: {
            const tid_15 = msg.fields[0];
            const model_29 = pushUndo("rand-" + tid_15, 0, model);
            const rng = nonSeeded();
            const m_36 = new Model(updatePca(tid_15, (p_6) => {
                const w = p_6.Grid.Width | 0;
                const h_1 = p_6.Grid.Height | 0;
                const g_14 = new PcaGrid(w, h_1, initialize(w * h_1, (_arg) => {
                    const r_1 = rng.Next1(100) | 0;
                    return (r_1 < 11) ? (new CellState(1, [rng.Next2(5, 10)])) : ((r_1 < 14) ? (new CellState(2, [])) : (new CellState(0, [])));
                }), 0);
                return new PcaTrackConfig(p_6.Rule, p_6.TriggerMode, p_6.BaseOctave, p_6.StepDivision, p_6.EvolveEvery, g_14, g_14);
            }, model_29.Project), model_29.SelectedTrackId, model_29.SelectedGroupId, model_29.UndoStack, model_29.RedoStack, model_29.LastUndoKey, model_29.LastUndoMs, model_29.IsPlaying, model_29.Direction, model_29.PlayheadStep, model_29.ActiveBrush, model_29.BrushVelocity, model_29.EucBeats, model_29.EucSteps, model_29.EucRotation, model_29.ShowPhaseOverlay, model_29.ShowMixer, model_29.InspectorTargetMaster, model_29.ActiveMobileTab, model_29.IsRecording, model_29.IsRecordingVideo, model_29.RecordSource, model_29.RecordError, model_29.LastWavAvailable, model_29.ClipCounter, model_29.NativeHost, model_29.PluginCatalog, model_29.IsScanningPlugins, model_29.NewIgnoreDraft, model_29.LastOscMessage, model_29.AvailableUpdate, model_29.LatestRelease, model_29.IsCheckingUpdate, model_29.IsUpdating, model_29.UpdateStatusMsg, model_29.AudioInputs, model_29.AudioOutputs, model_29.MidiOutputs, model_29.MasterLevel, model_29.TrackLevels, model_29.ScopeSamples, model_29.TriggerFlashes, model_29.Modal, model_29.Toast, model_29.NextIdCounter);
            latestModelRef = m_36;
            return [m_36, Cmd_none()];
        }
        case 49: {
            const tid_16 = msg.fields[0];
            const model_30 = pushUndo("seed-" + tid_16, 0, model);
            const m_37 = new Model(updatePca(tid_16, (p_7) => {
                let g0;
                const bind$0040_25 = p_7.Grid;
                g0 = (new PcaGrid(bind$0040_25.Width, bind$0040_25.Height, bind$0040_25.Cells, 0));
                return new PcaTrackConfig(p_7.Rule, p_7.TriggerMode, p_7.BaseOctave, p_7.StepDivision, p_7.EvolveEvery, g0, g0);
            }, model_30.Project), model_30.SelectedTrackId, model_30.SelectedGroupId, model_30.UndoStack, model_30.RedoStack, model_30.LastUndoKey, model_30.LastUndoMs, model_30.IsPlaying, model_30.Direction, model_30.PlayheadStep, model_30.ActiveBrush, model_30.BrushVelocity, model_30.EucBeats, model_30.EucSteps, model_30.EucRotation, model_30.ShowPhaseOverlay, model_30.ShowMixer, model_30.InspectorTargetMaster, model_30.ActiveMobileTab, model_30.IsRecording, model_30.IsRecordingVideo, model_30.RecordSource, model_30.RecordError, model_30.LastWavAvailable, model_30.ClipCounter, model_30.NativeHost, model_30.PluginCatalog, model_30.IsScanningPlugins, model_30.NewIgnoreDraft, model_30.LastOscMessage, model_30.AvailableUpdate, model_30.LatestRelease, model_30.IsCheckingUpdate, model_30.IsUpdating, model_30.UpdateStatusMsg, model_30.AudioInputs, model_30.AudioOutputs, model_30.MidiOutputs, model_30.MasterLevel, model_30.TrackLevels, model_30.ScopeSamples, model_30.TriggerFlashes, model_30.Modal, "Current lattice snapshot saved as Seed (Gen 0)", model_30.NextIdCounter);
            latestModelRef = m_37;
            return [m_37, Cmd_none()];
        }
        case 50:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, !model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 51: {
            const tid_17 = msg.fields[0];
            const model_31 = pushUndo("vol-" + tid_17, 450, model);
            return [syncAndStore(new Model(updateTrack(tid_17, (t_20) => {
                let bind$0040_26;
                return new Track(t_20.Id, t_20.Name, t_20.Color, t_20.GroupId, (bind$0040_26 = t_20.Mixer, new TrackMixer(max(-60, min(12, msg.fields[1])), bind$0040_26.Pan, bind$0040_26.Mute, bind$0040_26.Solo, bind$0040_26.RecordArm, bind$0040_26.MonitorInput, bind$0040_26.SendReverb, bind$0040_26.SendDelay)), t_20.Kind, t_20.FxChain);
            }, model_31.Project), model_31.SelectedTrackId, model_31.SelectedGroupId, model_31.UndoStack, model_31.RedoStack, model_31.LastUndoKey, model_31.LastUndoMs, model_31.IsPlaying, model_31.Direction, model_31.PlayheadStep, model_31.ActiveBrush, model_31.BrushVelocity, model_31.EucBeats, model_31.EucSteps, model_31.EucRotation, model_31.ShowPhaseOverlay, model_31.ShowMixer, model_31.InspectorTargetMaster, model_31.ActiveMobileTab, model_31.IsRecording, model_31.IsRecordingVideo, model_31.RecordSource, model_31.RecordError, model_31.LastWavAvailable, model_31.ClipCounter, model_31.NativeHost, model_31.PluginCatalog, model_31.IsScanningPlugins, model_31.NewIgnoreDraft, model_31.LastOscMessage, model_31.AvailableUpdate, model_31.LatestRelease, model_31.IsCheckingUpdate, model_31.IsUpdating, model_31.UpdateStatusMsg, model_31.AudioInputs, model_31.AudioOutputs, model_31.MidiOutputs, model_31.MasterLevel, model_31.TrackLevels, model_31.ScopeSamples, model_31.TriggerFlashes, model_31.Modal, model_31.Toast, model_31.NextIdCounter)), Cmd_none()];
        }
        case 52: {
            const tid_18 = msg.fields[0];
            const model_32 = pushUndo("pan-" + tid_18, 450, model);
            return [syncAndStore(new Model(updateTrack(tid_18, (t_21) => {
                let bind$0040_27;
                return new Track(t_21.Id, t_21.Name, t_21.Color, t_21.GroupId, (bind$0040_27 = t_21.Mixer, new TrackMixer(bind$0040_27.VolumeDb, max(-1, min(1, msg.fields[1])), bind$0040_27.Mute, bind$0040_27.Solo, bind$0040_27.RecordArm, bind$0040_27.MonitorInput, bind$0040_27.SendReverb, bind$0040_27.SendDelay)), t_21.Kind, t_21.FxChain);
            }, model_32.Project), model_32.SelectedTrackId, model_32.SelectedGroupId, model_32.UndoStack, model_32.RedoStack, model_32.LastUndoKey, model_32.LastUndoMs, model_32.IsPlaying, model_32.Direction, model_32.PlayheadStep, model_32.ActiveBrush, model_32.BrushVelocity, model_32.EucBeats, model_32.EucSteps, model_32.EucRotation, model_32.ShowPhaseOverlay, model_32.ShowMixer, model_32.InspectorTargetMaster, model_32.ActiveMobileTab, model_32.IsRecording, model_32.IsRecordingVideo, model_32.RecordSource, model_32.RecordError, model_32.LastWavAvailable, model_32.ClipCounter, model_32.NativeHost, model_32.PluginCatalog, model_32.IsScanningPlugins, model_32.NewIgnoreDraft, model_32.LastOscMessage, model_32.AvailableUpdate, model_32.LatestRelease, model_32.IsCheckingUpdate, model_32.IsUpdating, model_32.UpdateStatusMsg, model_32.AudioInputs, model_32.AudioOutputs, model_32.MidiOutputs, model_32.MasterLevel, model_32.TrackLevels, model_32.ScopeSamples, model_32.TriggerFlashes, model_32.Modal, model_32.Toast, model_32.NextIdCounter)), Cmd_none()];
        }
        case 53: {
            const tid_19 = msg.fields[0];
            const model_33 = pushUndo("mute-" + tid_19, 0, model);
            return [syncAndStore(new Model(updateTrack(tid_19, (t_22) => {
                let bind$0040_28;
                return new Track(t_22.Id, t_22.Name, t_22.Color, t_22.GroupId, (bind$0040_28 = t_22.Mixer, new TrackMixer(bind$0040_28.VolumeDb, bind$0040_28.Pan, !t_22.Mixer.Mute, bind$0040_28.Solo, bind$0040_28.RecordArm, bind$0040_28.MonitorInput, bind$0040_28.SendReverb, bind$0040_28.SendDelay)), t_22.Kind, t_22.FxChain);
            }, model_33.Project), model_33.SelectedTrackId, model_33.SelectedGroupId, model_33.UndoStack, model_33.RedoStack, model_33.LastUndoKey, model_33.LastUndoMs, model_33.IsPlaying, model_33.Direction, model_33.PlayheadStep, model_33.ActiveBrush, model_33.BrushVelocity, model_33.EucBeats, model_33.EucSteps, model_33.EucRotation, model_33.ShowPhaseOverlay, model_33.ShowMixer, model_33.InspectorTargetMaster, model_33.ActiveMobileTab, model_33.IsRecording, model_33.IsRecordingVideo, model_33.RecordSource, model_33.RecordError, model_33.LastWavAvailable, model_33.ClipCounter, model_33.NativeHost, model_33.PluginCatalog, model_33.IsScanningPlugins, model_33.NewIgnoreDraft, model_33.LastOscMessage, model_33.AvailableUpdate, model_33.LatestRelease, model_33.IsCheckingUpdate, model_33.IsUpdating, model_33.UpdateStatusMsg, model_33.AudioInputs, model_33.AudioOutputs, model_33.MidiOutputs, model_33.MasterLevel, model_33.TrackLevels, model_33.ScopeSamples, model_33.TriggerFlashes, model_33.Modal, model_33.Toast, model_33.NextIdCounter)), Cmd_none()];
        }
        case 54: {
            const tid_20 = msg.fields[0];
            const model_34 = pushUndo("solo-" + tid_20, 0, model);
            return [syncAndStore(new Model(updateTrack(tid_20, (t_23) => {
                let bind$0040_29;
                return new Track(t_23.Id, t_23.Name, t_23.Color, t_23.GroupId, (bind$0040_29 = t_23.Mixer, new TrackMixer(bind$0040_29.VolumeDb, bind$0040_29.Pan, bind$0040_29.Mute, !t_23.Mixer.Solo, bind$0040_29.RecordArm, bind$0040_29.MonitorInput, bind$0040_29.SendReverb, bind$0040_29.SendDelay)), t_23.Kind, t_23.FxChain);
            }, model_34.Project), model_34.SelectedTrackId, model_34.SelectedGroupId, model_34.UndoStack, model_34.RedoStack, model_34.LastUndoKey, model_34.LastUndoMs, model_34.IsPlaying, model_34.Direction, model_34.PlayheadStep, model_34.ActiveBrush, model_34.BrushVelocity, model_34.EucBeats, model_34.EucSteps, model_34.EucRotation, model_34.ShowPhaseOverlay, model_34.ShowMixer, model_34.InspectorTargetMaster, model_34.ActiveMobileTab, model_34.IsRecording, model_34.IsRecordingVideo, model_34.RecordSource, model_34.RecordError, model_34.LastWavAvailable, model_34.ClipCounter, model_34.NativeHost, model_34.PluginCatalog, model_34.IsScanningPlugins, model_34.NewIgnoreDraft, model_34.LastOscMessage, model_34.AvailableUpdate, model_34.LatestRelease, model_34.IsCheckingUpdate, model_34.IsUpdating, model_34.UpdateStatusMsg, model_34.AudioInputs, model_34.AudioOutputs, model_34.MidiOutputs, model_34.MasterLevel, model_34.TrackLevels, model_34.ScopeSamples, model_34.TriggerFlashes, model_34.Modal, model_34.Toast, model_34.NextIdCounter)), Cmd_none()];
        }
        case 55:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_24) => {
                let bind$0040_30;
                return new Track(t_24.Id, t_24.Name, t_24.Color, t_24.GroupId, (bind$0040_30 = t_24.Mixer, new TrackMixer(bind$0040_30.VolumeDb, bind$0040_30.Pan, bind$0040_30.Mute, bind$0040_30.Solo, !t_24.Mixer.RecordArm, bind$0040_30.MonitorInput, bind$0040_30.SendReverb, bind$0040_30.SendDelay)), t_24.Kind, t_24.FxChain);
            }, model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 56:
            return [syncAndStore(new Model(updateTrack(msg.fields[0], (t_25) => {
                let bind$0040_31;
                return new Track(t_25.Id, t_25.Name, t_25.Color, t_25.GroupId, (bind$0040_31 = t_25.Mixer, new TrackMixer(bind$0040_31.VolumeDb, bind$0040_31.Pan, bind$0040_31.Mute, bind$0040_31.Solo, bind$0040_31.RecordArm, !t_25.Mixer.MonitorInput, bind$0040_31.SendReverb, bind$0040_31.SendDelay)), t_25.Kind, t_25.FxChain);
            }, model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter)), Cmd_none()];
        case 57: {
            const tid_23 = msg.fields[0];
            const model_35 = pushUndo("srev-" + tid_23, 450, model);
            return [syncAndStore(new Model(updateTrack(tid_23, (t_26) => {
                let bind$0040_32;
                return new Track(t_26.Id, t_26.Name, t_26.Color, t_26.GroupId, (bind$0040_32 = t_26.Mixer, new TrackMixer(bind$0040_32.VolumeDb, bind$0040_32.Pan, bind$0040_32.Mute, bind$0040_32.Solo, bind$0040_32.RecordArm, bind$0040_32.MonitorInput, max(0, min(1, msg.fields[1])), bind$0040_32.SendDelay)), t_26.Kind, t_26.FxChain);
            }, model_35.Project), model_35.SelectedTrackId, model_35.SelectedGroupId, model_35.UndoStack, model_35.RedoStack, model_35.LastUndoKey, model_35.LastUndoMs, model_35.IsPlaying, model_35.Direction, model_35.PlayheadStep, model_35.ActiveBrush, model_35.BrushVelocity, model_35.EucBeats, model_35.EucSteps, model_35.EucRotation, model_35.ShowPhaseOverlay, model_35.ShowMixer, model_35.InspectorTargetMaster, model_35.ActiveMobileTab, model_35.IsRecording, model_35.IsRecordingVideo, model_35.RecordSource, model_35.RecordError, model_35.LastWavAvailable, model_35.ClipCounter, model_35.NativeHost, model_35.PluginCatalog, model_35.IsScanningPlugins, model_35.NewIgnoreDraft, model_35.LastOscMessage, model_35.AvailableUpdate, model_35.LatestRelease, model_35.IsCheckingUpdate, model_35.IsUpdating, model_35.UpdateStatusMsg, model_35.AudioInputs, model_35.AudioOutputs, model_35.MidiOutputs, model_35.MasterLevel, model_35.TrackLevels, model_35.ScopeSamples, model_35.TriggerFlashes, model_35.Modal, model_35.Toast, model_35.NextIdCounter)), Cmd_none()];
        }
        case 58: {
            const tid_24 = msg.fields[0];
            const model_36 = pushUndo("sdel-" + tid_24, 450, model);
            return [syncAndStore(new Model(updateTrack(tid_24, (t_27) => {
                let bind$0040_33;
                return new Track(t_27.Id, t_27.Name, t_27.Color, t_27.GroupId, (bind$0040_33 = t_27.Mixer, new TrackMixer(bind$0040_33.VolumeDb, bind$0040_33.Pan, bind$0040_33.Mute, bind$0040_33.Solo, bind$0040_33.RecordArm, bind$0040_33.MonitorInput, bind$0040_33.SendReverb, max(0, min(1, msg.fields[1])))), t_27.Kind, t_27.FxChain);
            }, model_36.Project), model_36.SelectedTrackId, model_36.SelectedGroupId, model_36.UndoStack, model_36.RedoStack, model_36.LastUndoKey, model_36.LastUndoMs, model_36.IsPlaying, model_36.Direction, model_36.PlayheadStep, model_36.ActiveBrush, model_36.BrushVelocity, model_36.EucBeats, model_36.EucSteps, model_36.EucRotation, model_36.ShowPhaseOverlay, model_36.ShowMixer, model_36.InspectorTargetMaster, model_36.ActiveMobileTab, model_36.IsRecording, model_36.IsRecordingVideo, model_36.RecordSource, model_36.RecordError, model_36.LastWavAvailable, model_36.ClipCounter, model_36.NativeHost, model_36.PluginCatalog, model_36.IsScanningPlugins, model_36.NewIgnoreDraft, model_36.LastOscMessage, model_36.AvailableUpdate, model_36.LatestRelease, model_36.IsCheckingUpdate, model_36.IsUpdating, model_36.UpdateStatusMsg, model_36.AudioInputs, model_36.AudioOutputs, model_36.MidiOutputs, model_36.MasterLevel, model_36.TrackLevels, model_36.ScopeSamples, model_36.TriggerFlashes, model_36.Modal, model_36.Toast, model_36.NextIdCounter)), Cmd_none()];
        }
        case 59: {
            const model_37 = pushUndo("master-vol", 450, model);
            return [syncAndStore(new Model((bind$0040_34 = model_37.Project, new ProjectDocument(bind$0040_34.SchemaVersion, bind$0040_34.Meta, bind$0040_34.Audio, bind$0040_34.Transport, bind$0040_34.Groups, bind$0040_34.Tracks, (bind$0040_35 = model_37.Project.Master, new MasterBus(max(-60, min(6, msg.fields[0])), bind$0040_35.LimiterEnabled, bind$0040_35.LimiterCeilingDb, bind$0040_35.AuxReverbDecay, bind$0040_35.AuxDelayDivision, bind$0040_35.FxChain)), bind$0040_34.VideoMaster)), model_37.SelectedTrackId, model_37.SelectedGroupId, model_37.UndoStack, model_37.RedoStack, model_37.LastUndoKey, model_37.LastUndoMs, model_37.IsPlaying, model_37.Direction, model_37.PlayheadStep, model_37.ActiveBrush, model_37.BrushVelocity, model_37.EucBeats, model_37.EucSteps, model_37.EucRotation, model_37.ShowPhaseOverlay, model_37.ShowMixer, model_37.InspectorTargetMaster, model_37.ActiveMobileTab, model_37.IsRecording, model_37.IsRecordingVideo, model_37.RecordSource, model_37.RecordError, model_37.LastWavAvailable, model_37.ClipCounter, model_37.NativeHost, model_37.PluginCatalog, model_37.IsScanningPlugins, model_37.NewIgnoreDraft, model_37.LastOscMessage, model_37.AvailableUpdate, model_37.LatestRelease, model_37.IsCheckingUpdate, model_37.IsUpdating, model_37.UpdateStatusMsg, model_37.AudioInputs, model_37.AudioOutputs, model_37.MidiOutputs, model_37.MasterLevel, model_37.TrackLevels, model_37.ScopeSamples, model_37.TriggerFlashes, model_37.Modal, model_37.Toast, model_37.NextIdCounter)), Cmd_none()];
        }
        case 60: {
            const model_38 = pushUndo("master-lim", 0, model);
            return [syncAndStore(new Model((bind$0040_36 = model_38.Project, new ProjectDocument(bind$0040_36.SchemaVersion, bind$0040_36.Meta, bind$0040_36.Audio, bind$0040_36.Transport, bind$0040_36.Groups, bind$0040_36.Tracks, (bind$0040_37 = model_38.Project.Master, new MasterBus(bind$0040_37.VolumeDb, !model_38.Project.Master.LimiterEnabled, bind$0040_37.LimiterCeilingDb, bind$0040_37.AuxReverbDecay, bind$0040_37.AuxDelayDivision, bind$0040_37.FxChain)), bind$0040_36.VideoMaster)), model_38.SelectedTrackId, model_38.SelectedGroupId, model_38.UndoStack, model_38.RedoStack, model_38.LastUndoKey, model_38.LastUndoMs, model_38.IsPlaying, model_38.Direction, model_38.PlayheadStep, model_38.ActiveBrush, model_38.BrushVelocity, model_38.EucBeats, model_38.EucSteps, model_38.EucRotation, model_38.ShowPhaseOverlay, model_38.ShowMixer, model_38.InspectorTargetMaster, model_38.ActiveMobileTab, model_38.IsRecording, model_38.IsRecordingVideo, model_38.RecordSource, model_38.RecordError, model_38.LastWavAvailable, model_38.ClipCounter, model_38.NativeHost, model_38.PluginCatalog, model_38.IsScanningPlugins, model_38.NewIgnoreDraft, model_38.LastOscMessage, model_38.AvailableUpdate, model_38.LatestRelease, model_38.IsCheckingUpdate, model_38.IsUpdating, model_38.UpdateStatusMsg, model_38.AudioInputs, model_38.AudioOutputs, model_38.MidiOutputs, model_38.MasterLevel, model_38.TrackLevels, model_38.ScopeSamples, model_38.TriggerFlashes, model_38.Modal, model_38.Toast, model_38.NextIdCounter)), Cmd_none()];
        }
        case 61: {
            const model_39 = pushUndo("master-ceil", 450, model);
            return [syncAndStore(new Model((bind$0040_38 = model_39.Project, new ProjectDocument(bind$0040_38.SchemaVersion, bind$0040_38.Meta, bind$0040_38.Audio, bind$0040_38.Transport, bind$0040_38.Groups, bind$0040_38.Tracks, (bind$0040_39 = model_39.Project.Master, new MasterBus(bind$0040_39.VolumeDb, bind$0040_39.LimiterEnabled, max(-12, min(0, msg.fields[0])), bind$0040_39.AuxReverbDecay, bind$0040_39.AuxDelayDivision, bind$0040_39.FxChain)), bind$0040_38.VideoMaster)), model_39.SelectedTrackId, model_39.SelectedGroupId, model_39.UndoStack, model_39.RedoStack, model_39.LastUndoKey, model_39.LastUndoMs, model_39.IsPlaying, model_39.Direction, model_39.PlayheadStep, model_39.ActiveBrush, model_39.BrushVelocity, model_39.EucBeats, model_39.EucSteps, model_39.EucRotation, model_39.ShowPhaseOverlay, model_39.ShowMixer, model_39.InspectorTargetMaster, model_39.ActiveMobileTab, model_39.IsRecording, model_39.IsRecordingVideo, model_39.RecordSource, model_39.RecordError, model_39.LastWavAvailable, model_39.ClipCounter, model_39.NativeHost, model_39.PluginCatalog, model_39.IsScanningPlugins, model_39.NewIgnoreDraft, model_39.LastOscMessage, model_39.AvailableUpdate, model_39.LatestRelease, model_39.IsCheckingUpdate, model_39.IsUpdating, model_39.UpdateStatusMsg, model_39.AudioInputs, model_39.AudioOutputs, model_39.MidiOutputs, model_39.MasterLevel, model_39.TrackLevels, model_39.ScopeSamples, model_39.TriggerFlashes, model_39.Modal, model_39.Toast, model_39.NextIdCounter)), Cmd_none()];
        }
        case 62: {
            const model_40 = pushUndo("aux-rev", 450, model);
            return [syncAndStore(new Model((bind$0040_40 = model_40.Project, new ProjectDocument(bind$0040_40.SchemaVersion, bind$0040_40.Meta, bind$0040_40.Audio, bind$0040_40.Transport, bind$0040_40.Groups, bind$0040_40.Tracks, (bind$0040_41 = model_40.Project.Master, new MasterBus(bind$0040_41.VolumeDb, bind$0040_41.LimiterEnabled, bind$0040_41.LimiterCeilingDb, max(0.2, min(8, msg.fields[0])), bind$0040_41.AuxDelayDivision, bind$0040_41.FxChain)), bind$0040_40.VideoMaster)), model_40.SelectedTrackId, model_40.SelectedGroupId, model_40.UndoStack, model_40.RedoStack, model_40.LastUndoKey, model_40.LastUndoMs, model_40.IsPlaying, model_40.Direction, model_40.PlayheadStep, model_40.ActiveBrush, model_40.BrushVelocity, model_40.EucBeats, model_40.EucSteps, model_40.EucRotation, model_40.ShowPhaseOverlay, model_40.ShowMixer, model_40.InspectorTargetMaster, model_40.ActiveMobileTab, model_40.IsRecording, model_40.IsRecordingVideo, model_40.RecordSource, model_40.RecordError, model_40.LastWavAvailable, model_40.ClipCounter, model_40.NativeHost, model_40.PluginCatalog, model_40.IsScanningPlugins, model_40.NewIgnoreDraft, model_40.LastOscMessage, model_40.AvailableUpdate, model_40.LatestRelease, model_40.IsCheckingUpdate, model_40.IsUpdating, model_40.UpdateStatusMsg, model_40.AudioInputs, model_40.AudioOutputs, model_40.MidiOutputs, model_40.MasterLevel, model_40.TrackLevels, model_40.ScopeSamples, model_40.TriggerFlashes, model_40.Modal, model_40.Toast, model_40.NextIdCounter)), Cmd_none()];
        }
        case 63: {
            const model_41 = pushUndo("aux-del", 0, model);
            return [syncAndStore(new Model((bind$0040_42 = model_41.Project, new ProjectDocument(bind$0040_42.SchemaVersion, bind$0040_42.Meta, bind$0040_42.Audio, bind$0040_42.Transport, bind$0040_42.Groups, bind$0040_42.Tracks, (bind$0040_43 = model_41.Project.Master, new MasterBus(bind$0040_43.VolumeDb, bind$0040_43.LimiterEnabled, bind$0040_43.LimiterCeilingDb, bind$0040_43.AuxReverbDecay, msg.fields[0], bind$0040_43.FxChain)), bind$0040_42.VideoMaster)), model_41.SelectedTrackId, model_41.SelectedGroupId, model_41.UndoStack, model_41.RedoStack, model_41.LastUndoKey, model_41.LastUndoMs, model_41.IsPlaying, model_41.Direction, model_41.PlayheadStep, model_41.ActiveBrush, model_41.BrushVelocity, model_41.EucBeats, model_41.EucSteps, model_41.EucRotation, model_41.ShowPhaseOverlay, model_41.ShowMixer, model_41.InspectorTargetMaster, model_41.ActiveMobileTab, model_41.IsRecording, model_41.IsRecordingVideo, model_41.RecordSource, model_41.RecordError, model_41.LastWavAvailable, model_41.ClipCounter, model_41.NativeHost, model_41.PluginCatalog, model_41.IsScanningPlugins, model_41.NewIgnoreDraft, model_41.LastOscMessage, model_41.AvailableUpdate, model_41.LatestRelease, model_41.IsCheckingUpdate, model_41.IsUpdating, model_41.UpdateStatusMsg, model_41.AudioInputs, model_41.AudioOutputs, model_41.MidiOutputs, model_41.MasterLevel, model_41.TrackLevels, model_41.ScopeSamples, model_41.TriggerFlashes, model_41.Modal, model_41.Toast, model_41.NextIdCounter)), Cmd_none()];
        }
        case 64:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, msg.fields[0], model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 65: {
            const value_3 = msg.fields[2];
            const tid_25 = msg.fields[0];
            const pid = msg.fields[1];
            const model_42 = pushUndo((("inst-" + tid_25) + "-") + pid, 450, model);
            const m_38 = new Model(updateTrack(tid_25, (t_28) => {
                const matchValue_15 = t_28.Kind;
                switch (matchValue_15.tag) {
                    case 1:
                    case 2:
                        return t_28;
                    default: {
                        const inst_5 = matchValue_15.fields[1];
                        if ((!equals(inst_5.Format, new PluginFormat(0, [])) && !equals(inst_5.Format, new PluginFormat(7, []))) && (model_42.NativeHost != null)) {
                            setPluginParameter(model_42.Project.Audio.NativeHostUrl, t_28.Id, inst_5.PluginId, pid, value_3);
                        }
                        return new Track(t_28.Id, t_28.Name, t_28.Color, t_28.GroupId, t_28.Mixer, new TrackKind(0, [matchValue_15.fields[0], new InstrumentConfig(inst_5.Format, inst_5.PluginId, inst_5.Name, inst_5.MidiChannel, inst_5.MidiOutputId, add(pid, value_3, inst_5.Params))]), t_28.FxChain);
                    }
                }
            }, model_42.Project), model_42.SelectedTrackId, model_42.SelectedGroupId, model_42.UndoStack, model_42.RedoStack, model_42.LastUndoKey, model_42.LastUndoMs, model_42.IsPlaying, model_42.Direction, model_42.PlayheadStep, model_42.ActiveBrush, model_42.BrushVelocity, model_42.EucBeats, model_42.EucSteps, model_42.EucRotation, model_42.ShowPhaseOverlay, model_42.ShowMixer, model_42.InspectorTargetMaster, model_42.ActiveMobileTab, model_42.IsRecording, model_42.IsRecordingVideo, model_42.RecordSource, model_42.RecordError, model_42.LastWavAvailable, model_42.ClipCounter, model_42.NativeHost, model_42.PluginCatalog, model_42.IsScanningPlugins, model_42.NewIgnoreDraft, model_42.LastOscMessage, model_42.AvailableUpdate, model_42.LatestRelease, model_42.IsCheckingUpdate, model_42.IsUpdating, model_42.UpdateStatusMsg, model_42.AudioInputs, model_42.AudioOutputs, model_42.MidiOutputs, model_42.MasterLevel, model_42.TrackLevels, model_42.ScopeSamples, model_42.TriggerFlashes, model_42.Modal, model_42.Toast, model_42.NextIdCounter);
            latestModelRef = m_38;
            return [m_38, Cmd_none()];
        }
        case 66:
            return [new Model(updateTrack(msg.fields[0], (t_29) => {
                const matchValue_16 = t_29.Kind;
                if (matchValue_16.tag === 0) {
                    const inst_6 = matchValue_16.fields[1];
                    return new Track(t_29.Id, t_29.Name, t_29.Color, t_29.GroupId, t_29.Mixer, new TrackKind(0, [matchValue_16.fields[0], new InstrumentConfig(inst_6.Format, inst_6.PluginId, inst_6.Name, max(1, min(16, msg.fields[1])), inst_6.MidiOutputId, inst_6.Params)]), t_29.FxChain);
                }
                else {
                    return t_29;
                }
            }, model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 67:
            return [new Model(updateTrack(msg.fields[0], (t_30) => {
                const matchValue_17 = t_30.Kind;
                if (matchValue_17.tag === 0) {
                    const inst_7 = matchValue_17.fields[1];
                    return new Track(t_30.Id, t_30.Name, t_30.Color, t_30.GroupId, t_30.Mixer, new TrackKind(0, [matchValue_17.fields[0], new InstrumentConfig(inst_7.Format, inst_7.PluginId, inst_7.Name, inst_7.MidiChannel, msg.fields[1], inst_7.Params)]), t_30.FxChain);
                }
                else {
                    return t_30;
                }
            }, model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 68: {
            const fxId = msg.fields[1];
            const model_43 = pushUndo("fx-en-" + fxId, 0, model);
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_23) => map((fx) => {
                if (fx.Id === fxId) {
                    return new PluginSlot(fx.Id, fx.Format, fx.PluginId, fx.Name, fx.Vendor, fx.BinaryPath, !fx.Enabled, fx.Mix, fx.Params);
                }
                else {
                    return fx;
                }
            }, list_23), model_43.Project), model_43.SelectedTrackId, model_43.SelectedGroupId, model_43.UndoStack, model_43.RedoStack, model_43.LastUndoKey, model_43.LastUndoMs, model_43.IsPlaying, model_43.Direction, model_43.PlayheadStep, model_43.ActiveBrush, model_43.BrushVelocity, model_43.EucBeats, model_43.EucSteps, model_43.EucRotation, model_43.ShowPhaseOverlay, model_43.ShowMixer, model_43.InspectorTargetMaster, model_43.ActiveMobileTab, model_43.IsRecording, model_43.IsRecordingVideo, model_43.RecordSource, model_43.RecordError, model_43.LastWavAvailable, model_43.ClipCounter, model_43.NativeHost, model_43.PluginCatalog, model_43.IsScanningPlugins, model_43.NewIgnoreDraft, model_43.LastOscMessage, model_43.AvailableUpdate, model_43.LatestRelease, model_43.IsCheckingUpdate, model_43.IsUpdating, model_43.UpdateStatusMsg, model_43.AudioInputs, model_43.AudioOutputs, model_43.MidiOutputs, model_43.MasterLevel, model_43.TrackLevels, model_43.ScopeSamples, model_43.TriggerFlashes, model_43.Modal, model_43.Toast, model_43.NextIdCounter)), Cmd_none()];
        }
        case 69: {
            const fxId_1 = msg.fields[1];
            const model_44 = pushUndo("fx-mix-" + fxId_1, 450, model);
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_24) => map((fx_1) => {
                if (fx_1.Id === fxId_1) {
                    return new PluginSlot(fx_1.Id, fx_1.Format, fx_1.PluginId, fx_1.Name, fx_1.Vendor, fx_1.BinaryPath, fx_1.Enabled, max(0, min(1, msg.fields[2])), fx_1.Params);
                }
                else {
                    return fx_1;
                }
            }, list_24), model_44.Project), model_44.SelectedTrackId, model_44.SelectedGroupId, model_44.UndoStack, model_44.RedoStack, model_44.LastUndoKey, model_44.LastUndoMs, model_44.IsPlaying, model_44.Direction, model_44.PlayheadStep, model_44.ActiveBrush, model_44.BrushVelocity, model_44.EucBeats, model_44.EucSteps, model_44.EucRotation, model_44.ShowPhaseOverlay, model_44.ShowMixer, model_44.InspectorTargetMaster, model_44.ActiveMobileTab, model_44.IsRecording, model_44.IsRecordingVideo, model_44.RecordSource, model_44.RecordError, model_44.LastWavAvailable, model_44.ClipCounter, model_44.NativeHost, model_44.PluginCatalog, model_44.IsScanningPlugins, model_44.NewIgnoreDraft, model_44.LastOscMessage, model_44.AvailableUpdate, model_44.LatestRelease, model_44.IsCheckingUpdate, model_44.IsUpdating, model_44.UpdateStatusMsg, model_44.AudioInputs, model_44.AudioOutputs, model_44.MidiOutputs, model_44.MasterLevel, model_44.TrackLevels, model_44.ScopeSamples, model_44.TriggerFlashes, model_44.Modal, model_44.Toast, model_44.NextIdCounter)), Cmd_none()];
        }
        case 70: {
            const value_4 = msg.fields[3];
            const pid_1 = msg.fields[2];
            const fxId_2 = msg.fields[1];
            const model_45 = pushUndo((("fx-p-" + fxId_2) + "-") + pid_1, 450, model);
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_25) => map((fx_2) => {
                if (fx_2.Id === fxId_2) {
                    if ((!equals(fx_2.Format, new PluginFormat(0, [])) && !equals(fx_2.Format, new PluginFormat(6, []))) && (model_45.NativeHost != null)) {
                        setPluginParameter(model_45.Project.Audio.NativeHostUrl, fx_2.Id, fx_2.PluginId, pid_1, value_4);
                    }
                    return new PluginSlot(fx_2.Id, fx_2.Format, fx_2.PluginId, fx_2.Name, fx_2.Vendor, fx_2.BinaryPath, fx_2.Enabled, fx_2.Mix, add(pid_1, value_4, fx_2.Params));
                }
                else {
                    return fx_2;
                }
            }, list_25), model_45.Project), model_45.SelectedTrackId, model_45.SelectedGroupId, model_45.UndoStack, model_45.RedoStack, model_45.LastUndoKey, model_45.LastUndoMs, model_45.IsPlaying, model_45.Direction, model_45.PlayheadStep, model_45.ActiveBrush, model_45.BrushVelocity, model_45.EucBeats, model_45.EucSteps, model_45.EucRotation, model_45.ShowPhaseOverlay, model_45.ShowMixer, model_45.InspectorTargetMaster, model_45.ActiveMobileTab, model_45.IsRecording, model_45.IsRecordingVideo, model_45.RecordSource, model_45.RecordError, model_45.LastWavAvailable, model_45.ClipCounter, model_45.NativeHost, model_45.PluginCatalog, model_45.IsScanningPlugins, model_45.NewIgnoreDraft, model_45.LastOscMessage, model_45.AvailableUpdate, model_45.LatestRelease, model_45.IsCheckingUpdate, model_45.IsUpdating, model_45.UpdateStatusMsg, model_45.AudioInputs, model_45.AudioOutputs, model_45.MidiOutputs, model_45.MasterLevel, model_45.TrackLevels, model_45.ScopeSamples, model_45.TriggerFlashes, model_45.Modal, model_45.Toast, model_45.NextIdCounter)), Cmd_none()];
        }
        case 71: {
            const fxId_3 = msg.fields[1];
            const model_46 = pushUndo("fx-mv-" + fxId_3, 0, model);
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_26) => {
                const arr = toArray_1(list_26);
                const matchValue_18 = tryFindIndex_1((f_3) => (f_3.Id === fxId_3), arr);
                if (matchValue_18 == null) {
                    return list_26;
                }
                else {
                    const i = matchValue_18 | 0;
                    const j = max(0, min(arr.length - 1, i + msg.fields[2])) | 0;
                    if (i !== j) {
                        const tmp = item_1(i, arr);
                        setItem(arr, i, item_1(j, arr));
                        setItem(arr, j, tmp);
                    }
                    return ofArray(arr);
                }
            }, model_46.Project), model_46.SelectedTrackId, model_46.SelectedGroupId, model_46.UndoStack, model_46.RedoStack, model_46.LastUndoKey, model_46.LastUndoMs, model_46.IsPlaying, model_46.Direction, model_46.PlayheadStep, model_46.ActiveBrush, model_46.BrushVelocity, model_46.EucBeats, model_46.EucSteps, model_46.EucRotation, model_46.ShowPhaseOverlay, model_46.ShowMixer, model_46.InspectorTargetMaster, model_46.ActiveMobileTab, model_46.IsRecording, model_46.IsRecordingVideo, model_46.RecordSource, model_46.RecordError, model_46.LastWavAvailable, model_46.ClipCounter, model_46.NativeHost, model_46.PluginCatalog, model_46.IsScanningPlugins, model_46.NewIgnoreDraft, model_46.LastOscMessage, model_46.AvailableUpdate, model_46.LatestRelease, model_46.IsCheckingUpdate, model_46.IsUpdating, model_46.UpdateStatusMsg, model_46.AudioInputs, model_46.AudioOutputs, model_46.MidiOutputs, model_46.MasterLevel, model_46.TrackLevels, model_46.ScopeSamples, model_46.TriggerFlashes, model_46.Modal, model_46.Toast, model_46.NextIdCounter)), Cmd_none()];
        }
        case 72: {
            const fxId_4 = msg.fields[1];
            const model_47 = pushUndo("fx-rm-" + fxId_4, 0, model);
            return [syncAndStore(new Model(updateFxList(msg.fields[0], (list_27) => filter((fx_3) => (fx_3.Id !== fxId_4), list_27), model_47.Project), model_47.SelectedTrackId, model_47.SelectedGroupId, model_47.UndoStack, model_47.RedoStack, model_47.LastUndoKey, model_47.LastUndoMs, model_47.IsPlaying, model_47.Direction, model_47.PlayheadStep, model_47.ActiveBrush, model_47.BrushVelocity, model_47.EucBeats, model_47.EucSteps, model_47.EucRotation, model_47.ShowPhaseOverlay, model_47.ShowMixer, model_47.InspectorTargetMaster, model_47.ActiveMobileTab, model_47.IsRecording, model_47.IsRecordingVideo, model_47.RecordSource, model_47.RecordError, model_47.LastWavAvailable, model_47.ClipCounter, model_47.NativeHost, model_47.PluginCatalog, model_47.IsScanningPlugins, model_47.NewIgnoreDraft, model_47.LastOscMessage, model_47.AvailableUpdate, model_47.LatestRelease, model_47.IsCheckingUpdate, model_47.IsUpdating, model_47.UpdateStatusMsg, model_47.AudioInputs, model_47.AudioOutputs, model_47.MidiOutputs, model_47.MasterLevel, model_47.TrackLevels, model_47.ScopeSamples, model_47.TriggerFlashes, model_47.Modal, model_47.Toast, model_47.NextIdCounter)), Cmd_none()];
        }
        case 73: {
            const tidOpt_5 = msg.fields[0];
            const desc = msg.fields[2];
            const model_48 = pushUndo("install-plugin", 0, model);
            const slotId = toText(printf("slot-%d"))(model_48.NextIdCounter);
            return [syncAndStore((NextIdCounter_5 = ((model_48.NextIdCounter + 1) | 0), new Model(msg.fields[1] ? ((tidOpt_5 == null) ? model_48.Project : updateTrack(tidOpt_5, (t_31) => {
                const matchValue_19 = t_31.Kind;
                if (matchValue_19.tag === 0) {
                    const prev = matchValue_19.fields[1];
                    return new Track(t_31.Id, t_31.Name, t_31.Color, t_31.GroupId, t_31.Mixer, new TrackKind(0, [matchValue_19.fields[0], new InstrumentConfig(desc.Format, desc.PluginId, desc.Name, prev.MidiChannel, prev.MidiOutputId, ofList(map((p_8) => [p_8.Id, p_8.DefaultValue], desc.Parameters), {
                        Compare: comparePrimitives,
                    }))]), t_31.FxChain);
                }
                else {
                    return t_31;
                }
            }, model_48.Project)) : ((slot = createPluginSlot(slotId, desc), updateFxList(tidOpt_5, (xs) => append(xs, singleton(slot)), model_48.Project))), model_48.SelectedTrackId, model_48.SelectedGroupId, model_48.UndoStack, model_48.RedoStack, model_48.LastUndoKey, model_48.LastUndoMs, model_48.IsPlaying, model_48.Direction, model_48.PlayheadStep, model_48.ActiveBrush, model_48.BrushVelocity, model_48.EucBeats, model_48.EucSteps, model_48.EucRotation, model_48.ShowPhaseOverlay, model_48.ShowMixer, model_48.InspectorTargetMaster, model_48.ActiveMobileTab, model_48.IsRecording, model_48.IsRecordingVideo, model_48.RecordSource, model_48.RecordError, model_48.LastWavAvailable, model_48.ClipCounter, model_48.NativeHost, model_48.PluginCatalog, model_48.IsScanningPlugins, model_48.NewIgnoreDraft, model_48.LastOscMessage, model_48.AvailableUpdate, model_48.LatestRelease, model_48.IsCheckingUpdate, model_48.IsUpdating, model_48.UpdateStatusMsg, model_48.AudioInputs, model_48.AudioOutputs, model_48.MidiOutputs, model_48.MasterLevel, model_48.TrackLevels, model_48.ScopeSamples, model_48.TriggerFlashes, new ActiveModal(0, []), (arg_8 = formatToString(desc.Format), toText(printf("Loaded %s (%s)"))(desc.Name)(arg_8)), NextIdCounter_5))), Cmd_none()];
        }
        case 74:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, !model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 75: {
            const v_7 = msg.fields[0];
            return [new Model(model.Project, model.SelectedTrackId, v_7 ? undefined : model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, v_7, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 76:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, msg.fields[0], undefined, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 77:
            if (model.IsRecording) {
                const clipId = toText(printf("clip-%d"))(model.ClipCounter);
                const srcLabel = (model.RecordSource.tag === 1) ? "Mic Take" : "Master Bounce";
                const matchValue_21 = stopRecording(clipId, toText(printf("%s #%d"))(srcLabel)(model.ClipCounter));
                if (matchValue_21 != null) {
                    const clip = matchValue_21;
                    const targetAudioTrack = orElseWith(tryFind((t_32) => {
                        let matchResult_1;
                        if (t_32.Kind.tag === 1) {
                            if (t_32.Mixer.RecordArm) {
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
                    }, model.Project.Tracks), () => tryFind((t_33) => {
                        if (t_33.Kind.tag === 1) {
                            return true;
                        }
                        else {
                            return false;
                        }
                    }, model.Project.Tracks));
                    let patternInput_4;
                    if (targetAudioTrack == null) {
                        let newTrack_3;
                        const bind$0040_44 = createNewAudioTrack(model.NextIdCounter);
                        newTrack_3 = (new Track(bind$0040_44.Id, bind$0040_44.Name, bind$0040_44.Color, bind$0040_44.GroupId, bind$0040_44.Mixer, new TrackKind(1, [singleton(clip)]), bind$0040_44.FxChain));
                        patternInput_4 = [(bind$0040_45 = model.Project, new ProjectDocument(bind$0040_45.SchemaVersion, bind$0040_45.Meta, bind$0040_45.Audio, bind$0040_45.Transport, bind$0040_45.Groups, append(model.Project.Tracks, singleton(newTrack_3)), bind$0040_45.Master, bind$0040_45.VideoMaster)), newTrack_3.Id];
                    }
                    else {
                        const at = targetAudioTrack;
                        patternInput_4 = [updateTrack(at.Id, (t_34) => {
                            const matchValue_24 = t_34.Kind;
                            return (matchValue_24.tag === 1) ? (new Track(t_34.Id, t_34.Name, t_34.Color, t_34.GroupId, t_34.Mixer, new TrackKind(1, [append(matchValue_24.fields[0], singleton(clip))]), t_34.FxChain)) : t_34;
                        }, model.Project), at.Id];
                    }
                    return [syncAndStore(new Model(patternInput_4[0], patternInput_4[1], model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, false, model.IsRecordingVideo, model.RecordSource, model.RecordError, true, model.ClipCounter + 1, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Captured \'%s\' (%.2fs WAV ready)"))(clip.Name)(clip.DurationSec), model.NextIdCounter)), Cmd_none()];
                }
                else {
                    return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, false, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Recording stopped (no audio captured)", model.NextIdCounter), Cmd_none()];
                }
            }
            else {
                const srcStr = (model.RecordSource.tag === 1) ? "mic" : "master";
                const monitor = exists((t_35) => {
                    if (t_35.Mixer.RecordArm) {
                        return t_35.Mixer.MonitorInput;
                    }
                    else {
                        return false;
                    }
                }, model.Project.Tracks);
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, undefined, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(() => startRecording(srcStr, model.Project.Audio.InputDeviceId, monitor), undefined, (tupledArg_1) => (new Msg(78, [tupledArg_1[0], tupledArg_1[1]])))];
            }
        case 78: {
            const info_1 = msg.fields[1];
            if (msg.fields[0]) {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, true, model.IsRecordingVideo, model.RecordSource, undefined, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Recording active (%s)"))(info_1), model.NextIdCounter), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, false, model.IsRecordingVideo, model.RecordSource, info_1, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, info_1, model.NextIdCounter), Cmd_none()];
            }
        }
        case 79: {
            const tid_29 = msg.fields[0];
            const clipId_1 = msg.fields[1];
            iterate_1((t_37) => {
                const matchValue_26 = t_37.Kind;
                if (matchValue_26.tag === 1) {
                    iterate_1((c_1) => {
                        playAudioClip(tid_29, clipId_1, c_1.Loop, c_1.GainDb);
                    }, toArray(tryFind((c) => (c.Id === clipId_1), matchValue_26.fields[0])));
                }
            }, toArray(tryFind((t_36) => (t_36.Id === tid_29), model.Project.Tracks)));
            return [model, Cmd_none()];
        }
        case 80:
            return [new Model(updateTrack(msg.fields[0], (t_38) => {
                const matchValue_27 = t_38.Kind;
                return (matchValue_27.tag === 1) ? (new Track(t_38.Id, t_38.Name, t_38.Color, t_38.GroupId, t_38.Mixer, new TrackKind(1, [map((c_2) => {
                    if (c_2.Id === msg.fields[1]) {
                        return new AudioClip(c_2.Id, c_2.Name, c_2.FilePath, c_2.StartStep, c_2.DurationSec, c_2.SampleRate, c_2.GainDb, !c_2.Loop, c_2.WaveformPeaks);
                    }
                    else {
                        return c_2;
                    }
                }, matchValue_27.fields[0])]), t_38.FxChain)) : t_38;
            }, model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 81:
            return [new Model(updateTrack(msg.fields[0], (t_39) => {
                const matchValue_28 = t_39.Kind;
                return (matchValue_28.tag === 1) ? (new Track(t_39.Id, t_39.Name, t_39.Color, t_39.GroupId, t_39.Mixer, new TrackKind(1, [filter((c_3) => (c_3.Id !== msg.fields[1]), matchValue_28.fields[0])]), t_39.FxChain)) : t_39;
            }, model.Project), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 82: {
            let filename;
            const arg_15 = replace(model.Project.Meta.Title.toLowerCase(), " ", "-");
            filename = toText(printf("%s-take.wav"))(arg_15);
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, downloadLatestWav(filename) ? ("Downloaded " + filename) : "Record a take first to export WAV.", model.NextIdCounter), Cmd_none()];
        }
        case 83:
            return [model, Cmd_OfPromise_perform(checkHealth, model.Project.Audio.NativeHostUrl, (Item_2) => (new Msg(84, [Item_2])))];
        case 84: {
            const statusOpt = msg.fields[0];
            if (statusOpt == null) {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, undefined, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, statusOpt, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_batch(toList(delay(() => append_1(singleton_1(Cmd_OfPromise_perform(fetchIgnoredPlugins, model.Project.Audio.NativeHostUrl, (Item_3) => (new Msg(91, [Item_3])))), delay(() => append_1(model.Project.Audio.Osc.Enabled ? singleton_1(Cmd_OfPromise_perform(() => configureOsc(model.Project.Audio.NativeHostUrl, model.Project.Audio.Osc), undefined, (Item_4) => (new Msg(95, [Item_4])))) : empty_3(), delay(() => singleton_1(singleton((dispatch) => {
                    dispatch(new Msg(85, []));
                })))))))))];
            }
        }
        case 85:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, true, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(() => scanPlugins(model.Project.Audio.NativeHostUrl, model.Project.Audio.PluginPaths, model.Project.Audio.SafePluginScan, model.Project.Audio.IgnoredPlugins), undefined, (Item_5) => (new Msg(87, [Item_5])))];
        case 86:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, true, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Running deep DLL probe on non-skipped plugins...", model.NextIdCounter), Cmd_OfPromise_perform(() => scanPlugins(model.Project.Audio.NativeHostUrl, model.Project.Audio.PluginPaths, false, model.Project.Audio.IgnoredPlugins), undefined, (Item_6) => (new Msg(87, [Item_6])))];
        case 87: {
            const nativePlugins = msg.fields[0];
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, append(builtInPlugins, nativePlugins), false, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, isEmpty(nativePlugins) ? model.Toast : ((arg_16 = (length(nativePlugins) | 0), (arg_17 = (model.Project.Audio.SafePluginScan ? "Safe Scan" : "Deep Probe"), toText(printf("Native host indexed %d plugins (%s)"))(arg_16)(arg_17)))), model.NextIdCounter), Cmd_none()];
        }
        case 88: {
            const nextSafe = !model.Project.Audio.SafePluginScan;
            const m_41 = new Model((bind$0040_46 = model.Project, new ProjectDocument(bind$0040_46.SchemaVersion, bind$0040_46.Meta, (bind$0040_47 = model.Project.Audio, new AudioSettings(bind$0040_47.Backend, bind$0040_47.NativeHostUrl, bind$0040_47.SampleRate, bind$0040_47.BufferSize, bind$0040_47.BitDepth, bind$0040_47.LookaheadMs, bind$0040_47.InputDeviceId, bind$0040_47.OutputDeviceId, bind$0040_47.TuningHz, nextSafe, bind$0040_47.IgnoredPlugins, bind$0040_47.PluginPaths, bind$0040_47.Osc)), bind$0040_46.Transport, bind$0040_46.Groups, bind$0040_46.Tracks, bind$0040_46.Master, bind$0040_46.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, nextSafe ? "Safe Scan ON — zero DLL auth popups on startup" : "Deep DLL Probe enabled — skipped plugins remain ignored", model.NextIdCounter);
            latestModelRef = m_41;
            return [m_41, (model.NativeHost != null) ? singleton((dispatch_1) => {
                dispatch_1(new Msg(85, []));
            }) : Cmd_none()];
        }
        case 89: {
            const trimmed = msg.fields[0].trim();
            if (isNullOrWhiteSpace(trimmed)) {
                return [model, Cmd_none()];
            }
            else {
                const existing = model.Project.Audio.IgnoredPlugins;
                let doc_53;
                const bind$0040_48 = model.Project;
                doc_53 = (new ProjectDocument(bind$0040_48.SchemaVersion, bind$0040_48.Meta, (bind$0040_49 = model.Project.Audio, new AudioSettings(bind$0040_49.Backend, bind$0040_49.NativeHostUrl, bind$0040_49.SampleRate, bind$0040_49.BufferSize, bind$0040_49.BitDepth, bind$0040_49.LookaheadMs, bind$0040_49.InputDeviceId, bind$0040_49.OutputDeviceId, bind$0040_49.TuningHz, bind$0040_49.SafePluginScan, exists((s_1) => (compare(s_1, trimmed, 5) === 0), existing) ? existing : append(existing, singleton(trimmed)), bind$0040_49.PluginPaths, bind$0040_49.Osc)), bind$0040_48.Transport, bind$0040_48.Groups, bind$0040_48.Tracks, bind$0040_48.Master, bind$0040_48.VideoMaster));
                const m_42 = new Model(doc_53, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, filter((p_9) => {
                    if ((equals(p_9.Format, new PluginFormat(0, [])) ? true : equals(p_9.Format, new PluginFormat(6, []))) ? true : equals(p_9.Format, new PluginFormat(7, []))) {
                        return true;
                    }
                    else {
                        return !((p_9.Name.toLowerCase().indexOf(trimmed.toLowerCase()) >= 0) ? true : (p_9.PluginId.toLowerCase().indexOf(trimmed.toLowerCase()) >= 0));
                    }
                }, model.PluginCatalog), model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Skipped \'%s\' permanently (saved to plugin-ignore.json)"))(trimmed), model.NextIdCounter);
                latestModelRef = m_42;
                return [m_42, (model.NativeHost != null) ? Cmd_OfPromise_perform(() => mutateIgnoredPlugins(doc_53.Audio.NativeHostUrl, "add", trimmed), undefined, (Item_7) => (new Msg(91, [Item_7]))) : Cmd_none()];
            }
        }
        case 90: {
            const pat_1 = msg.fields[0];
            let doc_54;
            const bind$0040_50 = model.Project;
            doc_54 = (new ProjectDocument(bind$0040_50.SchemaVersion, bind$0040_50.Meta, (bind$0040_51 = model.Project.Audio, new AudioSettings(bind$0040_51.Backend, bind$0040_51.NativeHostUrl, bind$0040_51.SampleRate, bind$0040_51.BufferSize, bind$0040_51.BitDepth, bind$0040_51.LookaheadMs, bind$0040_51.InputDeviceId, bind$0040_51.OutputDeviceId, bind$0040_51.TuningHz, bind$0040_51.SafePluginScan, filter((s_2) => !(compare(s_2, pat_1, 5) === 0), model.Project.Audio.IgnoredPlugins), bind$0040_51.PluginPaths, bind$0040_51.Osc)), bind$0040_50.Transport, bind$0040_50.Groups, bind$0040_50.Tracks, bind$0040_50.Master, bind$0040_50.VideoMaster));
            const m_43 = new Model(doc_54, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Un-skipped \'%s\' — rescanning host..."))(pat_1), model.NextIdCounter);
            latestModelRef = m_43;
            return [m_43, (model.NativeHost != null) ? Cmd_ofEffect((dispatch_2) => {
                const p_10 = mutateIgnoredPlugins(doc_54.Audio.NativeHostUrl, "remove", pat_1);
                p_10.then((latestIgnored) => {
                    dispatch_2(new Msg(91, [latestIgnored]));
                    dispatch_2(new Msg(85, []));
                });
            }) : Cmd_none()];
        }
        case 91: {
            const m_44 = new Model((bind$0040_52 = model.Project, new ProjectDocument(bind$0040_52.SchemaVersion, bind$0040_52.Meta, (bind$0040_53 = model.Project.Audio, new AudioSettings(bind$0040_53.Backend, bind$0040_53.NativeHostUrl, bind$0040_53.SampleRate, bind$0040_53.BufferSize, bind$0040_53.BitDepth, bind$0040_53.LookaheadMs, bind$0040_53.InputDeviceId, bind$0040_53.OutputDeviceId, bind$0040_53.TuningHz, bind$0040_53.SafePluginScan, List_distinctBy((s_3) => s_3.toLowerCase(), append(msg.fields[0], model.Project.Audio.IgnoredPlugins), {
                Equals: (x_4, y_4) => (x_4 === y_4),
                GetHashCode: stringHash,
            }), bind$0040_53.PluginPaths, bind$0040_53.Osc)), bind$0040_52.Transport, bind$0040_52.Groups, bind$0040_52.Tracks, bind$0040_52.Master, bind$0040_52.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_44;
            return [m_44, Cmd_none()];
        }
        case 92:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, msg.fields[0], model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 93: {
            const prev_1 = model.Project.Audio.Osc;
            const nextOsc = msg.fields[0](prev_1);
            let doc_56;
            const bind$0040_54 = model.Project;
            doc_56 = (new ProjectDocument(bind$0040_54.SchemaVersion, bind$0040_54.Meta, (bind$0040_55 = model.Project.Audio, new AudioSettings(bind$0040_55.Backend, bind$0040_55.NativeHostUrl, bind$0040_55.SampleRate, bind$0040_55.BufferSize, bind$0040_55.BitDepth, bind$0040_55.LookaheadMs, bind$0040_55.InputDeviceId, bind$0040_55.OutputDeviceId, bind$0040_55.TuningHz, bind$0040_55.SafePluginScan, bind$0040_55.IgnoredPlugins, bind$0040_55.PluginPaths, nextOsc)), bind$0040_54.Transport, bind$0040_54.Groups, bind$0040_54.Tracks, bind$0040_54.Master, bind$0040_54.VideoMaster));
            const m_45 = new Model(doc_56, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter);
            latestModelRef = m_45;
            return [m_45, ((prev_1.Enabled !== nextOsc.Enabled) && (model.NativeHost != null)) ? Cmd_OfPromise_perform(() => configureOsc(doc_56.Audio.NativeHostUrl, nextOsc), undefined, (Item_8) => (new Msg(95, [Item_8]))) : Cmd_none()];
        }
        case 94:
            if (model.NativeHost == null) {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Connect percadyn-host to enable UDP OSC 1.0 bridge.", model.NextIdCounter), Cmd_none()];
            }
            else {
                return [model, Cmd_OfPromise_perform(() => configureOsc(model.Project.Audio.NativeHostUrl, model.Project.Audio.Osc), undefined, (Item_9) => (new Msg(95, [Item_9])))];
            }
        case 95:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, msg.fields[0] ? toText(printf("OSC UDP bridge active (RX :%d → TX %s:%d)"))(model.Project.Audio.Osc.ListenPort)(model.Project.Audio.Osc.TargetHost)(model.Project.Audio.Osc.TargetPort) : "OSC UDP listen port could not bind (try another port).", model.NextIdCounter), Cmd_none()];
        case 97:
            if (model.NativeHost != null) {
                sendOsc(model.Project.Audio.NativeHostUrl, "/percadyn/ping", ofArray([model.Project.Transport.Bpm, 1]));
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Sent OSC /percadyn/ping → %s:%d"))(model.Project.Audio.Osc.TargetHost)(model.Project.Audio.Osc.TargetPort), model.NextIdCounter), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Connect native percadyn-host to send UDP OSC packets.", model.NextIdCounter), Cmd_none()];
            }
        case 96: {
            const events = msg.fields[0];
            if (isEmpty(events)) {
                return [model, Cmd_none()];
            }
            else {
                const patternInput_5 = last(events);
                let summary;
                const arg_26 = join(" ", map((clo_27 = toText(printf("%.2f")), clo_27), patternInput_5[1]));
                summary = toText(printf("%s %s"))(patternInput_5[0])(arg_26);
                let cmds_1 = empty_1();
                const enumerator = getEnumerator(events);
                try {
                    while (enumerator["System.Collections.IEnumerator.MoveNext"]()) {
                        const forLoopVar = enumerator["System.Collections.Generic.IEnumerator`1.get_Current"]();
                        const args = forLoopVar[1];
                        const addr = forLoopVar[0];
                        let matchResult_2, v_9, v_10, x_5, y_5, path_4;
                        switch (addr) {
                            case "/percadyn/bpm": {
                                if (!isEmpty(args)) {
                                    matchResult_2 = 0;
                                    v_9 = head(args);
                                }
                                else if (addr.startsWith("/percadyn/track/")) {
                                    matchResult_2 = 7;
                                    path_4 = addr;
                                }
                                else {
                                    matchResult_2 = 8;
                                }
                                break;
                            }
                            case "/percadyn/play": {
                                matchResult_2 = 1;
                                break;
                            }
                            case "/percadyn/reverse": {
                                matchResult_2 = 2;
                                break;
                            }
                            case "/percadyn/stop": {
                                matchResult_2 = 3;
                                break;
                            }
                            case "/percadyn/step": {
                                if (!isEmpty(args)) {
                                    if (head(args) < 0) {
                                        matchResult_2 = 4;
                                        v_10 = head(args);
                                    }
                                    else {
                                        matchResult_2 = 5;
                                    }
                                }
                                else {
                                    matchResult_2 = 5;
                                }
                                break;
                            }
                            case "/percadyn/cell": {
                                if (!isEmpty(args)) {
                                    if (!isEmpty(tail(args))) {
                                        matchResult_2 = 6;
                                        x_5 = head(args);
                                        y_5 = head(tail(args));
                                    }
                                    else if (addr.startsWith("/percadyn/track/")) {
                                        matchResult_2 = 7;
                                        path_4 = addr;
                                    }
                                    else {
                                        matchResult_2 = 8;
                                    }
                                }
                                else if (addr.startsWith("/percadyn/track/")) {
                                    matchResult_2 = 7;
                                    path_4 = addr;
                                }
                                else {
                                    matchResult_2 = 8;
                                }
                                break;
                            }
                            default:
                                if (addr.startsWith("/percadyn/track/")) {
                                    matchResult_2 = 7;
                                    path_4 = addr;
                                }
                                else {
                                    matchResult_2 = 8;
                                }
                        }
                        switch (matchResult_2) {
                            case 0: {
                                cmds_1 = cons(singleton((dispatch_3) => {
                                    dispatch_3(new Msg(9, [v_9]));
                                }), cmds_1);
                                break;
                            }
                            case 1: {
                                cmds_1 = cons(singleton((dispatch_4) => {
                                    dispatch_4(new Msg(4, [new PlayDirection(0, [])]));
                                }), cmds_1);
                                break;
                            }
                            case 2: {
                                cmds_1 = cons(singleton((dispatch_5) => {
                                    dispatch_5(new Msg(4, [new PlayDirection(1, [])]));
                                }), cmds_1);
                                break;
                            }
                            case 3: {
                                cmds_1 = cons(singleton((dispatch_6) => {
                                    dispatch_6(new Msg(5, []));
                                }), cmds_1);
                                break;
                            }
                            case 4: {
                                cmds_1 = cons(singleton((dispatch_7) => {
                                    dispatch_7(new Msg(6, [new PlayDirection(1, [])]));
                                }), cmds_1);
                                break;
                            }
                            case 5: {
                                cmds_1 = cons(singleton((dispatch_8) => {
                                    dispatch_8(new Msg(6, [new PlayDirection(0, [])]));
                                }), cmds_1);
                                break;
                            }
                            case 6: {
                                cmds_1 = cons((msg_9 = (new Msg(37, [model.SelectedTrackId, ~~x_5, ~~y_5, true])), singleton((dispatch_9) => {
                                    dispatch_9(msg_9);
                                })), cmds_1);
                                break;
                            }
                            case 7: {
                                const parts = split(path_4, ["/"], undefined, 0);
                                if (parts.length >= 5) {
                                    let matchValue_30;
                                    let outArg = 0;
                                    matchValue_30 = [tryParse(item_1(3, parts), 511, false, 32, new FSharpRef(() => outArg, (v_11) => {
                                        outArg = (v_11 | 0);
                                    })), outArg];
                                    let matchResult_3;
                                    if (matchValue_30[0]) {
                                        if ((idx = (matchValue_30[1] | 0), (idx >= 0) && (idx < length(model.Project.Tracks)))) {
                                            matchResult_3 = 0;
                                        }
                                        else {
                                            matchResult_3 = 1;
                                        }
                                    }
                                    else {
                                        matchResult_3 = 1;
                                    }
                                    switch (matchResult_3) {
                                        case 0: {
                                            const tid_32 = item(matchValue_30[1], model.Project.Tracks).Id;
                                            const matchValue_31 = item_1(4, parts);
                                            let matchResult_4;
                                            switch (matchValue_31) {
                                                case "mute": {
                                                    matchResult_4 = 0;
                                                    break;
                                                }
                                                case "solo": {
                                                    matchResult_4 = 1;
                                                    break;
                                                }
                                                case "vol": {
                                                    if (!isEmpty(args)) {
                                                        matchResult_4 = 2;
                                                    }
                                                    else {
                                                        matchResult_4 = 3;
                                                    }
                                                    break;
                                                }
                                                default:
                                                    matchResult_4 = 3;
                                            }
                                            switch (matchResult_4) {
                                                case 0: {
                                                    cmds_1 = cons(singleton((dispatch_10) => {
                                                        dispatch_10(new Msg(53, [tid_32]));
                                                    }), cmds_1);
                                                    break;
                                                }
                                                case 1: {
                                                    cmds_1 = cons(singleton((dispatch_11) => {
                                                        dispatch_11(new Msg(54, [tid_32]));
                                                    }), cmds_1);
                                                    break;
                                                }
                                                case 2: {
                                                    const v_12 = head(args);
                                                    const db_4 = ((v_12 >= 0) && (v_12 <= 1)) ? (-48 + (v_12 * 54)) : v_12;
                                                    cmds_1 = cons(singleton((dispatch_12) => {
                                                        dispatch_12(new Msg(51, [tid_32, db_4]));
                                                    }), cmds_1);
                                                    break;
                                                }
                                            }
                                            break;
                                        }
                                    }
                                }
                                break;
                            }
                        }
                    }
                }
                finally {
                    disposeSafe(enumerator);
                }
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, summary, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_batch(reverse(cmds_1))];
            }
        }
        case 98:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, msg.fields[0], msg.fields[1], msg.fields[2], model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 99: {
            const snap = msg.fields[0];
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, snap.Master, snap.Tracks, snap.Scope, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 100:
            return [new Model((bind$0040_56 = model.Project, new ProjectDocument(bind$0040_56.SchemaVersion, (bind$0040_57 = model.Project.Meta, new ProjectMeta(msg.fields[0], bind$0040_57.Author, bind$0040_57.Description, bind$0040_57.Tags, bind$0040_57.CreatedAt, bind$0040_57.UpdatedAt)), bind$0040_56.Audio, bind$0040_56.Transport, bind$0040_56.Groups, bind$0040_56.Tracks, bind$0040_56.Master, bind$0040_56.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 101:
            return [new Model((bind$0040_58 = model.Project, new ProjectDocument(bind$0040_58.SchemaVersion, bind$0040_58.Meta, (bind$0040_59 = model.Project.Audio, new AudioSettings(msg.fields[0], bind$0040_59.NativeHostUrl, bind$0040_59.SampleRate, bind$0040_59.BufferSize, bind$0040_59.BitDepth, bind$0040_59.LookaheadMs, bind$0040_59.InputDeviceId, bind$0040_59.OutputDeviceId, bind$0040_59.TuningHz, bind$0040_59.SafePluginScan, bind$0040_59.IgnoredPlugins, bind$0040_59.PluginPaths, bind$0040_59.Osc)), bind$0040_58.Transport, bind$0040_58.Groups, bind$0040_58.Tracks, bind$0040_58.Master, bind$0040_58.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 102:
            return [new Model((bind$0040_60 = model.Project, new ProjectDocument(bind$0040_60.SchemaVersion, bind$0040_60.Meta, (bind$0040_61 = model.Project.Audio, new AudioSettings(bind$0040_61.Backend, msg.fields[0], bind$0040_61.SampleRate, bind$0040_61.BufferSize, bind$0040_61.BitDepth, bind$0040_61.LookaheadMs, bind$0040_61.InputDeviceId, bind$0040_61.OutputDeviceId, bind$0040_61.TuningHz, bind$0040_61.SafePluginScan, bind$0040_61.IgnoredPlugins, bind$0040_61.PluginPaths, bind$0040_61.Osc)), bind$0040_60.Transport, bind$0040_60.Groups, bind$0040_60.Tracks, bind$0040_60.Master, bind$0040_60.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 103:
            return [new Model((bind$0040_62 = model.Project, new ProjectDocument(bind$0040_62.SchemaVersion, bind$0040_62.Meta, (bind$0040_63 = model.Project.Audio, new AudioSettings(bind$0040_63.Backend, bind$0040_63.NativeHostUrl, msg.fields[0], bind$0040_63.BufferSize, bind$0040_63.BitDepth, bind$0040_63.LookaheadMs, bind$0040_63.InputDeviceId, bind$0040_63.OutputDeviceId, bind$0040_63.TuningHz, bind$0040_63.SafePluginScan, bind$0040_63.IgnoredPlugins, bind$0040_63.PluginPaths, bind$0040_63.Osc)), bind$0040_62.Transport, bind$0040_62.Groups, bind$0040_62.Tracks, bind$0040_62.Master, bind$0040_62.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 104:
            return [new Model((bind$0040_64 = model.Project, new ProjectDocument(bind$0040_64.SchemaVersion, bind$0040_64.Meta, (bind$0040_65 = model.Project.Audio, new AudioSettings(bind$0040_65.Backend, bind$0040_65.NativeHostUrl, bind$0040_65.SampleRate, msg.fields[0], bind$0040_65.BitDepth, bind$0040_65.LookaheadMs, bind$0040_65.InputDeviceId, bind$0040_65.OutputDeviceId, bind$0040_65.TuningHz, bind$0040_65.SafePluginScan, bind$0040_65.IgnoredPlugins, bind$0040_65.PluginPaths, bind$0040_65.Osc)), bind$0040_64.Transport, bind$0040_64.Groups, bind$0040_64.Tracks, bind$0040_64.Master, bind$0040_64.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 105:
            return [new Model((bind$0040_66 = model.Project, new ProjectDocument(bind$0040_66.SchemaVersion, bind$0040_66.Meta, (bind$0040_67 = model.Project.Audio, new AudioSettings(bind$0040_67.Backend, bind$0040_67.NativeHostUrl, bind$0040_67.SampleRate, bind$0040_67.BufferSize, msg.fields[0], bind$0040_67.LookaheadMs, bind$0040_67.InputDeviceId, bind$0040_67.OutputDeviceId, bind$0040_67.TuningHz, bind$0040_67.SafePluginScan, bind$0040_67.IgnoredPlugins, bind$0040_67.PluginPaths, bind$0040_67.Osc)), bind$0040_66.Transport, bind$0040_66.Groups, bind$0040_66.Tracks, bind$0040_66.Master, bind$0040_66.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 106: {
            const clamped_4 = max(20, min(500, msg.fields[0]));
            updateTransportParams(model.Project.Transport, clamped_4, model.Direction);
            return [new Model((bind$0040_68 = model.Project, new ProjectDocument(bind$0040_68.SchemaVersion, bind$0040_68.Meta, (bind$0040_69 = model.Project.Audio, new AudioSettings(bind$0040_69.Backend, bind$0040_69.NativeHostUrl, bind$0040_69.SampleRate, bind$0040_69.BufferSize, bind$0040_69.BitDepth, clamped_4, bind$0040_69.InputDeviceId, bind$0040_69.OutputDeviceId, bind$0040_69.TuningHz, bind$0040_69.SafePluginScan, bind$0040_69.IgnoredPlugins, bind$0040_69.PluginPaths, bind$0040_69.Osc)), bind$0040_68.Transport, bind$0040_68.Groups, bind$0040_68.Tracks, bind$0040_68.Master, bind$0040_68.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 107:
            return [new Model((bind$0040_70 = model.Project, new ProjectDocument(bind$0040_70.SchemaVersion, bind$0040_70.Meta, (bind$0040_71 = model.Project.Audio, new AudioSettings(bind$0040_71.Backend, bind$0040_71.NativeHostUrl, bind$0040_71.SampleRate, bind$0040_71.BufferSize, bind$0040_71.BitDepth, bind$0040_71.LookaheadMs, bind$0040_71.InputDeviceId, bind$0040_71.OutputDeviceId, max(415, min(466, msg.fields[0])), bind$0040_71.SafePluginScan, bind$0040_71.IgnoredPlugins, bind$0040_71.PluginPaths, bind$0040_71.Osc)), bind$0040_70.Transport, bind$0040_70.Groups, bind$0040_70.Tracks, bind$0040_70.Master, bind$0040_70.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 108:
            return [new Model((bind$0040_72 = model.Project, new ProjectDocument(bind$0040_72.SchemaVersion, bind$0040_72.Meta, (bind$0040_73 = model.Project.Audio, new AudioSettings(bind$0040_73.Backend, bind$0040_73.NativeHostUrl, bind$0040_73.SampleRate, bind$0040_73.BufferSize, bind$0040_73.BitDepth, bind$0040_73.LookaheadMs, msg.fields[0], bind$0040_73.OutputDeviceId, bind$0040_73.TuningHz, bind$0040_73.SafePluginScan, bind$0040_73.IgnoredPlugins, bind$0040_73.PluginPaths, bind$0040_73.Osc)), bind$0040_72.Transport, bind$0040_72.Groups, bind$0040_72.Tracks, bind$0040_72.Master, bind$0040_72.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 109:
            return [new Model((bind$0040_74 = model.Project, new ProjectDocument(bind$0040_74.SchemaVersion, bind$0040_74.Meta, (bind$0040_75 = model.Project.Audio, new AudioSettings(bind$0040_75.Backend, bind$0040_75.NativeHostUrl, bind$0040_75.SampleRate, bind$0040_75.BufferSize, bind$0040_75.BitDepth, bind$0040_75.LookaheadMs, bind$0040_75.InputDeviceId, msg.fields[0], bind$0040_75.TuningHz, bind$0040_75.SafePluginScan, bind$0040_75.IgnoredPlugins, bind$0040_75.PluginPaths, bind$0040_75.Osc)), bind$0040_74.Transport, bind$0040_74.Groups, bind$0040_74.Tracks, bind$0040_74.Master, bind$0040_74.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        case 110: {
            const fmt = msg.fields[0];
            const lines = ofArray((array_2 = map_2((s_5) => s_5.trim(), split(msg.fields[1], ["\r", "\n"], undefined, 1)), array_2.filter((s_6) => (s_6.length > 0))));
            const p_11 = model.Project.Audio.PluginPaths;
            return [new Model((bind$0040_76 = model.Project, new ProjectDocument(bind$0040_76.SchemaVersion, bind$0040_76.Meta, (bind$0040_77 = model.Project.Audio, new AudioSettings(bind$0040_77.Backend, bind$0040_77.NativeHostUrl, bind$0040_77.SampleRate, bind$0040_77.BufferSize, bind$0040_77.BitDepth, bind$0040_77.LookaheadMs, bind$0040_77.InputDeviceId, bind$0040_77.OutputDeviceId, bind$0040_77.TuningHz, bind$0040_77.SafePluginScan, bind$0040_77.IgnoredPlugins, (fmt === "VST3") ? (new PluginPaths(lines, p_11.Au, p_11.Clap, p_11.Lv2, p_11.Ladspa, p_11.Wam2)) : ((fmt === "AU") ? (new PluginPaths(p_11.Vst3, lines, p_11.Clap, p_11.Lv2, p_11.Ladspa, p_11.Wam2)) : ((fmt === "CLAP") ? (new PluginPaths(p_11.Vst3, p_11.Au, lines, p_11.Lv2, p_11.Ladspa, p_11.Wam2)) : ((fmt === "LV2") ? (new PluginPaths(p_11.Vst3, p_11.Au, p_11.Clap, lines, p_11.Ladspa, p_11.Wam2)) : ((fmt === "LADSPA") ? (new PluginPaths(p_11.Vst3, p_11.Au, p_11.Clap, p_11.Lv2, lines, p_11.Wam2)) : (new PluginPaths(p_11.Vst3, p_11.Au, p_11.Clap, p_11.Lv2, p_11.Ladspa, lines)))))), bind$0040_77.Osc)), bind$0040_76.Transport, bind$0040_76.Groups, bind$0040_76.Tracks, bind$0040_76.Master, bind$0040_76.VideoMaster)), model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
        }
        case 111:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(1, [msg.fields[0], msg.fields[1], "ALL", ""]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 112: {
            const matchValue_33 = model.Modal;
            if (matchValue_33.tag === 1) {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(1, [matchValue_33.fields[0], matchValue_33.fields[1], msg.fields[0], msg.fields[1]]), model.Toast, model.NextIdCounter), Cmd_none()];
            }
            else {
                return [model, Cmd_none()];
            }
        }
        case 113:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(2, [msg.fields[0]]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 114:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(3, [encode(model.Project), undefined]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 115:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(3, [msg.fields[0], undefined]), model.Toast, model.NextIdCounter), Cmd_none()];
        case 116: {
            const matchValue_34 = model.Modal;
            if (matchValue_34.tag === 3) {
                const draft = matchValue_34.fields[0];
                const matchValue_35 = decode(draft);
                if (matchValue_35.tag === 0) {
                    const doc_57 = matchValue_35.fields[0];
                    const model_49 = pushUndo("json-apply", 0, model);
                    return [syncAndStore(new Model(doc_57, defaultArg(map_1((t_40) => t_40.Id, tryHead(doc_57.Tracks)), ""), undefined, model_49.UndoStack, model_49.RedoStack, model_49.LastUndoKey, model_49.LastUndoMs, model_49.IsPlaying, model_49.Direction, model_49.PlayheadStep, model_49.ActiveBrush, model_49.BrushVelocity, model_49.EucBeats, model_49.EucSteps, model_49.EucRotation, model_49.ShowPhaseOverlay, model_49.ShowMixer, model_49.InspectorTargetMaster, model_49.ActiveMobileTab, model_49.IsRecording, model_49.IsRecordingVideo, model_49.RecordSource, model_49.RecordError, model_49.LastWavAvailable, model_49.ClipCounter, model_49.NativeHost, model_49.PluginCatalog, model_49.IsScanningPlugins, model_49.NewIgnoreDraft, model_49.LastOscMessage, model_49.AvailableUpdate, model_49.LatestRelease, model_49.IsCheckingUpdate, model_49.IsUpdating, model_49.UpdateStatusMsg, model_49.AudioInputs, model_49.AudioOutputs, model_49.MidiOutputs, model_49.MasterLevel, model_49.TrackLevels, model_49.ScopeSamples, model_49.TriggerFlashes, new ActiveModal(0, []), "Loaded project: " + doc_57.Meta.Title, model_49.NextIdCounter)), Cmd_none()];
                }
                else {
                    return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(3, [draft, matchValue_35.fields[0]]), model.Toast, model.NextIdCounter), Cmd_none()];
                }
            }
            else {
                return [model, Cmd_none()];
            }
        }
        case 117: {
            const json_1 = encode(model.Project);
            const slug = replace(model.Project.Meta.Title.toLowerCase(), " ", "_");
            downloadTextFile(slug + ".percadyn.json", json_1, "application/json");
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, ("Exported " + slug) + ".percadyn.json (VS Code JSON Schema ready)", model.NextIdCounter), Cmd_none()];
        }
        case 118: {
            const matchValue_36 = decode(msg.fields[0]);
            if (matchValue_36.tag === 0) {
                const doc_58 = matchValue_36.fields[0];
                const model_50 = pushUndo("json-import", 0, model);
                return [syncAndStore(new Model(doc_58, defaultArg(map_1((t_41) => t_41.Id, tryHead(doc_58.Tracks)), ""), undefined, model_50.UndoStack, model_50.RedoStack, model_50.LastUndoKey, model_50.LastUndoMs, model_50.IsPlaying, model_50.Direction, model_50.PlayheadStep, model_50.ActiveBrush, model_50.BrushVelocity, model_50.EucBeats, model_50.EucSteps, model_50.EucRotation, model_50.ShowPhaseOverlay, model_50.ShowMixer, model_50.InspectorTargetMaster, model_50.ActiveMobileTab, model_50.IsRecording, model_50.IsRecordingVideo, model_50.RecordSource, model_50.RecordError, model_50.LastWavAvailable, model_50.ClipCounter, model_50.NativeHost, model_50.PluginCatalog, model_50.IsScanningPlugins, model_50.NewIgnoreDraft, model_50.LastOscMessage, model_50.AvailableUpdate, model_50.LatestRelease, model_50.IsCheckingUpdate, model_50.IsUpdating, model_50.UpdateStatusMsg, model_50.AudioInputs, model_50.AudioOutputs, model_50.MidiOutputs, model_50.MasterLevel, model_50.TrackLevels, model_50.ScopeSamples, model_50.TriggerFlashes, new ActiveModal(0, []), "Imported project: " + doc_58.Meta.Title, model_50.NextIdCounter)), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Import error: " + matchValue_36.fields[0], model.NextIdCounter), Cmd_none()];
            }
        }
        case 119:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, true, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(checkLatestRelease, githubRepo, (Item_10) => (new Msg(120, [Item_10])))];
        case 120: {
            const relOpt = msg.fields[0];
            if (relOpt == null) {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, false, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
            else if (isNewerVersion(appVersion, relOpt.TagName)) {
                const rel_1 = relOpt;
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, rel_1, rel_1, false, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, toText(printf("Update available: %s — click the glowing Percadyn logo to install"))(rel_1.TagName), model.NextIdCounter), Cmd_none()];
            }
            else {
                const rel_2 = relOpt;
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, undefined, rel_2, false, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
        }
        case 121:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(4, []), model.Toast, model.NextIdCounter), Cmd_none()];
        case 122:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, true, "Launching detached updater on local host...", model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_OfPromise_perform(triggerNativeUpdate, model.Project.Audio.NativeHostUrl, (Item_11) => (new Msg(123, [Item_11])))];
        case 123:
            if (msg.fields[0]) {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, true, "Updater is running in a separate window. Waiting for the updated Percadyn Studio host to come back online...", model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_ofEffect((dispatch_13) => {
                    window.setTimeout(() => {
                        dispatch_13(new Msg(124, []));
                    }, 4500);
                })];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, false, "Could not reach percadyn-host /api/update. Copy and run the one-line command below to update manually.", model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, model.Toast, model.NextIdCounter), Cmd_none()];
            }
        case 124:
            if (!model.IsUpdating) {
                return [model, Cmd_none()];
            }
            else {
                return [model, Cmd_ofEffect((dispatch_14) => {
                    const p_12 = checkHealth(model.Project.Audio.NativeHostUrl);
                    p_12.then((statusOpt_1) => {
                        let arg_29;
                        if (statusOpt_1 == null) {
                            window.setTimeout(() => {
                                dispatch_14(new Msg(124, []));
                            }, 2500);
                        }
                        else {
                            const bust = ~~toInt32(toUnixTimeSeconds(utcNow())) | 0;
                            window.location.replace((arg_29 = window.location.origin, toText(printf("%s/?v=%d"))(arg_29)(bust)));
                        }
                    });
                })];
            }
        case 125: {
            navigator.clipboard && navigator.clipboard.writeText(msg.fields[1]);
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, ("Copied " + msg.fields[0]) + " to clipboard", model.NextIdCounter), Cmd_none()];
        }
        case 126:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, new ActiveModal(0, []), model.Toast, model.NextIdCounter), Cmd_none()];
        case 127:
            return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, undefined, model.NextIdCounter), Cmd_none()];
        default: {
            const matchValue = model.UndoStack;
            if (!isEmpty(matchValue)) {
                const rest = tail(matchValue);
                const prevDoc = head(matchValue);
                const nextSel = exists((t) => (t.Id === model.SelectedTrackId), prevDoc.Tracks) ? model.SelectedTrackId : defaultArg(map_1((t_1) => t_1.Id, tryHead(prevDoc.Tracks)), "");
                const nextGrp = filter_1((gid) => exists((g) => (g.Id === gid), prevDoc.Groups), model.SelectedGroupId);
                updateTransportParams(prevDoc.Transport, prevDoc.Audio.LookaheadMs, model.Direction);
                return [syncAndStore(new Model(prevDoc, nextSel, nextGrp, rest, truncate(60, cons(model.Project, model.RedoStack)), "", model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, (arg = (length(rest) | 0), (arg_1 = ((length(rest) === 1) ? "" : "s"), toText(printf("Undo (%d step%s left)"))(arg)(arg_1))), model.NextIdCounter)), Cmd_none()];
            }
            else {
                return [new Model(model.Project, model.SelectedTrackId, model.SelectedGroupId, model.UndoStack, model.RedoStack, model.LastUndoKey, model.LastUndoMs, model.IsPlaying, model.Direction, model.PlayheadStep, model.ActiveBrush, model.BrushVelocity, model.EucBeats, model.EucSteps, model.EucRotation, model.ShowPhaseOverlay, model.ShowMixer, model.InspectorTargetMaster, model.ActiveMobileTab, model.IsRecording, model.IsRecordingVideo, model.RecordSource, model.RecordError, model.LastWavAvailable, model.ClipCounter, model.NativeHost, model.PluginCatalog, model.IsScanningPlugins, model.NewIgnoreDraft, model.LastOscMessage, model.AvailableUpdate, model.LatestRelease, model.IsCheckingUpdate, model.IsUpdating, model.UpdateStatusMsg, model.AudioInputs, model.AudioOutputs, model.MidiOutputs, model.MasterLevel, model.TrackLevels, model.ScopeSamples, model.TriggerFlashes, model.Modal, "Nothing to undo", model.NextIdCounter), Cmd_none()];
            }
        }
    }
}

/**
 * Elmish subscriptions: 20Hz peak metering, 7Hz inbound UDP OSC 1.0 polling, and DAW keyboard shortcuts.
 */
export function subscribe(_model) {
    return ofArray([[singleton("meters"), (dispatch) => {
        dispatchRef = dispatch;
        const timerId = window.setInterval(() => {
            if (latestModelRef == null) {
            }
            else {
                dispatch(new Msg(99, [getMeters(map((t) => t.Id, latestModelRef.Project.Tracks))]));
            }
        }, 55);
        return {
            Dispose() {
                window.clearInterval(timerId);
            },
        };
    }], [singleton("osc"), (dispatch_1) => {
        let inflight = false;
        const timerId_1 = window.setInterval(() => {
            let m_1;
            let matchResult, m_2;
            if (latestModelRef != null) {
                if ((m_1 = latestModelRef, ((m_1.NativeHost != null) && m_1.Project.Audio.Osc.Enabled) && !inflight)) {
                    matchResult = 0;
                    m_2 = latestModelRef;
                }
                else {
                    matchResult = 1;
                }
            }
            else {
                matchResult = 1;
            }
            switch (matchResult) {
                case 0: {
                    inflight = true;
                    const p = pollOscEvents(m_2.Project.Audio.NativeHostUrl);
                    p.then((evs) => {
                        inflight = false;
                        if (!isEmpty(evs)) {
                            dispatch_1(new Msg(96, [evs]));
                        }
                    });
                    break;
                }
                case 1: {
                    break;
                }
            }
        }, 140);
        return {
            Dispose() {
                window.clearInterval(timerId_1);
            },
        };
    }], [singleton("keys"), (dispatch_2) => {
        const onKeyDown = (rawEv) => {
            let el, tag, k;
            const ev = rawEv;
            const key = ev.key;
            if (key === "Escape") {
                let matchResult_1, m_4;
                if (latestModelRef != null) {
                    if (!equals(latestModelRef.Modal, new ActiveModal(0, []))) {
                        matchResult_1 = 0;
                        m_4 = latestModelRef;
                    }
                    else {
                        matchResult_1 = 1;
                    }
                }
                else {
                    matchResult_1 = 1;
                }
                switch (matchResult_1) {
                    case 0: {
                        ev.preventDefault();
                        dispatch_2(new Msg(126, []));
                        break;
                    }
                    case 1: {
                        break;
                    }
                }
            }
            else if (!((ev.target == null) ? false : ((el = ev.target, (tag = ((el.tagName == null) ? "" : el.tagName.toUpperCase()), (((tag === "INPUT") ? true : (tag === "TEXTAREA")) ? true : (tag === "SELECT")) ? true : el.isContentEditable))))) {
                const modKey = ev.ctrlKey ? true : ev.metaKey;
                if (latestModelRef != null) {
                    const m_5 = latestModelRef;
                    if (modKey) {
                        const matchValue = key.toLowerCase();
                        switch (matchValue) {
                            case "z": {
                                if (ev.shiftKey) {
                                    ev.preventDefault();
                                    dispatch_2(new Msg(1, []));
                                }
                                else {
                                    ev.preventDefault();
                                    dispatch_2(new Msg(0, []));
                                }
                                break;
                            }
                            case "y": {
                                ev.preventDefault();
                                dispatch_2(new Msg(1, []));
                                break;
                            }
                            case "s": {
                                ev.preventDefault();
                                dispatch_2(new Msg(117, []));
                                break;
                            }
                            default:
                                undefined;
                        }
                    }
                    else if (equals(m_5.Modal, new ActiveModal(0, [])) && !ev.altKey) {
                        let matchResult_2;
                        switch (key) {
                            case " ": {
                                matchResult_2 = 0;
                                break;
                            }
                            case "0":
                            case "Home":
                            case "Enter": {
                                matchResult_2 = 1;
                                break;
                            }
                            case "r":
                            case "R": {
                                matchResult_2 = 2;
                                break;
                            }
                            case "c":
                            case "C": {
                                matchResult_2 = 3;
                                break;
                            }
                            case ",":
                            case "ArrowLeft": {
                                matchResult_2 = 4;
                                break;
                            }
                            case ".":
                            case "ArrowRight": {
                                matchResult_2 = 5;
                                break;
                            }
                            case "m":
                            case "M": {
                                matchResult_2 = 6;
                                break;
                            }
                            case "s":
                            case "S": {
                                matchResult_2 = 7;
                                break;
                            }
                            case "b":
                            case "B": {
                                matchResult_2 = 8;
                                break;
                            }
                            case "w":
                            case "W": {
                                matchResult_2 = 9;
                                break;
                            }
                            case "e":
                            case "E": {
                                matchResult_2 = 10;
                                break;
                            }
                            case "?": {
                                matchResult_2 = 11;
                                break;
                            }
                            default:
                                if ((k = key, ((k.length === 1) && (k[0] >= "1")) && (k[0] <= "9"))) {
                                    matchResult_2 = 12;
                                }
                                else {
                                    matchResult_2 = 13;
                                }
                        }
                        switch (matchResult_2) {
                            case 0: {
                                ev.preventDefault();
                                if (ev.shiftKey) {
                                    if (m_5.IsPlaying && equals(m_5.Direction, new PlayDirection(1, []))) {
                                        dispatch_2(new Msg(3, []));
                                    }
                                    else {
                                        dispatch_2(new Msg(4, [new PlayDirection(1, [])]));
                                    }
                                }
                                else {
                                    dispatch_2(new Msg(3, []));
                                }
                                break;
                            }
                            case 1: {
                                ev.preventDefault();
                                dispatch_2(new Msg(7, []));
                                break;
                            }
                            case 2: {
                                ev.preventDefault();
                                dispatch_2(new Msg(77, []));
                                break;
                            }
                            case 3: {
                                ev.preventDefault();
                                dispatch_2(new Msg(13, []));
                                break;
                            }
                            case 4: {
                                ev.preventDefault();
                                dispatch_2(new Msg(6, [new PlayDirection(1, [])]));
                                break;
                            }
                            case 5: {
                                ev.preventDefault();
                                dispatch_2(new Msg(6, [new PlayDirection(0, [])]));
                                break;
                            }
                            case 6: {
                                ev.preventDefault();
                                const matchValue_1 = m_5.SelectedGroupId;
                                if (matchValue_1 == null) {
                                    if (m_5.SelectedTrackId !== "") {
                                        dispatch_2(new Msg(53, [m_5.SelectedTrackId]));
                                    }
                                }
                                else {
                                    dispatch_2(new Msg(25, [matchValue_1]));
                                }
                                break;
                            }
                            case 7: {
                                ev.preventDefault();
                                const matchValue_2 = m_5.SelectedGroupId;
                                if (matchValue_2 == null) {
                                    if (m_5.SelectedTrackId !== "") {
                                        dispatch_2(new Msg(54, [m_5.SelectedTrackId]));
                                    }
                                }
                                else {
                                    dispatch_2(new Msg(26, [matchValue_2]));
                                }
                                break;
                            }
                            case 8: {
                                ev.preventDefault();
                                dispatch_2(new Msg(40, [new BrushTool(0, [m_5.BrushVelocity])]));
                                break;
                            }
                            case 9: {
                                ev.preventDefault();
                                dispatch_2(new Msg(40, [new BrushTool(1, [])]));
                                break;
                            }
                            case 10: {
                                ev.preventDefault();
                                dispatch_2(new Msg(40, [new BrushTool(2, [])]));
                                break;
                            }
                            case 11: {
                                ev.preventDefault();
                                dispatch_2(new Msg(2, []));
                                break;
                            }
                            case 12: {
                                const idx = (~~key[0].charCodeAt(0) - ~~"1".charCodeAt(0)) | 0;
                                if ((idx >= 0) && (idx < length(m_5.Project.Tracks))) {
                                    ev.preventDefault();
                                    dispatch_2(new Msg(14, [item(idx, m_5.Project.Tracks).Id]));
                                }
                                break;
                            }
                            case 13: {
                                break;
                            }
                        }
                    }
                }
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return {
            Dispose() {
                window.removeEventListener("keydown", onKeyDown);
            },
        };
    }]]);
}

