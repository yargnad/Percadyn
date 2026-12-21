import { ScaleKind, PitchClass } from "./Types.js";
import { ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { min, max } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { item } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";

export function pitchClassToSemitone(_arg) {
    switch (_arg.tag) {
        case 1:
            return 1;
        case 2:
            return 2;
        case 3:
            return 3;
        case 4:
            return 4;
        case 5:
            return 5;
        case 6:
            return 6;
        case 7:
            return 7;
        case 8:
            return 8;
        case 9:
            return 9;
        case 10:
            return 10;
        case 11:
            return 11;
        default:
            return 0;
    }
}

export function pitchClassToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "C#";
        case 2:
            return "D";
        case 3:
            return "D#";
        case 4:
            return "E";
        case 5:
            return "F";
        case 6:
            return "F#";
        case 7:
            return "G";
        case 8:
            return "G#";
        case 9:
            return "A";
        case 10:
            return "A#";
        case 11:
            return "B";
        default:
            return "C";
    }
}

export function pitchClassFromString(_arg) {
    switch (_arg) {
        case "C":
            return new PitchClass(0, []);
        case "C#":
            return new PitchClass(1, []);
        case "D":
            return new PitchClass(2, []);
        case "D#":
            return new PitchClass(3, []);
        case "E":
            return new PitchClass(4, []);
        case "F":
            return new PitchClass(5, []);
        case "F#":
            return new PitchClass(6, []);
        case "G":
            return new PitchClass(7, []);
        case "G#":
            return new PitchClass(8, []);
        case "A":
            return new PitchClass(9, []);
        case "A#":
            return new PitchClass(10, []);
        case "B":
            return new PitchClass(11, []);
        default:
            return undefined;
    }
}

export const allPitchClasses = ofArray([new PitchClass(0, []), new PitchClass(1, []), new PitchClass(2, []), new PitchClass(3, []), new PitchClass(4, []), new PitchClass(5, []), new PitchClass(6, []), new PitchClass(7, []), new PitchClass(8, []), new PitchClass(9, []), new PitchClass(10, []), new PitchClass(11, [])]);

export function scaleIntervals(_arg) {
    switch (_arg.tag) {
        case 1:
            return new Int32Array([0, 2, 4, 5, 7, 9, 11]);
        case 2:
            return new Int32Array([0, 2, 3, 5, 7, 8, 10]);
        case 3:
            return new Int32Array([0, 3, 5, 7, 10]);
        case 4:
            return new Int32Array([0, 2, 4, 7, 9]);
        case 5:
            return new Int32Array([0, 2, 3, 5, 7, 9, 10]);
        case 6:
            return new Int32Array([0, 1, 3, 5, 7, 8, 10]);
        case 7:
            return new Int32Array([0, 2, 4, 6, 7, 9, 11]);
        case 8:
            return new Int32Array([0, 2, 4, 5, 7, 9, 10]);
        case 9:
            return new Int32Array([0, 2, 3, 5, 7, 8, 11]);
        case 10:
            return new Int32Array([0, 2, 4, 6, 8, 10]);
        case 11:
            return new Int32Array([0, 2, 3, 7, 8]);
        default:
            return new Int32Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    }
}

export function scaleToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "Major";
        case 2:
            return "NaturalMinor";
        case 3:
            return "PentatonicMinor";
        case 4:
            return "PentatonicMajor";
        case 5:
            return "Dorian";
        case 6:
            return "Phrygian";
        case 7:
            return "Lydian";
        case 8:
            return "Mixolydian";
        case 9:
            return "HarmonicMinor";
        case 10:
            return "WholeTone";
        case 11:
            return "Hirajoshi";
        default:
            return "Chromatic";
    }
}

export function scaleFromString(_arg) {
    switch (_arg) {
        case "Chromatic":
            return new ScaleKind(0, []);
        case "Major":
            return new ScaleKind(1, []);
        case "NaturalMinor":
            return new ScaleKind(2, []);
        case "PentatonicMinor":
            return new ScaleKind(3, []);
        case "PentatonicMajor":
            return new ScaleKind(4, []);
        case "Dorian":
            return new ScaleKind(5, []);
        case "Phrygian":
            return new ScaleKind(6, []);
        case "Lydian":
            return new ScaleKind(7, []);
        case "Mixolydian":
            return new ScaleKind(8, []);
        case "HarmonicMinor":
            return new ScaleKind(9, []);
        case "WholeTone":
            return new ScaleKind(10, []);
        case "Hirajoshi":
            return new ScaleKind(11, []);
        default:
            return undefined;
    }
}

export const allScales = ofArray([new ScaleKind(5, []), new ScaleKind(3, []), new ScaleKind(4, []), new ScaleKind(1, []), new ScaleKind(2, []), new ScaleKind(7, []), new ScaleKind(6, []), new ScaleKind(8, []), new ScaleKind(9, []), new ScaleKind(11, []), new ScaleKind(10, []), new ScaleKind(0, [])]);

/**
 * Maps a PCA grid row (0 = top = highest pitch, height-1 = bottom = lowest pitch) to a quantized MIDI note.
 */
export function rowToMidiNote(root, scale, baseOctave, gridHeight, row) {
    const intervals = scaleIntervals(scale);
    const degree = max(0, (gridHeight - 1) - row) | 0;
    const octaveOffset = ~~(degree / intervals.length) | 0;
    const scaleIndex = (degree % intervals.length) | 0;
    return max(12, min(120, ((((baseOctave + 1) * 12) + pitchClassToSemitone(root)) + (octaveOffset * 12)) + item(scaleIndex, intervals))) | 0;
}

/**
 * Converts MIDI note number to frequency in Hz using the project's concert A4 tuning reference.
 */
export function midiToFreq(tuningHz, midiNote) {
    return tuningHz * Math.pow(2, (midiNote - 69) / 12);
}

const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export function midiToNoteName(midiNote) {
    const n = max(0, min(127, midiNote)) | 0;
    const octave = (~~(n / 12) - 1) | 0;
    const arg = item(n % 12, noteNames);
    return toText(printf("%s%d"))(arg)(octave);
}

export function velocityToGain(vel) {
    return 0.22 + ((max(1, min(9, vel)) / 9) * 0.78);
}

export function dbToLinear(db) {
    if (db <= -59.5) {
        return 0;
    }
    else {
        return Math.pow(10, db / 20);
    }
}

