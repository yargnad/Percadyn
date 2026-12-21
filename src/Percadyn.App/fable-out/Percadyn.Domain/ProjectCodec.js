import { FSharpRef, toString, Union } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { union_type, tuple_type, list_type, string_type, float64_type, bool_type } from "../fable_modules/fable-library-js.4.24.0/Reflection.js";
import { StringBuilder_$ctor, StringBuilder__Append_Z721C83C5, StringBuilder__Append_244C7CD6, StringBuilder_$ctor_Z524259A4 } from "../fable_modules/fable-library-js.4.24.0/System.Text.js";
import { comparePrimitives, round, disposeSafe, getEnumerator } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { isNullOrWhiteSpace, substring, join, replicate, trimEnd, printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { min, max, tryParse as tryParse_1, isInfinity } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { choose, tryFind, singleton as singleton_1, append as append_1, ofArray, empty, map, sumBy, length, forAll, isEmpty } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { Result_Map, FSharpResult$2 } from "../fable_modules/fable-library-js.4.24.0/Result.js";
import { tryParse } from "../fable_modules/fable-library-js.4.24.0/Int32.js";
import { isDigit } from "../fable_modules/fable-library-js.4.24.0/Char.js";
import { empty as empty_1, singleton, append, delay, toList } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { ProjectDocument, VideoMasterConfig, MasterBus, TransportSettings, ScaleKind, PitchClass, TimeSignature, AudioSettings, OscSettings, PluginPaths, ProjectMeta, Track, InstrumentConfig, PcaTrackConfig, RuleKind, VideoTrackConfig, TrackKind, AudioClip, TrackMixer, TrackGroup, PluginSlot, VideoBus, VideoBlendMode, VideoSynthEngine, TriggerMode, AudioBackendMode, PluginFormat } from "./Types.js";
import { empty as empty_2, ofList, toList as toList_1 } from "../fable_modules/fable-library-js.4.24.0/Map.js";
import { ruleFromString, fromAsciiRows, toAsciiRows, ruleToString } from "./Margolus.js";
import { scaleFromString, pitchClassFromString, scaleToString, pitchClassToString } from "./Theory.js";
import { defaultArg, map as map_1 } from "../fable_modules/fable-library-js.4.24.0/Option.js";

export class JsonValue extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["JNull", "JBool", "JNumber", "JString", "JArray", "JObject"];
    }
}

export function JsonValue_$reflection() {
    return union_type("Percadyn.Domain.ProjectCodec.JsonValue", [], JsonValue, () => [[], [["Item", bool_type]], [["Item", float64_type]], [["Item", string_type]], [["Item", list_type(JsonValue_$reflection())]], [["Item", list_type(tuple_type(string_type, JsonValue_$reflection()))]]]);
}

function escapeJson(s) {
    let arg;
    const sb = StringBuilder_$ctor_Z524259A4(s.length + 2);
    StringBuilder__Append_244C7CD6(sb, "\"");
    const enumerator = getEnumerator(s.split(""));
    try {
        while (enumerator["System.Collections.IEnumerator.MoveNext"]()) {
            const c = enumerator["System.Collections.Generic.IEnumerator`1.get_Current"]();
            switch (c) {
                case "\b": {
                    StringBuilder__Append_Z721C83C5(sb, "\\b");
                    break;
                }
                case "\t": {
                    StringBuilder__Append_Z721C83C5(sb, "\\t");
                    break;
                }
                case "\n": {
                    StringBuilder__Append_Z721C83C5(sb, "\\n");
                    break;
                }
                case "\f": {
                    StringBuilder__Append_Z721C83C5(sb, "\\f");
                    break;
                }
                case "\r": {
                    StringBuilder__Append_Z721C83C5(sb, "\\r");
                    break;
                }
                case "\"": {
                    StringBuilder__Append_Z721C83C5(sb, "\\\"");
                    break;
                }
                case "\\": {
                    StringBuilder__Append_Z721C83C5(sb, "\\\\");
                    break;
                }
                default:
                    if (~~c.charCodeAt(0) < 32) {
                        StringBuilder__Append_Z721C83C5(sb, (arg = (~~c.charCodeAt(0) | 0), toText(printf("\\u%04x"))(arg)));
                    }
                    else {
                        StringBuilder__Append_244C7CD6(sb, c);
                    }
            }
        }
    }
    finally {
        disposeSafe(enumerator);
    }
    StringBuilder__Append_244C7CD6(sb, "\"");
    return toString(sb);
}

function formatNumber(n) {
    if (Number.isNaN(n) ? true : isInfinity(n)) {
        return "0";
    }
    else if ((Math.floor(n) === n) && (Math.abs(n) < 1000000000000000)) {
        return toText(printf("%.0f"))(n);
    }
    else {
        const trimmed = trimEnd(trimEnd(toText(printf("%.6f"))(n), "0"), ".");
        if (trimmed === "-0") {
            return "0";
        }
        else {
            return trimmed;
        }
    }
}

function render(indent, v) {
    const pad = (n) => replicate(n, "  ");
    switch (v.tag) {
        case 1:
            if (v.fields[0]) {
                return "true";
            }
            else {
                return "false";
            }
        case 2:
            return formatNumber(v.fields[0]);
        case 3:
            return escapeJson(v.fields[0]);
        case 4:
            if (isEmpty(v.fields[0])) {
                return "[]";
            }
            else if ((forAll((_arg) => {
                switch (_arg.tag) {
                    case 3:
                    case 2:
                    case 1:
                        return true;
                    default:
                        return false;
                }
            }, v.fields[0]) && (length(v.fields[0]) <= 6)) && (sumBy((_arg_1) => {
                if (_arg_1.tag === 3) {
                    return _arg_1.fields[0].length | 0;
                }
                else {
                    return 5;
                }
            }, v.fields[0], {
                GetZero: () => 0,
                Add: (x, y) => (x + y),
            }) < 64)) {
                return ("[" + join(", ", map((v_1) => render(0, v_1), v.fields[0]))) + "]";
            }
            else {
                return ((("[\n" + join(",\n", map((item) => (pad(indent + 1) + render(indent + 1, item)), v.fields[0]))) + "\n") + pad(indent)) + "]";
            }
        case 5:
            if (isEmpty(v.fields[0])) {
                return "{}";
            }
            else if (((length(v.fields[0]) <= 4) && forAll((tupledArg) => {
                const fv = tupledArg[1];
                let matchResult, s_3;
                switch (fv.tag) {
                    case 2:
                    case 1: {
                        matchResult = 0;
                        break;
                    }
                    case 3: {
                        if (fv.fields[0].length < 16) {
                            matchResult = 1;
                            s_3 = fv.fields[0];
                        }
                        else {
                            matchResult = 2;
                        }
                        break;
                    }
                    default:
                        matchResult = 2;
                }
                switch (matchResult) {
                    case 0:
                        return true;
                    case 1:
                        return true;
                    default:
                        return false;
                }
            }, v.fields[0])) && (indent >= 2)) {
                return ("{ " + join(", ", map((tupledArg_1) => ((escapeJson(tupledArg_1[0]) + ": ") + render(0, tupledArg_1[1])), v.fields[0]))) + " }";
            }
            else {
                return ((("{\n" + join(",\n", map((tupledArg_2) => (((pad(indent + 1) + escapeJson(tupledArg_2[0])) + ": ") + render(indent + 1, tupledArg_2[1])), v.fields[0]))) + "\n") + pad(indent)) + "}";
            }
        default:
            return "null";
    }
}

export function parseJson(input) {
    let arg_10;
    const len = input.length | 0;
    let pos = 0;
    const skipWs = () => {
        while ((pos < len) && ((((input[pos] === " ") ? true : (input[pos] === "\t")) ? true : (input[pos] === "\r")) ? true : (input[pos] === "\n"))) {
            pos = ((pos + 1) | 0);
        }
    };
    const parseString = () => {
        let arg;
        if ((pos >= len) ? true : (input[pos] !== "\"")) {
            return new FSharpResult$2(1, [(arg = (pos | 0), toText(printf("Expected \'\"\' at position %d"))(arg))]);
        }
        else {
            pos = ((pos + 1) | 0);
            const sb = StringBuilder_$ctor();
            let doneStr = false;
            let err = undefined;
            while (((pos < len) && !doneStr) && (err == null)) {
                const c = input[pos];
                pos = ((pos + 1) | 0);
                switch (c) {
                    case "\"": {
                        doneStr = true;
                        break;
                    }
                    case "\\": {
                        if (pos >= len) {
                            err = "Unexpected end of string escape";
                        }
                        else {
                            const esc = input[pos];
                            pos = ((pos + 1) | 0);
                            let matchResult;
                            switch (esc) {
                                case "\"": {
                                    matchResult = 0;
                                    break;
                                }
                                case "/": {
                                    matchResult = 2;
                                    break;
                                }
                                case "\\": {
                                    matchResult = 1;
                                    break;
                                }
                                case "b": {
                                    matchResult = 3;
                                    break;
                                }
                                case "f": {
                                    matchResult = 4;
                                    break;
                                }
                                case "n": {
                                    matchResult = 5;
                                    break;
                                }
                                case "r": {
                                    matchResult = 6;
                                    break;
                                }
                                case "t": {
                                    matchResult = 7;
                                    break;
                                }
                                case "u": {
                                    if ((pos + 4) <= len) {
                                        matchResult = 8;
                                    }
                                    else {
                                        matchResult = 9;
                                    }
                                    break;
                                }
                                default:
                                    matchResult = 9;
                            }
                            switch (matchResult) {
                                case 0: {
                                    StringBuilder__Append_244C7CD6(sb, "\"");
                                    break;
                                }
                                case 1: {
                                    StringBuilder__Append_244C7CD6(sb, "\\");
                                    break;
                                }
                                case 2: {
                                    StringBuilder__Append_244C7CD6(sb, "/");
                                    break;
                                }
                                case 3: {
                                    StringBuilder__Append_244C7CD6(sb, "\b");
                                    break;
                                }
                                case 4: {
                                    StringBuilder__Append_244C7CD6(sb, "\f");
                                    break;
                                }
                                case 5: {
                                    StringBuilder__Append_244C7CD6(sb, "\n");
                                    break;
                                }
                                case 6: {
                                    StringBuilder__Append_244C7CD6(sb, "\r");
                                    break;
                                }
                                case 7: {
                                    StringBuilder__Append_244C7CD6(sb, "\t");
                                    break;
                                }
                                case 8: {
                                    const hex = substring(input, pos, 4);
                                    pos = ((pos + 4) | 0);
                                    let matchValue;
                                    let outArg = 0;
                                    matchValue = [tryParse(hex, 515, false, 32, new FSharpRef(() => outArg, (v) => {
                                        outArg = (v | 0);
                                    })), outArg];
                                    if (matchValue[0]) {
                                        StringBuilder__Append_244C7CD6(sb, String.fromCharCode(matchValue[1]));
                                    }
                                    else {
                                        err = ("Invalid unicode escape \\u" + hex);
                                    }
                                    break;
                                }
                                case 9: {
                                    err = toText(printf("Invalid escape \\%c"))(esc);
                                    break;
                                }
                            }
                        }
                        break;
                    }
                    default:
                        StringBuilder__Append_244C7CD6(sb, c);
                }
            }
            if (err == null) {
                if (!doneStr) {
                    return new FSharpResult$2(1, ["Unterminated JSON string"]);
                }
                else {
                    return new FSharpResult$2(0, [toString(sb)]);
                }
            }
            else {
                return new FSharpResult$2(1, [err]);
            }
        }
    };
    const parseValue = () => {
        let arg_5, c_1, c_2, c_3, c_4;
        skipWs();
        if (pos >= len) {
            return new FSharpResult$2(1, ["Unexpected end of JSON input"]);
        }
        else {
            const matchValue_2 = input[pos];
            let matchResult_1, c_5, c_6;
            switch (matchValue_2) {
                case "\"": {
                    matchResult_1 = 0;
                    break;
                }
                case "[": {
                    matchResult_1 = 2;
                    break;
                }
                case "f": {
                    if (((pos + 5) <= len) && (substring(input, pos, 5) === "false")) {
                        matchResult_1 = 4;
                    }
                    else if ((c_1 = matchValue_2, (c_1 === "-") ? true : isDigit(c_1))) {
                        matchResult_1 = 6;
                        c_5 = matchValue_2;
                    }
                    else {
                        matchResult_1 = 7;
                        c_6 = matchValue_2;
                    }
                    break;
                }
                case "n": {
                    if (((pos + 4) <= len) && (substring(input, pos, 4) === "null")) {
                        matchResult_1 = 5;
                    }
                    else if ((c_2 = matchValue_2, (c_2 === "-") ? true : isDigit(c_2))) {
                        matchResult_1 = 6;
                        c_5 = matchValue_2;
                    }
                    else {
                        matchResult_1 = 7;
                        c_6 = matchValue_2;
                    }
                    break;
                }
                case "t": {
                    if (((pos + 4) <= len) && (substring(input, pos, 4) === "true")) {
                        matchResult_1 = 3;
                    }
                    else if ((c_3 = matchValue_2, (c_3 === "-") ? true : isDigit(c_3))) {
                        matchResult_1 = 6;
                        c_5 = matchValue_2;
                    }
                    else {
                        matchResult_1 = 7;
                        c_6 = matchValue_2;
                    }
                    break;
                }
                case "{": {
                    matchResult_1 = 1;
                    break;
                }
                default:
                    if ((c_4 = matchValue_2, (c_4 === "-") ? true : isDigit(c_4))) {
                        matchResult_1 = 6;
                        c_5 = matchValue_2;
                    }
                    else {
                        matchResult_1 = 7;
                        c_6 = matchValue_2;
                    }
            }
            switch (matchResult_1) {
                case 0:
                    return Result_Map((Item) => (new JsonValue(3, [Item])), parseString());
                case 1:
                    return parseObject();
                case 2:
                    return parseArray();
                case 3: {
                    pos = ((pos + 4) | 0);
                    return new FSharpResult$2(0, [new JsonValue(1, [true])]);
                }
                case 4: {
                    pos = ((pos + 5) | 0);
                    return new FSharpResult$2(0, [new JsonValue(1, [false])]);
                }
                case 5: {
                    pos = ((pos + 4) | 0);
                    return new FSharpResult$2(0, [new JsonValue(0, [])]);
                }
                case 6: {
                    const start = pos | 0;
                    if ((pos < len) && (input[pos] === "-")) {
                        pos = ((pos + 1) | 0);
                    }
                    while ((pos < len) && isDigit(input[pos])) {
                        pos = ((pos + 1) | 0);
                    }
                    if ((pos < len) && (input[pos] === ".")) {
                        pos = ((pos + 1) | 0);
                        while ((pos < len) && isDigit(input[pos])) {
                            pos = ((pos + 1) | 0);
                        }
                    }
                    if ((pos < len) && ((input[pos] === "e") ? true : (input[pos] === "E"))) {
                        pos = ((pos + 1) | 0);
                        if ((pos < len) && ((input[pos] === "+") ? true : (input[pos] === "-"))) {
                            pos = ((pos + 1) | 0);
                        }
                        while ((pos < len) && isDigit(input[pos])) {
                            pos = ((pos + 1) | 0);
                        }
                    }
                    const slice = substring(input, start, pos - start);
                    let matchValue_1;
                    let outArg_1 = 0;
                    matchValue_1 = [tryParse_1(slice, new FSharpRef(() => outArg_1, (v_1) => {
                        outArg_1 = v_1;
                    })), outArg_1];
                    if (matchValue_1[0]) {
                        return new FSharpResult$2(0, [new JsonValue(2, [matchValue_1[1]])]);
                    }
                    else {
                        return new FSharpResult$2(1, [toText(printf("Invalid number \'%s\' at position %d"))(slice)(start)]);
                    }
                }
                default:
                    return new FSharpResult$2(1, [(arg_5 = (pos | 0), toText(printf("Unexpected character \'%c\' at position %d"))(c_6)(arg_5))]);
            }
        }
    };
    const parseArray = () => {
        let arg_6;
        pos = ((pos + 1) | 0);
        skipWs();
        if ((pos < len) && (input[pos] === "]")) {
            pos = ((pos + 1) | 0);
            return new FSharpResult$2(0, [new JsonValue(4, [empty()])]);
        }
        else {
            const items = [];
            let cont = true;
            let err_1 = undefined;
            while (cont && (err_1 == null)) {
                const matchValue_3 = parseValue();
                if (matchValue_3.tag === 0) {
                    void (items.push(matchValue_3.fields[0]));
                    skipWs();
                    if ((pos < len) && (input[pos] === ",")) {
                        pos = ((pos + 1) | 0);
                    }
                    else if ((pos < len) && (input[pos] === "]")) {
                        pos = ((pos + 1) | 0);
                        cont = false;
                    }
                    else {
                        err_1 = ((arg_6 = (pos | 0), toText(printf("Expected \',\' or \']\' at position %d"))(arg_6)));
                    }
                }
                else {
                    err_1 = matchValue_3.fields[0];
                }
            }
            if (err_1 == null) {
                return new FSharpResult$2(0, [new JsonValue(4, [toList(items)])]);
            }
            else {
                return new FSharpResult$2(1, [err_1]);
            }
        }
    };
    const parseObject = () => {
        let arg_8, arg_9;
        pos = ((pos + 1) | 0);
        skipWs();
        if ((pos < len) && (input[pos] === "}")) {
            pos = ((pos + 1) | 0);
            return new FSharpResult$2(0, [new JsonValue(5, [empty()])]);
        }
        else {
            const fields = [];
            let cont_1 = true;
            let err_2 = undefined;
            while (cont_1 && (err_2 == null)) {
                skipWs();
                const matchValue_4 = parseString();
                if (matchValue_4.tag === 0) {
                    const key = matchValue_4.fields[0];
                    skipWs();
                    if ((pos >= len) ? true : (input[pos] !== ":")) {
                        err_2 = ((arg_8 = (pos | 0), toText(printf("Expected \':\' after key \'%s\' at position %d"))(key)(arg_8)));
                    }
                    else {
                        pos = ((pos + 1) | 0);
                        const matchValue_5 = parseValue();
                        if (matchValue_5.tag === 0) {
                            void (fields.push([key, matchValue_5.fields[0]]));
                            skipWs();
                            if ((pos < len) && (input[pos] === ",")) {
                                pos = ((pos + 1) | 0);
                            }
                            else if ((pos < len) && (input[pos] === "}")) {
                                pos = ((pos + 1) | 0);
                                cont_1 = false;
                            }
                            else {
                                err_2 = ((arg_9 = (pos | 0), toText(printf("Expected \',\' or \'}\' at position %d"))(arg_9)));
                            }
                        }
                        else {
                            err_2 = matchValue_5.fields[0];
                        }
                    }
                }
                else {
                    err_2 = matchValue_4.fields[0];
                }
            }
            if (err_2 == null) {
                return new FSharpResult$2(0, [new JsonValue(5, [toList(fields)])]);
            }
            else {
                return new FSharpResult$2(1, [err_2]);
            }
        }
    };
    const matchValue_6 = parseValue();
    if (matchValue_6.tag === 0) {
        skipWs();
        if (pos < len) {
            return new FSharpResult$2(1, [(arg_10 = (pos | 0), toText(printf("Trailing data at position %d"))(arg_10))]);
        }
        else {
            return new FSharpResult$2(0, [matchValue_6.fields[0]]);
        }
    }
    else {
        return new FSharpResult$2(1, [matchValue_6.fields[0]]);
    }
}

export function formatToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "VST3";
        case 2:
            return "AU";
        case 3:
            return "CLAP";
        case 4:
            return "LV2";
        case 5:
            return "LADSPA";
        case 6:
            return "WAM2";
        case 7:
            return "MIDI";
        default:
            return "BuiltIn";
    }
}

export function formatFromString(_arg) {
    switch (_arg) {
        case "BuiltIn":
            return new PluginFormat(0, []);
        case "VST3":
            return new PluginFormat(1, []);
        case "AU":
            return new PluginFormat(2, []);
        case "CLAP":
            return new PluginFormat(3, []);
        case "LV2":
            return new PluginFormat(4, []);
        case "LADSPA":
            return new PluginFormat(5, []);
        case "WAM2":
            return new PluginFormat(6, []);
        case "MIDI":
            return new PluginFormat(7, []);
        default:
            return new PluginFormat(0, []);
    }
}

export function backendToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "native-host";
        case 2:
            return "hybrid";
        default:
            return "web-audio";
    }
}

export function backendFromString(_arg) {
    switch (_arg) {
        case "web-audio":
            return new AudioBackendMode(0, []);
        case "native-host":
            return new AudioBackendMode(1, []);
        default:
            return new AudioBackendMode(2, []);
    }
}

export function triggerToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "CollisionTrigger";
        case 2:
            return "Hybrid";
        default:
            return "ColumnSweep";
    }
}

export function triggerFromString(_arg) {
    switch (_arg) {
        case "ColumnSweep":
            return new TriggerMode(0, []);
        case "CollisionTrigger":
            return new TriggerMode(1, []);
        default:
            return new TriggerMode(2, []);
    }
}

export function videoEngineToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "KaleidoScope";
        case 2:
            return "OscilloLissajous";
        case 3:
            return "SpectralTerrain";
        case 4:
            return "CyberFeedback";
        case 5:
            return "RaymarchOrb";
        case 6:
            return "PlasmaFluid";
        default:
            return "ReactionLattice";
    }
}

export function videoEngineFromString(_arg) {
    switch (_arg) {
        case "KaleidoScope":
            return new VideoSynthEngine(1, []);
        case "OscilloLissajous":
            return new VideoSynthEngine(2, []);
        case "SpectralTerrain":
            return new VideoSynthEngine(3, []);
        case "CyberFeedback":
            return new VideoSynthEngine(4, []);
        case "RaymarchOrb":
            return new VideoSynthEngine(5, []);
        case "PlasmaFluid":
            return new VideoSynthEngine(6, []);
        default:
            return new VideoSynthEngine(0, []);
    }
}

export function blendModeToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "Screen";
        case 2:
            return "Add";
        case 3:
            return "Multiply";
        case 4:
            return "Difference";
        case 5:
            return "Overlay";
        default:
            return "Normal";
    }
}

export function blendModeFromString(_arg) {
    switch (_arg) {
        case "Screen":
            return new VideoBlendMode(1, []);
        case "Add":
            return new VideoBlendMode(2, []);
        case "Multiply":
            return new VideoBlendMode(3, []);
        case "Difference":
            return new VideoBlendMode(4, []);
        case "Overlay":
            return new VideoBlendMode(5, []);
        default:
            return new VideoBlendMode(0, []);
    }
}

export function videoBusToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "B";
        case 2:
            return "Overlay";
        default:
            return "A";
    }
}

export function videoBusFromString(_arg) {
    switch (_arg) {
        case "B":
            return new VideoBus(1, []);
        case "Overlay":
            return new VideoBus(2, []);
        default:
            return new VideoBus(0, []);
    }
}

function encodeParams(p) {
    return new JsonValue(5, [map((tupledArg) => [tupledArg[0], new JsonValue(2, [tupledArg[1]])], toList_1(p))]);
}

function encodePluginSlot(slot) {
    return new JsonValue(5, [toList(delay(() => append(singleton(["id", new JsonValue(3, [slot.Id])]), delay(() => append(singleton(["format", new JsonValue(3, [formatToString(slot.Format)])]), delay(() => append(singleton(["pluginId", new JsonValue(3, [slot.PluginId])]), delay(() => append(singleton(["name", new JsonValue(3, [slot.Name])]), delay(() => append(!isNullOrWhiteSpace(slot.Vendor) ? singleton(["vendor", new JsonValue(3, [slot.Vendor])]) : empty_1(), delay(() => {
        let matchValue;
        return append((matchValue = slot.BinaryPath, (matchValue == null) ? (empty_1()) : singleton(["binaryPath", new JsonValue(3, [matchValue])])), delay(() => append(singleton(["enabled", new JsonValue(1, [slot.Enabled])]), delay(() => append(singleton(["mix", new JsonValue(2, [slot.Mix])]), delay(() => singleton(["params", encodeParams(slot.Params)])))))));
    }))))))))))))]);
}

function encodeGroup(g) {
    return new JsonValue(5, [ofArray([["id", new JsonValue(3, [g.Id])], ["name", new JsonValue(3, [g.Name])], ["color", new JsonValue(3, [g.Color])], ["collapsed", new JsonValue(1, [g.Collapsed])], ["volumeDb", new JsonValue(2, [g.VolumeDb])], ["mute", new JsonValue(1, [g.Mute])], ["solo", new JsonValue(1, [g.Solo])], ["autoCrossfadeVideo", new JsonValue(1, [g.AutoCrossfadeVideo])], ["crossfadeBars", new JsonValue(2, [g.CrossfadeBars])], ["crossfadeDurationSec", new JsonValue(2, [g.CrossfadeDurationSec])], ["fxChain", new JsonValue(4, [map(encodePluginSlot, g.FxChain)])]])]);
}

function encodeTrack(t) {
    let kindFields;
    const matchValue = t.Kind;
    switch (matchValue.tag) {
        case 1: {
            kindFields = ofArray([["kind", new JsonValue(3, ["audio"])], ["audioClips", new JsonValue(4, [map((c) => (new JsonValue(5, [toList(delay(() => append(singleton(["id", new JsonValue(3, [c.Id])]), delay(() => append(singleton(["name", new JsonValue(3, [c.Name])]), delay(() => {
                let matchValue_2;
                return append((matchValue_2 = c.FilePath, (matchValue_2 == null) ? (empty_1()) : singleton(["filePath", new JsonValue(3, [matchValue_2])])), delay(() => append(singleton(["startStep", new JsonValue(2, [c.StartStep])]), delay(() => append(singleton(["durationSec", new JsonValue(2, [c.DurationSec])]), delay(() => append(singleton(["sampleRate", new JsonValue(2, [c.SampleRate])]), delay(() => append(singleton(["gainDb", new JsonValue(2, [c.GainDb])]), delay(() => singleton(["loop", new JsonValue(1, [c.Loop])])))))))))));
            }))))))])), matchValue.fields[0])])]]);
            break;
        }
        case 2: {
            const v = matchValue.fields[0];
            kindFields = ofArray([["kind", new JsonValue(3, ["video"])], ["video", new JsonValue(5, [toList(delay(() => append(singleton(["engine", new JsonValue(3, [videoEngineToString(v.Engine)])]), delay(() => {
                let matchValue_3;
                return append((matchValue_3 = v.SourceTrackId, (matchValue_3 == null) ? (empty_1()) : singleton(["sourceTrackId", new JsonValue(3, [matchValue_3])])), delay(() => append(singleton(["audioReactivity", new JsonValue(2, [v.AudioReactivity])]), delay(() => append(singleton(["pcaCoupling", new JsonValue(2, [v.PcaCoupling])]), delay(() => append(singleton(["feedback", new JsonValue(2, [v.Feedback])]), delay(() => append(singleton(["symmetry", new JsonValue(2, [v.Symmetry])]), delay(() => append(singleton(["speed", new JsonValue(2, [v.Speed])]), delay(() => append(singleton(["hueShift", new JsonValue(2, [v.HueShift])]), delay(() => append(singleton(["scanlines", new JsonValue(2, [v.Scanlines])]), delay(() => append(singleton(["bloom", new JsonValue(2, [v.Bloom])]), delay(() => append(singleton(["opacity", new JsonValue(2, [v.Opacity])]), delay(() => append(singleton(["blendMode", new JsonValue(3, [blendModeToString(v.BlendMode)])]), delay(() => append(singleton(["bus", new JsonValue(3, [videoBusToString(v.Bus)])]), delay(() => append(singleton(["chromaSplit", new JsonValue(2, [v.ChromaSplit])]), delay(() => singleton(["glitch", new JsonValue(2, [v.Glitch])])))))))))))))))))))))))))));
            }))))])]]);
            break;
        }
        default: {
            const pca = matchValue.fields[0];
            const inst = matchValue.fields[1];
            kindFields = ofArray([["kind", new JsonValue(3, ["pca"])], ["pca", new JsonValue(5, [ofArray([["width", new JsonValue(2, [pca.Grid.Width])], ["height", new JsonValue(2, [pca.Grid.Height])], ["rule", new JsonValue(3, [ruleToString(pca.Rule)])], ["triggerMode", new JsonValue(3, [triggerToString(pca.TriggerMode)])], ["baseOctave", new JsonValue(2, [pca.BaseOctave])], ["stepDivision", new JsonValue(2, [pca.StepDivision])], ["evolveEvery", new JsonValue(2, [pca.EvolveEvery])], ["grid", new JsonValue(4, [map((Item) => (new JsonValue(3, [Item])), toAsciiRows(pca.Grid))])]])])], ["instrument", new JsonValue(5, [toList(delay(() => append(singleton(["format", new JsonValue(3, [formatToString(inst.Format)])]), delay(() => append(singleton(["pluginId", new JsonValue(3, [inst.PluginId])]), delay(() => append(singleton(["name", new JsonValue(3, [inst.Name])]), delay(() => append(singleton(["midiChannel", new JsonValue(2, [inst.MidiChannel])]), delay(() => {
                let matchValue_1;
                return append((matchValue_1 = inst.MidiOutputId, (matchValue_1 == null) ? (empty_1()) : singleton(["midiOutputId", new JsonValue(3, [matchValue_1])])), delay(() => singleton(["params", encodeParams(inst.Params)])));
            }))))))))))])]]);
        }
    }
    return new JsonValue(5, [append_1(toList(delay(() => append(singleton(["id", new JsonValue(3, [t.Id])]), delay(() => append(singleton(["name", new JsonValue(3, [t.Name])]), delay(() => append(singleton(["color", new JsonValue(3, [t.Color])]), delay(() => {
        let matchValue_4;
        return append((matchValue_4 = t.GroupId, (matchValue_4 == null) ? (empty_1()) : singleton(["groupId", new JsonValue(3, [matchValue_4])])), delay(() => singleton(["mixer", new JsonValue(5, [ofArray([["volumeDb", new JsonValue(2, [t.Mixer.VolumeDb])], ["pan", new JsonValue(2, [t.Mixer.Pan])], ["mute", new JsonValue(1, [t.Mixer.Mute])], ["solo", new JsonValue(1, [t.Mixer.Solo])], ["recordArm", new JsonValue(1, [t.Mixer.RecordArm])], ["monitorInput", new JsonValue(1, [t.Mixer.MonitorInput])], ["sendReverb", new JsonValue(2, [t.Mixer.SendReverb])], ["sendDelay", new JsonValue(2, [t.Mixer.SendDelay])]])])])));
    })))))))), append_1(kindFields, singleton_1(["fxChain", new JsonValue(4, [map(encodePluginSlot, t.FxChain)])])))]);
}

/**
 * Serializes a ProjectDocument to a formatted, VS Code-lintable .percadyn.json string.
 */
export function encode(doc) {
    return render(0, new JsonValue(5, [ofArray([["$schema", new JsonValue(3, ["./schemas/percadyn.project.schema.json"])], ["schemaVersion", new JsonValue(3, [doc.SchemaVersion])], ["meta", new JsonValue(5, [ofArray([["title", new JsonValue(3, [doc.Meta.Title])], ["author", new JsonValue(3, [doc.Meta.Author])], ["description", new JsonValue(3, [doc.Meta.Description])], ["tags", new JsonValue(4, [map((Item) => (new JsonValue(3, [Item])), doc.Meta.Tags)])], ["createdAt", new JsonValue(3, [doc.Meta.CreatedAt])], ["updatedAt", new JsonValue(3, [doc.Meta.UpdatedAt])]])])], ["audio", new JsonValue(5, [ofArray([["backend", new JsonValue(3, [backendToString(doc.Audio.Backend)])], ["nativeHostUrl", new JsonValue(3, [doc.Audio.NativeHostUrl])], ["sampleRate", new JsonValue(2, [doc.Audio.SampleRate])], ["bufferSize", new JsonValue(2, [doc.Audio.BufferSize])], ["bitDepth", new JsonValue(2, [doc.Audio.BitDepth])], ["lookaheadMs", new JsonValue(2, [doc.Audio.LookaheadMs])], ["inputDeviceId", new JsonValue(3, [doc.Audio.InputDeviceId])], ["outputDeviceId", new JsonValue(3, [doc.Audio.OutputDeviceId])], ["tuningHz", new JsonValue(2, [doc.Audio.TuningHz])], ["safePluginScan", new JsonValue(1, [doc.Audio.SafePluginScan])], ["ignoredPlugins", new JsonValue(4, [map((Item_1) => (new JsonValue(3, [Item_1])), doc.Audio.IgnoredPlugins)])], ["pluginPaths", new JsonValue(5, [ofArray([["vst3", new JsonValue(4, [map((Item_2) => (new JsonValue(3, [Item_2])), doc.Audio.PluginPaths.Vst3)])], ["au", new JsonValue(4, [map((Item_3) => (new JsonValue(3, [Item_3])), doc.Audio.PluginPaths.Au)])], ["clap", new JsonValue(4, [map((Item_4) => (new JsonValue(3, [Item_4])), doc.Audio.PluginPaths.Clap)])], ["lv2", new JsonValue(4, [map((Item_5) => (new JsonValue(3, [Item_5])), doc.Audio.PluginPaths.Lv2)])], ["ladspa", new JsonValue(4, [map((Item_6) => (new JsonValue(3, [Item_6])), doc.Audio.PluginPaths.Ladspa)])], ["wam2", new JsonValue(4, [map((Item_7) => (new JsonValue(3, [Item_7])), doc.Audio.PluginPaths.Wam2)])]])])], ["osc", new JsonValue(5, [ofArray([["enabled", new JsonValue(1, [doc.Audio.Osc.Enabled])], ["listenPort", new JsonValue(2, [doc.Audio.Osc.ListenPort])], ["targetHost", new JsonValue(3, [doc.Audio.Osc.TargetHost])], ["targetPort", new JsonValue(2, [doc.Audio.Osc.TargetPort])], ["sendNotes", new JsonValue(1, [doc.Audio.Osc.SendNotes])], ["sendClock", new JsonValue(1, [doc.Audio.Osc.SendClock])]])])]])])], ["transport", new JsonValue(5, [ofArray([["bpm", new JsonValue(2, [doc.Transport.Bpm])], ["timeSignature", new JsonValue(5, [ofArray([["numerator", new JsonValue(2, [doc.Transport.TimeSignature.Numerator])], ["denominator", new JsonValue(2, [doc.Transport.TimeSignature.Denominator])]])])], ["swing", new JsonValue(2, [doc.Transport.Swing])], ["rootNote", new JsonValue(3, [pitchClassToString(doc.Transport.RootNote)])], ["scale", new JsonValue(3, [scaleToString(doc.Transport.Scale)])], ["metronomeEnabled", new JsonValue(1, [doc.Transport.MetronomeEnabled])], ["countInBars", new JsonValue(2, [doc.Transport.CountInBars])]])])], ["groups", new JsonValue(4, [map(encodeGroup, doc.Groups)])], ["tracks", new JsonValue(4, [map(encodeTrack, doc.Tracks)])], ["master", new JsonValue(5, [ofArray([["volumeDb", new JsonValue(2, [doc.Master.VolumeDb])], ["limiterEnabled", new JsonValue(1, [doc.Master.LimiterEnabled])], ["limiterCeilingDb", new JsonValue(2, [doc.Master.LimiterCeilingDb])], ["auxReverbDecay", new JsonValue(2, [doc.Master.AuxReverbDecay])], ["auxDelayDivision", new JsonValue(3, [doc.Master.AuxDelayDivision])], ["fxChain", new JsonValue(4, [map(encodePluginSlot, doc.Master.FxChain)])]])])], ["videoMaster", new JsonValue(5, [toList(delay(() => append(singleton(["compositeAll", new JsonValue(1, [doc.VideoMaster.CompositeAll])]), delay(() => append(singleton(["crossfader", new JsonValue(2, [doc.VideoMaster.Crossfader])]), delay(() => {
        let matchValue;
        return append((matchValue = doc.VideoMaster.ActiveSceneTrackId, (matchValue == null) ? (empty_1()) : singleton(["activeSceneTrackId", new JsonValue(3, [matchValue])])), delay(() => append(singleton(["autoCycleEnabled", new JsonValue(1, [doc.VideoMaster.AutoCycleEnabled])]), delay(() => append(singleton(["autoCycleBars", new JsonValue(2, [doc.VideoMaster.AutoCycleBars])]), delay(() => append(singleton(["transitionSec", new JsonValue(2, [doc.VideoMaster.TransitionSec])]), delay(() => append(singleton(["masterBloom", new JsonValue(2, [doc.VideoMaster.MasterBloom])]), delay(() => singleton(["masterScanlines", new JsonValue(2, [doc.VideoMaster.MasterScanlines])])))))))))));
    }))))))])]])])) + "\n";
}

function tryField(key, v) {
    if (v.tag === 5) {
        return map_1((tuple) => tuple[1], tryFind((tupledArg) => (tupledArg[0] === key), v.fields[0]));
    }
    else {
        return undefined;
    }
}

function getString(key, def, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, s;
    if (matchValue != null) {
        if (matchValue.tag === 3) {
            matchResult = 0;
            s = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return s;
        default:
            return def;
    }
}

function getStringOpt(key, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, s;
    if (matchValue != null) {
        if (matchValue.tag === 3) {
            matchResult = 0;
            s = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return s;
        default:
            return undefined;
    }
}

function getFloat(key, def, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, n;
    if (matchValue != null) {
        if (matchValue.tag === 2) {
            matchResult = 0;
            n = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return n;
        default:
            return def;
    }
}

function getInt(key, def, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, n;
    if (matchValue != null) {
        if (matchValue.tag === 2) {
            matchResult = 0;
            n = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return ~~round(n) | 0;
        default:
            return def | 0;
    }
}

function getBool(key, def, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, b;
    if (matchValue != null) {
        if (matchValue.tag === 1) {
            matchResult = 0;
            b = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return b;
        default:
            return def;
    }
}

function getStringList(key, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, xs;
    if (matchValue != null) {
        if (matchValue.tag === 4) {
            matchResult = 0;
            xs = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return choose((_arg) => {
                if (_arg.tag === 3) {
                    return _arg.fields[0];
                }
                else {
                    return undefined;
                }
            }, xs);
        default:
            return empty();
    }
}

function getParams(key, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, fields;
    if (matchValue != null) {
        if (matchValue.tag === 5) {
            matchResult = 0;
            fields = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return ofList(choose((tupledArg) => {
                const v = tupledArg[1];
                if (v.tag === 2) {
                    return [tupledArg[0], v.fields[0]];
                }
                else {
                    return undefined;
                }
            }, fields), {
                Compare: comparePrimitives,
            });
        default:
            return empty_2({
                Compare: comparePrimitives,
            });
    }
}

function decodePluginSlot(v) {
    return new PluginSlot(getString("id", "fx-slot", v), formatFromString(getString("format", "BuiltIn", v)), getString("pluginId", "percadyn.fx.eq3", v), getString("name", "Effect", v), getString("vendor", "Percadyn", v), getStringOpt("binaryPath", v), getBool("enabled", true, v), getFloat("mix", 1, v), getParams("params", v));
}

function decodeFxChain(key, obj) {
    const matchValue = tryField(key, obj);
    let matchResult, xs;
    if (matchValue != null) {
        if (matchValue.tag === 4) {
            matchResult = 0;
            xs = matchValue.fields[0];
        }
        else {
            matchResult = 1;
        }
    }
    else {
        matchResult = 1;
    }
    switch (matchResult) {
        case 0:
            return map(decodePluginSlot, xs);
        default:
            return empty();
    }
}

function decodeGroup(v) {
    return new TrackGroup(getString("id", "group-1", v), getString("name", "Group Bus", v), getString("color", "#C8A86B", v), getBool("collapsed", false, v), max(-60, min(12, getFloat("volumeDb", 0, v))), getBool("mute", false, v), getBool("solo", false, v), decodeFxChain("fxChain", v), getBool("autoCrossfadeVideo", false, v), max(1, min(32, getInt("crossfadeBars", 4, v))), max(0.1, min(8, getFloat("crossfadeDurationSec", 1.6, v))));
}

function decodeTrack(v) {
    let matchValue_1, xs;
    const mixerObj = defaultArg(tryField("mixer", v), new JsonValue(5, [empty()]));
    const mixer = new TrackMixer(getFloat("volumeDb", -3, mixerObj), getFloat("pan", 0, mixerObj), getBool("mute", false, mixerObj), getBool("solo", false, mixerObj), getBool("recordArm", false, mixerObj), getBool("monitorInput", false, mixerObj), getFloat("sendReverb", 0.2, mixerObj), getFloat("sendDelay", 0.1, mixerObj));
    let kind;
    const matchValue = getString("kind", "pca", v);
    switch (matchValue) {
        case "audio": {
            kind = (new TrackKind(1, [(matchValue_1 = tryField("audioClips", v), (matchValue_1 != null) ? ((matchValue_1.tag === 4) ? ((xs = matchValue_1.fields[0], map((c) => (new AudioClip(getString("id", "clip-1", c), getString("name", "Recorded Clip", c), getStringOpt("filePath", c), getInt("startStep", 0, c), getFloat("durationSec", 0, c), getInt("sampleRate", 48000, c), getFloat("gainDb", 0, c), getBool("loop", true, c), new Float64Array([]))), xs))) : empty()) : empty())]));
            break;
        }
        case "video": {
            const vidObj = defaultArg(tryField("video", v), new JsonValue(5, [empty()]));
            kind = (new TrackKind(2, [new VideoTrackConfig(videoEngineFromString(getString("engine", "ReactionLattice", vidObj)), getStringOpt("sourceTrackId", vidObj), max(0, min(2, getFloat("audioReactivity", 0.85, vidObj))), max(0, min(2, getFloat("pcaCoupling", 0.9, vidObj))), max(0, min(0.98, getFloat("feedback", 0.72, vidObj))), max(1, min(16, getInt("symmetry", 6, vidObj))), max(0.05, min(4, getFloat("speed", 1, vidObj))), max(0, min(360, getFloat("hueShift", 28, vidObj))), max(0, min(1, getFloat("scanlines", 0.25, vidObj))), max(0, min(1, getFloat("bloom", 0.55, vidObj))), max(0, min(1, getFloat("opacity", 1, vidObj))), blendModeFromString(getString("blendMode", "Normal", vidObj)), videoBusFromString(getString("bus", "A", vidObj)), max(0, min(1, getFloat("chromaSplit", 0.15, vidObj))), max(0, min(1, getFloat("glitch", 0, vidObj))))]));
            break;
        }
        default: {
            const pcaObj = defaultArg(tryField("pca", v), new JsonValue(5, [empty()]));
            const grid = fromAsciiRows(getInt("width", 16, pcaObj), getInt("height", 12, pcaObj), getStringList("grid", pcaObj));
            const pca = new PcaTrackConfig(defaultArg(ruleFromString(getString("rule", "BilliardBall", pcaObj)), new RuleKind(1, [])), triggerFromString(getString("triggerMode", "Hybrid", pcaObj)), getInt("baseOctave", 4, pcaObj), getInt("stepDivision", 4, pcaObj), max(1, getInt("evolveEvery", 4, pcaObj)), grid, grid);
            const instObj = defaultArg(tryField("instrument", v), new JsonValue(5, [empty()]));
            kind = (new TrackKind(0, [pca, new InstrumentConfig(formatFromString(getString("format", "BuiltIn", instObj)), getString("pluginId", "percadyn.synth.fm-bell", instObj), getString("name", "FM Glass Pluck", instObj), getInt("midiChannel", 1, instObj), getStringOpt("midiOutputId", instObj), getParams("params", instObj))]));
        }
    }
    return new Track(getString("id", "track-1", v), getString("name", "Track", v), getString("color", "#E89B3C", v), getStringOpt("groupId", v), mixer, kind, decodeFxChain("fxChain", v));
}

/**
 * Parses and validates a .percadyn.json string into a ProjectDocument.
 */
export function decode(jsonText) {
    const matchValue = parseJson(jsonText);
    if (matchValue.tag === 0) {
        const root = matchValue.fields[0];
        const schemaVersion = getString("schemaVersion", "", root);
        if (schemaVersion !== "1.0.0") {
            return new FSharpResult$2(1, [toText(printf("Unsupported or missing schemaVersion \'%s\' (expected \'1.0.0\')."))(schemaVersion)]);
        }
        else {
            const matchValue_1 = tryField("tracks", root);
            let matchResult, trackObjs_1;
            if (matchValue_1 != null) {
                if (matchValue_1.tag === 4) {
                    if (!isEmpty(matchValue_1.fields[0])) {
                        matchResult = 0;
                        trackObjs_1 = matchValue_1.fields[0];
                    }
                    else {
                        matchResult = 1;
                    }
                }
                else {
                    matchResult = 1;
                }
            }
            else {
                matchResult = 1;
            }
            switch (matchResult) {
                case 0: {
                    const metaObj = defaultArg(tryField("meta", root), new JsonValue(5, [empty()]));
                    const audioObj = defaultArg(tryField("audio", root), new JsonValue(5, [empty()]));
                    const pathsObj = defaultArg(tryField("pluginPaths", audioObj), new JsonValue(5, [empty()]));
                    const oscObj = defaultArg(tryField("osc", audioObj), new JsonValue(5, [empty()]));
                    const trObj = defaultArg(tryField("transport", root), new JsonValue(5, [empty()]));
                    const tsObj = defaultArg(tryField("timeSignature", trObj), new JsonValue(5, [empty()]));
                    const masterObj = defaultArg(tryField("master", root), new JsonValue(5, [empty()]));
                    const vmObj = defaultArg(tryField("videoMaster", root), new JsonValue(5, [empty()]));
                    let groups;
                    const matchValue_2 = tryField("groups", root);
                    let matchResult_1, gs;
                    if (matchValue_2 != null) {
                        if (matchValue_2.tag === 4) {
                            matchResult_1 = 0;
                            gs = matchValue_2.fields[0];
                        }
                        else {
                            matchResult_1 = 1;
                        }
                    }
                    else {
                        matchResult_1 = 1;
                    }
                    switch (matchResult_1) {
                        case 0: {
                            groups = map(decodeGroup, gs);
                            break;
                        }
                        default:
                            groups = empty();
                    }
                    const bpm = getFloat("bpm", 118, trObj);
                    if ((bpm < 20) ? true : (bpm > 300)) {
                        return new FSharpResult$2(1, [toText(printf("Transport BPM %.1f out of valid range [20..300]."))(bpm)]);
                    }
                    else {
                        return new FSharpResult$2(0, [new ProjectDocument(schemaVersion, new ProjectMeta(getString("title", "Untitled Percadyn Project", metaObj), getString("author", "Percadyn Studio", metaObj), getString("description", "", metaObj), getStringList("tags", metaObj), getString("createdAt", "2026-12-21T16:00:00Z", metaObj), getString("updatedAt", "2026-12-21T16:00:00Z", metaObj)), new AudioSettings(backendFromString(getString("backend", "hybrid", audioObj)), getString("nativeHostUrl", "http://127.0.0.1:47820", audioObj), getInt("sampleRate", 48000, audioObj), getInt("bufferSize", 256, audioObj), getInt("bitDepth", 24, audioObj), getFloat("lookaheadMs", 100, audioObj), getString("inputDeviceId", "default", audioObj), getString("outputDeviceId", "default", audioObj), getFloat("tuningHz", 440, audioObj), getBool("safePluginScan", true, audioObj), getStringList("ignoredPlugins", audioObj), new PluginPaths(getStringList("vst3", pathsObj), getStringList("au", pathsObj), getStringList("clap", pathsObj), getStringList("lv2", pathsObj), getStringList("ladspa", pathsObj), getStringList("wam2", pathsObj)), new OscSettings(getBool("enabled", false, oscObj), max(1024, min(65535, getInt("listenPort", 8000, oscObj))), getString("targetHost", "127.0.0.1", oscObj), max(1024, min(65535, getInt("targetPort", 9000, oscObj))), getBool("sendNotes", true, oscObj), getBool("sendClock", true, oscObj))), new TransportSettings(bpm, new TimeSignature(max(1, min(32, getInt("numerator", 4, tsObj))), getInt("denominator", 4, tsObj)), max(0, min(0.75, getFloat("swing", 0, trObj))), defaultArg(pitchClassFromString(getString("rootNote", "D", trObj)), new PitchClass(2, [])), defaultArg(scaleFromString(getString("scale", "Dorian", trObj)), new ScaleKind(5, [])), getBool("metronomeEnabled", false, trObj), getInt("countInBars", 1, trObj)), groups, map(decodeTrack, trackObjs_1), new MasterBus(getFloat("volumeDb", -0.5, masterObj), getBool("limiterEnabled", true, masterObj), getFloat("limiterCeilingDb", -0.3, masterObj), getFloat("auxReverbDecay", 2.6, masterObj), getString("auxDelayDivision", "1/8D", masterObj), decodeFxChain("fxChain", masterObj)), new VideoMasterConfig(getBool("compositeAll", true, vmObj), max(0, min(1, getFloat("crossfader", 0.35, vmObj))), getStringOpt("activeSceneTrackId", vmObj), getBool("autoCycleEnabled", false, vmObj), max(1, min(32, getInt("autoCycleBars", 4, vmObj))), max(0.1, min(8, getFloat("transitionSec", 1.6, vmObj))), max(0, min(1, getFloat("masterBloom", 0.45, vmObj))), max(0, min(1, getFloat("masterScanlines", 0.18, vmObj)))))]);
                    }
                }
                default:
                    return new FSharpResult$2(1, ["Project must contain a non-empty \'tracks\' array."]);
            }
        }
    }
    else {
        return new FSharpResult$2(1, ["JSON parse error: " + matchValue.fields[0]]);
    }
}

