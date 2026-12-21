namespace Percadyn.App.View

open System
open Feliz
open Percadyn.Domain
open Percadyn.App.State

/// Top-level Studio Shell combining Transport Console, Track Sidebar, Living PCA Canvas / Audio Deck, Signal Rack, and Mixer.
module AppView =

    let private transportBar (model: Model) (selectedPca: PcaTrackConfig option) (dispatch: Msg -> unit) =
        let gen = selectedPca |> Option.map (fun p -> p.Grid.Generation) |> Option.defaultValue 0
        let phase = Margolus.phaseForGeneration gen

        Html.header [
            prop.className "transport-bar"
            prop.children [
                // Brand Lockup (2x2 Margolus Icon)
                Html.div [
                    prop.className "brand-lockup"
                    prop.children [
                        Html.div [
                            prop.className "brand-mark"
                            prop.children [
                                Html.span [ prop.className (if phase = Even then "lit" else "") ]
                                Html.span [ prop.className (if phase = Odd then "lit-alt" else "") ]
                                Html.span [ prop.className (if phase = Odd then "lit" else "") ]
                                Html.span [ prop.className (if phase = Even then "lit-alt" else "") ]
                            ]
                        ]
                        Html.div [
                            prop.children [
                                Html.h1 [ prop.className "brand-title"; prop.text "PERCADYN" ]
                                Html.div [ prop.className "brand-sub"; prop.text "Time-Symmetric PCA DAW" ]
                            ]
                        ]
                    ]
                ]

                // Time-Symmetric Transport & Recording Cluster
                Html.div [
                    prop.className "transport-group"
                    prop.children [
                        Html.button [
                            prop.id "btn-play-reverse"
                            prop.className (if model.IsPlaying && model.Direction = Reverse then "hw-btn active-steel" else "hw-btn")
                            prop.title "Play Backward in Time (Exact Margolus Inverse)"
                            prop.onClick (fun _ -> dispatch (PlayInDirection Reverse))
                            prop.text "◀ REV"
                        ]
                        Html.button [
                            prop.id "btn-stop"
                            prop.className "hw-btn"
                            prop.title "Stop Transport"
                            prop.onClick (fun _ -> dispatch StopTransport)
                            prop.text "■"
                        ]
                        Html.button [
                            prop.id "btn-play-forward"
                            prop.className (if model.IsPlaying && model.Direction = Forward then "hw-btn active-amber" else "hw-btn")
                            prop.title "Play Forward"
                            prop.onClick (fun _ -> dispatch (PlayInDirection Forward))
                            prop.text "▶ PLAY"
                        ]
                        Html.div [ prop.className "toolbar-divider" ]
                        Html.button [
                            prop.id "btn-step-back"
                            prop.className "hw-btn sm"
                            prop.title "Step -1 Generation (Inverse)"
                            prop.onClick (fun _ -> dispatch (ManualStep Reverse))
                            prop.text "⏮ -1"
                        ]
                        Html.button [
                            prop.id "btn-step-forward"
                            prop.className "hw-btn sm"
                            prop.title "Step +1 Generation (Forward)"
                            prop.onClick (fun _ -> dispatch (ManualStep Forward))
                            prop.text "+1 ⏭"
                        ]
                        Html.button [
                            prop.id "btn-reset-seed"
                            prop.className "hw-btn sm"
                            prop.title "Restore All Lattices to Seed (Generation 0)"
                            prop.onClick (fun _ -> dispatch ResetToSeeds)
                            prop.text "↺ SEED"
                        ]
                        Html.div [ prop.className "toolbar-divider" ]
                        Html.button [
                            prop.id "btn-header-record"
                            prop.className (if model.IsRecording then "hw-btn active-coral" else "hw-btn")
                            prop.title "Record Master Bus or Armed Mic Input to WAV"
                            prop.onClick (fun _ -> dispatch ToggleRecording)
                            prop.text (if model.IsRecording then "■ REC" else "● REC")
                        ]
                        if model.LastWavAvailable then
                            Html.button [
                                prop.id "btn-header-wav"
                                prop.className "hw-btn sm active-sage"
                                prop.onClick (fun _ -> dispatch DownloadLatestWav)
                                prop.text "⬇ WAV"
                            ]
                    ]
                ]

                // Precision LCD Telemetry Strip
                Html.div [
                    prop.className "lcd-strip"
                    prop.children [
                        Html.div [
                            prop.className "lcd-cell"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "BPM" ]
                                Html.input [
                                    prop.id "input-bpm"
                                    prop.type'.number; prop.min 20; prop.max 300
                                    prop.className "lcd-input"
                                    prop.value model.Project.Transport.Bpm
                                    prop.onChange (fun (v: float) -> dispatch (SetBpm v))
                                ]
                            ]
                        ]
                        Html.div [
                            prop.className "lcd-cell"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "KEY / SCALE" ]
                                Html.div [
                                    prop.style [ style.display.flex; style.gap 4 ]
                                    prop.children [
                                        Html.select [
                                            prop.id "select-root-note"
                                            prop.className "lcd-select"
                                            prop.value (Theory.pitchClassToString model.Project.Transport.RootNote)
                                            prop.onChange (fun (s: string) ->
                                                Theory.pitchClassFromString s |> Option.iter (fun pc -> dispatch (SetRootNote pc)))
                                            prop.children [
                                                for pc in Theory.allPitchClasses do
                                                    Html.option [ prop.value (Theory.pitchClassToString pc); prop.text (Theory.pitchClassToString pc) ]
                                            ]
                                        ]
                                        Html.select [
                                            prop.id "select-scale"
                                            prop.className "lcd-select"
                                            prop.value (Theory.scaleToString model.Project.Transport.Scale)
                                            prop.onChange (fun (s: string) ->
                                                Theory.scaleFromString s |> Option.iter (fun sc -> dispatch (SetScale sc)))
                                            prop.children [
                                                for sc in Theory.allScales do
                                                    Html.option [ prop.value (Theory.scaleToString sc); prop.text (Theory.scaleToString sc) ]
                                            ]
                                        ]
                                    ]
                                ]
                            ]
                        ]
                        Html.div [
                            prop.className "lcd-cell"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "GEN" ]
                                Html.span [
                                    prop.className (if gen < 0 then "lcd-value steel" else "lcd-value")
                                    prop.text (sprintf "%+04d" gen)
                                ]
                            ]
                        ]
                        Html.button [
                            prop.id "btn-metronome"
                            prop.className (if model.Project.Transport.MetronomeEnabled then "hw-btn xs active-amber" else "hw-btn xs")
                            prop.onClick (fun _ -> dispatch ToggleMetronome)
                            prop.text "CLICK"
                        ]
                    ]
                ]

                // Right Utility & Native Host Cluster + Live Master Oscilloscope
                Html.div [
                    prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                    prop.children [
                        Components.miniScope model.ScopeSamples model.MasterLevel
                        Html.button [
                            prop.id "btn-host-status"
                            prop.className "hw-btn sm"
                            prop.title "Click to probe or rescan local percadyn-host VST3/AU/CLAP/LV2 daemon"
                            prop.onClick (fun _ -> dispatch PollNativeHost)
                            prop.children [
                                Html.span [ prop.className (if model.NativeHost.IsSome then "led-dot sage" else "led-dot amber") ]
                                Html.text (match model.NativeHost with Some h -> sprintf "HOST (%d)" h.ScannedCount | None -> "WEB DSP")
                            ]
                        ]
                        Html.button [
                            prop.id "btn-open-plugins"
                            prop.className "hw-btn sm"
                            prop.onClick (fun _ -> dispatch (OpenPluginBrowser (model.SelectedTrackId, false)))
                            prop.text "Plugins"
                        ]
                        Html.button [
                            prop.id "btn-open-settings"
                            prop.className "hw-btn sm"
                            prop.onClick (fun _ -> dispatch (OpenSettings "audio"))
                            prop.text "Settings"
                        ]
                        Html.button [
                            prop.id "btn-open-json"
                            prop.className "hw-btn sm"
                            prop.onClick (fun _ -> dispatch OpenProjectJson)
                            prop.text "JSON"
                        ]
                        if not model.ShowMixer then
                            Html.button [
                                prop.id "btn-show-mixer"
                                prop.className "hw-btn sm"
                                prop.onClick (fun _ -> dispatch ToggleMixer)
                                prop.text "Mixer ▴"
                            ]
                    ]
                ]
            ]
        ]

    let private trackSidebar (model: Model) (dispatch: Msg -> unit) =
        Html.aside [
            prop.className "track-sidebar"
            prop.children [
                Html.div [
                    prop.className "pane-header"
                    prop.children [
                        Html.span [ prop.className "pane-title"; prop.text (sprintf "TRACKS (%d)" model.Project.Tracks.Length) ]
                        Html.div [
                            prop.style [ style.display.flex; style.gap 4 ]
                            prop.children [
                                Html.button [ prop.id "btn-add-pca-track"; prop.className "hw-btn xs active-amber"; prop.onClick (fun _ -> dispatch AddPcaTrack); prop.text "+ PCA" ]
                                Html.button [ prop.id "btn-add-audio-track"; prop.className "hw-btn xs"; prop.onClick (fun _ -> dispatch AddAudioTrack); prop.text "+ Audio" ]
                            ]
                        ]
                    ]
                ]
                Html.div [
                    prop.className "track-list"
                    prop.children [
                        for t in model.Project.Tracks do
                            let isSel = t.Id = model.SelectedTrackId
                            let lvl = model.TrackLevels |> Map.tryFind t.Id |> Option.defaultValue 0.0
                            let subLabel, tagEl =
                                match t.Kind with
                                | PcaTrack (pca, inst) ->
                                    sprintf "%s · %d cells" (Margolus.ruleToString pca.Rule) (Margolus.countActive pca.Grid),
                                    Components.formatBadge inst.Format
                                | AudioTrack clips ->
                                    sprintf "%d clip%s" clips.Length (if clips.Length = 1 then "" else "s"),
                                    Html.span [ prop.className "format-tag audio"; prop.text "AUDIO" ]
                            Html.div [
                                prop.key t.Id
                                prop.id ("track-card-" + t.Id)
                                prop.className (if isSel then "track-card selected" else "track-card")
                                prop.onClick (fun _ -> dispatch (SelectTrack t.Id))
                                prop.children [
                                    Html.div [ prop.className "track-color-bar"; prop.style [ style.backgroundColor t.Color ] ]
                                    Html.div [
                                        prop.className "track-card-top"
                                        prop.children [
                                            Html.span [ prop.className "track-name"; prop.text t.Name ]
                                            tagEl
                                        ]
                                    ]
                                    Html.div [
                                        prop.className "track-meta-row"
                                        prop.children [
                                            Html.span [ prop.className "track-sub"; prop.text subLabel ]
                                            Html.div [
                                                prop.className "msr-row"
                                                prop.onClick (fun ev -> ev.stopPropagation())
                                                prop.children [
                                                    Html.button [
                                                        prop.className (if t.Mixer.Mute then "msr-btn mute-on" else "msr-btn")
                                                        prop.title "Mute"
                                                        prop.onClick (fun _ -> dispatch (ToggleTrackMute t.Id))
                                                        prop.text "M"
                                                    ]
                                                    Html.button [
                                                        prop.className (if t.Mixer.Solo then "msr-btn solo-on" else "msr-btn")
                                                        prop.title "Solo"
                                                        prop.onClick (fun _ -> dispatch (ToggleTrackSolo t.Id))
                                                        prop.text "S"
                                                    ]
                                                    Html.button [
                                                        prop.className (if t.Mixer.RecordArm then "msr-btn arm-on" else "msr-btn")
                                                        prop.title "Record Arm"
                                                        prop.onClick (fun _ -> dispatch (ToggleTrackRecordArm t.Id))
                                                        prop.text "R"
                                                    ]
                                                    Html.button [
                                                        prop.className "msr-btn"
                                                        prop.title "Duplicate Track"
                                                        prop.onClick (fun _ -> dispatch (DuplicateTrack t.Id))
                                                        prop.text "+"
                                                    ]
                                                    Html.button [
                                                        prop.className "msr-btn"
                                                        prop.title "Delete Track"
                                                        prop.onClick (fun _ -> dispatch (DeleteTrack t.Id))
                                                        prop.text "×"
                                                    ]
                                                ]
                                            ]
                                        ]
                                    ]
                                    Html.div [
                                        prop.className "mini-meter-track"
                                        prop.children [
                                            Html.div [
                                                prop.className "mini-meter-fill"
                                                prop.style [ style.width (length.percent (min 100.0 (lvl * 100.0))) ]
                                            ]
                                        ]
                                    ]
                                ]
                            ]
                    ]
                ]
            ]
        ]

    let render (model: Model) (dispatch: Msg -> unit) =
        let selectedTrack =
            model.Project.Tracks
            |> List.tryFind (fun t -> t.Id = model.SelectedTrackId)
            |> Option.orElse (model.Project.Tracks |> List.tryHead)

        let selectedPca =
            selectedTrack
            |> Option.bind (fun t -> match t.Kind with PcaTrack (pca, _) -> Some pca | _ -> None)

        Html.div [
            prop.className "studio-shell"
            prop.children [
                transportBar model selectedPca dispatch

                Html.main [
                    prop.className "workspace-main"
                    prop.children [
                        trackSidebar model dispatch

                        match selectedTrack with
                        | Some track ->
                            match track.Kind with
                            | PcaTrack (pca, _) -> PcaCanvas.pcaStageView model track pca dispatch
                            | AudioTrack clips -> PcaCanvas.audioStageView model track clips dispatch
                        | None -> Html.none

                        RackAndMixer.inspectorView model selectedTrack dispatch
                    ]
                ]

                RackAndMixer.mixerDockView model dispatch

                Modals.render model dispatch

                match model.Toast with
                | Some msg ->
                    Html.div [
                        prop.className "studio-toast"
                        prop.children [
                            Html.span [ prop.className "led-dot amber" ]
                            Html.span [ prop.text msg ]
                            Html.button [
                                prop.className "hw-btn xs ghost"
                                prop.onClick (fun _ -> dispatch ClearToast)
                                prop.text "×"
                            ]
                        ]
                    ]
                | None -> Html.none
            ]
        ]
