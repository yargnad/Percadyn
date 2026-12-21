namespace Percadyn.Domain

/// Cell occupancy inside a Permutation Cellular Automata grid.
/// Velocities are 1..9 (default 8) so every active cell preserves its dynamic expression through permutations.
type CellState =
    | Silent
    | Active of velocity: int
    | Wall

/// Even = (0,0) block alignment, Odd = (1,1) shifted toroidal block alignment.
type MargolusPhase =
    | Even
    | Odd

/// Strictly bijective, mass-conserving 2x2 Margolus block rules.
type RuleKind =
    | SingleRotation
    | BilliardBall
    | Critters
    | Tron
    | SwapDiag
    | MargolusDiffusion

/// How the PCA grid generates musical note events.
type TriggerMode =
    | ColumnSweep
    | CollisionTrigger
    | Hybrid

/// Time-symmetric transport direction.
type PlayDirection =
    | Forward
    | Reverse

/// Musical scales supported by the global quantizer.
type ScaleKind =
    | Chromatic
    | Major
    | NaturalMinor
    | PentatonicMinor
    | PentatonicMajor
    | Dorian
    | Phrygian
    | Lydian
    | Mixolydian
    | HarmonicMinor
    | WholeTone
    | Hirajoshi

/// Root pitch class (C = 0 .. B = 11).
type PitchClass =
    | C | Cs | D | Ds | E | F | Fs | G | Gs | A | As | B

/// Supported instrument and FX plugin formats.
type PluginFormat =
    | BuiltIn
    | VST3
    | AU
    | CLAP
    | LV2
    | LADSPA
    | WAM2
    | MIDI

type AudioBackendMode =
    | WebAudioOnly
    | NativeHostOnly
    | HybridEngine

/// 2x2 Margolus neighborhood block.
type Block2x2 = {
    TL: CellState
    TR: CellState
    BL: CellState
    BR: CellState
}

/// Immutable toroidal 2D PCA grid with exact generation counter for time-symmetric scrubbing.
type PcaGrid = {
    Width: int
    Height: int
    Cells: CellState array
    Generation: int
}

/// Interactive painting tool on the PCA canvas.
type BrushTool =
    | PaintNote of velocity: int
    | PaintWall
    | Erase
    | StampGlider
    | StampOrbit
    | StampCross
    | StampEuclidean of beats: int * steps: int * rotation: int

type PcaTrackConfig = {
    Rule: RuleKind
    TriggerMode: TriggerMode
    BaseOctave: int
    StepDivision: int
    EvolveEvery: int
    Grid: PcaGrid
    SeedGrid: PcaGrid
}

type PluginSlot = {
    Id: string
    Format: PluginFormat
    PluginId: string
    Name: string
    Vendor: string
    BinaryPath: string option
    Enabled: bool
    Mix: float
    Params: Map<string, float>
}

type InstrumentConfig = {
    Format: PluginFormat
    PluginId: string
    Name: string
    MidiChannel: int
    MidiOutputId: string option
    Params: Map<string, float>
}

type AudioClip = {
    Id: string
    Name: string
    FilePath: string option
    StartStep: int
    DurationSec: float
    SampleRate: int
    GainDb: float
    Loop: bool
    WaveformPeaks: float array
}

type TrackMixer = {
    VolumeDb: float
    Pan: float
    Mute: bool
    Solo: bool
    RecordArm: bool
    MonitorInput: bool
    SendReverb: float
    SendDelay: float
}

type VideoSynthEngine =
    | ReactionLattice
    | KaleidoScope
    | OscilloLissajous
    | SpectralTerrain
    | CyberFeedback
    | RaymarchOrb
    | PlasmaFluid

type VideoBlendMode =
    | BlendNormal
    | BlendScreen
    | BlendAdd
    | BlendMultiply
    | BlendDifference
    | BlendOverlay

type VideoBus =
    | VideoBusA
    | VideoBusB
    | VideoBusOverlay

type VideoTrackConfig = {
    Engine: VideoSynthEngine
    SourceTrackId: string option
    AudioReactivity: float
    PcaCoupling: float
    Feedback: float
    Symmetry: int
    Speed: float
    HueShift: float
    Scanlines: float
    Bloom: float
    Opacity: float
    BlendMode: VideoBlendMode
    Bus: VideoBus
    ChromaSplit: float
    Glitch: float
}

type TrackKind =
    | PcaTrack of PcaTrackConfig * InstrumentConfig
    | AudioTrack of AudioClip list
    | VideoTrack of VideoTrackConfig

type TrackGroup = {
    Id: string
    Name: string
    Color: string
    Collapsed: bool
    VolumeDb: float
    Mute: bool
    Solo: bool
    FxChain: PluginSlot list
    AutoCrossfadeVideo: bool
    CrossfadeBars: int
    CrossfadeDurationSec: float
}

type Track = {
    Id: string
    Name: string
    Color: string
    GroupId: string option
    Mixer: TrackMixer
    Kind: TrackKind
    FxChain: PluginSlot list
}

type PluginPaths = {
    Vst3: string list
    Au: string list
    Clap: string list
    Lv2: string list
    Ladspa: string list
    Wam2: string list
}

type OscSettings = {
    Enabled: bool
    ListenPort: int
    TargetHost: string
    TargetPort: int
    SendNotes: bool
    SendClock: bool
}

type AudioSettings = {
    Backend: AudioBackendMode
    NativeHostUrl: string
    SampleRate: int
    BufferSize: int
    BitDepth: int
    LookaheadMs: float
    InputDeviceId: string
    OutputDeviceId: string
    TuningHz: float
    SafePluginScan: bool
    IgnoredPlugins: string list
    PluginPaths: PluginPaths
    Osc: OscSettings
}

type TimeSignature = {
    Numerator: int
    Denominator: int
}

type TransportSettings = {
    Bpm: float
    TimeSignature: TimeSignature
    Swing: float
    RootNote: PitchClass
    Scale: ScaleKind
    MetronomeEnabled: bool
    CountInBars: int
}

type MasterBus = {
    VolumeDb: float
    LimiterEnabled: bool
    LimiterCeilingDb: float
    AuxReverbDecay: float
    AuxDelayDivision: string
    FxChain: PluginSlot list
}

type VideoMasterConfig = {
    CompositeAll: bool
    Crossfader: float
    ActiveSceneTrackId: string option
    AutoCycleEnabled: bool
    AutoCycleBars: int
    TransitionSec: float
    MasterBloom: float
    MasterScanlines: float
}

type ProjectMeta = {
    Title: string
    Author: string
    Description: string
    Tags: string list
    CreatedAt: string
    UpdatedAt: string
}

type ProjectDocument = {
    SchemaVersion: string
    Meta: ProjectMeta
    Audio: AudioSettings
    Transport: TransportSettings
    Groups: TrackGroup list
    Tracks: Track list
    Master: MasterBus
    VideoMaster: VideoMasterConfig
}

/// Result of advancing or reversing a PCA generation, including cells that moved/collided for CollisionTrigger audio.
type StepResult = {
    Grid: PcaGrid
    PhaseUsed: MargolusPhase
    ChangedCoords: (int * int * int) list // (x, y, velocity)
}

/// Discovered plugin descriptor (built-in, WAM2, or scanned by native percadyn-host).
type PluginParameterDesc = {
    Id: string
    Name: string
    Min: float
    Max: float
    DefaultValue: float
    Unit: string
}

type DiscoveredPlugin = {
    PluginId: string
    Name: string
    Vendor: string
    Format: PluginFormat
    IsInstrument: bool
    Category: string
    BinaryPath: string option
    Parameters: PluginParameterDesc list
}
