namespace Percadyn.Domain

/// Curated built-in plugins, WAM2 open-source module definitions, starter presets, and track factories.
module Presets =

    let appVersion = "1.2.2"
    let githubRepo = "yargnad/Percadyn"

    let defaultOsc : OscSettings = {
        Enabled = false
        ListenPort = 8000
        TargetHost = "127.0.0.1"
        TargetPort = 9000
        SendNotes = true
        SendClock = true
    }

    let allVideoEngines : VideoSynthEngine list = [
        ReactionLattice
        KaleidoScope
        OscilloLissajous
        SpectralTerrain
        CyberFeedback
    ]

    let videoEngineName = function
        | ReactionLattice -> "Reaction Lattice"
        | KaleidoScope -> "Kaleido Scope"
        | OscilloLissajous -> "Oscillo Lissajous"
        | SpectralTerrain -> "Spectral Terrain"
        | CyberFeedback -> "Cyber Feedback"

    let videoEngineDescription = function
        | ReactionLattice -> "Margolus collision ripples & glowing cellular wave interference"
        | KaleidoScope -> "Polar N-fold audio-reactive symmetry mandala coupled to PCA lattice"
        | OscilloLissajous -> "Phosphor CRT vector Lissajous & live stereo waveform oscilloscope"
        | SpectralTerrain -> "Perspective 3D audio-reactive wireframe terrain with PCA beacons"
        | CyberFeedback -> "LZX-style recursive analog video-feedback tunnel & hue warp"

    let parseSemver (raw: string) : int * int * int =
        let cleaned = raw.Trim().TrimStart('v', 'V')
        let core =
            match cleaned.IndexOf('-') with
            | i when i >= 0 -> cleaned.Substring(0, i)
            | _ -> cleaned
        let parts = core.Split('.')
        let read i =
            if i < parts.Length then
                match System.Int32.TryParse(parts.[i]) with
                | true, n -> n
                | _ -> 0
            else 0
        read 0, read 1, read 2

    let isNewerVersion (currentVer: string) (candidateVer: string) : bool =
        let c1, c2, c3 = parseSemver currentVer
        let n1, n2, n3 = parseSemver candidateVer
        (n1, n2, n3) > (c1, c2, c3)

    let builtInPlugins : DiscoveredPlugin list = [
        // --- Instruments ---
        {
            PluginId = "percadyn.synth.fm-bell"
            Name = "FM Glass Pluck"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = true
            Category = "FM Synthesizer"
            BinaryPath = None
            Parameters = [
                { Id = "harmonicity"; Name = "Harmonicity"; Min = 0.5; Max = 6.0; DefaultValue = 2.0; Unit = "x" }
                { Id = "modIndex"; Name = "FM Index"; Min = 0.0; Max = 10.0; DefaultValue = 3.2; Unit = "" }
                { Id = "attack"; Name = "Attack"; Min = 0.002; Max = 0.5; DefaultValue = 0.005; Unit = "s" }
                { Id = "decay"; Name = "Decay"; Min = 0.05; Max = 2.0; DefaultValue = 0.42; Unit = "s" }
                { Id = "release"; Name = "Release"; Min = 0.05; Max = 2.5; DefaultValue = 0.55; Unit = "s" }
                { Id = "cutoff"; Name = "Brightness"; Min = 200.0; Max = 12000.0; DefaultValue = 4200.0; Unit = "Hz" }
            ]
        }
        {
            PluginId = "percadyn.synth.analog"
            Name = "Analog Sub Mono"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = true
            Category = "Subtractive Synth"
            BinaryPath = None
            Parameters = [
                { Id = "detune"; Name = "Detune"; Min = 0.0; Max = 40.0; DefaultValue = 8.0; Unit = "ct" }
                { Id = "cutoff"; Name = "Filter Cutoff"; Min = 80.0; Max = 9000.0; DefaultValue = 680.0; Unit = "Hz" }
                { Id = "resonance"; Name = "Resonance"; Min = 0.5; Max = 16.0; DefaultValue = 3.5; Unit = "Q" }
                { Id = "attack"; Name = "Attack"; Min = 0.002; Max = 0.6; DefaultValue = 0.01; Unit = "s" }
                { Id = "decay"; Name = "Decay"; Min = 0.04; Max = 1.5; DefaultValue = 0.28; Unit = "s" }
                { Id = "release"; Name = "Release"; Min = 0.04; Max = 2.0; DefaultValue = 0.22; Unit = "s" }
            ]
        }
        {
            PluginId = "percadyn.synth.percussion"
            Name = "Kinetic Perc Kit"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = true
            Category = "Drum Synthesizer"
            BinaryPath = None
            Parameters = [
                { Id = "punch"; Name = "Punch"; Min = 0.0; Max = 1.0; DefaultValue = 0.78; Unit = "" }
                { Id = "tone"; Name = "Tone"; Min = 0.0; Max = 1.0; DefaultValue = 0.52; Unit = "" }
                { Id = "decay"; Name = "Decay"; Min = 0.05; Max = 1.2; DefaultValue = 0.32; Unit = "s" }
            ]
        }
        {
            PluginId = "percadyn.synth.pad"
            Name = "Harmonic Pad"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = true
            Category = "Wavetable Synth"
            BinaryPath = None
            Parameters = [
                { Id = "detune"; Name = "Spread"; Min = 2.0; Max = 35.0; DefaultValue = 16.0; Unit = "ct" }
                { Id = "cutoff"; Name = "Warmth"; Min = 200.0; Max = 8000.0; DefaultValue = 2100.0; Unit = "Hz" }
                { Id = "attack"; Name = "Attack"; Min = 0.02; Max = 1.5; DefaultValue = 0.18; Unit = "s" }
                { Id = "release"; Name = "Release"; Min = 0.1; Max = 3.5; DefaultValue = 1.1; Unit = "s" }
            ]
        }
        {
            PluginId = "percadyn.midi.out"
            Name = "External MIDI Out"
            Vendor = "Web MIDI"
            Format = MIDI
            IsInstrument = true
            Category = "Hardware / DAW MIDI"
            BinaryPath = None
            Parameters = [
                { Id = "gateMs"; Name = "Note Gate"; Min = 30.0; Max = 1000.0; DefaultValue = 180.0; Unit = "ms" }
            ]
        }
        // --- Built-in Studio FX ---
        {
            PluginId = "percadyn.fx.eq3"
            Name = "3-Band Parametric EQ"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = false
            Category = "Equalizer"
            BinaryPath = None
            Parameters = [
                { Id = "lowGain"; Name = "Low Shelf"; Min = -15.0; Max = 15.0; DefaultValue = 0.0; Unit = "dB" }
                { Id = "midGain"; Name = "Mid Bell"; Min = -15.0; Max = 15.0; DefaultValue = 0.0; Unit = "dB" }
                { Id = "midFreq"; Name = "Mid Freq"; Min = 250.0; Max = 6000.0; DefaultValue = 1400.0; Unit = "Hz" }
                { Id = "highGain"; Name = "High Shelf"; Min = -15.0; Max = 15.0; DefaultValue = 0.0; Unit = "dB" }
            ]
        }
        {
            PluginId = "percadyn.fx.filter"
            Name = "Resonant Filter"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = false
            Category = "Filter"
            BinaryPath = None
            Parameters = [
                { Id = "cutoff"; Name = "Cutoff"; Min = 80.0; Max = 14000.0; DefaultValue = 2800.0; Unit = "Hz" }
                { Id = "resonance"; Name = "Resonance"; Min = 0.5; Max = 18.0; DefaultValue = 2.5; Unit = "Q" }
            ]
        }
        {
            PluginId = "percadyn.fx.saturation"
            Name = "Tape Saturation"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = false
            Category = "Drive / Saturation"
            BinaryPath = None
            Parameters = [
                { Id = "drive"; Name = "Drive"; Min = 0.0; Max = 1.0; DefaultValue = 0.35; Unit = "" }
                { Id = "tone"; Name = "Tone"; Min = 400.0; Max = 10000.0; DefaultValue = 2400.0; Unit = "Hz" }
            ]
        }
        {
            PluginId = "percadyn.fx.compressor"
            Name = "Studio Compressor"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = false
            Category = "Dynamics"
            BinaryPath = None
            Parameters = [
                { Id = "threshold"; Name = "Threshold"; Min = -48.0; Max = 0.0; DefaultValue = -16.0; Unit = "dB" }
                { Id = "ratio"; Name = "Ratio"; Min = 1.0; Max = 20.0; DefaultValue = 4.0; Unit = ":1" }
                { Id = "attack"; Name = "Attack"; Min = 0.001; Max = 0.2; DefaultValue = 0.01; Unit = "s" }
                { Id = "release"; Name = "Release"; Min = 0.02; Max = 1.0; DefaultValue = 0.15; Unit = "s" }
            ]
        }
        {
            PluginId = "percadyn.fx.delay"
            Name = "Ping-Pong Delay"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = false
            Category = "Time / Delay"
            BinaryPath = None
            Parameters = [
                { Id = "time"; Name = "Delay Time"; Min = 0.05; Max = 1.2; DefaultValue = 0.375; Unit = "s" }
                { Id = "feedback"; Name = "Feedback"; Min = 0.0; Max = 0.88; DefaultValue = 0.42; Unit = "" }
                { Id = "tone"; Name = "LP Damping"; Min = 400.0; Max = 12000.0; DefaultValue = 3200.0; Unit = "Hz" }
            ]
        }
        {
            PluginId = "percadyn.fx.reverb"
            Name = "Algorithmic Hall"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = false
            Category = "Space / Reverb"
            BinaryPath = None
            Parameters = [
                { Id = "decay"; Name = "Decay"; Min = 0.3; Max = 6.0; DefaultValue = 2.4; Unit = "s" }
                { Id = "damping"; Name = "Damping"; Min = 600.0; Max = 10000.0; DefaultValue = 4200.0; Unit = "Hz" }
            ]
        }
        {
            PluginId = "percadyn.fx.chorus"
            Name = "Ensemble Chorus"
            Vendor = "Percadyn"
            Format = BuiltIn
            IsInstrument = false
            Category = "Modulation"
            BinaryPath = None
            Parameters = [
                { Id = "rate"; Name = "LFO Rate"; Min = 0.1; Max = 6.0; DefaultValue = 1.1; Unit = "Hz" }
                { Id = "depth"; Name = "Depth"; Min = 0.001; Max = 0.015; DefaultValue = 0.004; Unit = "s" }
            ]
        }
        // --- WAM2 Open-Source Web Audio Module descriptor ---
        {
            PluginId = "wam2.webaudiomodules.faust.overdrive"
            Name = "WAM2 Faust Overdrive"
            Vendor = "WebAudioModules (Open Source)"
            Format = WAM2
            IsInstrument = false
            Category = "WAM2 Open Plugin"
            BinaryPath = None
            Parameters = [
                { Id = "drive"; Name = "Drive"; Min = 0.0; Max = 1.0; DefaultValue = 0.4; Unit = "" }
                { Id = "tone"; Name = "Tone"; Min = 500.0; Max = 9000.0; DefaultValue = 3000.0; Unit = "Hz" }
            ]
        }
    ]

    let defaultPluginPaths : PluginPaths = {
        Vst3 = [ "/Library/Audio/Plug-Ins/VST3"; "~/.vst3"; "/usr/lib/vst3"; "C:\\Program Files\\Common Files\\VST3" ]
        Au = [ "/Library/Audio/Plug-Ins/Components"; "~/Library/Audio/Plug-Ins/Components" ]
        Clap = [ "/Library/Audio/Plug-Ins/CLAP"; "~/.clap"; "/usr/lib/clap"; "C:\\Program Files\\Common Files\\CLAP" ]
        Lv2 = [ "/Library/Audio/Plug-Ins/LV2"; "~/.lv2"; "/usr/lib/lv2" ]
        Ladspa = [ "/usr/lib/ladspa"; "~/.ladspa" ]
        Wam2 = []
    }

    let createPluginSlot (id: string) (desc: DiscoveredPlugin) : PluginSlot =
        {
            Id = id
            Format = desc.Format
            PluginId = desc.PluginId
            Name = desc.Name
            Vendor = desc.Vendor
            BinaryPath = desc.BinaryPath
            Enabled = true
            Mix = if desc.Category.Contains("Delay") || desc.Category.Contains("Reverb") then 0.30 else 1.0
            Params = desc.Parameters |> List.map (fun p -> p.Id, p.DefaultValue) |> Map.ofList
        }

    let defaultProject () : ProjectDocument =
        let latticeGrid =
            Margolus.fromAsciiRows 16 12 [
                "................"
                "..8.......7....."
                "....8...W......."
                "......8...8....."
                ".7.............."
                ".......W....8..."
                "...8............"
                ".........8......"
                ".....7........7."
                "..........W....."
                "..8............."
                "................"
            ]
        let bassGrid =
            Margolus.fromAsciiRows 16 12 [
                "................"
                "................"
                "................"
                "................"
                "................"
                "................"
                "....7.......7..."
                "................"
                ".9......8......."
                "............8..."
                "....9..........."
                "................"
            ]
        let percGrid =
            Margolus.fromAsciiRows 16 12 [
                "................"
                "................"
                ".7...7...7...7.."
                "................"
                "....8.......8..."
                "................"
                "..6.....6...6..."
                "................"
                "....9.......9..."
                "................"
                "9.......9......."
                "................"
            ]

        {
            SchemaVersion = "1.0.0"
            Meta = {
                Title = "Orbital Polyrhythm"
                Author = "Percadyn Studio"
                Description = "Time-symmetric 3-voice Permutation Cellular Automata composition with reversible Margolus physics."
                Tags = [ "percadyn"; "pca"; "margolus"; "generative"; "reversible" ]
                CreatedAt = "2026-12-21T16:00:00Z"
                UpdatedAt = "2026-12-21T16:00:00Z"
            }
            Audio = {
                Backend = HybridEngine
                NativeHostUrl = "http://127.0.0.1:47820"
                SampleRate = 48000
                BufferSize = 256
                BitDepth = 24
                LookaheadMs = 100.0
                InputDeviceId = "default"
                OutputDeviceId = "default"
                TuningHz = 440.0
                SafePluginScan = true
                IgnoredPlugins = []
                PluginPaths = defaultPluginPaths
                Osc = defaultOsc
            }
            Transport = {
                Bpm = 118.0
                TimeSignature = { Numerator = 4; Denominator = 4 }
                Swing = 0.08
                RootNote = D
                Scale = Dorian
                MetronomeEnabled = false
                CountInBars = 1
            }
            Tracks = [
                {
                    Id = "track-fm-bells"
                    Name = "Harmonic Lattice"
                    Color = "#E89B3C"
                    Mixer = {
                        VolumeDb = -3.5; Pan = -0.15; Mute = false; Solo = false
                        RecordArm = false; MonitorInput = false; SendReverb = 0.38; SendDelay = 0.28
                    }
                    Kind = PcaTrack (
                        {
                            Rule = BilliardBall
                            TriggerMode = Hybrid
                            BaseOctave = 4
                            StepDivision = 4
                            EvolveEvery = 4
                            Grid = latticeGrid
                            SeedGrid = latticeGrid
                        },
                        {
                            Format = BuiltIn
                            PluginId = "percadyn.synth.fm-bell"
                            Name = "FM Glass Pluck"
                            MidiChannel = 1
                            MidiOutputId = None
                            Params = Map [
                                "harmonicity", 2.0; "modIndex", 3.2; "attack", 0.005
                                "decay", 0.42; "release", 0.55; "cutoff", 4200.0
                            ]
                        }
                    )
                    FxChain = [
                        {
                            Id = "fx-bells-eq"; Format = BuiltIn; PluginId = "percadyn.fx.eq3"
                            Name = "3-Band Parametric EQ"; Vendor = "Percadyn"; BinaryPath = None
                            Enabled = true; Mix = 1.0
                            Params = Map [ "lowGain", -2.0; "midGain", 1.5; "midFreq", 1400.0; "highGain", 2.5 ]
                        }
                        {
                            Id = "fx-bells-delay"; Format = BuiltIn; PluginId = "percadyn.fx.delay"
                            Name = "Ping-Pong Delay"; Vendor = "Percadyn"; BinaryPath = None
                            Enabled = true; Mix = 0.28
                            Params = Map [ "time", 0.375; "feedback", 0.42; "tone", 3200.0 ]
                        }
                    ]
                }
                {
                    Id = "track-analog-bass"
                    Name = "Sub Orbit"
                    Color = "#6BA3C7"
                    Mixer = {
                        VolumeDb = -2.0; Pan = 0.0; Mute = false; Solo = false
                        RecordArm = false; MonitorInput = false; SendReverb = 0.08; SendDelay = 0.05
                    }
                    Kind = PcaTrack (
                        {
                            Rule = SingleRotation
                            TriggerMode = ColumnSweep
                            BaseOctave = 2
                            StepDivision = 4
                            EvolveEvery = 8
                            Grid = bassGrid
                            SeedGrid = bassGrid
                        },
                        {
                            Format = BuiltIn
                            PluginId = "percadyn.synth.analog"
                            Name = "Analog Sub Mono"
                            MidiChannel = 2
                            MidiOutputId = None
                            Params = Map [
                                "detune", 8.0; "cutoff", 680.0; "resonance", 3.5
                                "attack", 0.01; "decay", 0.28; "release", 0.22
                            ]
                        }
                    )
                    FxChain = [
                        {
                            Id = "fx-bass-drive"; Format = BuiltIn; PluginId = "percadyn.fx.saturation"
                            Name = "Tape Saturation"; Vendor = "Percadyn"; BinaryPath = None
                            Enabled = true; Mix = 0.45
                            Params = Map [ "drive", 0.35; "tone", 1800.0 ]
                        }
                    ]
                }
                {
                    Id = "track-kinetic-perc"
                    Name = "Kinetic Kit"
                    Color = "#5BB98C"
                    Mixer = {
                        VolumeDb = -1.5; Pan = 0.1; Mute = false; Solo = false
                        RecordArm = false; MonitorInput = false; SendReverb = 0.18; SendDelay = 0.14
                    }
                    Kind = PcaTrack (
                        {
                            Rule = Critters
                            TriggerMode = ColumnSweep
                            BaseOctave = 3
                            StepDivision = 4
                            EvolveEvery = 16
                            Grid = percGrid
                            SeedGrid = percGrid
                        },
                        {
                            Format = BuiltIn
                            PluginId = "percadyn.synth.percussion"
                            Name = "Kinetic Perc Kit"
                            MidiChannel = 10
                            MidiOutputId = None
                            Params = Map [ "punch", 0.78; "tone", 0.52; "decay", 0.32 ]
                        }
                    )
                    FxChain = [
                        {
                            Id = "fx-perc-comp"; Format = BuiltIn; PluginId = "percadyn.fx.compressor"
                            Name = "Studio Compressor"; Vendor = "Percadyn"; BinaryPath = None
                            Enabled = true; Mix = 0.85
                            Params = Map [ "threshold", -18.0; "ratio", 4.0; "attack", 0.008; "release", 0.12 ]
                        }
                    ]
                }
                {
                    Id = "track-audio-rec"
                    Name = "Live Overdub"
                    Color = "#D9534F"
                    Mixer = {
                        VolumeDb = 0.0; Pan = 0.0; Mute = false; Solo = false
                        RecordArm = true; MonitorInput = false; SendReverb = 0.25; SendDelay = 0.12
                    }
                    Kind = AudioTrack []
                    FxChain = [
                        {
                            Id = "fx-rec-eq"; Format = BuiltIn; PluginId = "percadyn.fx.eq3"
                            Name = "3-Band Parametric EQ"; Vendor = "Percadyn"; BinaryPath = None
                            Enabled = true; Mix = 1.0
                            Params = Map [ "lowGain", -1.5; "midGain", 0.5; "midFreq", 2200.0; "highGain", 1.5 ]
                        }
                    ]
                }
                {
                    Id = "track-video-synth"
                    Name = "Visual Synth"
                    Color = "#C8A86B"
                    Mixer = {
                        VolumeDb = 0.0; Pan = 0.0; Mute = false; Solo = false
                        RecordArm = false; MonitorInput = false; SendReverb = 0.0; SendDelay = 0.0
                    }
                    Kind = VideoTrack {
                        Engine = ReactionLattice
                        SourceTrackId = None
                        AudioReactivity = 0.90
                        PcaCoupling = 0.95
                        Feedback = 0.78
                        Symmetry = 6
                        Speed = 1.0
                        HueShift = 32.0
                        Scanlines = 0.24
                        Bloom = 0.60
                    }
                    FxChain = []
                }
            ]
            Master = {
                VolumeDb = -0.5
                LimiterEnabled = true
                LimiterCeilingDb = -0.3
                AuxReverbDecay = 2.6
                AuxDelayDivision = "1/8D"
                FxChain = [
                    {
                        Id = "fx-master-comp"; Format = BuiltIn; PluginId = "percadyn.fx.compressor"
                        Name = "Master Glue Comp"; Vendor = "Percadyn"; BinaryPath = None
                        Enabled = true; Mix = 0.6
                        Params = Map [ "threshold", -12.0; "ratio", 2.5; "attack", 0.015; "release", 0.18 ]
                    }
                ]
            }
        }

    let createNewPcaTrack (index: int) : Track =
        let palette = [| "#E89B3C"; "#6BA3C7"; "#5BB98C"; "#C8A86B"; "#D97B54" |]
        let empty = Margolus.createEmpty 16 12
        let seeded = Margolus.stampPattern (StampEuclidean (5, 16, 0)) 0 5 empty
        {
            Id = sprintf "track-pca-%d" index
            Name = sprintf "PCA Voice %d" index
            Color = palette.[index % palette.Length]
            Mixer = {
                VolumeDb = -4.0; Pan = 0.0; Mute = false; Solo = false
                RecordArm = false; MonitorInput = false; SendReverb = 0.25; SendDelay = 0.15
            }
            Kind = PcaTrack (
                {
                    Rule = Tron
                    TriggerMode = Hybrid
                    BaseOctave = 3
                    StepDivision = 4
                    EvolveEvery = 4
                    Grid = seeded
                    SeedGrid = seeded
                },
                {
                    Format = BuiltIn
                    PluginId = "percadyn.synth.pad"
                    Name = "Harmonic Pad"
                    MidiChannel = (index % 15) + 1
                    MidiOutputId = None
                    Params = Map [ "detune", 16.0; "cutoff", 2100.0; "attack", 0.18; "release", 1.1 ]
                }
            )
            FxChain = []
        }

    let createNewAudioTrack (index: int) : Track =
        {
            Id = sprintf "track-audio-%d" index
            Name = sprintf "Audio Track %d" index
            Color = "#D9534F"
            Mixer = {
                VolumeDb = 0.0; Pan = 0.0; Mute = false; Solo = false
                RecordArm = true; MonitorInput = false; SendReverb = 0.2; SendDelay = 0.1
            }
            Kind = AudioTrack []
            FxChain = []
        }

    let createNewVideoTrack (index: int) : Track =
        let engines = [| ReactionLattice; KaleidoScope; OscilloLissajous; SpectralTerrain; CyberFeedback |]
        {
            Id = sprintf "track-video-%d" index
            Name = sprintf "Video Synth %d" index
            Color = "#C8A86B"
            Mixer = {
                VolumeDb = 0.0; Pan = 0.0; Mute = false; Solo = false
                RecordArm = false; MonitorInput = false; SendReverb = 0.0; SendDelay = 0.0
            }
            Kind = VideoTrack {
                Engine = engines.[index % engines.Length]
                SourceTrackId = None
                AudioReactivity = 0.90
                PcaCoupling = 0.95
                Feedback = 0.76
                Symmetry = 6
                Speed = 1.0
                HueShift = float ((index * 47 + 28) % 360)
                Scanlines = 0.22
                Bloom = 0.58
            }
            FxChain = []
        }
