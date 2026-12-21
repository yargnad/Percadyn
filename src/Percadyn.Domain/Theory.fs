namespace Percadyn.Domain

open System

/// Musical scale intervals, MIDI note mapping, and concert pitch conversion.
module Theory =

    let pitchClassToSemitone = function
        | C -> 0 | Cs -> 1 | D -> 2 | Ds -> 3
        | E -> 4 | F -> 5 | Fs -> 6 | G -> 7
        | Gs -> 8 | A -> 9 | As -> 10 | B -> 11

    let pitchClassToString = function
        | C -> "C" | Cs -> "C#" | D -> "D" | Ds -> "D#"
        | E -> "E" | F -> "F" | Fs -> "F#" | G -> "G"
        | Gs -> "G#" | A -> "A" | As -> "A#" | B -> "B"

    let pitchClassFromString = function
        | "C" -> Some C | "C#" -> Some Cs | "D" -> Some D | "D#" -> Some Ds
        | "E" -> Some E | "F" -> Some F | "F#" -> Some Fs | "G" -> Some G
        | "G#" -> Some Gs | "A" -> Some A | "A#" -> Some As | "B" -> Some B
        | _ -> None

    let allPitchClasses = [ C; Cs; D; Ds; E; F; Fs; G; Gs; A; As; B ]

    let scaleIntervals = function
        | Chromatic -> [| 0; 1; 2; 3; 4; 5; 6; 7; 8; 9; 10; 11 |]
        | Major -> [| 0; 2; 4; 5; 7; 9; 11 |]
        | NaturalMinor -> [| 0; 2; 3; 5; 7; 8; 10 |]
        | PentatonicMinor -> [| 0; 3; 5; 7; 10 |]
        | PentatonicMajor -> [| 0; 2; 4; 7; 9 |]
        | Dorian -> [| 0; 2; 3; 5; 7; 9; 10 |]
        | Phrygian -> [| 0; 1; 3; 5; 7; 8; 10 |]
        | Lydian -> [| 0; 2; 4; 6; 7; 9; 11 |]
        | Mixolydian -> [| 0; 2; 4; 5; 7; 9; 10 |]
        | HarmonicMinor -> [| 0; 2; 3; 5; 7; 8; 11 |]
        | WholeTone -> [| 0; 2; 4; 6; 8; 10 |]
        | Hirajoshi -> [| 0; 2; 3; 7; 8 |]

    let scaleToString = function
        | Chromatic -> "Chromatic"
        | Major -> "Major"
        | NaturalMinor -> "NaturalMinor"
        | PentatonicMinor -> "PentatonicMinor"
        | PentatonicMajor -> "PentatonicMajor"
        | Dorian -> "Dorian"
        | Phrygian -> "Phrygian"
        | Lydian -> "Lydian"
        | Mixolydian -> "Mixolydian"
        | HarmonicMinor -> "HarmonicMinor"
        | WholeTone -> "WholeTone"
        | Hirajoshi -> "Hirajoshi"

    let scaleFromString = function
        | "Chromatic" -> Some Chromatic
        | "Major" -> Some Major
        | "NaturalMinor" -> Some NaturalMinor
        | "PentatonicMinor" -> Some PentatonicMinor
        | "PentatonicMajor" -> Some PentatonicMajor
        | "Dorian" -> Some Dorian
        | "Phrygian" -> Some Phrygian
        | "Lydian" -> Some Lydian
        | "Mixolydian" -> Some Mixolydian
        | "HarmonicMinor" -> Some HarmonicMinor
        | "WholeTone" -> Some WholeTone
        | "Hirajoshi" -> Some Hirajoshi
        | _ -> None

    let allScales = [
        Dorian; PentatonicMinor; PentatonicMajor; Major; NaturalMinor
        Lydian; Phrygian; Mixolydian; HarmonicMinor; Hirajoshi; WholeTone; Chromatic
    ]

    /// Maps a PCA grid row (0 = top = highest pitch, height-1 = bottom = lowest pitch) to a quantized MIDI note.
    let rowToMidiNote (root: PitchClass) (scale: ScaleKind) (baseOctave: int) (gridHeight: int) (row: int) : int =
        let intervals = scaleIntervals scale
        let degree = max 0 (gridHeight - 1 - row)
        let octaveOffset = degree / intervals.Length
        let scaleIndex = degree % intervals.Length
        let rootMidi = (baseOctave + 1) * 12 + pitchClassToSemitone root
        let note = rootMidi + octaveOffset * 12 + intervals.[scaleIndex]
        max 12 (min 120 note)

    /// Converts MIDI note number to frequency in Hz using the project's concert A4 tuning reference.
    let midiToFreq (tuningHz: float) (midiNote: int) : float =
        tuningHz * Math.Pow(2.0, float (midiNote - 69) / 12.0)

    let private noteNames = [| "C"; "C#"; "D"; "D#"; "E"; "F"; "F#"; "G"; "G#"; "A"; "A#"; "B" |]

    let midiToNoteName (midiNote: int) : string =
        let n = max 0 (min 127 midiNote)
        let octave = (n / 12) - 1
        sprintf "%s%d" noteNames.[n % 12] octave

    let velocityToGain (vel: int) : float =
        let v = max 1 (min 9 vel)
        0.22 + (float v / 9.0) * 0.78

    let dbToLinear (db: float) : float =
        if db <= -59.5 then 0.0 else Math.Pow(10.0, db / 20.0)
