namespace Percadyn.Domain

open System
open System.Text

/// Pure F# JSON AST, parser, pretty-printer, and schema-compliant codec for .percadyn.json project files.
/// Compiles identically on .NET 8 and Fable JavaScript with zero platform-specific serialization dependencies.
module ProjectCodec =

    type JsonValue =
        | JNull
        | JBool of bool
        | JNumber of float
        | JString of string
        | JArray of JsonValue list
        | JObject of (string * JsonValue) list

    // --- Pure F# JSON Pretty-Printer ---

    let private escapeJson (s: string) =
        let sb = StringBuilder(s.Length + 2)
        sb.Append('"') |> ignore
        for c in s do
            match c with
            | '"' -> sb.Append("\\\"") |> ignore
            | '\\' -> sb.Append("\\\\") |> ignore
            | '\b' -> sb.Append("\\b") |> ignore
            | '\f' -> sb.Append("\\f") |> ignore
            | '\n' -> sb.Append("\\n") |> ignore
            | '\r' -> sb.Append("\\r") |> ignore
            | '\t' -> sb.Append("\\t") |> ignore
            | ch when int ch < 32 -> sb.Append(sprintf "\\u%04x" (int ch)) |> ignore
            | ch -> sb.Append(ch) |> ignore
        sb.Append('"') |> ignore
        sb.ToString()

    let private formatNumber (n: float) =
        if Double.IsNaN n || Double.IsInfinity n then "0"
        elif Math.Floor(n) = n && Math.Abs(n) < 1e15 then
            sprintf "%.0f" n
        else
            let s = sprintf "%.6f" n
            let trimmed = s.TrimEnd('0').TrimEnd('.')
            if trimmed = "-0" then "0" else trimmed

    let rec private render (indent: int) (v: JsonValue) : string =
        let pad n = String.replicate n "  "
        match v with
        | JNull -> "null"
        | JBool true -> "true"
        | JBool false -> "false"
        | JNumber n -> formatNumber n
        | JString s -> escapeJson s
        | JArray [] -> "[]"
        | JArray items ->
            let allSimple =
                items |> List.forall (function JString _ | JNumber _ | JBool _ -> true | _ -> false)
            if allSimple && items.Length <= 6 && (items |> List.sumBy (function JString s -> s.Length | _ -> 5)) < 64 then
                "[" + (items |> List.map (render 0) |> String.concat ", ") + "]"
            else
                let inner =
                    items
                    |> List.map (fun item -> pad (indent + 1) + render (indent + 1) item)
                    |> String.concat ",\n"
                "[\n" + inner + "\n" + pad indent + "]"
        | JObject [] -> "{}"
        | JObject fields ->
            let allSimple =
                fields.Length <= 4
                && (fields |> List.forall (fun (_, fv) ->
                    match fv with JNumber _ | JBool _ -> true | JString s when s.Length < 16 -> true | _ -> false))
            if allSimple && indent >= 2 then
                let inner =
                    fields
                    |> List.map (fun (k, fv) -> escapeJson k + ": " + render 0 fv)
                    |> String.concat ", "
                "{ " + inner + " }"
            else
                let inner =
                    fields
                    |> List.map (fun (k, fv) -> pad (indent + 1) + escapeJson k + ": " + render (indent + 1) fv)
                    |> String.concat ",\n"
                "{\n" + inner + "\n" + pad indent + "}"

    // --- Pure F# Recursive-Descent JSON Parser ---

    let parseJson (input: string) : Result<JsonValue, string> =
        let len = input.Length
        let mutable pos = 0

        let skipWs () =
            while pos < len && (input.[pos] = ' ' || input.[pos] = '\t' || input.[pos] = '\r' || input.[pos] = '\n') do
                pos <- pos + 1

        let parseString () =
            if pos >= len || input.[pos] <> '"' then Error (sprintf "Expected '\"' at position %d" pos)
            else
                pos <- pos + 1
                let sb = StringBuilder()
                let mutable doneStr = false
                let mutable err : string option = None
                while pos < len && not doneStr && err.IsNone do
                    let c = input.[pos]
                    pos <- pos + 1
                    if c = '"' then doneStr <- true
                    elif c = '\\' then
                        if pos >= len then err <- Some "Unexpected end of string escape"
                        else
                            let esc = input.[pos]
                            pos <- pos + 1
                            match esc with
                            | '"' -> sb.Append('"') |> ignore
                            | '\\' -> sb.Append('\\') |> ignore
                            | '/' -> sb.Append('/') |> ignore
                            | 'b' -> sb.Append('\b') |> ignore
                            | 'f' -> sb.Append('\f') |> ignore
                            | 'n' -> sb.Append('\n') |> ignore
                            | 'r' -> sb.Append('\r') |> ignore
                            | 't' -> sb.Append('\t') |> ignore
                            | 'u' when pos + 4 <= len ->
                                let hex = input.Substring(pos, 4)
                                pos <- pos + 4
                                match Int32.TryParse(hex, Globalization.NumberStyles.HexNumber, Globalization.CultureInfo.InvariantCulture) with
                                | true, code -> sb.Append(char code) |> ignore
                                | _ -> err <- Some ("Invalid unicode escape \\u" + hex)
                            | _ -> err <- Some (sprintf "Invalid escape \\%c" esc)
                    else
                        sb.Append(c) |> ignore
                match err with
                | Some e -> Error e
                | None when not doneStr -> Error "Unterminated JSON string"
                | None -> Ok (sb.ToString())

        let parseNumber () =
            let start = pos
            if pos < len && input.[pos] = '-' then pos <- pos + 1
            while pos < len && Char.IsDigit(input.[pos]) do pos <- pos + 1
            if pos < len && input.[pos] = '.' then
                pos <- pos + 1
                while pos < len && Char.IsDigit(input.[pos]) do pos <- pos + 1
            if pos < len && (input.[pos] = 'e' || input.[pos] = 'E') then
                pos <- pos + 1
                if pos < len && (input.[pos] = '+' || input.[pos] = '-') then pos <- pos + 1
                while pos < len && Char.IsDigit(input.[pos]) do pos <- pos + 1
            let slice = input.Substring(start, pos - start)
            match Double.TryParse(slice, Globalization.NumberStyles.Float, Globalization.CultureInfo.InvariantCulture) with
            | true, v -> Ok (JNumber v)
            | _ -> Error (sprintf "Invalid number '%s' at position %d" slice start)

        let rec parseValue () =
            skipWs ()
            if pos >= len then Error "Unexpected end of JSON input"
            else
                match input.[pos] with
                | '"' -> parseString () |> Result.map JString
                | '{' -> parseObject ()
                | '[' -> parseArray ()
                | 't' when pos + 4 <= len && input.Substring(pos, 4) = "true" ->
                    pos <- pos + 4; Ok (JBool true)
                | 'f' when pos + 5 <= len && input.Substring(pos, 5) = "false" ->
                    pos <- pos + 5; Ok (JBool false)
                | 'n' when pos + 4 <= len && input.Substring(pos, 4) = "null" ->
                    pos <- pos + 4; Ok JNull
                | c when c = '-' || Char.IsDigit(c) -> parseNumber ()
                | c -> Error (sprintf "Unexpected character '%c' at position %d" c pos)

        and parseArray () =
            pos <- pos + 1
            skipWs ()
            if pos < len && input.[pos] = ']' then
                pos <- pos + 1
                Ok (JArray [])
            else
                let items = ResizeArray<JsonValue>()
                let mutable cont = true
                let mutable err : string option = None
                while cont && err.IsNone do
                    match parseValue () with
                    | Error e -> err <- Some e
                    | Ok v ->
                        items.Add(v)
                        skipWs ()
                        if pos < len && input.[pos] = ',' then
                            pos <- pos + 1
                        elif pos < len && input.[pos] = ']' then
                            pos <- pos + 1
                            cont <- false
                        else
                            err <- Some (sprintf "Expected ',' or ']' at position %d" pos)
                match err with
                | Some e -> Error e
                | None -> Ok (JArray (items |> Seq.toList))

        and parseObject () =
            pos <- pos + 1
            skipWs ()
            if pos < len && input.[pos] = '}' then
                pos <- pos + 1
                Ok (JObject [])
            else
                let fields = ResizeArray<string * JsonValue>()
                let mutable cont = true
                let mutable err : string option = None
                while cont && err.IsNone do
                    skipWs ()
                    match parseString () with
                    | Error e -> err <- Some e
                    | Ok key ->
                        skipWs ()
                        if pos >= len || input.[pos] <> ':' then
                            err <- Some (sprintf "Expected ':' after key '%s' at position %d" key pos)
                        else
                            pos <- pos + 1
                            match parseValue () with
                            | Error e -> err <- Some e
                            | Ok value ->
                                fields.Add(key, value)
                                skipWs ()
                                if pos < len && input.[pos] = ',' then
                                    pos <- pos + 1
                                elif pos < len && input.[pos] = '}' then
                                    pos <- pos + 1
                                    cont <- false
                                else
                                    err <- Some (sprintf "Expected ',' or '}' at position %d" pos)
                match err with
                | Some e -> Error e
                | None -> Ok (JObject (fields |> Seq.toList))

        match parseValue () with
        | Error e -> Error e
        | Ok v ->
            skipWs ()
            if pos < len then Error (sprintf "Trailing data at position %d" pos)
            else Ok v

    // --- Enum helpers ---

    let formatToString = function
        | BuiltIn -> "BuiltIn" | VST3 -> "VST3" | AU -> "AU"
        | CLAP -> "CLAP" | LV2 -> "LV2" | LADSPA -> "LADSPA"
        | WAM2 -> "WAM2" | MIDI -> "MIDI"

    let formatFromString = function
        | "BuiltIn" -> BuiltIn | "VST3" -> VST3 | "AU" -> AU
        | "CLAP" -> CLAP | "LV2" -> LV2 | "LADSPA" -> LADSPA
        | "WAM2" -> WAM2 | "MIDI" -> MIDI
        | _ -> BuiltIn

    let backendToString = function
        | WebAudioOnly -> "web-audio"
        | NativeHostOnly -> "native-host"
        | HybridEngine -> "hybrid"

    let backendFromString = function
        | "web-audio" -> WebAudioOnly
        | "native-host" -> NativeHostOnly
        | _ -> HybridEngine

    let triggerToString = function
        | ColumnSweep -> "ColumnSweep"
        | CollisionTrigger -> "CollisionTrigger"
        | Hybrid -> "Hybrid"

    let triggerFromString = function
        | "ColumnSweep" -> ColumnSweep
        | "CollisionTrigger" -> CollisionTrigger
        | _ -> Hybrid

    let videoEngineToString = function
        | ReactionLattice -> "ReactionLattice"
        | KaleidoScope -> "KaleidoScope"
        | OscilloLissajous -> "OscilloLissajous"
        | SpectralTerrain -> "SpectralTerrain"
        | CyberFeedback -> "CyberFeedback"
        | RaymarchOrb -> "RaymarchOrb"
        | PlasmaFluid -> "PlasmaFluid"

    let videoEngineFromString = function
        | "KaleidoScope" -> KaleidoScope
        | "OscilloLissajous" -> OscilloLissajous
        | "SpectralTerrain" -> SpectralTerrain
        | "CyberFeedback" -> CyberFeedback
        | "RaymarchOrb" -> RaymarchOrb
        | "PlasmaFluid" -> PlasmaFluid
        | _ -> ReactionLattice

    let blendModeToString = function
        | BlendNormal -> "Normal"
        | BlendScreen -> "Screen"
        | BlendAdd -> "Add"
        | BlendMultiply -> "Multiply"
        | BlendDifference -> "Difference"
        | BlendOverlay -> "Overlay"

    let blendModeFromString = function
        | "Screen" -> BlendScreen
        | "Add" -> BlendAdd
        | "Multiply" -> BlendMultiply
        | "Difference" -> BlendDifference
        | "Overlay" -> BlendOverlay
        | _ -> BlendNormal

    let videoBusToString = function
        | VideoBusA -> "A"
        | VideoBusB -> "B"
        | VideoBusOverlay -> "Overlay"

    let videoBusFromString = function
        | "B" -> VideoBusB
        | "Overlay" -> VideoBusOverlay
        | _ -> VideoBusA

    // --- Encoding ProjectDocument -> Pretty JSON matching percadyn.project.schema.json ---

    let private encodeParams (p: Map<string, float>) =
        JObject (p |> Map.toList |> List.map (fun (k, v) -> k, JNumber v))

    let private encodePluginSlot (slot: PluginSlot) =
        let fields = [
            yield "id", JString slot.Id
            yield "format", JString (formatToString slot.Format)
            yield "pluginId", JString slot.PluginId
            yield "name", JString slot.Name
            if not (String.IsNullOrWhiteSpace slot.Vendor) then
                yield "vendor", JString slot.Vendor
            match slot.BinaryPath with
            | Some p -> yield "binaryPath", JString p
            | None -> ()
            yield "enabled", JBool slot.Enabled
            yield "mix", JNumber slot.Mix
            yield "params", encodeParams slot.Params
        ]
        JObject fields

    let private encodeGroup (g: TrackGroup) =
        JObject [
            "id", JString g.Id
            "name", JString g.Name
            "color", JString g.Color
            "collapsed", JBool g.Collapsed
            "volumeDb", JNumber g.VolumeDb
            "mute", JBool g.Mute
            "solo", JBool g.Solo
            "autoCrossfadeVideo", JBool g.AutoCrossfadeVideo
            "crossfadeBars", JNumber (float g.CrossfadeBars)
            "crossfadeDurationSec", JNumber g.CrossfadeDurationSec
            "fxChain", JArray (g.FxChain |> List.map encodePluginSlot)
        ]

    let private encodeTrack (t: Track) =
        let mixerObj =
            JObject [
                "volumeDb", JNumber t.Mixer.VolumeDb
                "pan", JNumber t.Mixer.Pan
                "mute", JBool t.Mixer.Mute
                "solo", JBool t.Mixer.Solo
                "recordArm", JBool t.Mixer.RecordArm
                "monitorInput", JBool t.Mixer.MonitorInput
                "sendReverb", JNumber t.Mixer.SendReverb
                "sendDelay", JNumber t.Mixer.SendDelay
            ]
        let kindFields =
            match t.Kind with
            | PcaTrack (pca, inst) ->
                let pcaObj =
                    JObject [
                        "width", JNumber (float pca.Grid.Width)
                        "height", JNumber (float pca.Grid.Height)
                        "rule", JString (Margolus.ruleToString pca.Rule)
                        "triggerMode", JString (triggerToString pca.TriggerMode)
                        "baseOctave", JNumber (float pca.BaseOctave)
                        "stepDivision", JNumber (float pca.StepDivision)
                        "evolveEvery", JNumber (float pca.EvolveEvery)
                        "grid", JArray (Margolus.toAsciiRows pca.Grid |> List.map JString)
                    ]
                let instObj =
                    JObject [
                        yield "format", JString (formatToString inst.Format)
                        yield "pluginId", JString inst.PluginId
                        yield "name", JString inst.Name
                        yield "midiChannel", JNumber (float inst.MidiChannel)
                        match inst.MidiOutputId with
                        | Some oid -> yield "midiOutputId", JString oid
                        | None -> ()
                        yield "params", encodeParams inst.Params
                    ]
                [ "kind", JString "pca"; "pca", pcaObj; "instrument", instObj ]
            | AudioTrack clips ->
                let clipObjs =
                    clips
                    |> List.map (fun c ->
                        JObject [
                            yield "id", JString c.Id
                            yield "name", JString c.Name
                            match c.FilePath with
                            | Some p -> yield "filePath", JString p
                            | None -> ()
                            yield "startStep", JNumber (float c.StartStep)
                            yield "durationSec", JNumber c.DurationSec
                            yield "sampleRate", JNumber (float c.SampleRate)
                            yield "gainDb", JNumber c.GainDb
                            yield "loop", JBool c.Loop
                        ])
                [ "kind", JString "audio"; "audioClips", JArray clipObjs ]
            | VideoTrack v ->
                let videoObj =
                    JObject [
                        yield "engine", JString (videoEngineToString v.Engine)
                        match v.SourceTrackId with
                        | Some sid -> yield "sourceTrackId", JString sid
                        | None -> ()
                        yield "audioReactivity", JNumber v.AudioReactivity
                        yield "pcaCoupling", JNumber v.PcaCoupling
                        yield "feedback", JNumber v.Feedback
                        yield "symmetry", JNumber (float v.Symmetry)
                        yield "speed", JNumber v.Speed
                        yield "hueShift", JNumber v.HueShift
                        yield "scanlines", JNumber v.Scanlines
                        yield "bloom", JNumber v.Bloom
                        yield "opacity", JNumber v.Opacity
                        yield "blendMode", JString (blendModeToString v.BlendMode)
                        yield "bus", JString (videoBusToString v.Bus)
                        yield "chromaSplit", JNumber v.ChromaSplit
                        yield "glitch", JNumber v.Glitch
                    ]
                [ "kind", JString "video"; "video", videoObj ]

        JObject (
            [
                yield "id", JString t.Id
                yield "name", JString t.Name
                yield "color", JString t.Color
                match t.GroupId with
                | Some gid -> yield "groupId", JString gid
                | None -> ()
                yield "mixer", mixerObj
            ]
            @ kindFields
            @ [ "fxChain", JArray (t.FxChain |> List.map encodePluginSlot) ]
        )

    /// Serializes a ProjectDocument to a formatted, VS Code-lintable .percadyn.json string.
    let encode (doc: ProjectDocument) : string =
        let root =
            JObject [
                "$schema", JString "./schemas/percadyn.project.schema.json"
                "schemaVersion", JString doc.SchemaVersion
                "meta", JObject [
                    "title", JString doc.Meta.Title
                    "author", JString doc.Meta.Author
                    "description", JString doc.Meta.Description
                    "tags", JArray (doc.Meta.Tags |> List.map JString)
                    "createdAt", JString doc.Meta.CreatedAt
                    "updatedAt", JString doc.Meta.UpdatedAt
                ]
                "audio", JObject [
                    "backend", JString (backendToString doc.Audio.Backend)
                    "nativeHostUrl", JString doc.Audio.NativeHostUrl
                    "sampleRate", JNumber (float doc.Audio.SampleRate)
                    "bufferSize", JNumber (float doc.Audio.BufferSize)
                    "bitDepth", JNumber (float doc.Audio.BitDepth)
                    "lookaheadMs", JNumber doc.Audio.LookaheadMs
                    "inputDeviceId", JString doc.Audio.InputDeviceId
                    "outputDeviceId", JString doc.Audio.OutputDeviceId
                    "tuningHz", JNumber doc.Audio.TuningHz
                    "safePluginScan", JBool doc.Audio.SafePluginScan
                    "ignoredPlugins", JArray (doc.Audio.IgnoredPlugins |> List.map JString)
                    "pluginPaths", JObject [
                        "vst3", JArray (doc.Audio.PluginPaths.Vst3 |> List.map JString)
                        "au", JArray (doc.Audio.PluginPaths.Au |> List.map JString)
                        "clap", JArray (doc.Audio.PluginPaths.Clap |> List.map JString)
                        "lv2", JArray (doc.Audio.PluginPaths.Lv2 |> List.map JString)
                        "ladspa", JArray (doc.Audio.PluginPaths.Ladspa |> List.map JString)
                        "wam2", JArray (doc.Audio.PluginPaths.Wam2 |> List.map JString)
                    ]
                    "osc", JObject [
                        "enabled", JBool doc.Audio.Osc.Enabled
                        "listenPort", JNumber (float doc.Audio.Osc.ListenPort)
                        "targetHost", JString doc.Audio.Osc.TargetHost
                        "targetPort", JNumber (float doc.Audio.Osc.TargetPort)
                        "sendNotes", JBool doc.Audio.Osc.SendNotes
                        "sendClock", JBool doc.Audio.Osc.SendClock
                    ]
                ]
                "transport", JObject [
                    "bpm", JNumber doc.Transport.Bpm
                    "timeSignature", JObject [
                        "numerator", JNumber (float doc.Transport.TimeSignature.Numerator)
                        "denominator", JNumber (float doc.Transport.TimeSignature.Denominator)
                    ]
                    "swing", JNumber doc.Transport.Swing
                    "rootNote", JString (Theory.pitchClassToString doc.Transport.RootNote)
                    "scale", JString (Theory.scaleToString doc.Transport.Scale)
                    "metronomeEnabled", JBool doc.Transport.MetronomeEnabled
                    "countInBars", JNumber (float doc.Transport.CountInBars)
                ]
                "groups", JArray (doc.Groups |> List.map encodeGroup)
                "tracks", JArray (doc.Tracks |> List.map encodeTrack)
                "master", JObject [
                    "volumeDb", JNumber doc.Master.VolumeDb
                    "limiterEnabled", JBool doc.Master.LimiterEnabled
                    "limiterCeilingDb", JNumber doc.Master.LimiterCeilingDb
                    "auxReverbDecay", JNumber doc.Master.AuxReverbDecay
                    "auxDelayDivision", JString doc.Master.AuxDelayDivision
                    "fxChain", JArray (doc.Master.FxChain |> List.map encodePluginSlot)
                ]
                "videoMaster", JObject [
                    yield "compositeAll", JBool doc.VideoMaster.CompositeAll
                    yield "crossfader", JNumber doc.VideoMaster.Crossfader
                    match doc.VideoMaster.ActiveSceneTrackId with
                    | Some sid -> yield "activeSceneTrackId", JString sid
                    | None -> ()
                    yield "autoCycleEnabled", JBool doc.VideoMaster.AutoCycleEnabled
                    yield "autoCycleBars", JNumber (float doc.VideoMaster.AutoCycleBars)
                    yield "transitionSec", JNumber doc.VideoMaster.TransitionSec
                    yield "masterBloom", JNumber doc.VideoMaster.MasterBloom
                    yield "masterScanlines", JNumber doc.VideoMaster.MasterScanlines
                ]
            ]
        render 0 root + "\n"

    // --- Decoding helpers ---

    let private tryField (key: string) (v: JsonValue) =
        match v with
        | JObject fields -> fields |> List.tryFind (fun (k, _) -> k = key) |> Option.map snd
        | _ -> None

    let private getString key def obj =
        match tryField key obj with Some (JString s) -> s | _ -> def

    let private getStringOpt key obj =
        match tryField key obj with Some (JString s) -> Some s | _ -> None

    let private getFloat key def obj =
        match tryField key obj with Some (JNumber n) -> n | _ -> def

    let private getInt key def obj =
        match tryField key obj with Some (JNumber n) -> int (Math.Round n) | _ -> def

    let private getBool key def obj =
        match tryField key obj with Some (JBool b) -> b | _ -> def

    let private getStringList key obj =
        match tryField key obj with
        | Some (JArray xs) -> xs |> List.choose (function JString s -> Some s | _ -> None)
        | _ -> []

    let private getParams key obj =
        match tryField key obj with
        | Some (JObject fields) ->
            fields
            |> List.choose (fun (k, v) -> match v with JNumber n -> Some (k, n) | _ -> None)
            |> Map.ofList
        | _ -> Map.empty

    let private decodePluginSlot (v: JsonValue) : PluginSlot =
        {
            Id = getString "id" "fx-slot" v
            Format = getString "format" "BuiltIn" v |> formatFromString
            PluginId = getString "pluginId" "percadyn.fx.eq3" v
            Name = getString "name" "Effect" v
            Vendor = getString "vendor" "Percadyn" v
            BinaryPath = getStringOpt "binaryPath" v
            Enabled = getBool "enabled" true v
            Mix = getFloat "mix" 1.0 v
            Params = getParams "params" v
        }

    let private decodeFxChain key obj =
        match tryField key obj with
        | Some (JArray xs) -> xs |> List.map decodePluginSlot
        | _ -> []

    let private decodeGroup (v: JsonValue) : TrackGroup =
        {
            Id = getString "id" "group-1" v
            Name = getString "name" "Group Bus" v
            Color = getString "color" "#C8A86B" v
            Collapsed = getBool "collapsed" false v
            VolumeDb = max -60.0 (min 12.0 (getFloat "volumeDb" 0.0 v))
            Mute = getBool "mute" false v
            Solo = getBool "solo" false v
            FxChain = decodeFxChain "fxChain" v
            AutoCrossfadeVideo = getBool "autoCrossfadeVideo" false v
            CrossfadeBars = max 1 (min 32 (getInt "crossfadeBars" 4 v))
            CrossfadeDurationSec = max 0.1 (min 8.0 (getFloat "crossfadeDurationSec" 1.6 v))
        }

    let private decodeTrack (v: JsonValue) : Track =
        let mixerObj = tryField "mixer" v |> Option.defaultValue (JObject [])
        let mixer = {
            VolumeDb = getFloat "volumeDb" -3.0 mixerObj
            Pan = getFloat "pan" 0.0 mixerObj
            Mute = getBool "mute" false mixerObj
            Solo = getBool "solo" false mixerObj
            RecordArm = getBool "recordArm" false mixerObj
            MonitorInput = getBool "monitorInput" false mixerObj
            SendReverb = getFloat "sendReverb" 0.2 mixerObj
            SendDelay = getFloat "sendDelay" 0.1 mixerObj
        }
        let kind =
            match getString "kind" "pca" v with
            | "audio" ->
                let clips =
                    match tryField "audioClips" v with
                    | Some (JArray xs) ->
                        xs
                        |> List.map (fun c ->
                            {
                                Id = getString "id" "clip-1" c
                                Name = getString "name" "Recorded Clip" c
                                FilePath = getStringOpt "filePath" c
                                StartStep = getInt "startStep" 0 c
                                DurationSec = getFloat "durationSec" 0.0 c
                                SampleRate = getInt "sampleRate" 48000 c
                                GainDb = getFloat "gainDb" 0.0 c
                                Loop = getBool "loop" true c
                                WaveformPeaks = [||]
                            })
                    | _ -> []
                AudioTrack clips
            | "video" ->
                let vidObj = tryField "video" v |> Option.defaultValue (JObject [])
                VideoTrack {
                    Engine = getString "engine" "ReactionLattice" vidObj |> videoEngineFromString
                    SourceTrackId = getStringOpt "sourceTrackId" vidObj
                    AudioReactivity = max 0.0 (min 2.0 (getFloat "audioReactivity" 0.85 vidObj))
                    PcaCoupling = max 0.0 (min 2.0 (getFloat "pcaCoupling" 0.90 vidObj))
                    Feedback = max 0.0 (min 0.98 (getFloat "feedback" 0.72 vidObj))
                    Symmetry = max 1 (min 16 (getInt "symmetry" 6 vidObj))
                    Speed = max 0.05 (min 4.0 (getFloat "speed" 1.0 vidObj))
                    HueShift = max 0.0 (min 360.0 (getFloat "hueShift" 28.0 vidObj))
                    Scanlines = max 0.0 (min 1.0 (getFloat "scanlines" 0.25 vidObj))
                    Bloom = max 0.0 (min 1.0 (getFloat "bloom" 0.55 vidObj))
                    Opacity = max 0.0 (min 1.0 (getFloat "opacity" 1.0 vidObj))
                    BlendMode = getString "blendMode" "Normal" vidObj |> blendModeFromString
                    Bus = getString "bus" "A" vidObj |> videoBusFromString
                    ChromaSplit = max 0.0 (min 1.0 (getFloat "chromaSplit" 0.15 vidObj))
                    Glitch = max 0.0 (min 1.0 (getFloat "glitch" 0.0 vidObj))
                }
            | _ ->
                let pcaObj = tryField "pca" v |> Option.defaultValue (JObject [])
                let w = getInt "width" 16 pcaObj
                let h = getInt "height" 12 pcaObj
                let rows = getStringList "grid" pcaObj
                let grid = Margolus.fromAsciiRows w h rows
                let pca = {
                    Rule = getString "rule" "BilliardBall" pcaObj |> Margolus.ruleFromString |> Option.defaultValue BilliardBall
                    TriggerMode = getString "triggerMode" "Hybrid" pcaObj |> triggerFromString
                    BaseOctave = getInt "baseOctave" 4 pcaObj
                    StepDivision = getInt "stepDivision" 4 pcaObj
                    EvolveEvery = max 1 (getInt "evolveEvery" 4 pcaObj)
                    Grid = grid
                    SeedGrid = grid
                }
                let instObj = tryField "instrument" v |> Option.defaultValue (JObject [])
                let inst = {
                    Format = getString "format" "BuiltIn" instObj |> formatFromString
                    PluginId = getString "pluginId" "percadyn.synth.fm-bell" instObj
                    Name = getString "name" "FM Glass Pluck" instObj
                    MidiChannel = getInt "midiChannel" 1 instObj
                    MidiOutputId = getStringOpt "midiOutputId" instObj
                    Params = getParams "params" instObj
                }
                PcaTrack (pca, inst)
        {
            Id = getString "id" "track-1" v
            Name = getString "name" "Track" v
            Color = getString "color" "#E89B3C" v
            GroupId = getStringOpt "groupId" v
            Mixer = mixer
            Kind = kind
            FxChain = decodeFxChain "fxChain" v
        }

    /// Parses and validates a .percadyn.json string into a ProjectDocument.
    let decode (jsonText: string) : Result<ProjectDocument, string> =
        match parseJson jsonText with
        | Error e -> Error ("JSON parse error: " + e)
        | Ok root ->
            let schemaVersion = getString "schemaVersion" "" root
            if schemaVersion <> "1.0.0" then
                Error (sprintf "Unsupported or missing schemaVersion '%s' (expected '1.0.0')." schemaVersion)
            else
                match tryField "tracks" root with
                | Some (JArray trackObjs) when not trackObjs.IsEmpty ->
                    let metaObj = tryField "meta" root |> Option.defaultValue (JObject [])
                    let audioObj = tryField "audio" root |> Option.defaultValue (JObject [])
                    let pathsObj = tryField "pluginPaths" audioObj |> Option.defaultValue (JObject [])
                    let oscObj = tryField "osc" audioObj |> Option.defaultValue (JObject [])
                    let trObj = tryField "transport" root |> Option.defaultValue (JObject [])
                    let tsObj = tryField "timeSignature" trObj |> Option.defaultValue (JObject [])
                    let masterObj = tryField "master" root |> Option.defaultValue (JObject [])
                    let vmObj = tryField "videoMaster" root |> Option.defaultValue (JObject [])
                    let groups =
                        match tryField "groups" root with
                        | Some (JArray gs) -> gs |> List.map decodeGroup
                        | _ -> []
                    let bpm = getFloat "bpm" 118.0 trObj
                    if bpm < 20.0 || bpm > 300.0 then
                        Error (sprintf "Transport BPM %.1f out of valid range [20..300]." bpm)
                    else
                        Ok {
                            SchemaVersion = schemaVersion
                            Meta = {
                                Title = getString "title" "Untitled Percadyn Project" metaObj
                                Author = getString "author" "Percadyn Studio" metaObj
                                Description = getString "description" "" metaObj
                                Tags = getStringList "tags" metaObj
                                CreatedAt = getString "createdAt" "2026-12-21T16:00:00Z" metaObj
                                UpdatedAt = getString "updatedAt" "2026-12-21T16:00:00Z" metaObj
                            }
                            Audio = {
                                Backend = getString "backend" "hybrid" audioObj |> backendFromString
                                NativeHostUrl = getString "nativeHostUrl" "http://127.0.0.1:47820" audioObj
                                SampleRate = getInt "sampleRate" 48000 audioObj
                                BufferSize = getInt "bufferSize" 256 audioObj
                                BitDepth = getInt "bitDepth" 24 audioObj
                                LookaheadMs = getFloat "lookaheadMs" 100.0 audioObj
                                InputDeviceId = getString "inputDeviceId" "default" audioObj
                                OutputDeviceId = getString "outputDeviceId" "default" audioObj
                                TuningHz = getFloat "tuningHz" 440.0 audioObj
                                SafePluginScan = getBool "safePluginScan" true audioObj
                                IgnoredPlugins = getStringList "ignoredPlugins" audioObj
                                PluginPaths = {
                                    Vst3 = getStringList "vst3" pathsObj
                                    Au = getStringList "au" pathsObj
                                    Clap = getStringList "clap" pathsObj
                                    Lv2 = getStringList "lv2" pathsObj
                                    Ladspa = getStringList "ladspa" pathsObj
                                    Wam2 = getStringList "wam2" pathsObj
                                }
                                Osc = {
                                    Enabled = getBool "enabled" false oscObj
                                    ListenPort = max 1024 (min 65535 (getInt "listenPort" 8000 oscObj))
                                    TargetHost = getString "targetHost" "127.0.0.1" oscObj
                                    TargetPort = max 1024 (min 65535 (getInt "targetPort" 9000 oscObj))
                                    SendNotes = getBool "sendNotes" true oscObj
                                    SendClock = getBool "sendClock" true oscObj
                                }
                            }
                            Transport = {
                                Bpm = bpm
                                TimeSignature = {
                                    Numerator = max 1 (min 32 (getInt "numerator" 4 tsObj))
                                    Denominator = getInt "denominator" 4 tsObj
                                }
                                Swing = max 0.0 (min 0.75 (getFloat "swing" 0.0 trObj))
                                RootNote = getString "rootNote" "D" trObj |> Theory.pitchClassFromString |> Option.defaultValue D
                                Scale = getString "scale" "Dorian" trObj |> Theory.scaleFromString |> Option.defaultValue Dorian
                                MetronomeEnabled = getBool "metronomeEnabled" false trObj
                                CountInBars = getInt "countInBars" 1 trObj
                            }
                            Groups = groups
                            Tracks = trackObjs |> List.map decodeTrack
                            Master = {
                                VolumeDb = getFloat "volumeDb" -0.5 masterObj
                                LimiterEnabled = getBool "limiterEnabled" true masterObj
                                LimiterCeilingDb = getFloat "limiterCeilingDb" -0.3 masterObj
                                AuxReverbDecay = getFloat "auxReverbDecay" 2.6 masterObj
                                AuxDelayDivision = getString "auxDelayDivision" "1/8D" masterObj
                                FxChain = decodeFxChain "fxChain" masterObj
                            }
                            VideoMaster = {
                                CompositeAll = getBool "compositeAll" true vmObj
                                Crossfader = max 0.0 (min 1.0 (getFloat "crossfader" 0.35 vmObj))
                                ActiveSceneTrackId = getStringOpt "activeSceneTrackId" vmObj
                                AutoCycleEnabled = getBool "autoCycleEnabled" false vmObj
                                AutoCycleBars = max 1 (min 32 (getInt "autoCycleBars" 4 vmObj))
                                TransitionSec = max 0.1 (min 8.0 (getFloat "transitionSec" 1.6 vmObj))
                                MasterBloom = max 0.0 (min 1.0 (getFloat "masterBloom" 0.45 vmObj))
                                MasterScanlines = max 0.0 (min 1.0 (getFloat "masterScanlines" 0.18 vmObj))
                            }
                        }
                | _ -> Error "Project must contain a non-empty 'tracks' array."
