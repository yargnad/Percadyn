namespace Percadyn.App.View

open System
open Feliz
open Percadyn.Domain
open Percadyn.App.State

/// Top-level Studio Shell with 4-tier progressive resolution scaling:
///   Phone (<768px): Focused pocket groovebox with bottom tab navigation
///   Tablet / iPad (768px-1023px): Full lattice canvas + swipe-safe tabbed drawers
///   Desktop (1024px-1919px): 3-pane studio console + bottom mixer
///   Ultrawide / 4K (>=1920px): Expanded modular wall (2-column FX rack, live mini-lattice thumbnails, always-on Euclidean & Aux Bus strips)
module AppView =

    let private transportBar (model: Model) (selectedPca: PcaTrackConfig option) (dispatch: Msg -> unit) =
        let gen = selectedPca |> Option.map (fun p -> p.Grid.Generation) |> Option.defaultValue 0
        let phase = Margolus.phaseForGeneration gen

        Html.header [
            prop.className "transport-bar"
            prop.children [
                // Brand Lockup (2x2 Margolus Icon — morphs & pulses sage with ↑ badge when a newer version is available!)
                let hasUpdate = model.AvailableUpdate.IsSome
                let updateTooltip =
                    match model.AvailableUpdate with
                    | Some rel -> sprintf "Update available (%s) — click to auto-update Percadyn Studio" rel.TagName
                    | None -> sprintf "Percadyn Studio v%s — click to check for updates" Presets.appVersion
                Html.button [
                    prop.id "btn-brand-update"
                    prop.type'.button
                    prop.className (if hasUpdate then "brand-lockup has-update" else "brand-lockup")
                    prop.title updateTooltip
                    prop.onClick (fun _ -> dispatch OpenUpdateModal)
                    prop.children [
                        Html.div [
                            prop.className (if hasUpdate then "brand-mark update-ready" else "brand-mark")
                            prop.children [
                                Html.span [ prop.className (if hasUpdate then "lit-update" elif phase = Even then "lit" else "") ]
                                Html.span [ prop.className (if hasUpdate then "lit-update" elif phase = Odd then "lit-alt" else "") ]
                                Html.span [ prop.className (if hasUpdate then "lit-update" elif phase = Odd then "lit" else "") ]
                                Html.span [ prop.className (if hasUpdate then "lit-update" elif phase = Even then "lit-alt" else "") ]
                                if hasUpdate then
                                    Html.span [ prop.className "brand-update-badge"; prop.text "↑" ]
                            ]
                        ]
                        Html.div [
                            prop.className "brand-text"
                            prop.children [
                                Html.h1 [ prop.className "brand-title"; prop.text "PERCADYN" ]
                                match model.AvailableUpdate with
                                | Some rel ->
                                    Html.div [ prop.className "brand-sub update-text"; prop.text (sprintf "UPDATE %s ↑" rel.TagName) ]
                                | None ->
                                    Html.div [ prop.className "brand-sub tablet-up"; prop.text (sprintf "v%s · PCA DAW" Presets.appVersion) ]
                            ]
                        ]
                    ]
                ]

                // Time-Symmetric Transport, Undo/Redo & Recording Cluster
                Html.div [
                    prop.className "transport-group"
                    prop.children [
                        Html.button [
                            prop.id "btn-undo"
                            prop.className "hw-btn sm"
                            prop.disabled model.UndoStack.IsEmpty
                            prop.title (sprintf "Undo (Ctrl+Z) · %d in history" model.UndoStack.Length)
                            prop.onClick (fun _ -> dispatch Undo)
                            prop.text "↶"
                        ]
                        Html.button [
                            prop.id "btn-redo"
                            prop.className "hw-btn sm"
                            prop.disabled model.RedoStack.IsEmpty
                            prop.title (sprintf "Redo (Ctrl+Shift+Z / Ctrl+Y) · %d available" model.RedoStack.Length)
                            prop.onClick (fun _ -> dispatch Redo)
                            prop.text "↷"
                        ]
                        Html.div [ prop.className "toolbar-divider" ]
                        Html.button [
                            prop.id "btn-play-reverse"
                            prop.className (if model.IsPlaying && model.Direction = Reverse then "hw-btn active-steel" else "hw-btn")
                            prop.title "Play Backward in Time (Shift+Space)"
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
                            prop.title "Play / Stop Forward (Space)"
                            prop.onClick (fun _ -> dispatch (PlayInDirection Forward))
                            prop.text "▶ PLAY"
                        ]
                        Html.div [ prop.className "toolbar-divider tablet-up" ]
                        Html.button [
                            prop.id "btn-step-back"
                            prop.className "hw-btn sm tablet-up"
                            prop.title "Step -1 Generation (, or Left Arrow)"
                            prop.onClick (fun _ -> dispatch (ManualStep Reverse))
                            prop.text "⏮ -1"
                        ]
                        Html.button [
                            prop.id "btn-step-forward"
                            prop.className "hw-btn sm tablet-up"
                            prop.title "Step +1 Generation (. or Right Arrow)"
                            prop.onClick (fun _ -> dispatch (ManualStep Forward))
                            prop.text "+1 ⏭"
                        ]
                        Html.button [
                            prop.id "btn-reset-seed"
                            prop.className "hw-btn sm desktop-up"
                            prop.title "Return to Zero / Restore Seed Gen 0 (0 or Home)"
                            prop.onClick (fun _ -> dispatch ResetToSeeds)
                            prop.text "↺ SEED"
                        ]
                        Html.div [ prop.className "toolbar-divider" ]
                        Html.button [
                            prop.id "btn-header-record"
                            prop.className (if model.IsRecording then "hw-btn active-coral" else "hw-btn")
                            prop.title "Record Audio to WAV (R)"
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

                // Precision LCD Telemetry Strip (Commit-safe BPM input!)
                Html.div [
                    prop.className "lcd-strip"
                    prop.children [
                        Html.div [
                            prop.className "lcd-cell"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "BPM" ]
                                Components.NumericCommitInput(
                                    "input-bpm",
                                    "lcd-input",
                                    model.Project.Transport.Bpm,
                                    20.0,
                                    300.0,
                                    1.0,
                                    0,
                                    Some 48,
                                    fun v -> dispatch (SetBpm v)
                                )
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
                            prop.className "lcd-cell tablet-up"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "GEN" ]
                                Html.span [
                                    prop.id "lcd-gen-value"
                                    prop.className (if gen < 0 then "lcd-value steel" else "lcd-value")
                                    prop.text (sprintf "%+04d" gen)
                                ]
                            ]
                        ]
                        // Extra Ultrawide / 4K Modular Readouts (Swing % + Sample Rate / Buffer)
                        Html.div [
                            prop.className "lcd-cell uhd-only"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "SWING" ]
                                Html.span [
                                    prop.className "lcd-value sage"
                                    prop.text (sprintf "%.0f%%" (model.Project.Transport.Swing * 100.0))
                                ]
                            ]
                        ]
                        Html.div [
                            prop.className "lcd-cell uhd-only"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "ENGINE" ]
                                Html.span [
                                    prop.className "lcd-value steel"
                                    prop.text (sprintf "%.1fkHz · %d" (float model.Project.Audio.SampleRate / 1000.0) model.Project.Audio.BufferSize)
                                ]
                            ]
                        ]
                        Html.button [
                            prop.id "btn-metronome"
                            prop.className (if model.Project.Transport.MetronomeEnabled then "hw-btn xs active-amber tablet-up" else "hw-btn xs tablet-up")
                            prop.title "Toggle Metronome Click (C)"
                            prop.onClick (fun _ -> dispatch ToggleMetronome)
                            prop.text "CLICK"
                        ]
                    ]
                ]

                // Right Utility & Native Host Cluster + Live Master Oscilloscope
                Html.div [
                    prop.className "header-utilities"
                    prop.children [
                        Html.div [
                            prop.className "desktop-up"
                            prop.children [ Components.miniScope model.ScopeSamples model.MasterLevel ]
                        ]
                        Html.button [
                            prop.id "btn-host-status"
                            prop.className "hw-btn sm tablet-up"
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
                            prop.className "hw-btn sm tablet-up"
                            prop.onClick (fun _ -> dispatch OpenProjectJson)
                            prop.text "JSON"
                        ]
                        Html.button [
                            prop.id "btn-shortcuts"
                            prop.className "hw-btn sm tablet-up"
                            prop.title "DAW Keyboard Shortcuts (?)"
                            prop.onClick (fun _ -> dispatch OpenShortcuts)
                            prop.text "⌨"
                        ]
                        if not model.ShowMixer then
                            Html.button [
                                prop.id "btn-show-mixer"
                                prop.className "hw-btn sm desktop-up"
                                prop.onClick (fun _ -> dispatch ToggleMixer)
                                prop.text "Mixer ▴"
                            ]
                    ]
                ]
            ]
        ]

    let private renderTrackCard (model: Model) (t: Track) (isSubtrack: bool) (groupColorOpt: string option) (dispatch: Msg -> unit) =
        let isSel = t.Id = model.SelectedTrackId && model.SelectedGroupId.IsNone
        let lvl = model.TrackLevels |> Map.tryFind t.Id |> Option.defaultValue 0.0
        let subLabel, tagEl, miniPreview =
            match t.Kind with
            | PcaTrack (pca, inst) ->
                sprintf "%s · %d cells" (Margolus.ruleToString pca.Rule) (Margolus.countActive pca.Grid),
                Components.formatBadge inst.Format,
                Some (Components.miniLatticePreview pca.Grid t.Color)
            | AudioTrack clips ->
                sprintf "%d clip%s" clips.Length (if clips.Length = 1 then "" else "s"),
                Html.span [ prop.className "format-tag audio"; prop.text "AUDIO" ],
                None
            | VideoTrack vcfg ->
                sprintf "%s · %s · %s" (Presets.videoEngineName vcfg.Engine) (ProjectCodec.videoBusToString vcfg.Bus) (ProjectCodec.blendModeToString vcfg.BlendMode),
                Html.span [ prop.className "format-tag video"; prop.text "GPU VID" ],
                None

        let baseClass =
            (if isSel then "track-card selected" else "track-card")
            + (if isSubtrack then " subtrack" else "")

        Html.div [
            prop.key t.Id
            prop.id ("track-card-" + t.Id)
            prop.className baseClass
            match groupColorOpt with
            | Some gc when isSubtrack -> prop.style [ style.borderLeft (2, borderStyle.solid, gc) ]
            | _ -> ()
            prop.onClick (fun _ ->
                dispatch (SelectTrack t.Id)
                dispatch (SetMobileTab TabLattice))
            prop.children [
                Html.div [ prop.className "track-color-bar"; prop.style [ style.backgroundColor t.Color ] ]
                Html.div [
                    prop.className "track-card-top"
                    prop.children [
                        Html.span [ prop.className "track-name"; prop.text t.Name ]
                        tagEl
                    ]
                ]
                // Live miniature lattice thumbnail revealed on Ultrawide / 4K monitors
                match miniPreview with
                | Some svg -> Html.div [ prop.className "uhd-only"; prop.children [ svg ] ]
                | None -> Html.none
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
                                    prop.title "Mute (M)"
                                    prop.onClick (fun _ -> dispatch (ToggleTrackMute t.Id))
                                    prop.text "M"
                                ]
                                Html.button [
                                    prop.className (if t.Mixer.Solo then "msr-btn solo-on" else "msr-btn")
                                    prop.title "Solo (S)"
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

    let private trackSidebar (model: Model) (dispatch: Msg -> unit) =
        let validGroupIds = model.Project.Groups |> List.map (fun g -> g.Id) |> Set.ofList
        let ungroupedTracks =
            model.Project.Tracks
            |> List.filter (fun t ->
                match t.GroupId with
                | Some gid -> not (Set.contains gid validGroupIds)
                | None -> true)

        Html.aside [
            prop.className (if model.ActiveMobileTab = TabTracks then "track-sidebar mobile-pane-active" else "track-sidebar")
            prop.children [
                Html.div [
                    prop.className "pane-header"
                    prop.style [ style.flexWrap.wrap; style.gap 4 ]
                    prop.children [
                        Html.span [ prop.className "pane-title"; prop.text (sprintf "TRACKS (%d)" model.Project.Tracks.Length) ]
                        Html.div [
                            prop.style [ style.display.flex; style.gap 3; style.flexWrap.wrap ]
                            prop.children [
                                Html.button [ prop.id "btn-add-pca-track"; prop.className "hw-btn xs active-amber"; prop.onClick (fun _ -> dispatch AddPcaTrack); prop.text "+ PCA" ]
                                Html.button [ prop.id "btn-add-audio-track"; prop.className "hw-btn xs"; prop.onClick (fun _ -> dispatch AddAudioTrack); prop.text "+ Aud" ]
                                Html.button [ prop.id "btn-add-video-track"; prop.className "hw-btn xs"; prop.onClick (fun _ -> dispatch AddVideoTrack); prop.text "+ Vid" ]
                                Html.button [ prop.id "btn-add-group"; prop.className "hw-btn xs active-sage"; prop.title "Create Collapsible Audio/Video Group Bus Folder"; prop.onClick (fun _ -> dispatch AddGroup); prop.text "+ Grp" ]
                            ]
                        ]
                    ]
                ]
                Html.div [
                    prop.className "track-list"
                    prop.children [
                        for t in ungroupedTracks do
                            renderTrackCard model t false None dispatch

                        for grp in model.Project.Groups do
                            let members = model.Project.Tracks |> List.filter (fun t -> t.GroupId = Some grp.Id)
                            let isGrpSel = model.SelectedGroupId = Some grp.Id && not model.InspectorTargetMaster
                            Html.div [
                                prop.key ("grp-wrap-" + grp.Id)
                                prop.className "group-folder-block"
                                prop.children [
                                    Html.div [
                                        prop.id ("group-card-" + grp.Id)
                                        prop.className (if isGrpSel then "group-folder-card selected" else "group-folder-card")
                                        prop.style [ style.borderLeft (3, borderStyle.solid, grp.Color) ]
                                        prop.onClick (fun _ ->
                                            dispatch (SelectGroup grp.Id)
                                            dispatch (SetMobileTab TabRack))
                                        prop.children [
                                            Html.div [
                                                prop.className "group-folder-top"
                                                prop.children [
                                                    Html.button [
                                                        prop.id ("btn-collapse-group-" + grp.Id)
                                                        prop.className "group-chevron-btn"
                                                        prop.title (if grp.Collapsed then "Expand Group" else "Collapse Group")
                                                        prop.onClick (fun ev ->
                                                            ev.stopPropagation()
                                                            dispatch (ToggleGroupCollapsed grp.Id))
                                                        prop.text (if grp.Collapsed then "▸" else "▾")
                                                    ]
                                                    Html.span [ prop.className "group-folder-name"; prop.text grp.Name ]
                                                    Html.span [ prop.className "group-count-pill"; prop.text (sprintf "%d" members.Length) ]
                                                    if grp.AutoCrossfadeVideo then
                                                        Html.span [ prop.className "format-tag vst3"; prop.title "OBS Video Auto-Crossfade Active"; prop.text (sprintf "XF %dB" grp.CrossfadeBars) ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "group-folder-meta"
                                                prop.children [
                                                    Html.span [
                                                        prop.className "track-sub"
                                                        prop.text (sprintf "BUS · %d FX · %.1fdB" grp.FxChain.Length grp.VolumeDb)
                                                    ]
                                                    Html.div [
                                                        prop.className "msr-row"
                                                        prop.onClick (fun ev -> ev.stopPropagation())
                                                        prop.children [
                                                            Html.button [
                                                                prop.className (if grp.Mute then "msr-btn mute-on" else "msr-btn")
                                                                prop.title "Mute Group Bus"
                                                                prop.onClick (fun _ -> dispatch (ToggleGroupMute grp.Id))
                                                                prop.text "M"
                                                            ]
                                                            Html.button [
                                                                prop.className (if grp.Solo then "msr-btn solo-on" else "msr-btn")
                                                                prop.title "Solo Group Bus"
                                                                prop.onClick (fun _ -> dispatch (ToggleGroupSolo grp.Id))
                                                                prop.text "S"
                                                            ]
                                                            Html.button [
                                                                prop.className "msr-btn"
                                                                prop.title "Ungroup Folder (keeps subtracks)"
                                                                prop.onClick (fun _ -> dispatch (DeleteGroup grp.Id))
                                                                prop.text "×"
                                                            ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                        ]
                                    ]
                                    if not grp.Collapsed then
                                        Html.div [
                                            prop.className "group-subtrack-list"
                                            prop.children [
                                                for mt in members do
                                                    renderTrackCard model mt true (Some grp.Color) dispatch
                                            ]
                                        ]
                                ]
                            ]
                    ]
                ]
            ]
        ]

    let private mobileNavBar (model: Model) (selectedTrackName: string) (dispatch: Msg -> unit) =
        let tabBtn (id: string) (label: string) (tab: MobileTab) =
            let active = model.ActiveMobileTab = tab
            Html.button [
                prop.id id
                prop.className (if active then "mobile-nav-btn active" else "mobile-nav-btn")
                prop.onClick (fun _ -> dispatch (SetMobileTab tab))
                prop.text label
            ]
        Html.nav [
            prop.className "mobile-nav-bar"
            prop.children [
                tabBtn "nav-tab-lattice" ("Stage · " + selectedTrackName) TabLattice
                tabBtn "nav-tab-tracks" (sprintf "Tracks (%d)" model.Project.Tracks.Length) TabTracks
                tabBtn "nav-tab-rack" "Synth & FX" TabRack
                tabBtn "nav-tab-mixer" "Mixer" TabMixer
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

        let selectedName = selectedTrack |> Option.map (fun t -> t.Name) |> Option.defaultValue "Track"

        Html.div [
            prop.className "studio-shell"
            prop.children [
                transportBar model selectedPca dispatch

                Html.main [
                    prop.className (if model.ActiveMobileTab = TabMixer then "workspace-main mobile-hidden" else "workspace-main")
                    prop.children [
                        trackSidebar model dispatch

                        Html.div [
                            prop.className (if model.ActiveMobileTab = TabLattice then "stage-slot mobile-pane-active" else "stage-slot")
                            prop.children [
                                match selectedTrack with
                                | Some track ->
                                    match track.Kind with
                                    | PcaTrack (pca, _) -> PcaCanvas.pcaStageView model track pca dispatch
                                    | AudioTrack clips -> PcaCanvas.audioStageView model track clips dispatch
                                    | VideoTrack vcfg ->
                                        VideoCanvas.VideoStage(
                                            track,
                                            vcfg,
                                            model.Project.Tracks,
                                            model.Project.Groups,
                                            model.Project.VideoMaster,
                                            model.IsPlaying,
                                            model.Project.Transport.Bpm,
                                            model.PlayheadStep,
                                            model.IsRecordingVideo,
                                            dispatch
                                        )
                                | None -> Html.none
                            ]
                        ]

                        RackAndMixer.inspectorView model selectedTrack dispatch
                    ]
                ]

                RackAndMixer.mixerDockView model dispatch

                mobileNavBar model selectedName dispatch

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
