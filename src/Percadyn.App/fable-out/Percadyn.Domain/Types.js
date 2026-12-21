import { Record, Union } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { tuple_type, list_type, class_type, float64_type, bool_type, option_type, string_type, array_type, record_type, union_type, int32_type } from "../fable_modules/fable-library-js.4.24.0/Reflection.js";

export class CellState extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Silent", "Active", "Wall"];
    }
}

export function CellState_$reflection() {
    return union_type("Percadyn.Domain.CellState", [], CellState, () => [[], [["velocity", int32_type]], []]);
}

export class MargolusPhase extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Even", "Odd"];
    }
}

export function MargolusPhase_$reflection() {
    return union_type("Percadyn.Domain.MargolusPhase", [], MargolusPhase, () => [[], []]);
}

export class RuleKind extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["SingleRotation", "BilliardBall", "Critters", "Tron", "SwapDiag", "MargolusDiffusion"];
    }
}

export function RuleKind_$reflection() {
    return union_type("Percadyn.Domain.RuleKind", [], RuleKind, () => [[], [], [], [], [], []]);
}

export class TriggerMode extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["ColumnSweep", "CollisionTrigger", "Hybrid"];
    }
}

export function TriggerMode_$reflection() {
    return union_type("Percadyn.Domain.TriggerMode", [], TriggerMode, () => [[], [], []]);
}

export class PlayDirection extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Forward", "Reverse"];
    }
}

export function PlayDirection_$reflection() {
    return union_type("Percadyn.Domain.PlayDirection", [], PlayDirection, () => [[], []]);
}

export class ScaleKind extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Chromatic", "Major", "NaturalMinor", "PentatonicMinor", "PentatonicMajor", "Dorian", "Phrygian", "Lydian", "Mixolydian", "HarmonicMinor", "WholeTone", "Hirajoshi"];
    }
}

export function ScaleKind_$reflection() {
    return union_type("Percadyn.Domain.ScaleKind", [], ScaleKind, () => [[], [], [], [], [], [], [], [], [], [], [], []]);
}

export class PitchClass extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"];
    }
}

export function PitchClass_$reflection() {
    return union_type("Percadyn.Domain.PitchClass", [], PitchClass, () => [[], [], [], [], [], [], [], [], [], [], [], []]);
}

export class PluginFormat extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["BuiltIn", "VST3", "AU", "CLAP", "LV2", "LADSPA", "WAM2", "MIDI"];
    }
}

export function PluginFormat_$reflection() {
    return union_type("Percadyn.Domain.PluginFormat", [], PluginFormat, () => [[], [], [], [], [], [], [], []]);
}

export class AudioBackendMode extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["WebAudioOnly", "NativeHostOnly", "HybridEngine"];
    }
}

export function AudioBackendMode_$reflection() {
    return union_type("Percadyn.Domain.AudioBackendMode", [], AudioBackendMode, () => [[], [], []]);
}

export class Block2x2 extends Record {
    constructor(TL, TR, BL, BR) {
        super();
        this.TL = TL;
        this.TR = TR;
        this.BL = BL;
        this.BR = BR;
    }
}

export function Block2x2_$reflection() {
    return record_type("Percadyn.Domain.Block2x2", [], Block2x2, () => [["TL", CellState_$reflection()], ["TR", CellState_$reflection()], ["BL", CellState_$reflection()], ["BR", CellState_$reflection()]]);
}

export class PcaGrid extends Record {
    constructor(Width, Height, Cells, Generation) {
        super();
        this.Width = (Width | 0);
        this.Height = (Height | 0);
        this.Cells = Cells;
        this.Generation = (Generation | 0);
    }
}

export function PcaGrid_$reflection() {
    return record_type("Percadyn.Domain.PcaGrid", [], PcaGrid, () => [["Width", int32_type], ["Height", int32_type], ["Cells", array_type(CellState_$reflection())], ["Generation", int32_type]]);
}

export class BrushTool extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["PaintNote", "PaintWall", "Erase", "StampGlider", "StampOrbit", "StampCross", "StampEuclidean"];
    }
}

export function BrushTool_$reflection() {
    return union_type("Percadyn.Domain.BrushTool", [], BrushTool, () => [[["velocity", int32_type]], [], [], [], [], [], [["beats", int32_type], ["steps", int32_type], ["rotation", int32_type]]]);
}

export class PcaTrackConfig extends Record {
    constructor(Rule, TriggerMode, BaseOctave, StepDivision, EvolveEvery, Grid, SeedGrid) {
        super();
        this.Rule = Rule;
        this.TriggerMode = TriggerMode;
        this.BaseOctave = (BaseOctave | 0);
        this.StepDivision = (StepDivision | 0);
        this.EvolveEvery = (EvolveEvery | 0);
        this.Grid = Grid;
        this.SeedGrid = SeedGrid;
    }
}

export function PcaTrackConfig_$reflection() {
    return record_type("Percadyn.Domain.PcaTrackConfig", [], PcaTrackConfig, () => [["Rule", RuleKind_$reflection()], ["TriggerMode", TriggerMode_$reflection()], ["BaseOctave", int32_type], ["StepDivision", int32_type], ["EvolveEvery", int32_type], ["Grid", PcaGrid_$reflection()], ["SeedGrid", PcaGrid_$reflection()]]);
}

export class PluginSlot extends Record {
    constructor(Id, Format, PluginId, Name, Vendor, BinaryPath, Enabled, Mix, Params) {
        super();
        this.Id = Id;
        this.Format = Format;
        this.PluginId = PluginId;
        this.Name = Name;
        this.Vendor = Vendor;
        this.BinaryPath = BinaryPath;
        this.Enabled = Enabled;
        this.Mix = Mix;
        this.Params = Params;
    }
}

export function PluginSlot_$reflection() {
    return record_type("Percadyn.Domain.PluginSlot", [], PluginSlot, () => [["Id", string_type], ["Format", PluginFormat_$reflection()], ["PluginId", string_type], ["Name", string_type], ["Vendor", string_type], ["BinaryPath", option_type(string_type)], ["Enabled", bool_type], ["Mix", float64_type], ["Params", class_type("Microsoft.FSharp.Collections.FSharpMap`2", [string_type, float64_type])]]);
}

export class InstrumentConfig extends Record {
    constructor(Format, PluginId, Name, MidiChannel, MidiOutputId, Params) {
        super();
        this.Format = Format;
        this.PluginId = PluginId;
        this.Name = Name;
        this.MidiChannel = (MidiChannel | 0);
        this.MidiOutputId = MidiOutputId;
        this.Params = Params;
    }
}

export function InstrumentConfig_$reflection() {
    return record_type("Percadyn.Domain.InstrumentConfig", [], InstrumentConfig, () => [["Format", PluginFormat_$reflection()], ["PluginId", string_type], ["Name", string_type], ["MidiChannel", int32_type], ["MidiOutputId", option_type(string_type)], ["Params", class_type("Microsoft.FSharp.Collections.FSharpMap`2", [string_type, float64_type])]]);
}

export class AudioClip extends Record {
    constructor(Id, Name, FilePath, StartStep, DurationSec, SampleRate, GainDb, Loop, WaveformPeaks) {
        super();
        this.Id = Id;
        this.Name = Name;
        this.FilePath = FilePath;
        this.StartStep = (StartStep | 0);
        this.DurationSec = DurationSec;
        this.SampleRate = (SampleRate | 0);
        this.GainDb = GainDb;
        this.Loop = Loop;
        this.WaveformPeaks = WaveformPeaks;
    }
}

export function AudioClip_$reflection() {
    return record_type("Percadyn.Domain.AudioClip", [], AudioClip, () => [["Id", string_type], ["Name", string_type], ["FilePath", option_type(string_type)], ["StartStep", int32_type], ["DurationSec", float64_type], ["SampleRate", int32_type], ["GainDb", float64_type], ["Loop", bool_type], ["WaveformPeaks", array_type(float64_type)]]);
}

export class TrackMixer extends Record {
    constructor(VolumeDb, Pan, Mute, Solo, RecordArm, MonitorInput, SendReverb, SendDelay) {
        super();
        this.VolumeDb = VolumeDb;
        this.Pan = Pan;
        this.Mute = Mute;
        this.Solo = Solo;
        this.RecordArm = RecordArm;
        this.MonitorInput = MonitorInput;
        this.SendReverb = SendReverb;
        this.SendDelay = SendDelay;
    }
}

export function TrackMixer_$reflection() {
    return record_type("Percadyn.Domain.TrackMixer", [], TrackMixer, () => [["VolumeDb", float64_type], ["Pan", float64_type], ["Mute", bool_type], ["Solo", bool_type], ["RecordArm", bool_type], ["MonitorInput", bool_type], ["SendReverb", float64_type], ["SendDelay", float64_type]]);
}

export class VideoSynthEngine extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["ReactionLattice", "KaleidoScope", "OscilloLissajous", "SpectralTerrain", "CyberFeedback", "RaymarchOrb", "PlasmaFluid"];
    }
}

export function VideoSynthEngine_$reflection() {
    return union_type("Percadyn.Domain.VideoSynthEngine", [], VideoSynthEngine, () => [[], [], [], [], [], [], []]);
}

export class VideoBlendMode extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["BlendNormal", "BlendScreen", "BlendAdd", "BlendMultiply", "BlendDifference", "BlendOverlay"];
    }
}

export function VideoBlendMode_$reflection() {
    return union_type("Percadyn.Domain.VideoBlendMode", [], VideoBlendMode, () => [[], [], [], [], [], []]);
}

export class VideoBus extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["VideoBusA", "VideoBusB", "VideoBusOverlay"];
    }
}

export function VideoBus_$reflection() {
    return union_type("Percadyn.Domain.VideoBus", [], VideoBus, () => [[], [], []]);
}

export class VideoTrackConfig extends Record {
    constructor(Engine, SourceTrackId, AudioReactivity, PcaCoupling, Feedback, Symmetry, Speed, HueShift, Scanlines, Bloom, Opacity, BlendMode, Bus, ChromaSplit, Glitch) {
        super();
        this.Engine = Engine;
        this.SourceTrackId = SourceTrackId;
        this.AudioReactivity = AudioReactivity;
        this.PcaCoupling = PcaCoupling;
        this.Feedback = Feedback;
        this.Symmetry = (Symmetry | 0);
        this.Speed = Speed;
        this.HueShift = HueShift;
        this.Scanlines = Scanlines;
        this.Bloom = Bloom;
        this.Opacity = Opacity;
        this.BlendMode = BlendMode;
        this.Bus = Bus;
        this.ChromaSplit = ChromaSplit;
        this.Glitch = Glitch;
    }
}

export function VideoTrackConfig_$reflection() {
    return record_type("Percadyn.Domain.VideoTrackConfig", [], VideoTrackConfig, () => [["Engine", VideoSynthEngine_$reflection()], ["SourceTrackId", option_type(string_type)], ["AudioReactivity", float64_type], ["PcaCoupling", float64_type], ["Feedback", float64_type], ["Symmetry", int32_type], ["Speed", float64_type], ["HueShift", float64_type], ["Scanlines", float64_type], ["Bloom", float64_type], ["Opacity", float64_type], ["BlendMode", VideoBlendMode_$reflection()], ["Bus", VideoBus_$reflection()], ["ChromaSplit", float64_type], ["Glitch", float64_type]]);
}

export class TrackKind extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["PcaTrack", "AudioTrack", "VideoTrack"];
    }
}

export function TrackKind_$reflection() {
    return union_type("Percadyn.Domain.TrackKind", [], TrackKind, () => [[["Item1", PcaTrackConfig_$reflection()], ["Item2", InstrumentConfig_$reflection()]], [["Item", list_type(AudioClip_$reflection())]], [["Item", VideoTrackConfig_$reflection()]]]);
}

export class TrackGroup extends Record {
    constructor(Id, Name, Color, Collapsed, VolumeDb, Mute, Solo, FxChain, AutoCrossfadeVideo, CrossfadeBars, CrossfadeDurationSec) {
        super();
        this.Id = Id;
        this.Name = Name;
        this.Color = Color;
        this.Collapsed = Collapsed;
        this.VolumeDb = VolumeDb;
        this.Mute = Mute;
        this.Solo = Solo;
        this.FxChain = FxChain;
        this.AutoCrossfadeVideo = AutoCrossfadeVideo;
        this.CrossfadeBars = (CrossfadeBars | 0);
        this.CrossfadeDurationSec = CrossfadeDurationSec;
    }
}

export function TrackGroup_$reflection() {
    return record_type("Percadyn.Domain.TrackGroup", [], TrackGroup, () => [["Id", string_type], ["Name", string_type], ["Color", string_type], ["Collapsed", bool_type], ["VolumeDb", float64_type], ["Mute", bool_type], ["Solo", bool_type], ["FxChain", list_type(PluginSlot_$reflection())], ["AutoCrossfadeVideo", bool_type], ["CrossfadeBars", int32_type], ["CrossfadeDurationSec", float64_type]]);
}

export class Track extends Record {
    constructor(Id, Name, Color, GroupId, Mixer, Kind, FxChain) {
        super();
        this.Id = Id;
        this.Name = Name;
        this.Color = Color;
        this.GroupId = GroupId;
        this.Mixer = Mixer;
        this.Kind = Kind;
        this.FxChain = FxChain;
    }
}

export function Track_$reflection() {
    return record_type("Percadyn.Domain.Track", [], Track, () => [["Id", string_type], ["Name", string_type], ["Color", string_type], ["GroupId", option_type(string_type)], ["Mixer", TrackMixer_$reflection()], ["Kind", TrackKind_$reflection()], ["FxChain", list_type(PluginSlot_$reflection())]]);
}

export class PluginPaths extends Record {
    constructor(Vst3, Au, Clap, Lv2, Ladspa, Wam2) {
        super();
        this.Vst3 = Vst3;
        this.Au = Au;
        this.Clap = Clap;
        this.Lv2 = Lv2;
        this.Ladspa = Ladspa;
        this.Wam2 = Wam2;
    }
}

export function PluginPaths_$reflection() {
    return record_type("Percadyn.Domain.PluginPaths", [], PluginPaths, () => [["Vst3", list_type(string_type)], ["Au", list_type(string_type)], ["Clap", list_type(string_type)], ["Lv2", list_type(string_type)], ["Ladspa", list_type(string_type)], ["Wam2", list_type(string_type)]]);
}

export class OscSettings extends Record {
    constructor(Enabled, ListenPort, TargetHost, TargetPort, SendNotes, SendClock) {
        super();
        this.Enabled = Enabled;
        this.ListenPort = (ListenPort | 0);
        this.TargetHost = TargetHost;
        this.TargetPort = (TargetPort | 0);
        this.SendNotes = SendNotes;
        this.SendClock = SendClock;
    }
}

export function OscSettings_$reflection() {
    return record_type("Percadyn.Domain.OscSettings", [], OscSettings, () => [["Enabled", bool_type], ["ListenPort", int32_type], ["TargetHost", string_type], ["TargetPort", int32_type], ["SendNotes", bool_type], ["SendClock", bool_type]]);
}

export class AudioSettings extends Record {
    constructor(Backend, NativeHostUrl, SampleRate, BufferSize, BitDepth, LookaheadMs, InputDeviceId, OutputDeviceId, TuningHz, SafePluginScan, IgnoredPlugins, PluginPaths, Osc) {
        super();
        this.Backend = Backend;
        this.NativeHostUrl = NativeHostUrl;
        this.SampleRate = (SampleRate | 0);
        this.BufferSize = (BufferSize | 0);
        this.BitDepth = (BitDepth | 0);
        this.LookaheadMs = LookaheadMs;
        this.InputDeviceId = InputDeviceId;
        this.OutputDeviceId = OutputDeviceId;
        this.TuningHz = TuningHz;
        this.SafePluginScan = SafePluginScan;
        this.IgnoredPlugins = IgnoredPlugins;
        this.PluginPaths = PluginPaths;
        this.Osc = Osc;
    }
}

export function AudioSettings_$reflection() {
    return record_type("Percadyn.Domain.AudioSettings", [], AudioSettings, () => [["Backend", AudioBackendMode_$reflection()], ["NativeHostUrl", string_type], ["SampleRate", int32_type], ["BufferSize", int32_type], ["BitDepth", int32_type], ["LookaheadMs", float64_type], ["InputDeviceId", string_type], ["OutputDeviceId", string_type], ["TuningHz", float64_type], ["SafePluginScan", bool_type], ["IgnoredPlugins", list_type(string_type)], ["PluginPaths", PluginPaths_$reflection()], ["Osc", OscSettings_$reflection()]]);
}

export class TimeSignature extends Record {
    constructor(Numerator, Denominator) {
        super();
        this.Numerator = (Numerator | 0);
        this.Denominator = (Denominator | 0);
    }
}

export function TimeSignature_$reflection() {
    return record_type("Percadyn.Domain.TimeSignature", [], TimeSignature, () => [["Numerator", int32_type], ["Denominator", int32_type]]);
}

export class TransportSettings extends Record {
    constructor(Bpm, TimeSignature, Swing, RootNote, Scale, MetronomeEnabled, CountInBars) {
        super();
        this.Bpm = Bpm;
        this.TimeSignature = TimeSignature;
        this.Swing = Swing;
        this.RootNote = RootNote;
        this.Scale = Scale;
        this.MetronomeEnabled = MetronomeEnabled;
        this.CountInBars = (CountInBars | 0);
    }
}

export function TransportSettings_$reflection() {
    return record_type("Percadyn.Domain.TransportSettings", [], TransportSettings, () => [["Bpm", float64_type], ["TimeSignature", TimeSignature_$reflection()], ["Swing", float64_type], ["RootNote", PitchClass_$reflection()], ["Scale", ScaleKind_$reflection()], ["MetronomeEnabled", bool_type], ["CountInBars", int32_type]]);
}

export class MasterBus extends Record {
    constructor(VolumeDb, LimiterEnabled, LimiterCeilingDb, AuxReverbDecay, AuxDelayDivision, FxChain) {
        super();
        this.VolumeDb = VolumeDb;
        this.LimiterEnabled = LimiterEnabled;
        this.LimiterCeilingDb = LimiterCeilingDb;
        this.AuxReverbDecay = AuxReverbDecay;
        this.AuxDelayDivision = AuxDelayDivision;
        this.FxChain = FxChain;
    }
}

export function MasterBus_$reflection() {
    return record_type("Percadyn.Domain.MasterBus", [], MasterBus, () => [["VolumeDb", float64_type], ["LimiterEnabled", bool_type], ["LimiterCeilingDb", float64_type], ["AuxReverbDecay", float64_type], ["AuxDelayDivision", string_type], ["FxChain", list_type(PluginSlot_$reflection())]]);
}

export class VideoMasterConfig extends Record {
    constructor(CompositeAll, Crossfader, ActiveSceneTrackId, AutoCycleEnabled, AutoCycleBars, TransitionSec, MasterBloom, MasterScanlines) {
        super();
        this.CompositeAll = CompositeAll;
        this.Crossfader = Crossfader;
        this.ActiveSceneTrackId = ActiveSceneTrackId;
        this.AutoCycleEnabled = AutoCycleEnabled;
        this.AutoCycleBars = (AutoCycleBars | 0);
        this.TransitionSec = TransitionSec;
        this.MasterBloom = MasterBloom;
        this.MasterScanlines = MasterScanlines;
    }
}

export function VideoMasterConfig_$reflection() {
    return record_type("Percadyn.Domain.VideoMasterConfig", [], VideoMasterConfig, () => [["CompositeAll", bool_type], ["Crossfader", float64_type], ["ActiveSceneTrackId", option_type(string_type)], ["AutoCycleEnabled", bool_type], ["AutoCycleBars", int32_type], ["TransitionSec", float64_type], ["MasterBloom", float64_type], ["MasterScanlines", float64_type]]);
}

export class ProjectMeta extends Record {
    constructor(Title, Author, Description, Tags, CreatedAt, UpdatedAt) {
        super();
        this.Title = Title;
        this.Author = Author;
        this.Description = Description;
        this.Tags = Tags;
        this.CreatedAt = CreatedAt;
        this.UpdatedAt = UpdatedAt;
    }
}

export function ProjectMeta_$reflection() {
    return record_type("Percadyn.Domain.ProjectMeta", [], ProjectMeta, () => [["Title", string_type], ["Author", string_type], ["Description", string_type], ["Tags", list_type(string_type)], ["CreatedAt", string_type], ["UpdatedAt", string_type]]);
}

export class ProjectDocument extends Record {
    constructor(SchemaVersion, Meta, Audio, Transport, Groups, Tracks, Master, VideoMaster) {
        super();
        this.SchemaVersion = SchemaVersion;
        this.Meta = Meta;
        this.Audio = Audio;
        this.Transport = Transport;
        this.Groups = Groups;
        this.Tracks = Tracks;
        this.Master = Master;
        this.VideoMaster = VideoMaster;
    }
}

export function ProjectDocument_$reflection() {
    return record_type("Percadyn.Domain.ProjectDocument", [], ProjectDocument, () => [["SchemaVersion", string_type], ["Meta", ProjectMeta_$reflection()], ["Audio", AudioSettings_$reflection()], ["Transport", TransportSettings_$reflection()], ["Groups", list_type(TrackGroup_$reflection())], ["Tracks", list_type(Track_$reflection())], ["Master", MasterBus_$reflection()], ["VideoMaster", VideoMasterConfig_$reflection()]]);
}

export class StepResult extends Record {
    constructor(Grid, PhaseUsed, ChangedCoords) {
        super();
        this.Grid = Grid;
        this.PhaseUsed = PhaseUsed;
        this.ChangedCoords = ChangedCoords;
    }
}

export function StepResult_$reflection() {
    return record_type("Percadyn.Domain.StepResult", [], StepResult, () => [["Grid", PcaGrid_$reflection()], ["PhaseUsed", MargolusPhase_$reflection()], ["ChangedCoords", list_type(tuple_type(int32_type, int32_type, int32_type))]]);
}

export class PluginParameterDesc extends Record {
    constructor(Id, Name, Min, Max, DefaultValue, Unit) {
        super();
        this.Id = Id;
        this.Name = Name;
        this.Min = Min;
        this.Max = Max;
        this.DefaultValue = DefaultValue;
        this.Unit = Unit;
    }
}

export function PluginParameterDesc_$reflection() {
    return record_type("Percadyn.Domain.PluginParameterDesc", [], PluginParameterDesc, () => [["Id", string_type], ["Name", string_type], ["Min", float64_type], ["Max", float64_type], ["DefaultValue", float64_type], ["Unit", string_type]]);
}

export class DiscoveredPlugin extends Record {
    constructor(PluginId, Name, Vendor, Format, IsInstrument, Category, BinaryPath, Parameters) {
        super();
        this.PluginId = PluginId;
        this.Name = Name;
        this.Vendor = Vendor;
        this.Format = Format;
        this.IsInstrument = IsInstrument;
        this.Category = Category;
        this.BinaryPath = BinaryPath;
        this.Parameters = Parameters;
    }
}

export function DiscoveredPlugin_$reflection() {
    return record_type("Percadyn.Domain.DiscoveredPlugin", [], DiscoveredPlugin, () => [["PluginId", string_type], ["Name", string_type], ["Vendor", string_type], ["Format", PluginFormat_$reflection()], ["IsInstrument", bool_type], ["Category", string_type], ["BinaryPath", option_type(string_type)], ["Parameters", list_type(PluginParameterDesc_$reflection())]]);
}

