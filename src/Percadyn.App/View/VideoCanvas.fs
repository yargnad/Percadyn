namespace Percadyn.App.View

open Browser.Types
open Fable.Core
open Fable.Core.JsInterop
open Feliz
open Percadyn.Domain
open Percadyn.App.State

/// Real-time 60fps Audio-Reactive & PCA-Coupled Video Synthesizer Stage Component.
module VideoCanvas =

    [<Import("videoSynth", "../js/videoSynth.js")>]
    let private videoSynth : obj = jsNative

    let private buildCellPayload (tracks: Track list) (sourceTrackId: string option) =
        let pcaTracks =
            tracks
            |> List.choose (fun t ->
                match t.Kind with
                | PcaTrack (pca, _) -> Some (t.Id, pca)
                | _ -> None)
            |> List.filter (fun (id, _) ->
                match sourceTrackId with
                | Some sid when sid <> "" -> id = sid
                | _ -> true)

        let gw, gh, gen =
            match pcaTracks with
            | (_, first) :: _ -> first.Grid.Width, first.Grid.Height, first.Grid.Generation
            | [] -> 16, 12, 0

        let items = ResizeArray<obj>()
        pcaTracks
        |> List.iteri (fun tIdx (_, pca) ->
            let g = pca.Grid
            for y in 0 .. g.Height - 1 do
                for x in 0 .. g.Width - 1 do
                    match g.Cells.[y * g.Width + x] with
                    | Silent -> ()
                    | Wall ->
                        items.Add(createObj [ "x" ==> x; "y" ==> y; "vel" ==> 9; "isWall" ==> true; "trackIdx" ==> tIdx ])
                    | Active v ->
                        items.Add(createObj [ "x" ==> x; "y" ==> y; "vel" ==> v; "isWall" ==> false; "trackIdx" ==> tIdx ]))

        gw, gh, gen, items.ToArray()

    [<ReactComponent>]
    let VideoStage
        (
            track: Track,
            videoCfg: VideoTrackConfig,
            allTracks: Track list,
            isPlaying: bool,
            bpm: float,
            currentStep: int,
            isRecordingVideo: bool,
            dispatch: Msg -> unit
        ) =

        let canvasRef = React.useRef<HTMLCanvasElement option>(None)
        let stageRef = React.useRef<Element option>(None)
        let stateRef = React.useRef<obj>(null)

        let gw, gh, gen, cells = buildCellPayload allTracks videoCfg.SourceTrackId
        let stepCol = if gw > 0 then ((currentStep % gw) + gw) % gw else 0

        stateRef.current <- createObj [
            "engine" ==> ProjectCodec.videoEngineToString videoCfg.Engine
            "audioReactivity" ==> videoCfg.AudioReactivity
            "pcaCoupling" ==> videoCfg.PcaCoupling
            "feedback" ==> videoCfg.Feedback
            "symmetry" ==> videoCfg.Symmetry
            "speed" ==> videoCfg.Speed
            "hueShift" ==> videoCfg.HueShift
            "scanlines" ==> videoCfg.Scanlines
            "bloom" ==> videoCfg.Bloom
            "isPlaying" ==> isPlaying
            "bpm" ==> bpm
            "stepCol" ==> stepCol
            "gridWidth" ==> gw
            "gridHeight" ==> gh
            "generation" ==> gen
            "cells" ==> cells
        ]

        React.useEffectOnce(fun () ->
            match canvasRef.current with
            | Some canvasEl ->
                let unmount : unit -> unit = videoSynth?mount(canvasEl, stateRef)
                { new System.IDisposable with
                    member _.Dispose() = unmount () }
            | None ->
                { new System.IDisposable with
                    member _.Dispose() = () })

        let pcaSources =
            allTracks
            |> List.choose (fun t ->
                match t.Kind with
                | PcaTrack _ -> Some (t.Id, t.Name)
                | _ -> None)

        Html.section [
            prop.className "center-stage video-stage"
            prop.ref (fun el -> stageRef.current <- if isNull el then None else Some el)
            prop.children [
                Html.div [
                    prop.className "canvas-toolbar"
                    prop.children [
                        Html.div [
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "ENGINE" ]
                                Html.select [
                                    prop.id "select-video-engine"
                                    prop.className "lcd-select"
                                    prop.value (ProjectCodec.videoEngineToString videoCfg.Engine)
                                    prop.onChange (fun (v: string) ->
                                        let eng = ProjectCodec.videoEngineFromString v
                                        dispatch (UpdateVideoConfig (track.Id, fun cfg -> { cfg with Engine = eng })))
                                    prop.children [
                                        for eng in Presets.allVideoEngines do
                                            Html.option [
                                                prop.value (ProjectCodec.videoEngineToString eng)
                                                prop.text (Presets.videoEngineName eng)
                                            ]
                                    ]
                                ]
                            ]
                        ]
                        Html.div [ prop.className "toolbar-divider" ]
                        Html.div [
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "PCA SOURCE" ]
                                Html.select [
                                    prop.id "select-video-source"
                                    prop.className "lcd-select"
                                    prop.value (videoCfg.SourceTrackId |> Option.defaultValue "")
                                    prop.onChange (fun (v: string) ->
                                        let srcOpt = if System.String.IsNullOrWhiteSpace v then None else Some v
                                        dispatch (UpdateVideoConfig (track.Id, fun cfg -> { cfg with SourceTrackId = srcOpt })))
                                    prop.children [
                                        Html.option [ prop.value ""; prop.text "All PCA Tracks" ]
                                        for (tid, tname) in pcaSources do
                                            Html.option [ prop.value tid; prop.text tname ]
                                    ]
                                ]
                            ]
                        ]
                        Html.div [
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6; style.marginLeft length.auto ]
                            prop.children [
                                Html.button [
                                    prop.id "btn-video-record"
                                    prop.className (if isRecordingVideo then "hw-btn sm active-coral" else "hw-btn sm")
                                    prop.onClick (fun _ -> dispatch ToggleVideoRecording)
                                    prop.text (if isRecordingVideo then "■ Stop Video" else "● Rec Video (.webm)")
                                ]
                                Html.button [
                                    prop.id "btn-video-fullscreen"
                                    prop.className "hw-btn sm active-amber"
                                    prop.onClick (fun _ ->
                                        match stageRef.current with
                                        | Some el -> videoSynth?toggleFullscreen(el) |> ignore
                                        | None -> ())
                                    prop.text "⛶ Fullscreen VJ"
                                ]
                            ]
                        ]
                    ]
                ]
                Html.div [
                    prop.className "video-viewport"
                    prop.children [
                        Html.canvas [
                            prop.id "percadyn-video-canvas"
                            prop.className "video-canvas"
                            prop.ref (fun el ->
                                canvasRef.current <- if isNull el then None else Some (el :?> HTMLCanvasElement))
                        ]
                        Html.div [
                            prop.className "video-hud"
                            prop.children [
                                Html.span [ prop.className "hud-pill"; prop.text (Presets.videoEngineName videoCfg.Engine) ]
                                Html.span [ prop.className "hud-pill"; prop.text (sprintf "GEN %+04d" gen) ]
                                Html.span [ prop.className "hud-pill"; prop.text (sprintf "%.0f BPM" bpm) ]
                                if isRecordingVideo then
                                    Html.span [ prop.className "hud-pill hud-rec"; prop.text "● REC WEBM" ]
                            ]
                        ]
                    ]
                ]
                Html.div [
                    prop.className "video-stage-footer"
                    prop.children [
                        Html.span [ prop.text (Presets.videoEngineDescription videoCfg.Engine) ]
                        Html.span [ prop.text "60fps Audio-FFT + PCA Video Synth · Adjust parameters in Signal Rack →" ]
                    ]
                ]
            ]
        ]
