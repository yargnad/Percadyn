namespace Percadyn.App.Audio

open Fable.Core
open Fable.Core.JsInterop
open Percadyn.Domain

/// Type-safe Fable interop bindings to the Web Audio DSP Engine, Lookahead Scheduler, and WAV Recorder.
module AudioBridge =

    [<Import("audioEngine", "../js/audioEngine.js")>]
    let private engine : obj = jsNative

    [<Import("downloadTextFile", "../js/audioEngine.js")>]
    let downloadTextFile (filename: string) (content: string) (mimeType: string) : unit = jsNative

    let ensureContext (sampleRate: int) : unit =
        engine?ensureContext(sampleRate) |> ignore

    let private paramsToJsObj (p: Map<string, float>) : obj =
        let o = createEmpty<obj>
        for kv in p do
            o?(kv.Key) <- kv.Value
        o

    let syncMixer (doc: ProjectDocument) : unit =
        let encodeFxArr (chain: PluginSlot list) =
            chain
            |> List.map (fun fx ->
                createObj [
                    "id" ==> fx.Id
                    "pluginId" ==> fx.PluginId
                    "format" ==> ProjectCodec.formatToString fx.Format
                    "enabled" ==> fx.Enabled
                    "mix" ==> fx.Mix
                    "params" ==> paramsToJsObj fx.Params
                ])
            |> List.toArray

        let groupArr =
            doc.Groups
            |> List.map (fun g ->
                createObj [
                    "id" ==> g.Id
                    "volumeDb" ==> g.VolumeDb
                    "mute" ==> g.Mute
                    "solo" ==> g.Solo
                    "fxChain" ==> encodeFxArr g.FxChain
                ])
            |> List.toArray

        let trackArr =
            doc.Tracks
            |> List.map (fun t ->
                createObj [
                    "id" ==> t.Id
                    "groupId" ==> (t.GroupId |> Option.defaultValue "")
                    "volumeDb" ==> t.Mixer.VolumeDb
                    "pan" ==> t.Mixer.Pan
                    "mute" ==> t.Mixer.Mute
                    "solo" ==> t.Mixer.Solo
                    "sendReverb" ==> t.Mixer.SendReverb
                    "sendDelay" ==> t.Mixer.SendDelay
                    "fxChain" ==> encodeFxArr t.FxChain
                ])
            |> List.toArray

        let payload =
            createObj [
                "masterVolumeDb" ==> doc.Master.VolumeDb
                "limiterEnabled" ==> doc.Master.LimiterEnabled
                "limiterCeilingDb" ==> doc.Master.LimiterCeilingDb
                "groups" ==> groupArr
                "tracks" ==> trackArr
            ]
        engine?syncMixerState(payload) |> ignore

    let triggerNote
        (trackId: string)
        (inst: InstrumentConfig)
        (freq: float)
        (midiNote: int)
        (velocity: float)
        (scheduledTime: float)
        (rowIndex: int) : unit =
        engine?triggerNote(
            trackId,
            inst.PluginId,
            ProjectCodec.formatToString inst.Format,
            freq,
            midiNote,
            velocity,
            scheduledTime,
            paramsToJsObj inst.Params,
            rowIndex,
            inst.MidiChannel,
            (inst.MidiOutputId |> Option.defaultValue "")
        ) |> ignore

    let startTransport
        (tr: TransportSettings)
        (lookaheadMs: float)
        (direction: PlayDirection)
        (onStep: int -> float -> unit) : unit =
        let dirStr = match direction with Forward -> "forward" | Reverse -> "reverse"
        engine?startTransport(tr.Bpm, tr.Swing, lookaheadMs, tr.MetronomeEnabled, dirStr, System.Action<int, float>(onStep)) |> ignore

    let updateTransportParams (tr: TransportSettings) (lookaheadMs: float) (direction: PlayDirection) : unit =
        let dirStr = match direction with Forward -> "forward" | Reverse -> "reverse"
        engine?updateTransportParams(tr.Bpm, tr.Swing, lookaheadMs, tr.MetronomeEnabled, dirStr) |> ignore

    let stopTransport () : unit =
        engine?stopTransport() |> ignore

    let resetStepIndex () : unit =
        engine?resetStepIndex() |> ignore

    let startRecording (sourceMode: string) (inputDeviceId: string) (monitorInput: bool) : JS.Promise<bool * string> =
        let p : JS.Promise<obj> = engine?startRecording(sourceMode, inputDeviceId, monitorInput)
        p?``then``(fun (res: obj) ->
            let ok : bool = res?ok
            let msg : string = if ok then string res?mode else string res?error
            ok, msg)

    let stopRecording (clipId: string) (clipName: string) : AudioClip option =
        let res : obj = engine?stopRecording(clipId, clipName)
        if isNull res then None
        else
            let peaks : float array = res?peaks
            Some {
                Id = string res?id
                Name = string res?name
                FilePath = Some (sprintf "recordings/%s.wav" clipId)
                StartStep = 0
                DurationSec = unbox<float> res?durationSec
                SampleRate = unbox<int> res?sampleRate
                GainDb = 0.0
                Loop = true
                WaveformPeaks = peaks
            }

    let playAudioClip (trackId: string) (clipId: string) (loop: bool) (gainDb: float) : unit =
        engine?playAudioClip(trackId, clipId, loop, gainDb) |> ignore

    let downloadLatestWav (filename: string) : bool =
        engine?downloadLatestWav(filename)

    let listAudioDevices () : JS.Promise<(string * string) list * (string * string) list> =
        let p : JS.Promise<obj> = engine?listAudioDevices()
        p?``then``(fun (res: obj) ->
            let ins : obj array = res?inputs
            let outs : obj array = res?outputs
            let inList = ins |> Array.map (fun d -> string d?id, string d?label) |> Array.toList
            let outList = outs |> Array.map (fun d -> string d?id, string d?label) |> Array.toList
            inList, outList)

    let listMidiOutputs () : (string * string) list =
        let arr : obj array = engine?listMidiOutputs()
        arr |> Array.map (fun d -> string d?id, string d?name) |> Array.toList

    type MeterSnapshot = {
        Master: float
        Tracks: Map<string, float>
        Scope: float array
    }

    let getMeters (trackIds: string list) : MeterSnapshot =
        let raw : obj = engine?getMeters()
        let master : float = raw?master
        let tracksObj : obj = raw?tracks
        let scope : float array = raw?scope
        let trackMap =
            trackIds
            |> List.map (fun id ->
                let v : obj = tracksObj?(id)
                let lvl = if isNull v then 0.0 else unbox<float> v
                id, lvl)
            |> Map.ofList
        { Master = master; Tracks = trackMap; Scope = scope }

    [<Import("videoSynth", "../js/videoSynth.js")>]
    let private videoSynth : obj = jsNative

    let startVideoRecording () : bool * string =
        let res : obj = videoSynth?startRecording()
        let ok : bool = res?ok
        let msg : string = string res?message
        ok, msg

    let stopVideoRecording () : bool =
        videoSynth?stopRecording()

    let getVideoRendererBadge () : string =
        let res : obj = videoSynth?getRendererBadge()
        if isNull res then "GPU WebGL2" else string res

