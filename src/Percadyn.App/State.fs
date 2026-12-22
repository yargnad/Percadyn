namespace Percadyn.App

open System
open Elmish
open Percadyn.Domain
open Percadyn.App.Audio

/// Complete Elmish Model, Messages, and pure Update loop for Percadyn Studio.
module State =

    type ActiveModal =
        | NoModal
        | PluginBrowserModal of targetTrackId: string * forInstrument: bool * formatFilter: string * searchQuery: string
        | SettingsModal of activeTab: string
        | ProjectJsonModal of draftJson: string * validationError: string option
        | UpdateModal
        | ShortcutsModal

    type RecordSource =
        | RecordMasterBus
        | RecordMicrophone

    type MobileTab =
        | TabLattice
        | TabTracks
        | TabRack
        | TabMixer

    type TriggerFlash = {
        TrackId: string
        X: int
        Y: int
        CreatedAtMs: float
    }

    type Model = {
        Project: ProjectDocument
        SelectedTrackId: string
        SelectedGroupId: string option
        // Undo / Redo History
        UndoStack: ProjectDocument list
        RedoStack: ProjectDocument list
        LastUndoKey: string
        LastUndoMs: float
        // Transport & Editing
        IsPlaying: bool
        Direction: PlayDirection
        PlayheadStep: int
        ActiveBrush: BrushTool
        BrushVelocity: int
        EucBeats: int
        EucSteps: int
        EucRotation: int
        ShowPhaseOverlay: bool
        ShowMixer: bool
        InspectorTargetMaster: bool
        ActiveMobileTab: MobileTab
        // Recording
        IsRecording: bool
        IsRecordingVideo: bool
        RecordSource: RecordSource
        RecordError: string option
        LastWavAvailable: bool
        ClipCounter: int
        // Plugins, Skip List & Native Host
        NativeHost: NativeBridge.HostStatus option
        PluginCatalog: DiscoveredPlugin list
        IsScanningPlugins: bool
        NewIgnoreDraft: string
        // OSC Telemetry
        LastOscMessage: string option
        // Auto-Update
        AvailableUpdate: NativeBridge.ReleaseInfo option
        LatestRelease: NativeBridge.ReleaseInfo option
        IsCheckingUpdate: bool
        IsUpdating: bool
        UpdateStatusMsg: string option
        // Devices
        AudioInputs: (string * string) list
        AudioOutputs: (string * string) list
        MidiOutputs: (string * string) list
        // Live visual feedback
        MasterLevel: float
        TrackLevels: Map<string, float>
        ScopeSamples: float array
        TriggerFlashes: TriggerFlash list
        // Modals & notifications
        Modal: ActiveModal
        Toast: string option
        NextIdCounter: int
    }

    type Msg =
        // Undo / Redo & DAW Shortcuts
        | Undo
        | Redo
        | OpenShortcuts
        // Transport & time-symmetry
        | TogglePlay
        | PlayInDirection of PlayDirection
        | StopTransport
        | ManualStep of PlayDirection
        | ResetToSeeds
        | ScheduledStep of stepIndex: int * audioTime: float
        | SetBpm of float
        | SetSwing of float
        | SetRootNote of PitchClass
        | SetScale of ScaleKind
        | ToggleMetronome
        // Tracks, Groups & selection
        | SelectTrack of string
        | AddPcaTrack
        | AddAudioTrack
        | AddVideoTrack
        | DuplicateTrack of string
        | DeleteTrack of string
        | RenameTrack of string * string
        | AddGroup
        | SelectGroup of string
        | DeleteGroup of string
        | ToggleGroupCollapsed of string
        | ToggleGroupMute of string
        | ToggleGroupSolo of string
        | SetGroupVolume of string * float
        | SetGroupAutoCrossfade of string * bool
        | SetGroupCrossfadeBars of string * int
        | SetGroupCrossfadeDuration of string * float
        | RenameGroup of string * string
        | AssignTrackGroup of trackId: string * groupId: string option
        // Video Synth & Master Compositor / OBS Scene Switcher controls
        | UpdateVideoConfig of trackId: string * (VideoTrackConfig -> VideoTrackConfig)
        | UpdateVideoMaster of (VideoMasterConfig -> VideoMasterConfig)
        | SwitchVideoScene of trackId: string
        | ToggleVideoRecording
        // PCA Canvas interactions
        | PaintCell of trackId: string * x: int * y: int * isToggle: bool
        | EraseCell of trackId: string * x: int * y: int
        | AuditionRow of trackId: string * row: int
        | SetBrush of BrushTool
        | SetBrushVelocity of int
        | SetEuclideanParams of beats: int * steps: int * rotation: int
        | SetTrackRule of string * RuleKind
        | SetTrackTriggerMode of string * TriggerMode
        | SetTrackOctave of string * int
        | SetTrackEvolveEvery of string * int
        | ClearTrackGrid of string
        | RandomizeTrackGrid of string
        | SaveTrackSeed of string
        | TogglePhaseOverlay
        // Mixer & FX & Instruments
        | SetTrackVolume of string * float
        | SetTrackPan of string * float
        | ToggleTrackMute of string
        | ToggleTrackSolo of string
        | ToggleTrackRecordArm of string
        | ToggleTrackMonitor of string
        | SetTrackSendReverb of string * float
        | SetTrackSendDelay of string * float
        | SetMasterVolume of float
        | ToggleMasterLimiter
        | SetMasterCeiling of float
        | SetAuxReverbDecay of float
        | SetAuxDelayDivision of string
        | SetMobileTab of MobileTab
        | SetInstrumentParam of trackId: string * paramId: string * value: float
        | SetInstrumentMidiChannel of trackId: string * channel: int
        | SetInstrumentMidiOutput of trackId: string * outputId: string option
        | ToggleFxEnabled of trackId: string option * fxId: string
        | SetFxMix of trackId: string option * fxId: string * mix: float
        | SetFxParam of trackId: string option * fxId: string * paramId: string * value: float
        | MoveFxSlot of trackId: string option * fxId: string * delta: int
        | RemoveFxSlot of trackId: string option * fxId: string
        | InstallPlugin of trackId: string option * forInstrument: bool * DiscoveredPlugin
        | ToggleMixer
        | SetInspectorMaster of bool
        // Recording & Audio Clips
        | SetRecordSource of RecordSource
        | ToggleRecording
        | RecordingStarted of bool * string
        | PlayAudioClip of trackId: string * clipId: string
        | ToggleClipLoop of trackId: string * clipId: string
        | DeleteAudioClip of trackId: string * clipId: string
        | DownloadLatestWav
        // Native Host, Skip List, OSC & Metering
        | PollNativeHost
        | NativeHostChecked of NativeBridge.HostStatus option
        | ScanNativePlugins
        | DeepProbeNativePlugins
        | NativePluginsScanned of DiscoveredPlugin list
        | ToggleSafePluginScan
        | SkipPluginPattern of pattern: string
        | UnskipPluginPattern of pattern: string
        | IgnoredPluginsLoaded of string list
        | SetNewIgnoreDraft of string
        | UpdateOscSettings of (OscSettings -> OscSettings)
        | ApplyOscConfig
        | OscConfigApplied of bool
        | OscEventsReceived of (string * float list) list
        | SendOscTest
        | DevicesLoaded of (string * string) list * (string * string) list * (string * string) list
        | UpdateMeters of AudioBridge.MeterSnapshot
        // DAW Settings
        | SetProjectTitle of string
        | SetAudioBackend of AudioBackendMode
        | SetNativeHostUrl of string
        | SetSampleRate of int
        | SetBufferSize of int
        | SetBitDepth of int
        | SetLookaheadMs of float
        | SetTuningHz of float
        | SetInputDevice of string
        | SetOutputDevice of string
        | UpdatePluginPathText of format: string * pathsMultiline: string
        // Modals & Project JSON
        | OpenPluginBrowser of trackId: string * forInstrument: bool
        | SetPluginBrowserFilter of format: string * query: string
        | OpenSettings of tab: string
        | OpenProjectJson
        | UpdateProjectJsonDraft of string
        | ApplyProjectJsonDraft
        | DownloadProjectJson
        | ImportProjectJsonFile of string
        | CheckForUpdates
        | LatestReleaseChecked of NativeBridge.ReleaseInfo option
        | OpenUpdateModal
        | TriggerAutoUpdate
        | AutoUpdateTriggered of bool
        | PollAfterUpdate
        | CopyText of label: string * text: string
        | CloseModal
        | ClearToast

    // Mutable ref for the latest model snapshot so the 22ms lookahead audio timer and global
    // keyboard shortcuts can inspect grids/mixer synchronously without stale closure capture.
    let mutable private latestModelRef : Model option = None
    let mutable private dispatchRef : (Msg -> unit) option = None

    let private nowMs () : float =
        float (DateTimeOffset.UtcNow.ToUnixTimeMilliseconds())

    /// Record an immutable ProjectDocument snapshot on the Undo stack (capped at 60).
    /// Coalesces continuous drags/edits with the same key within coalesceMs.
    let private pushUndo (key: string) (coalesceMs: float) (model: Model) : Model =
        let now = nowMs ()
        if coalesceMs > 0.0 && model.LastUndoKey = key && (now - model.LastUndoMs) < coalesceMs && not model.UndoStack.IsEmpty then
            { model with LastUndoMs = now; RedoStack = [] }
        else
            let nextStack = (model.Project :: model.UndoStack) |> List.truncate 60
            { model with UndoStack = nextStack; RedoStack = []; LastUndoKey = key; LastUndoMs = now }

    let private updateTrack (trackId: string) (f: Track -> Track) (doc: ProjectDocument) : ProjectDocument =
        { doc with Tracks = doc.Tracks |> List.map (fun t -> if t.Id = trackId then f t else t) }

    let private updateGroup (groupId: string) (f: TrackGroup -> TrackGroup) (doc: ProjectDocument) : ProjectDocument =
        { doc with Groups = doc.Groups |> List.map (fun g -> if g.Id = groupId then f g else g) }

    let private updatePca (trackId: string) (f: PcaTrackConfig -> PcaTrackConfig) (doc: ProjectDocument) : ProjectDocument =
        updateTrack trackId (fun t ->
            match t.Kind with
            | PcaTrack (pca, inst) -> { t with Kind = PcaTrack (f pca, inst) }
            | AudioTrack _ | VideoTrack _ -> t) doc

    let private updateVideo (trackId: string) (f: VideoTrackConfig -> VideoTrackConfig) (doc: ProjectDocument) : ProjectDocument =
        updateTrack trackId (fun t ->
            match t.Kind with
            | VideoTrack cfg -> { t with Kind = VideoTrack (f cfg) }
            | PcaTrack _ | AudioTrack _ -> t) doc

    let private updateFxList (trackIdOpt: string option) (f: PluginSlot list -> PluginSlot list) (doc: ProjectDocument) : ProjectDocument =
        match trackIdOpt with
        | None -> { doc with Master = { doc.Master with FxChain = f doc.Master.FxChain } }
        | Some tid when tid.StartsWith("__group__:") ->
            let gid = tid.Substring("__group__:".Length)
            updateGroup gid (fun g -> { g with FxChain = f g.FxChain }) doc
        | Some tid -> updateTrack tid (fun t -> { t with FxChain = f t.FxChain }) doc

    let private isTrackAudible (doc: ProjectDocument) (track: Track) : bool =
        let anyTrackSolo = doc.Tracks |> List.exists (fun t -> t.Mixer.Solo)
        let anyGroupSolo = doc.Groups |> List.exists (fun g -> g.Solo)
        let grpOpt = track.GroupId |> Option.bind (fun gid -> doc.Groups |> List.tryFind (fun g -> g.Id = gid))
        let groupMuted = grpOpt |> Option.map (fun g -> g.Mute) |> Option.defaultValue false
        let groupSoloed = grpOpt |> Option.map (fun g -> g.Solo) |> Option.defaultValue false
        let trackOk = not track.Mixer.Mute && (not anyTrackSolo || track.Mixer.Solo)
        let groupOk = not groupMuted && (not anyGroupSolo || groupSoloed || track.Mixer.Solo)
        trackOk && groupOk

    let private stepAllPcaTracks (direction: PlayDirection) (stepIndex: int) (audioTime: float) (model: Model) : ProjectDocument * TriggerFlash list =
        let doc = model.Project
        let flashes = ResizeArray<TriggerFlash>()
        let now = nowMs ()
        let oscActive = model.NativeHost.IsSome && doc.Audio.Osc.Enabled
        let mutable oscNotesSent = 0

        if oscActive && doc.Audio.Osc.SendClock then
            NativeBridge.sendOsc doc.Audio.NativeHostUrl "/percadyn/step" [ float stepIndex; doc.Transport.Bpm ]

        let nextTracks =
            doc.Tracks
            |> List.mapi (fun trackIdx track ->
                match track.Kind with
                | AudioTrack _ | VideoTrack _ -> track
                | PcaTrack (pca, inst) ->
                    let audible = isTrackAudible doc track
                    let col = ((stepIndex % pca.Grid.Width) + pca.Grid.Width) % pca.Grid.Width

                    // Evolve the Margolus grid every N steps
                    let shouldEvolve = (abs stepIndex) % (max 1 pca.EvolveEvery) = 0
                    let evolvedGrid, changedCells =
                        if shouldEvolve then
                            let res = Margolus.step direction pca.Rule pca.Grid
                            res.Grid, res.ChangedCoords
                        else
                            pca.Grid, []

                    if audible then
                        let fireCell x y vel =
                            let midi = Theory.rowToMidiNote doc.Transport.RootNote doc.Transport.Scale pca.BaseOctave evolvedGrid.Height y
                            let freq = Theory.midiToFreq doc.Audio.TuningHz midi
                            let gain = Theory.velocityToGain vel
                            AudioBridge.triggerNote track.Id inst freq midi gain audioTime y
                            flashes.Add({ TrackId = track.Id; X = x; Y = y; CreatedAtMs = now })
                            if oscActive && doc.Audio.Osc.SendNotes && oscNotesSent < 6 then
                                oscNotesSent <- oscNotesSent + 1
                                NativeBridge.sendOsc doc.Audio.NativeHostUrl "/percadyn/note" [ float midi; gain; float trackIdx ]

                        match pca.TriggerMode with
                        | ColumnSweep ->
                            for y in 0 .. evolvedGrid.Height - 1 do
                                match Margolus.getCell evolvedGrid col y with
                                | Active v -> fireCell col y v
                                | _ -> ()
                        | CollisionTrigger ->
                            // Limit polyphony per tick so dense rules stay musical
                            changedCells
                            |> List.truncate 6
                            |> List.iter (fun (x, y, v) -> fireCell x y v)
                        | Hybrid ->
                            for y in 0 .. evolvedGrid.Height - 1 do
                                match Margolus.getCell evolvedGrid col y with
                                | Active v -> fireCell col y v
                                | _ -> ()
                            changedCells
                            |> List.filter (fun (x, _, _) -> x <> col)
                            |> List.truncate 2
                            |> List.iter (fun (x, y, v) -> fireCell x y (max 1 (v - 2)))

                    { track with Kind = PcaTrack ({ pca with Grid = evolvedGrid }, inst) })

        { doc with Tracks = nextTracks }, (flashes |> Seq.toList)

    let private maybeAutoCycleVideoScene (stepIndex: int) (doc: ProjectDocument) : ProjectDocument =
        if stepIndex = 0 then doc
        else
            let stepsPerBar = max 1 (doc.Transport.TimeSignature.Numerator * 4)
            let cycleFrom (candidates: Track list) (transSec: float) =
                match candidates with
                | [] | [ _ ] -> doc
                | _ ->
                    let curId = doc.VideoMaster.ActiveSceneTrackId |> Option.defaultValue ""
                    let nextTrack =
                        match candidates |> List.tryFindIndex (fun t -> t.Id = curId) with
                        | Some idx -> candidates.[(idx + 1) % candidates.Length]
                        | None -> candidates.Head
                    { doc with
                        VideoMaster =
                            { doc.VideoMaster with
                                ActiveSceneTrackId = Some nextTrack.Id
                                TransitionSec = transSec } }

            // Priority 1: TrackGroup with AutoCrossfadeVideo = true and >=2 unmuted Video subtracks
            let activeGroupOpt =
                doc.Groups
                |> List.tryFind (fun g ->
                    if not g.AutoCrossfadeVideo || g.Mute then false
                    else
                        let vids =
                            doc.Tracks
                            |> List.filter (fun t ->
                                t.GroupId = Some g.Id && not t.Mixer.Mute &&
                                (match t.Kind with VideoTrack _ -> true | _ -> false))
                        vids.Length >= 2)

            match activeGroupOpt with
            | Some grp ->
                let period = max 1 grp.CrossfadeBars * stepsPerBar
                if (abs stepIndex) % period = 0 then
                    let vids =
                        doc.Tracks
                        |> List.filter (fun t ->
                            t.GroupId = Some grp.Id && not t.Mixer.Mute &&
                            (match t.Kind with VideoTrack _ -> true | _ -> false))
                    cycleFrom vids grp.CrossfadeDurationSec
                else doc
            | None ->
                // Priority 2: Project-wide VideoMaster AutoCycleEnabled
                if doc.VideoMaster.AutoCycleEnabled then
                    let period = max 1 doc.VideoMaster.AutoCycleBars * stepsPerBar
                    if (abs stepIndex) % period = 0 then
                        let vids =
                            doc.Tracks
                            |> List.filter (fun t ->
                                not t.Mixer.Mute && (match t.Kind with VideoTrack _ -> true | _ -> false))
                        cycleFrom vids doc.VideoMaster.TransitionSec
                    else doc
                else doc

    let init () : Model * Cmd<Msg> =
        let proj = Presets.defaultProject ()
        let firstTrackId = proj.Tracks |> List.tryHead |> Option.map (fun t -> t.Id) |> Option.defaultValue ""
        let model = {
            Project = proj
            SelectedTrackId = firstTrackId
            SelectedGroupId = None
            UndoStack = []
            RedoStack = []
            LastUndoKey = ""
            LastUndoMs = 0.0
            IsPlaying = false
            Direction = Forward
            PlayheadStep = 0
            ActiveBrush = PaintNote 8
            BrushVelocity = 8
            EucBeats = 5
            EucSteps = 16
            EucRotation = 0
            ShowPhaseOverlay = true
            ShowMixer = true
            InspectorTargetMaster = false
            ActiveMobileTab = TabLattice
            IsRecording = false
            IsRecordingVideo = false
            RecordSource = RecordMasterBus
            RecordError = None
            LastWavAvailable = false
            ClipCounter = 1
            NativeHost = None
            PluginCatalog = Presets.builtInPlugins
            IsScanningPlugins = false
            NewIgnoreDraft = ""
            LastOscMessage = None
            AvailableUpdate = None
            LatestRelease = None
            IsCheckingUpdate = false
            IsUpdating = false
            UpdateStatusMsg = None
            AudioInputs = [ "default", "System Default Input" ]
            AudioOutputs = [ "default", "System Default Output" ]
            MidiOutputs = []
            MasterLevel = 0.0
            TrackLevels = Map.empty
            ScopeSamples = Array.create 64 0.0
            TriggerFlashes = []
            Modal = NoModal
            Toast = None
            NextIdCounter = 10
        }
        latestModelRef <- Some model

        let initCmd =
            Cmd.batch [
                Cmd.ofMsg PollNativeHost
                Cmd.ofMsg CheckForUpdates
                Cmd.OfPromise.perform AudioBridge.listAudioDevices () (fun (ins, outs) ->
                    DevicesLoaded (ins, outs, AudioBridge.listMidiOutputs ()))
            ]
        model, initCmd

    let private syncAndStore (model: Model) =
        latestModelRef <- Some model
        AudioBridge.syncMixer model.Project
        model

    let private startAudioScheduler (model: Model) (direction: PlayDirection) =
        AudioBridge.ensureContext model.Project.Audio.SampleRate
        AudioBridge.syncMixer model.Project
        AudioBridge.startTransport
            model.Project.Transport
            model.Project.Audio.LookaheadMs
            direction
            (fun stepIdx audioTime ->
                match dispatchRef with
                | Some d -> d (ScheduledStep (stepIdx, audioTime))
                | None -> ())

    let update (msg: Msg) (model: Model) : Model * Cmd<Msg> =
        match msg with
        | Undo ->
            match model.UndoStack with
            | [] -> { model with Toast = Some "Nothing to undo" }, Cmd.none
            | prevDoc :: rest ->
                let nextSel =
                    if prevDoc.Tracks |> List.exists (fun t -> t.Id = model.SelectedTrackId) then model.SelectedTrackId
                    else prevDoc.Tracks |> List.tryHead |> Option.map (fun t -> t.Id) |> Option.defaultValue ""
                let nextGrp =
                    model.SelectedGroupId
                    |> Option.filter (fun gid -> prevDoc.Groups |> List.exists (fun g -> g.Id = gid))
                AudioBridge.updateTransportParams prevDoc.Transport prevDoc.Audio.LookaheadMs model.Direction
                let m =
                    syncAndStore {
                        model with
                            Project = prevDoc
                            SelectedTrackId = nextSel
                            SelectedGroupId = nextGrp
                            UndoStack = rest
                            RedoStack = (model.Project :: model.RedoStack) |> List.truncate 60
                            LastUndoKey = ""
                            Toast = Some (sprintf "Undo (%d step%s left)" rest.Length (if rest.Length = 1 then "" else "s"))
                    }
                m, Cmd.none

        | Redo ->
            match model.RedoStack with
            | [] -> { model with Toast = Some "Nothing to redo" }, Cmd.none
            | nextDoc :: rest ->
                let nextSel =
                    if nextDoc.Tracks |> List.exists (fun t -> t.Id = model.SelectedTrackId) then model.SelectedTrackId
                    else nextDoc.Tracks |> List.tryHead |> Option.map (fun t -> t.Id) |> Option.defaultValue ""
                let nextGrp =
                    model.SelectedGroupId
                    |> Option.filter (fun gid -> nextDoc.Groups |> List.exists (fun g -> g.Id = gid))
                AudioBridge.updateTransportParams nextDoc.Transport nextDoc.Audio.LookaheadMs model.Direction
                let m =
                    syncAndStore {
                        model with
                            Project = nextDoc
                            SelectedTrackId = nextSel
                            SelectedGroupId = nextGrp
                            UndoStack = (model.Project :: model.UndoStack) |> List.truncate 60
                            RedoStack = rest
                            LastUndoKey = ""
                            Toast = Some (sprintf "Redo (%d step%s remaining)" rest.Length (if rest.Length = 1 then "" else "s"))
                    }
                m, Cmd.none

        | OpenShortcuts ->
            { model with Modal = ShortcutsModal }, Cmd.none

        | TogglePlay ->
            if model.IsPlaying then
                AudioBridge.stopTransport ()
                let m = { model with IsPlaying = false }
                latestModelRef <- Some m
                m, Cmd.none
            else
                startAudioScheduler model model.Direction
                let m = { model with IsPlaying = true }
                latestModelRef <- Some m
                m, Cmd.none

        | PlayInDirection dir ->
            AudioBridge.updateTransportParams model.Project.Transport model.Project.Audio.LookaheadMs dir
            if not model.IsPlaying then
                startAudioScheduler model dir
            let m = { model with IsPlaying = true; Direction = dir }
            latestModelRef <- Some m
            m, Cmd.none

        | StopTransport ->
            AudioBridge.stopTransport ()
            AudioBridge.resetStepIndex ()
            let m = { model with IsPlaying = false; PlayheadStep = 0; TriggerFlashes = [] }
            latestModelRef <- Some m
            m, Cmd.none

        | ManualStep dir ->
            AudioBridge.ensureContext model.Project.Audio.SampleRate
            AudioBridge.syncMixer model.Project
            let nextStep = model.PlayheadStep + (match dir with Forward -> 1 | Reverse -> -1)
            let nextDoc, newFlashes =
                let doc = model.Project
                let flashes = ResizeArray<TriggerFlash>()
                let now = nowMs ()
                let tracks =
                    doc.Tracks
                    |> List.map (fun t ->
                        match t.Kind with
                        | AudioTrack _ | VideoTrack _ -> t
                        | PcaTrack (pca, inst) ->
                            let res = Margolus.step dir pca.Rule pca.Grid
                            let audible = isTrackAudible doc t
                            if audible then
                                res.ChangedCoords
                                |> List.truncate 5
                                |> List.iter (fun (x, y, v) ->
                                    let midi = Theory.rowToMidiNote doc.Transport.RootNote doc.Transport.Scale pca.BaseOctave res.Grid.Height y
                                    let freq = Theory.midiToFreq doc.Audio.TuningHz midi
                                    AudioBridge.triggerNote t.Id inst freq midi (Theory.velocityToGain v) 0.0 y
                                    flashes.Add({ TrackId = t.Id; X = x; Y = y; CreatedAtMs = now }))
                            { t with Kind = PcaTrack ({ pca with Grid = res.Grid }, inst) })
                { doc with Tracks = tracks }, (flashes |> Seq.toList)
            let m = { model with Project = nextDoc; PlayheadStep = nextStep; Direction = dir; TriggerFlashes = newFlashes }
            latestModelRef <- Some m
            m, Cmd.none

        | ResetToSeeds ->
            AudioBridge.resetStepIndex ()
            let resetTracks =
                model.Project.Tracks
                |> List.map (fun t ->
                    match t.Kind with
                    | PcaTrack (pca, inst) ->
                        { t with Kind = PcaTrack ({ pca with Grid = pca.SeedGrid }, inst) }
                    | AudioTrack _ | VideoTrack _ -> t)
            let m =
                { model with
                    Project = { model.Project with Tracks = resetTracks }
                    PlayheadStep = 0
                    Toast = Some "Reset all PCA lattices to Seed (Generation 0)" }
            latestModelRef <- Some m
            m, Cmd.none

        | ScheduledStep (stepIdx, audioTime) ->
            let steppedDoc, newFlashes = stepAllPcaTracks model.Direction stepIdx audioTime model
            let nextDoc = maybeAutoCycleVideoScene stepIdx steppedDoc
            let now = nowMs ()
            let keptFlashes =
                (newFlashes @ model.TriggerFlashes)
                |> List.filter (fun f -> now - f.CreatedAtMs < 360.0)
                |> List.truncate 48
            let m = { model with Project = nextDoc; PlayheadStep = stepIdx; TriggerFlashes = keptFlashes }
            latestModelRef <- Some m
            m, Cmd.none

        | SetBpm bpm ->
            let model = pushUndo "bpm" 500.0 model
            let clamped = max 20.0 (min 300.0 bpm)
            let tr = { model.Project.Transport with Bpm = clamped }
            AudioBridge.updateTransportParams tr model.Project.Audio.LookaheadMs model.Direction
            let m = { model with Project = { model.Project with Transport = tr } }
            latestModelRef <- Some m
            m, Cmd.none

        | SetSwing sw ->
            let model = pushUndo "swing" 500.0 model
            let clamped = max 0.0 (min 0.75 sw)
            let tr = { model.Project.Transport with Swing = clamped }
            AudioBridge.updateTransportParams tr model.Project.Audio.LookaheadMs model.Direction
            let m = { model with Project = { model.Project with Transport = tr } }
            latestModelRef <- Some m
            m, Cmd.none

        | SetRootNote root ->
            let model = pushUndo "root" 0.0 model
            let tr = { model.Project.Transport with RootNote = root }
            let m = { model with Project = { model.Project with Transport = tr } }
            latestModelRef <- Some m
            m, Cmd.none

        | SetScale scale ->
            let model = pushUndo "scale" 0.0 model
            let tr = { model.Project.Transport with Scale = scale }
            let m = { model with Project = { model.Project with Transport = tr } }
            latestModelRef <- Some m
            m, Cmd.none

        | ToggleMetronome ->
            let tr = { model.Project.Transport with MetronomeEnabled = not model.Project.Transport.MetronomeEnabled }
            AudioBridge.updateTransportParams tr model.Project.Audio.LookaheadMs model.Direction
            let m = { model with Project = { model.Project with Transport = tr } }
            latestModelRef <- Some m
            m, Cmd.none

        | SelectTrack tid ->
            { model with SelectedTrackId = tid; SelectedGroupId = None; InspectorTargetMaster = false }, Cmd.none

        | AddPcaTrack ->
            let model = pushUndo "add-pca" 0.0 model
            let newTrack = { Presets.createNewPcaTrack model.NextIdCounter with GroupId = model.SelectedGroupId }
            let doc = { model.Project with Tracks = model.Project.Tracks @ [ newTrack ] }
            let m = syncAndStore { model with Project = doc; SelectedTrackId = newTrack.Id; SelectedGroupId = None; NextIdCounter = model.NextIdCounter + 1; InspectorTargetMaster = false }
            m, Cmd.none

        | AddAudioTrack ->
            let model = pushUndo "add-audio" 0.0 model
            let newTrack = { Presets.createNewAudioTrack model.NextIdCounter with GroupId = model.SelectedGroupId }
            let doc = { model.Project with Tracks = model.Project.Tracks @ [ newTrack ] }
            let m = syncAndStore { model with Project = doc; SelectedTrackId = newTrack.Id; SelectedGroupId = None; NextIdCounter = model.NextIdCounter + 1; InspectorTargetMaster = false }
            m, Cmd.none

        | AddVideoTrack ->
            let model = pushUndo "add-video" 0.0 model
            let targetGrp =
                model.SelectedGroupId
                |> Option.orElseWith (fun () ->
                    model.Project.Groups |> List.tryFind (fun g -> g.Id = "group-visual-stage") |> Option.map (fun g -> g.Id))
            let newTrack = Presets.createNewVideoTrack model.NextIdCounter targetGrp
            let doc = { model.Project with Tracks = model.Project.Tracks @ [ newTrack ] }
            let m = syncAndStore { model with Project = doc; SelectedTrackId = newTrack.Id; SelectedGroupId = None; NextIdCounter = model.NextIdCounter + 1; InspectorTargetMaster = false; Toast = Some ("Added GPU Video Synth track: " + newTrack.Name) }
            m, Cmd.none

        | AddGroup ->
            let model = pushUndo "add-group" 0.0 model
            let grp = Presets.createNewGroup model.NextIdCounter
            let doc = { model.Project with Groups = model.Project.Groups @ [ grp ] }
            let m = syncAndStore { model with Project = doc; SelectedGroupId = Some grp.Id; InspectorTargetMaster = false; NextIdCounter = model.NextIdCounter + 1; Toast = Some ("Created Group Bus: " + grp.Name) }
            m, Cmd.none

        | SelectGroup gid ->
            { model with SelectedGroupId = Some gid; InspectorTargetMaster = false }, Cmd.none

        | DeleteGroup gid ->
            let model = pushUndo "del-group" 0.0 model
            let nextGroups = model.Project.Groups |> List.filter (fun g -> g.Id <> gid)
            let nextTracks =
                model.Project.Tracks
                |> List.map (fun t -> if t.GroupId = Some gid then { t with GroupId = None } else t)
            let nextSelGrp = if model.SelectedGroupId = Some gid then None else model.SelectedGroupId
            let m = syncAndStore { model with Project = { model.Project with Groups = nextGroups; Tracks = nextTracks }; SelectedGroupId = nextSelGrp; Toast = Some "Ungrouped bus folder (subtracks preserved)" }
            m, Cmd.none

        | ToggleGroupCollapsed gid ->
            let doc = updateGroup gid (fun g -> { g with Collapsed = not g.Collapsed }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | ToggleGroupMute gid ->
            let model = pushUndo ("grp-mute-" + gid) 0.0 model
            let doc = updateGroup gid (fun g -> { g with Mute = not g.Mute }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | ToggleGroupSolo gid ->
            let model = pushUndo ("grp-solo-" + gid) 0.0 model
            let doc = updateGroup gid (fun g -> { g with Solo = not g.Solo }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetGroupVolume (gid, db) ->
            let model = pushUndo ("grp-vol-" + gid) 450.0 model
            let doc = updateGroup gid (fun g -> { g with VolumeDb = max -60.0 (min 12.0 db) }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetGroupAutoCrossfade (gid, enabled) ->
            let model = pushUndo ("grp-xf-" + gid) 0.0 model
            let doc = updateGroup gid (fun g -> { g with AutoCrossfadeVideo = enabled }) model.Project
            let firstVidInGroup =
                doc.Tracks
                |> List.tryFind (fun t -> t.GroupId = Some gid && (match t.Kind with VideoTrack _ -> true | _ -> false))
                |> Option.map (fun t -> t.Id)
            let doc2 =
                if enabled then
                    { doc with
                        VideoMaster =
                            { doc.VideoMaster with
                                CompositeAll = false
                                ActiveSceneTrackId = firstVidInGroup |> Option.orElse doc.VideoMaster.ActiveSceneTrackId } }
                else doc
            let m = { model with Project = doc2; Toast = Some (if enabled then "Group Auto-Crossfade Video ON (bar-synced OBS transitions)" else "Group Auto-Crossfade Video OFF") }
            latestModelRef <- Some m
            m, Cmd.none

        | SetGroupCrossfadeBars (gid, bars) ->
            let model = pushUndo ("grp-bars-" + gid) 0.0 model
            let doc = updateGroup gid (fun g -> { g with CrossfadeBars = max 1 (min 32 bars) }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SetGroupCrossfadeDuration (gid, sec) ->
            let model = pushUndo ("grp-dur-" + gid) 450.0 model
            let clamped = max 0.15 (min 8.0 sec)
            let doc = updateGroup gid (fun g -> { g with CrossfadeDurationSec = clamped }) model.Project
            let doc2 = { doc with VideoMaster = { doc.VideoMaster with TransitionSec = clamped } }
            let m = { model with Project = doc2 }
            latestModelRef <- Some m
            m, Cmd.none

        | RenameGroup (gid, name) ->
            let doc = updateGroup gid (fun g -> { g with Name = name }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | AssignTrackGroup (tid, gidOpt) ->
            let model = pushUndo ("assign-grp-" + tid) 0.0 model
            let doc = updateTrack tid (fun t -> { t with GroupId = gidOpt }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | UpdateVideoConfig (tid, f) ->
            let model = pushUndo ("vid-cfg-" + tid) 450.0 model
            let doc = updateVideo tid f model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | UpdateVideoMaster f ->
            let model = pushUndo "vid-master" 450.0 model
            let doc = { model.Project with VideoMaster = f model.Project.VideoMaster }
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SwitchVideoScene tid ->
            let model = pushUndo "vid-scene" 0.0 model
            let nextVm = { model.Project.VideoMaster with CompositeAll = false; ActiveSceneTrackId = Some tid }
            let trackName =
                model.Project.Tracks
                |> List.tryFind (fun t -> t.Id = tid)
                |> Option.map (fun t -> t.Name)
                |> Option.defaultValue tid
            let doc = { model.Project with VideoMaster = nextVm }
            let m = { model with Project = doc; Toast = Some ("Scene Crossfade → " + trackName) }
            latestModelRef <- Some m
            m, Cmd.none

        | ToggleVideoRecording ->
            if model.IsRecordingVideo then
                let _ = AudioBridge.stopVideoRecording ()
                { model with IsRecordingVideo = false; Toast = Some "Saved GPU Video Synth capture" }, Cmd.none
            else
                let ok, info = AudioBridge.startVideoRecording ()
                { model with IsRecordingVideo = ok; Toast = Some info }, Cmd.none

        | DuplicateTrack tid ->
            match model.Project.Tracks |> List.tryFind (fun t -> t.Id = tid) with
            | None -> model, Cmd.none
            | Some src ->
                let model = pushUndo "dup-track" 0.0 model
                let copy = { src with Id = sprintf "%s-copy-%d" src.Id model.NextIdCounter; Name = src.Name + " II" }
                let doc = { model.Project with Tracks = model.Project.Tracks @ [ copy ] }
                let m = syncAndStore { model with Project = doc; SelectedTrackId = copy.Id; SelectedGroupId = None; NextIdCounter = model.NextIdCounter + 1 }
                m, Cmd.none

        | DeleteTrack tid ->
            if model.Project.Tracks.Length <= 1 then
                { model with Toast = Some "At least one track is required." }, Cmd.none
            else
                let model = pushUndo "del-track" 0.0 model
                let remaining = model.Project.Tracks |> List.filter (fun t -> t.Id <> tid)
                let nextSel = if model.SelectedTrackId = tid then remaining.Head.Id else model.SelectedTrackId
                let m = syncAndStore { model with Project = { model.Project with Tracks = remaining }; SelectedTrackId = nextSel }
                m, Cmd.none

        | RenameTrack (tid, name) ->
            let doc = updateTrack tid (fun t -> { t with Name = name }) model.Project
            { model with Project = doc }, Cmd.none

        | PaintCell (tid, x, y, isToggle) ->
            let model = pushUndo ("paint-" + tid) (if isToggle then 0.0 else 400.0) model
            AudioBridge.ensureContext model.Project.Audio.SampleRate
            AudioBridge.syncMixer model.Project
            let mutable auditionEvent : (InstrumentConfig * int * int * int) option = None
            let doc =
                updateTrack tid (fun t ->
                    match t.Kind with
                    | AudioTrack _ | VideoTrack _ -> t
                    | PcaTrack (pca, inst) ->
                        let nextGrid =
                            match model.ActiveBrush with
                            | PaintNote v when isToggle ->
                                match Margolus.getCell pca.Grid x y with
                                | Active _ -> Margolus.setCell pca.Grid x y Silent
                                | _ ->
                                    auditionEvent <- Some (inst, y, pca.BaseOctave, v)
                                    Margolus.setCell pca.Grid x y (Active v)
                            | PaintNote v ->
                                auditionEvent <- Some (inst, y, pca.BaseOctave, v)
                                Margolus.setCell pca.Grid x y (Active v)
                            | PaintWall when isToggle ->
                                match Margolus.getCell pca.Grid x y with
                                | Wall -> Margolus.setCell pca.Grid x y Silent
                                | _ -> Margolus.setCell pca.Grid x y Wall
                            | other ->
                                auditionEvent <- Some (inst, y, pca.BaseOctave, model.BrushVelocity)
                                Margolus.stampPattern other x y pca.Grid
                        let nextSeed = if pca.Grid.Generation = 0 then nextGrid else pca.SeedGrid
                        { t with Kind = PcaTrack ({ pca with Grid = nextGrid; SeedGrid = nextSeed }, inst) }) model.Project

            match auditionEvent with
            | Some (inst, row, oct, vel) ->
                let h =
                    doc.Tracks
                    |> List.tryFind (fun t -> t.Id = tid)
                    |> Option.bind (fun t -> match t.Kind with PcaTrack (p, _) -> Some p.Grid.Height | _ -> None)
                    |> Option.defaultValue 12
                let midi = Theory.rowToMidiNote doc.Transport.RootNote doc.Transport.Scale oct h row
                let freq = Theory.midiToFreq doc.Audio.TuningHz midi
                AudioBridge.triggerNote tid inst freq midi (Theory.velocityToGain vel) 0.0 row
            | None -> ()

            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | EraseCell (tid, x, y) ->
            let model = pushUndo ("erase-" + tid) 400.0 model
            let doc =
                updatePca tid (fun pca ->
                    let g = Margolus.setCell pca.Grid x y Silent
                    { pca with Grid = g; SeedGrid = if g.Generation = 0 then g else pca.SeedGrid }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | AuditionRow (tid, row) ->
            AudioBridge.ensureContext model.Project.Audio.SampleRate
            AudioBridge.syncMixer model.Project
            model.Project.Tracks
            |> List.tryFind (fun t -> t.Id = tid)
            |> Option.iter (fun t ->
                match t.Kind with
                | PcaTrack (pca, inst) ->
                    let midi = Theory.rowToMidiNote model.Project.Transport.RootNote model.Project.Transport.Scale pca.BaseOctave pca.Grid.Height row
                    let freq = Theory.midiToFreq model.Project.Audio.TuningHz midi
                    AudioBridge.triggerNote t.Id inst freq midi 0.78 0.0 row
                | _ -> ())
            model, Cmd.none

        | SetBrush brush -> { model with ActiveBrush = brush }, Cmd.none

        | SetBrushVelocity v ->
            let clamped = max 1 (min 9 v)
            let nextBrush =
                match model.ActiveBrush with
                | PaintNote _ -> PaintNote clamped
                | other -> other
            { model with BrushVelocity = clamped; ActiveBrush = nextBrush }, Cmd.none

        | SetEuclideanParams (b, s, r) ->
            let steps = max 2 (min 16 s)
            let beats = max 1 (min steps b)
            let rot = max 0 (min (steps - 1) r)
            { model with
                EucBeats = beats
                EucSteps = steps
                EucRotation = rot
                ActiveBrush = StampEuclidean (beats, steps, rot) }, Cmd.none

        | SetTrackRule (tid, rule) ->
            let model = pushUndo ("rule-" + tid) 0.0 model
            let doc = updatePca tid (fun p -> { p with Rule = rule }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SetTrackTriggerMode (tid, tm) ->
            let model = pushUndo ("trig-" + tid) 0.0 model
            let doc = updatePca tid (fun p -> { p with TriggerMode = tm }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SetTrackOctave (tid, oct) ->
            let model = pushUndo ("oct-" + tid) 0.0 model
            let doc = updatePca tid (fun p -> { p with BaseOctave = max 1 (min 6 oct) }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SetTrackEvolveEvery (tid, n) ->
            let model = pushUndo ("ev-" + tid) 0.0 model
            let doc = updatePca tid (fun p -> { p with EvolveEvery = max 1 (min 32 n) }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | ClearTrackGrid tid ->
            let model = pushUndo ("clear-" + tid) 0.0 model
            let doc =
                updatePca tid (fun p ->
                    let empty = Margolus.createEmpty p.Grid.Width p.Grid.Height
                    { p with Grid = empty; SeedGrid = empty }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | RandomizeTrackGrid tid ->
            let model = pushUndo ("rand-" + tid) 0.0 model
            let rng = Random()
            let doc =
                updatePca tid (fun p ->
                    let w, h = p.Grid.Width, p.Grid.Height
                    let cells =
                        Array.init (w * h) (fun _ ->
                            let r = rng.Next(100)
                            if r < 11 then Active (rng.Next(5, 10))
                            elif r < 14 then Wall
                            else Silent)
                    let g = { Width = w; Height = h; Cells = cells; Generation = 0 }
                    { p with Grid = g; SeedGrid = g }) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SaveTrackSeed tid ->
            let model = pushUndo ("seed-" + tid) 0.0 model
            let doc =
                updatePca tid (fun p ->
                    let g0 = { p.Grid with Generation = 0 }
                    { p with Grid = g0; SeedGrid = g0 }) model.Project
            let m = { model with Project = doc; Toast = Some "Current lattice snapshot saved as Seed (Gen 0)" }
            latestModelRef <- Some m
            m, Cmd.none

        | TogglePhaseOverlay -> { model with ShowPhaseOverlay = not model.ShowPhaseOverlay }, Cmd.none

        | SetTrackVolume (tid, db) ->
            let model = pushUndo ("vol-" + tid) 450.0 model
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with VolumeDb = max -60.0 (min 12.0 db) } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetTrackPan (tid, pan) ->
            let model = pushUndo ("pan-" + tid) 450.0 model
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with Pan = max -1.0 (min 1.0 pan) } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | ToggleTrackMute tid ->
            let model = pushUndo ("mute-" + tid) 0.0 model
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with Mute = not t.Mixer.Mute } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | ToggleTrackSolo tid ->
            let model = pushUndo ("solo-" + tid) 0.0 model
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with Solo = not t.Mixer.Solo } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | ToggleTrackRecordArm tid ->
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with RecordArm = not t.Mixer.RecordArm } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | ToggleTrackMonitor tid ->
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with MonitorInput = not t.Mixer.MonitorInput } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetTrackSendReverb (tid, v) ->
            let model = pushUndo ("srev-" + tid) 450.0 model
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with SendReverb = max 0.0 (min 1.0 v) } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetTrackSendDelay (tid, v) ->
            let model = pushUndo ("sdel-" + tid) 450.0 model
            let doc = updateTrack tid (fun t -> { t with Mixer = { t.Mixer with SendDelay = max 0.0 (min 1.0 v) } }) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetMasterVolume db ->
            let model = pushUndo "master-vol" 450.0 model
            let doc = { model.Project with Master = { model.Project.Master with VolumeDb = max -60.0 (min 6.0 db) } }
            syncAndStore { model with Project = doc }, Cmd.none

        | ToggleMasterLimiter ->
            let model = pushUndo "master-lim" 0.0 model
            let doc = { model.Project with Master = { model.Project.Master with LimiterEnabled = not model.Project.Master.LimiterEnabled } }
            syncAndStore { model with Project = doc }, Cmd.none

        | SetMasterCeiling db ->
            let model = pushUndo "master-ceil" 450.0 model
            let doc = { model.Project with Master = { model.Project.Master with LimiterCeilingDb = max -12.0 (min 0.0 db) } }
            syncAndStore { model with Project = doc }, Cmd.none

        | SetAuxReverbDecay d ->
            let model = pushUndo "aux-rev" 450.0 model
            let doc = { model.Project with Master = { model.Project.Master with AuxReverbDecay = max 0.2 (min 8.0 d) } }
            syncAndStore { model with Project = doc }, Cmd.none

        | SetAuxDelayDivision divStr ->
            let model = pushUndo "aux-del" 0.0 model
            let doc = { model.Project with Master = { model.Project.Master with AuxDelayDivision = divStr } }
            syncAndStore { model with Project = doc }, Cmd.none

        | SetMobileTab tab ->
            { model with ActiveMobileTab = tab }, Cmd.none

        | SetInstrumentParam (tid, pid, value) ->
            let model = pushUndo ("inst-" + tid + "-" + pid) 450.0 model
            let doc =
                updateTrack tid (fun t ->
                    match t.Kind with
                    | PcaTrack (pca, inst) ->
                        if inst.Format <> BuiltIn && inst.Format <> MIDI && model.NativeHost.IsSome then
                            NativeBridge.setPluginParameter model.Project.Audio.NativeHostUrl t.Id inst.PluginId pid value
                        { t with Kind = PcaTrack (pca, { inst with Params = Map.add pid value inst.Params }) }
                    | AudioTrack _ | VideoTrack _ -> t) model.Project
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SetInstrumentMidiChannel (tid, ch) ->
            let doc =
                updateTrack tid (fun t ->
                    match t.Kind with
                    | PcaTrack (pca, inst) -> { t with Kind = PcaTrack (pca, { inst with MidiChannel = max 1 (min 16 ch) }) }
                    | _ -> t) model.Project
            { model with Project = doc }, Cmd.none

        | SetInstrumentMidiOutput (tid, oid) ->
            let doc =
                updateTrack tid (fun t ->
                    match t.Kind with
                    | PcaTrack (pca, inst) -> { t with Kind = PcaTrack (pca, { inst with MidiOutputId = oid }) }
                    | _ -> t) model.Project
            { model with Project = doc }, Cmd.none

        | ToggleFxEnabled (tidOpt, fxId) ->
            let model = pushUndo ("fx-en-" + fxId) 0.0 model
            let doc =
                updateFxList tidOpt (List.map (fun fx -> if fx.Id = fxId then { fx with Enabled = not fx.Enabled } else fx)) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetFxMix (tidOpt, fxId, mix) ->
            let model = pushUndo ("fx-mix-" + fxId) 450.0 model
            let doc =
                updateFxList tidOpt (List.map (fun fx -> if fx.Id = fxId then { fx with Mix = max 0.0 (min 1.0 mix) } else fx)) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | SetFxParam (tidOpt, fxId, pid, value) ->
            let model = pushUndo ("fx-p-" + fxId + "-" + pid) 450.0 model
            let doc =
                updateFxList tidOpt (List.map (fun fx ->
                    if fx.Id = fxId then
                        if fx.Format <> BuiltIn && fx.Format <> WAM2 && model.NativeHost.IsSome then
                            NativeBridge.setPluginParameter model.Project.Audio.NativeHostUrl fx.Id fx.PluginId pid value
                        { fx with Params = Map.add pid value fx.Params }
                    else fx)) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | MoveFxSlot (tidOpt, fxId, delta) ->
            let model = pushUndo ("fx-mv-" + fxId) 0.0 model
            let move (list: PluginSlot list) =
                let arr = List.toArray list
                match arr |> Array.tryFindIndex (fun (f: PluginSlot) -> f.Id = fxId) with
                | Some i ->
                    let j = max 0 (min (arr.Length - 1) (i + delta))
                    if i <> j then
                        let tmp = arr.[i]
                        arr.[i] <- arr.[j]
                        arr.[j] <- tmp
                    Array.toList arr
                | None -> list
            let doc = updateFxList tidOpt move model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | RemoveFxSlot (tidOpt, fxId) ->
            let model = pushUndo ("fx-rm-" + fxId) 0.0 model
            let doc = updateFxList tidOpt (List.filter (fun fx -> fx.Id <> fxId)) model.Project
            syncAndStore { model with Project = doc }, Cmd.none

        | InstallPlugin (tidOpt, forInstrument, desc) ->
            let model = pushUndo "install-plugin" 0.0 model
            let slotId = sprintf "slot-%d" model.NextIdCounter
            let doc =
                if forInstrument then
                    match tidOpt with
                    | Some tid ->
                        updateTrack tid (fun t ->
                            match t.Kind with
                            | PcaTrack (pca, prev) ->
                                let newInst = {
                                    Format = desc.Format
                                    PluginId = desc.PluginId
                                    Name = desc.Name
                                    MidiChannel = prev.MidiChannel
                                    MidiOutputId = prev.MidiOutputId
                                    Params = desc.Parameters |> List.map (fun p -> p.Id, p.DefaultValue) |> Map.ofList
                                }
                                { t with Kind = PcaTrack (pca, newInst) }
                            | _ -> t) model.Project
                    | None -> model.Project
                else
                    let slot = Presets.createPluginSlot slotId desc
                    updateFxList tidOpt (fun xs -> xs @ [ slot ]) model.Project
            let m =
                syncAndStore {
                    model with
                        Project = doc
                        Modal = NoModal
                        NextIdCounter = model.NextIdCounter + 1
                        Toast = Some (sprintf "Loaded %s (%s)" desc.Name (ProjectCodec.formatToString desc.Format))
                }
            m, Cmd.none

        | ToggleMixer -> { model with ShowMixer = not model.ShowMixer }, Cmd.none
        | SetInspectorMaster v ->
            { model with InspectorTargetMaster = v; SelectedGroupId = if v then None else model.SelectedGroupId }, Cmd.none

        | SetRecordSource src -> { model with RecordSource = src; RecordError = None }, Cmd.none

        | ToggleRecording ->
            if model.IsRecording then
                let clipId = sprintf "clip-%d" model.ClipCounter
                let srcLabel = match model.RecordSource with RecordMasterBus -> "Master Bounce" | RecordMicrophone -> "Mic Take"
                let clipName = sprintf "%s #%d" srcLabel model.ClipCounter
                match AudioBridge.stopRecording clipId clipName with
                | None ->
                    { model with IsRecording = false; Toast = Some "Recording stopped (no audio captured)" }, Cmd.none
                | Some clip ->
                    // Drop recorded clip onto the first armed audio track (or first audio track, or create one)
                    let targetAudioTrack =
                        model.Project.Tracks
                        |> List.tryFind (fun t -> match t.Kind with AudioTrack _ when t.Mixer.RecordArm -> true | _ -> false)
                        |> Option.orElseWith (fun () ->
                            model.Project.Tracks |> List.tryFind (fun t -> match t.Kind with AudioTrack _ -> true | _ -> false))
                    let nextDoc, nextSel =
                        match targetAudioTrack with
                        | Some at ->
                            let d =
                                updateTrack at.Id (fun t ->
                                    match t.Kind with
                                    | AudioTrack clips -> { t with Kind = AudioTrack (clips @ [ clip ]) }
                                    | _ -> t) model.Project
                            d, at.Id
                        | None ->
                            let newTrack = { Presets.createNewAudioTrack model.NextIdCounter with Kind = AudioTrack [ clip ] }
                            { model.Project with Tracks = model.Project.Tracks @ [ newTrack ] }, newTrack.Id
                    let m =
                        syncAndStore {
                            model with
                                Project = nextDoc
                                SelectedTrackId = nextSel
                                IsRecording = false
                                LastWavAvailable = true
                                ClipCounter = model.ClipCounter + 1
                                Toast = Some (sprintf "Captured '%s' (%.2fs WAV ready)" clip.Name clip.DurationSec)
                        }
                    m, Cmd.none
            else
                let srcStr = match model.RecordSource with RecordMasterBus -> "master" | RecordMicrophone -> "mic"
                let monitor =
                    model.Project.Tracks
                    |> List.exists (fun t -> t.Mixer.RecordArm && t.Mixer.MonitorInput)
                let cmd =
                    Cmd.OfPromise.perform
                        (fun () -> AudioBridge.startRecording srcStr model.Project.Audio.InputDeviceId monitor)
                        ()
                        RecordingStarted
                { model with RecordError = None }, cmd

        | RecordingStarted (ok, info) ->
            if ok then
                { model with IsRecording = true; RecordError = None; Toast = Some (sprintf "Recording active (%s)" info) }, Cmd.none
            else
                { model with IsRecording = false; RecordError = Some info; Toast = Some info }, Cmd.none

        | PlayAudioClip (tid, clipId) ->
            model.Project.Tracks
            |> List.tryFind (fun t -> t.Id = tid)
            |> Option.iter (fun t ->
                match t.Kind with
                | AudioTrack clips ->
                    clips
                    |> List.tryFind (fun c -> c.Id = clipId)
                    |> Option.iter (fun c -> AudioBridge.playAudioClip tid clipId c.Loop c.GainDb)
                | _ -> ())
            model, Cmd.none

        | ToggleClipLoop (tid, clipId) ->
            let doc =
                updateTrack tid (fun t ->
                    match t.Kind with
                    | AudioTrack clips ->
                        { t with Kind = AudioTrack (clips |> List.map (fun c -> if c.Id = clipId then { c with Loop = not c.Loop } else c)) }
                    | _ -> t) model.Project
            { model with Project = doc }, Cmd.none

        | DeleteAudioClip (tid, clipId) ->
            let doc =
                updateTrack tid (fun t ->
                    match t.Kind with
                    | AudioTrack clips -> { t with Kind = AudioTrack (clips |> List.filter (fun c -> c.Id <> clipId)) }
                    | _ -> t) model.Project
            { model with Project = doc }, Cmd.none

        | DownloadLatestWav ->
            let filename = sprintf "%s-take.wav" (model.Project.Meta.Title.ToLowerInvariant().Replace(" ", "-"))
            let ok = AudioBridge.downloadLatestWav filename
            { model with Toast = Some (if ok then "Downloaded " + filename else "Record a take first to export WAV.") }, Cmd.none

        | PollNativeHost ->
            let cmd = Cmd.OfPromise.perform NativeBridge.checkHealth model.Project.Audio.NativeHostUrl NativeHostChecked
            model, cmd

        | NativeHostChecked statusOpt ->
            match statusOpt with
            | Some st ->
                let cmds =
                    Cmd.batch [
                        yield Cmd.OfPromise.perform NativeBridge.fetchIgnoredPlugins model.Project.Audio.NativeHostUrl IgnoredPluginsLoaded
                        if model.Project.Audio.Osc.Enabled then
                            yield Cmd.OfPromise.perform (fun () -> NativeBridge.configureOsc model.Project.Audio.NativeHostUrl model.Project.Audio.Osc) () OscConfigApplied
                        yield Cmd.ofMsg ScanNativePlugins
                    ]
                { model with NativeHost = Some st }, cmds
            | None ->
                { model with NativeHost = None }, Cmd.none

        | ScanNativePlugins ->
            let cmd =
                Cmd.OfPromise.perform
                    (fun () ->
                        NativeBridge.scanPlugins
                            model.Project.Audio.NativeHostUrl
                            model.Project.Audio.PluginPaths
                            model.Project.Audio.SafePluginScan
                            model.Project.Audio.IgnoredPlugins)
                    ()
                    NativePluginsScanned
            { model with IsScanningPlugins = true }, cmd

        | DeepProbeNativePlugins ->
            let cmd =
                Cmd.OfPromise.perform
                    (fun () ->
                        NativeBridge.scanPlugins
                            model.Project.Audio.NativeHostUrl
                            model.Project.Audio.PluginPaths
                            false
                            model.Project.Audio.IgnoredPlugins)
                    ()
                    NativePluginsScanned
            { model with IsScanningPlugins = true; Toast = Some "Running deep DLL probe on non-skipped plugins..." }, cmd

        | NativePluginsScanned nativePlugins ->
            let combined = Presets.builtInPlugins @ nativePlugins
            let msgToast =
                if nativePlugins.IsEmpty then model.Toast
                else Some (sprintf "Native host indexed %d plugins (%s)" nativePlugins.Length (if model.Project.Audio.SafePluginScan then "Safe Scan" else "Deep Probe"))
            { model with PluginCatalog = combined; IsScanningPlugins = false; Toast = msgToast }, Cmd.none

        | ToggleSafePluginScan ->
            let nextSafe = not model.Project.Audio.SafePluginScan
            let doc = { model.Project with Audio = { model.Project.Audio with SafePluginScan = nextSafe } }
            let m = { model with Project = doc; Toast = Some (if nextSafe then "Safe Scan ON — zero DLL auth popups on startup" else "Deep DLL Probe enabled — skipped plugins remain ignored") }
            latestModelRef <- Some m
            let cmd = if model.NativeHost.IsSome then Cmd.ofMsg ScanNativePlugins else Cmd.none
            m, cmd

        | SkipPluginPattern pat ->
            let trimmed = pat.Trim()
            if String.IsNullOrWhiteSpace trimmed then model, Cmd.none
            else
                let existing = model.Project.Audio.IgnoredPlugins
                let updated =
                    if existing |> List.exists (fun s -> s.Equals(trimmed, StringComparison.OrdinalIgnoreCase)) then existing
                    else existing @ [ trimmed ]
                let doc = { model.Project with Audio = { model.Project.Audio with IgnoredPlugins = updated } }
                let filteredCatalog =
                    model.PluginCatalog
                    |> List.filter (fun p ->
                        p.Format = BuiltIn || p.Format = WAM2 || p.Format = MIDI ||
                        not (p.Name.ToLowerInvariant().Contains(trimmed.ToLowerInvariant())
                             || p.PluginId.ToLowerInvariant().Contains(trimmed.ToLowerInvariant())))
                let m =
                    { model with
                        Project = doc
                        PluginCatalog = filteredCatalog
                        Toast = Some (sprintf "Skipped '%s' permanently (saved to plugin-ignore.json)" trimmed) }
                latestModelRef <- Some m
                let cmd =
                    if model.NativeHost.IsSome then
                        Cmd.OfPromise.perform
                            (fun () -> NativeBridge.mutateIgnoredPlugins doc.Audio.NativeHostUrl "add" trimmed)
                            ()
                            IgnoredPluginsLoaded
                    else Cmd.none
                m, cmd

        | UnskipPluginPattern pat ->
            let updated =
                model.Project.Audio.IgnoredPlugins
                |> List.filter (fun s -> not (s.Equals(pat, StringComparison.OrdinalIgnoreCase)))
            let doc = { model.Project with Audio = { model.Project.Audio with IgnoredPlugins = updated } }
            let m = { model with Project = doc; Toast = Some (sprintf "Un-skipped '%s' — rescanning host..." pat) }
            latestModelRef <- Some m
            let cmd =
                if model.NativeHost.IsSome then
                    Cmd.ofEffect (fun dispatch ->
                        NativeBridge.mutateIgnoredPlugins doc.Audio.NativeHostUrl "remove" pat
                        |> fun p ->
                            p.``then``(fun latestIgnored ->
                                dispatch (IgnoredPluginsLoaded latestIgnored)
                                dispatch ScanNativePlugins)
                            |> ignore)
                else Cmd.none
            m, cmd

        | IgnoredPluginsLoaded hostIgnored ->
            let merged =
                (hostIgnored @ model.Project.Audio.IgnoredPlugins)
                |> List.distinctBy (fun s -> s.ToLowerInvariant())
            let doc = { model.Project with Audio = { model.Project.Audio with IgnoredPlugins = merged } }
            let m = { model with Project = doc }
            latestModelRef <- Some m
            m, Cmd.none

        | SetNewIgnoreDraft s ->
            { model with NewIgnoreDraft = s }, Cmd.none

        | UpdateOscSettings f ->
            let prev = model.Project.Audio.Osc
            let nextOsc = f prev
            let doc = { model.Project with Audio = { model.Project.Audio with Osc = nextOsc } }
            let m = { model with Project = doc }
            latestModelRef <- Some m
            let cmd =
                if prev.Enabled <> nextOsc.Enabled && model.NativeHost.IsSome then
                    Cmd.OfPromise.perform
                        (fun () -> NativeBridge.configureOsc doc.Audio.NativeHostUrl nextOsc)
                        ()
                        OscConfigApplied
                else Cmd.none
            m, cmd

        | ApplyOscConfig ->
            if model.NativeHost.IsNone then
                { model with Toast = Some "Connect percadyn-host to enable UDP OSC 1.0 bridge." }, Cmd.none
            else
                let cmd =
                    Cmd.OfPromise.perform
                        (fun () -> NativeBridge.configureOsc model.Project.Audio.NativeHostUrl model.Project.Audio.Osc)
                        ()
                        OscConfigApplied
                model, cmd

        | OscConfigApplied ok ->
            let msgText =
                if ok then sprintf "OSC UDP bridge active (RX :%d → TX %s:%d)" model.Project.Audio.Osc.ListenPort model.Project.Audio.Osc.TargetHost model.Project.Audio.Osc.TargetPort
                else "OSC UDP listen port could not bind (try another port)."
            { model with Toast = Some msgText }, Cmd.none

        | SendOscTest ->
            if model.NativeHost.IsSome then
                NativeBridge.sendOsc model.Project.Audio.NativeHostUrl "/percadyn/ping" [ model.Project.Transport.Bpm; 1.0 ]
                { model with Toast = Some (sprintf "Sent OSC /percadyn/ping → %s:%d" model.Project.Audio.Osc.TargetHost model.Project.Audio.Osc.TargetPort) }, Cmd.none
            else
                { model with Toast = Some "Connect native percadyn-host to send UDP OSC packets." }, Cmd.none

        | OscEventsReceived events ->
            if events.IsEmpty then model, Cmd.none
            else
                let lastAddr, lastArgs = events |> List.last
                let summary =
                    sprintf "%s %s" lastAddr (lastArgs |> List.map (sprintf "%.2f") |> String.concat " ")
                let mutable cmds = []
                for (addr, args) in events do
                    match addr, args with
                    | "/percadyn/bpm", v :: _ -> cmds <- Cmd.ofMsg (SetBpm v) :: cmds
                    | "/percadyn/play", _ -> cmds <- Cmd.ofMsg (PlayInDirection Forward) :: cmds
                    | "/percadyn/reverse", _ -> cmds <- Cmd.ofMsg (PlayInDirection Reverse) :: cmds
                    | "/percadyn/stop", _ -> cmds <- Cmd.ofMsg StopTransport :: cmds
                    | "/percadyn/step", v :: _ when v < 0.0 -> cmds <- Cmd.ofMsg (ManualStep Reverse) :: cmds
                    | "/percadyn/step", _ -> cmds <- Cmd.ofMsg (ManualStep Forward) :: cmds
                    | "/percadyn/cell", x :: y :: _ ->
                        cmds <- Cmd.ofMsg (PaintCell (model.SelectedTrackId, int x, int y, true)) :: cmds
                    | path, _ when path.StartsWith("/percadyn/track/") ->
                        let parts = path.Split('/')
                        if parts.Length >= 5 then
                            match Int32.TryParse(parts.[3]) with
                            | true, idx when idx >= 0 && idx < model.Project.Tracks.Length ->
                                let tid = model.Project.Tracks.[idx].Id
                                match parts.[4], args with
                                | "mute", _ -> cmds <- Cmd.ofMsg (ToggleTrackMute tid) :: cmds
                                | "solo", _ -> cmds <- Cmd.ofMsg (ToggleTrackSolo tid) :: cmds
                                | "vol", v :: _ ->
                                    let db = if v >= 0.0 && v <= 1.0 then -48.0 + v * 54.0 else v
                                    cmds <- Cmd.ofMsg (SetTrackVolume (tid, db)) :: cmds
                                | _ -> ()
                            | _ -> ()
                    | _ -> ()
                { model with LastOscMessage = Some summary }, Cmd.batch (List.rev cmds)

        | DevicesLoaded (ins, outs, midis) ->
            { model with AudioInputs = ins; AudioOutputs = outs; MidiOutputs = midis }, Cmd.none

        | UpdateMeters snap ->
            { model with MasterLevel = snap.Master; TrackLevels = snap.Tracks; ScopeSamples = snap.Scope }, Cmd.none

        | SetProjectTitle title ->
            { model with Project = { model.Project with Meta = { model.Project.Meta with Title = title } } }, Cmd.none

        | SetAudioBackend b ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with Backend = b } } }, Cmd.none

        | SetNativeHostUrl url ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with NativeHostUrl = url } } }, Cmd.none

        | SetSampleRate sr ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with SampleRate = sr } } }, Cmd.none

        | SetBufferSize bs ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with BufferSize = bs } } }, Cmd.none

        | SetBitDepth bd ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with BitDepth = bd } } }, Cmd.none

        | SetLookaheadMs ms ->
            let clamped = max 20.0 (min 500.0 ms)
            AudioBridge.updateTransportParams model.Project.Transport clamped model.Direction
            { model with Project = { model.Project with Audio = { model.Project.Audio with LookaheadMs = clamped } } }, Cmd.none

        | SetTuningHz hz ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with TuningHz = max 415.0 (min 466.0 hz) } } }, Cmd.none

        | SetInputDevice id ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with InputDeviceId = id } } }, Cmd.none

        | SetOutputDevice id ->
            { model with Project = { model.Project with Audio = { model.Project.Audio with OutputDeviceId = id } } }, Cmd.none

        | UpdatePluginPathText (fmt, text) ->
            let lines =
                text.Split([| '\r'; '\n' |], StringSplitOptions.RemoveEmptyEntries)
                |> Array.map (fun s -> s.Trim())
                |> Array.filter (fun s -> s.Length > 0)
                |> Array.toList
            let p = model.Project.Audio.PluginPaths
            let nextPaths =
                match fmt with
                | "VST3" -> { p with Vst3 = lines }
                | "AU" -> { p with Au = lines }
                | "CLAP" -> { p with Clap = lines }
                | "LV2" -> { p with Lv2 = lines }
                | "LADSPA" -> { p with Ladspa = lines }
                | _ -> { p with Wam2 = lines }
            { model with Project = { model.Project with Audio = { model.Project.Audio with PluginPaths = nextPaths } } }, Cmd.none

        | OpenPluginBrowser (tid, forInst) ->
            { model with Modal = PluginBrowserModal (tid, forInst, "ALL", "") }, Cmd.none

        | SetPluginBrowserFilter (fmt, q) ->
            match model.Modal with
            | PluginBrowserModal (tid, forInst, _, _) ->
                { model with Modal = PluginBrowserModal (tid, forInst, fmt, q) }, Cmd.none
            | _ -> model, Cmd.none

        | OpenSettings tab ->
            { model with Modal = SettingsModal tab }, Cmd.none

        | OpenProjectJson ->
            let json = ProjectCodec.encode model.Project
            { model with Modal = ProjectJsonModal (json, None) }, Cmd.none

        | UpdateProjectJsonDraft txt ->
            { model with Modal = ProjectJsonModal (txt, None) }, Cmd.none

        | ApplyProjectJsonDraft ->
            match model.Modal with
            | ProjectJsonModal (draft, _) ->
                match ProjectCodec.decode draft with
                | Error err ->
                    { model with Modal = ProjectJsonModal (draft, Some err) }, Cmd.none
                | Ok doc ->
                    let model = pushUndo "json-apply" 0.0 model
                    let firstId = doc.Tracks |> List.tryHead |> Option.map (fun t -> t.Id) |> Option.defaultValue ""
                    let m = syncAndStore { model with Project = doc; SelectedTrackId = firstId; SelectedGroupId = None; Modal = NoModal; Toast = Some ("Loaded project: " + doc.Meta.Title) }
                    m, Cmd.none
            | _ -> model, Cmd.none

        | DownloadProjectJson ->
            let json = ProjectCodec.encode model.Project
            let slug = model.Project.Meta.Title.ToLowerInvariant().Replace(" ", "_")
            AudioBridge.downloadTextFile (slug + ".percadyn.json") json "application/json"
            { model with Toast = Some ("Exported " + slug + ".percadyn.json (VS Code JSON Schema ready)") }, Cmd.none

        | ImportProjectJsonFile text ->
            match ProjectCodec.decode text with
            | Error err ->
                { model with Toast = Some ("Import error: " + err) }, Cmd.none
            | Ok doc ->
                let model = pushUndo "json-import" 0.0 model
                let firstId = doc.Tracks |> List.tryHead |> Option.map (fun t -> t.Id) |> Option.defaultValue ""
                let m = syncAndStore { model with Project = doc; SelectedTrackId = firstId; SelectedGroupId = None; Modal = NoModal; Toast = Some ("Imported project: " + doc.Meta.Title) }
                m, Cmd.none

        | CheckForUpdates ->
            let cmd = Cmd.OfPromise.perform NativeBridge.checkLatestRelease Presets.githubRepo LatestReleaseChecked
            { model with IsCheckingUpdate = true }, cmd

        | LatestReleaseChecked relOpt ->
            match relOpt with
            | Some rel when Presets.isNewerVersion Presets.appVersion rel.TagName ->
                { model with
                    IsCheckingUpdate = false
                    LatestRelease = Some rel
                    AvailableUpdate = Some rel
                    Toast = Some (sprintf "Update available: %s — click the glowing Percadyn logo to install" rel.TagName) }, Cmd.none
            | Some rel ->
                { model with IsCheckingUpdate = false; LatestRelease = Some rel; AvailableUpdate = None }, Cmd.none
            | None ->
                { model with IsCheckingUpdate = false }, Cmd.none

        | OpenUpdateModal ->
            { model with Modal = UpdateModal }, Cmd.none

        | TriggerAutoUpdate ->
            let cmd = Cmd.OfPromise.perform NativeBridge.triggerNativeUpdate model.Project.Audio.NativeHostUrl AutoUpdateTriggered
            { model with IsUpdating = true; UpdateStatusMsg = Some "Launching detached updater on local host..." }, cmd

        | AutoUpdateTriggered ok ->
            if ok then
                let pollCmd =
                    Cmd.ofEffect (fun dispatch ->
                        Browser.Dom.window.setTimeout((fun () -> dispatch PollAfterUpdate), 4500) |> ignore)
                { model with
                    IsUpdating = true
                    UpdateStatusMsg = Some "Updater is running in a separate window. Waiting for the updated Percadyn Studio host to come back online..." }, pollCmd
            else
                { model with
                    IsUpdating = false
                    UpdateStatusMsg = Some "Could not reach percadyn-host /api/update. Copy and run the one-line command below to update manually." }, Cmd.none

        | PollAfterUpdate ->
            if not model.IsUpdating then model, Cmd.none
            else
                let cmd =
                    Cmd.ofEffect (fun dispatch ->
                        NativeBridge.checkHealth model.Project.Audio.NativeHostUrl
                        |> fun p ->
                            p.``then``(fun statusOpt ->
                                match statusOpt with
                                | Some _ ->
                                    let bust = int (System.DateTimeOffset.UtcNow.ToUnixTimeSeconds())
                                    Browser.Dom.window.location.replace(sprintf "%s/?v=%d" Browser.Dom.window.location.origin bust)
                                | None ->
                                    Browser.Dom.window.setTimeout((fun () -> dispatch PollAfterUpdate), 2500) |> ignore)
                            |> ignore)
                model, cmd

        | CopyText (label, text) ->
            NativeBridge.copyToClipboard text
            { model with Toast = Some ("Copied " + label + " to clipboard") }, Cmd.none

        | CloseModal -> { model with Modal = NoModal }, Cmd.none
        | ClearToast -> { model with Toast = None }, Cmd.none

    /// Elmish subscriptions: 20Hz peak metering, 7Hz inbound UDP OSC 1.0 polling, and DAW keyboard shortcuts.
    let subscribe (_model: Model) : Sub<Msg> =
        let meterSub (dispatch: Msg -> unit) =
            dispatchRef <- Some dispatch
            let timerId =
                Browser.Dom.window.setInterval(
                    (fun () ->
                        match latestModelRef with
                        | Some m ->
                            let ids = m.Project.Tracks |> List.map (fun t -> t.Id)
                            let snap = AudioBridge.getMeters ids
                            dispatch (UpdateMeters snap)
                        | None -> ()),
                    55
                )
            { new IDisposable with
                member _.Dispose() = Browser.Dom.window.clearInterval timerId }

        let oscSub (dispatch: Msg -> unit) =
            let mutable inflight = false
            let timerId =
                Browser.Dom.window.setInterval(
                    (fun () ->
                        match latestModelRef with
                        | Some m when m.NativeHost.IsSome && m.Project.Audio.Osc.Enabled && not inflight ->
                            inflight <- true
                            NativeBridge.pollOscEvents m.Project.Audio.NativeHostUrl
                            |> fun p ->
                                p.``then``(fun evs ->
                                    inflight <- false
                                    if not evs.IsEmpty then dispatch (OscEventsReceived evs))
                                |> ignore
                        | _ -> ()),
                    140
                )
            { new IDisposable with
                member _.Dispose() = Browser.Dom.window.clearInterval timerId }

        let keysSub (dispatch: Msg -> unit) =
            let onKeyDown (rawEv: Browser.Types.Event) =
                let ev = rawEv :?> Browser.Types.KeyboardEvent
                let key = ev.key
                if key = "Escape" then
                    match latestModelRef with
                    | Some m when m.Modal <> NoModal ->
                        ev.preventDefault()
                        dispatch CloseModal
                    | _ -> ()
                else
                    // Ignore typing while focus is inside an input, textarea, or select
                    let isEditingText =
                        if isNull ev.target then false
                        else
                            let el = ev.target :?> Browser.Types.HTMLElement
                            let tag = if isNull el.tagName then "" else el.tagName.ToUpperInvariant()
                            tag = "INPUT" || tag = "TEXTAREA" || tag = "SELECT" || el.isContentEditable

                    if not isEditingText then
                        let modKey = ev.ctrlKey || ev.metaKey
                        match latestModelRef with
                        | None -> ()
                        | Some m ->
                            if modKey then
                                match key.ToLowerInvariant() with
                                | "z" when ev.shiftKey ->
                                    ev.preventDefault()
                                    dispatch Redo
                                | "z" ->
                                    ev.preventDefault()
                                    dispatch Undo
                                | "y" ->
                                    ev.preventDefault()
                                    dispatch Redo
                                | "s" ->
                                    ev.preventDefault()
                                    dispatch DownloadProjectJson
                                | _ -> ()
                            elif m.Modal = NoModal && not ev.altKey then
                                match key with
                                | " " ->
                                    ev.preventDefault()
                                    if ev.shiftKey then
                                        if m.IsPlaying && m.Direction = Reverse then dispatch TogglePlay
                                        else dispatch (PlayInDirection Reverse)
                                    else
                                        dispatch TogglePlay
                                | "0" | "Home" | "Enter" ->
                                    ev.preventDefault()
                                    dispatch ResetToSeeds
                                | "r" | "R" ->
                                    ev.preventDefault()
                                    dispatch ToggleRecording
                                | "c" | "C" ->
                                    ev.preventDefault()
                                    dispatch ToggleMetronome
                                | "," | "ArrowLeft" ->
                                    ev.preventDefault()
                                    dispatch (ManualStep Reverse)
                                | "." | "ArrowRight" ->
                                    ev.preventDefault()
                                    dispatch (ManualStep Forward)
                                | "m" | "M" ->
                                    ev.preventDefault()
                                    match m.SelectedGroupId with
                                    | Some gid -> dispatch (ToggleGroupMute gid)
                                    | None when m.SelectedTrackId <> "" -> dispatch (ToggleTrackMute m.SelectedTrackId)
                                    | _ -> ()
                                | "s" | "S" ->
                                    ev.preventDefault()
                                    match m.SelectedGroupId with
                                    | Some gid -> dispatch (ToggleGroupSolo gid)
                                    | None when m.SelectedTrackId <> "" -> dispatch (ToggleTrackSolo m.SelectedTrackId)
                                    | _ -> ()
                                | "b" | "B" ->
                                    ev.preventDefault()
                                    dispatch (SetBrush (PaintNote m.BrushVelocity))
                                | "w" | "W" ->
                                    ev.preventDefault()
                                    dispatch (SetBrush PaintWall)
                                | "e" | "E" ->
                                    ev.preventDefault()
                                    dispatch (SetBrush Erase)
                                | "?" ->
                                    ev.preventDefault()
                                    dispatch OpenShortcuts
                                | k when k.Length = 1 && k.[0] >= '1' && k.[0] <= '9' ->
                                    let idx = int k.[0] - int '1'
                                    if idx >= 0 && idx < m.Project.Tracks.Length then
                                        ev.preventDefault()
                                        dispatch (SelectTrack m.Project.Tracks.[idx].Id)
                                | _ -> ()

            Browser.Dom.window.addEventListener("keydown", onKeyDown)
            { new IDisposable with
                member _.Dispose() = Browser.Dom.window.removeEventListener("keydown", onKeyDown) }

        [
            [ "meters" ], meterSub
            [ "osc" ], oscSub
            [ "keys" ], keysSub
        ]

