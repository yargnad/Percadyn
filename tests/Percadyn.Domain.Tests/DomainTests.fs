module Percadyn.Domain.Tests

open System
open Xunit
open Percadyn.Domain

[<Fact>]
let ``Every Margolus rule is strictly bijective across forward and backward evolution (including walls and velocities)`` () =
    let rng = Random(42)
    let makeRandomGrid () =
        let w, h = 16, 12
        let cells =
            Array.init (w * h) (fun _ ->
                let r = rng.Next(100)
                if r < 18 then Active (rng.Next(1, 10))
                elif r < 24 then Wall
                else Silent)
        { Width = w; Height = h; Cells = cells; Generation = 0 }

    for rule in Margolus.allRules do
        let initial = makeRandomGrid ()
        let initActive = Margolus.countActive initial
        let initWalls = Margolus.countWalls initial
        let initEnergy = Margolus.activeEnergySum initial

        // Advance 37 steps forward (odd count to verify phase boundary!)
        let mutable cur = initial
        for _ in 1 .. 37 do
            let res = Margolus.stepForward rule cur
            cur <- res.Grid
            Assert.Equal(initActive, Margolus.countActive cur)
            Assert.Equal(initWalls, Margolus.countWalls cur)
            Assert.Equal(initEnergy, Margolus.activeEnergySum cur)

        Assert.Equal(37, cur.Generation)

        // Reverse 37 steps backward — must return BIT-FOR-BIT identically to initial!
        for _ in 1 .. 37 do
            let res = Margolus.stepBackward rule cur
            cur <- res.Grid
            Assert.Equal(initActive, Margolus.countActive cur)
            Assert.Equal(initWalls, Margolus.countWalls cur)
            Assert.Equal(initEnergy, Margolus.activeEnergySum cur)

        Assert.Equal(0, cur.Generation)
        Assert.Equal<CellState array>(initial.Cells, cur.Cells)

        // Step backward into negative generations (-15) and forward back to 0!
        for _ in 1 .. 15 do
            cur <- (Margolus.stepBackward rule cur).Grid
        Assert.Equal(-15, cur.Generation)
        for _ in 1 .. 15 do
            cur <- (Margolus.stepForward rule cur).Grid
        Assert.Equal(0, cur.Generation)
        Assert.Equal<CellState array>(initial.Cells, cur.Cells)

[<Fact>]
let ``Euclidean Bjorklund algorithm generates classic rhythms`` () =
    // E(3, 8) = Cuban Tresillo: [x . . x . . x .]
    let e38 = Euclidean.generate 3 8 0
    Assert.Equal(8, e38.Length)
    Assert.Equal(3, e38 |> List.filter id |> List.length)
    Assert.Equal<bool list>([ true; false; false; true; false; false; true; false ], e38)

    // E(5, 8) = Cuban Cinquillo
    let e58 = Euclidean.generate 5 8 0
    Assert.Equal(5, e58 |> List.filter id |> List.length)

    // E(0, 16) and E(16, 16) edge cases
    Assert.All(Euclidean.generate 0 16 0, fun b -> Assert.False(b))
    Assert.All(Euclidean.generate 16 16 0, fun b -> Assert.True(b))

[<Fact>]
let ``Theory maps rows monotonically to quantized scale frequencies`` () =
    let bottom = Theory.rowToMidiNote D Dorian 3 12 11
    let top = Theory.rowToMidiNote D Dorian 3 12 0
    Assert.True(top > bottom)
    // A4 = MIDI 69 = 440 Hz
    Assert.InRange(Theory.midiToFreq 440.0 69, 439.99, 440.01)
    Assert.Equal("A4", Theory.midiToNoteName 69)

[<Fact>]
let ``ProjectCodec round-trips defaultProject cleanly`` () =
    let original = Presets.defaultProject ()
    let json = ProjectCodec.encode original
    Assert.Contains("\"$schema\"", json)
    Assert.Contains("\"schemaVersion\": \"1.0.0\"", json)

    match ProjectCodec.decode json with
    | Error err -> Assert.Fail("Failed to decode encoded project: " + err)
    | Ok decoded ->
        Assert.Equal(original.Meta.Title, decoded.Meta.Title)
        Assert.Equal(original.Transport.Bpm, decoded.Transport.Bpm)
        Assert.Equal(original.Transport.Scale, decoded.Transport.Scale)
        Assert.Equal(original.Tracks.Length, decoded.Tracks.Length)
        Assert.Equal(original.Audio.SampleRate, decoded.Audio.SampleRate)
        match original.Tracks.[0].Kind, decoded.Tracks.[0].Kind with
        | PcaTrack (p1, _), PcaTrack (p2, _) ->
            Assert.Equal<CellState array>(p1.Grid.Cells, p2.Grid.Cells)
            Assert.Equal(p1.Rule, p2.Rule)
        | _ -> Assert.Fail("Expected Track 0 to be PcaTrack")

[<Fact>]
let ``SemVer update checker detects newer release tags accurately`` () =
    Assert.True(Presets.isNewerVersion "1.1.0" "v1.1.1")
    Assert.True(Presets.isNewerVersion "1.1.0" "v1.2.0")
    Assert.True(Presets.isNewerVersion "1.9.9" "v2.0.0")
    Assert.False(Presets.isNewerVersion "1.1.0" "v1.1.0")
    Assert.False(Presets.isNewerVersion "1.1.0" "v1.0.9")
    Assert.False(Presets.isNewerVersion "1.1.0" "invalid")

[<Fact>]
let ``VideoTrack, OSC settings, and plugin ignore list round-trip cleanly`` () =
    let baseDoc = Presets.defaultProject ()
    let modified =
        { baseDoc with
            Audio =
                { baseDoc.Audio with
                    SafePluginScan = true
                    IgnoredPlugins = [ "Waves"; "iLokDemo.vst3" ]
                    Osc =
                        { baseDoc.Audio.Osc with
                            Enabled = true
                            ListenPort = 8010
                            TargetHost = "192.168.1.50"
                            TargetPort = 9010
                            SendNotes = true
                            SendClock = false } } }
    let json = ProjectCodec.encode modified
    Assert.Contains("\"kind\": \"video\"", json)
    Assert.Contains("\"safePluginScan\": true", json)
    Assert.Contains("\"Waves\"", json)
    Assert.Contains("\"listenPort\": 8010", json)

    match ProjectCodec.decode json with
    | Error err -> Assert.Fail("Failed to decode v1.2.0 project: " + err)
    | Ok decoded ->
        Assert.True(decoded.Audio.SafePluginScan)
        Assert.Equal<string list>([ "Waves"; "iLokDemo.vst3" ], decoded.Audio.IgnoredPlugins)
        Assert.Equal(8010, decoded.Audio.Osc.ListenPort)
        Assert.Equal("192.168.1.50", decoded.Audio.Osc.TargetHost)
        Assert.Equal(9010, decoded.Audio.Osc.TargetPort)
        Assert.False(decoded.Audio.Osc.SendClock)
        let videoTracks =
            decoded.Tracks
            |> List.choose (fun t -> match t.Kind with VideoTrack v -> Some (t, v) | _ -> None)
        Assert.Equal(2, videoTracks.Length)
        Assert.Equal(ReactionLattice, (snd videoTracks.[0]).Engine)
        Assert.Equal(RaymarchOrb, (snd videoTracks.[1]).Engine)
        Assert.Equal(BlendScreen, (snd videoTracks.[1]).BlendMode)
        Assert.Equal(VideoBusB, (snd videoTracks.[1]).Bus)
        Assert.Equal(Some "group-visual-stage", (fst videoTracks.[0]).GroupId)
        Assert.Single(decoded.Groups) |> ignore
        Assert.Equal("Visual Stage", decoded.Groups.[0].Name)
        Assert.True(decoded.VideoMaster.CompositeAll)
        Assert.InRange(decoded.VideoMaster.Crossfader, 0.34, 0.36)


