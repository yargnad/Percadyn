import { FSharpRef, Record } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { BrushTool, BrushTool_$reflection, PlayDirection_$reflection, TransportSettings_$reflection, PcaTrackConfig_$reflection, Track_$reflection } from "../Percadyn.Domain/Types.js";
import { record_type, lambda_type, unit_type, list_type, bool_type, int32_type } from "../fable_modules/fable-library-js.4.24.0/Reflection.js";
import { RecordSource, Msg, Msg_$reflection, TriggerFlash_$reflection } from "../State.js";
import { min, max } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { int32ToString, equals, createObj, disposeSafe, getEnumerator, round } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { toFloat64 } from "../fable_modules/fable-library-js.4.24.0/BigInt.js";
import { utcNow, toUnixTimeMilliseconds } from "../fable_modules/fable-library-js.4.24.0/DateOffset.js";
import { rowToMidiNote, midiToNoteName } from "../Percadyn.Domain/Theory.js";
import { ruleDescription, allRules, ruleFromString, ruleToString, activeEnergySum, countWalls, countActive, phaseForGeneration, getCell } from "../Percadyn.Domain/Margolus.js";
import { isEmpty, singleton, mapIndexed, choose, ofArray, exists } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { formatPattern, generate } from "../Percadyn.Domain/Euclidean.js";
import { createElement } from "react";
import React from "react";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { useEffectWithDeps } from "../fable_modules/Feliz.2.9.0/ReactInterop.js";
import { collect, empty, map, singleton as singleton_1, append, delay, toList, iterate } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { toArray } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { NumericCommitInput, StudioSlider } from "./Components.js";
import { triggerFromString, triggerToString } from "../Percadyn.Domain/ProjectCodec.js";
import { tryParse } from "../fable_modules/fable-library-js.4.24.0/Int32.js";
import { printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { rangeDouble } from "../fable_modules/fable-library-js.4.24.0/Range.js";
import { defaultOf } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { fill, indexed } from "../fable_modules/fable-library-js.4.24.0/Array.js";

class CanvasProps extends Record {
    constructor(Track, Pca, Transport, PlayheadStep, IsPlaying, Direction, ShowPhaseOverlay, ActiveBrush, Flashes, Dispatch) {
        super();
        this.Track = Track;
        this.Pca = Pca;
        this.Transport = Transport;
        this.PlayheadStep = (PlayheadStep | 0);
        this.IsPlaying = IsPlaying;
        this.Direction = Direction;
        this.ShowPhaseOverlay = ShowPhaseOverlay;
        this.ActiveBrush = ActiveBrush;
        this.Flashes = Flashes;
        this.Dispatch = Dispatch;
    }
}

function CanvasProps_$reflection() {
    return record_type("Percadyn.App.View.PcaCanvas.CanvasProps", [], CanvasProps, () => [["Track", Track_$reflection()], ["Pca", PcaTrackConfig_$reflection()], ["Transport", TransportSettings_$reflection()], ["PlayheadStep", int32_type], ["IsPlaying", bool_type], ["Direction", PlayDirection_$reflection()], ["ShowPhaseOverlay", bool_type], ["ActiveBrush", BrushTool_$reflection()], ["Flashes", list_type(TriggerFlash_$reflection())], ["Dispatch", lambda_type(Msg_$reflection(), unit_type)]]);
}

function drawLattice(canvas, p, hoverCell) {
    let hy_1, hx;
    const rect = canvas.getBoundingClientRect();
    if ((rect.width < 10) ? true : (rect.height < 10)) {
    }
    else {
        const dpr = max(1, window.devicePixelRatio);
        const cw = ~~round(rect.width * dpr) | 0;
        const ch = ~~round(rect.height * dpr) | 0;
        if ((canvas.width !== cw) ? true : (canvas.height !== ch)) {
            canvas.width = cw;
            canvas.height = ch;
        }
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;
        const gridW = max(40, (W - 46) - 12);
        const gridH = max(40, (H - 10) - 10);
        const cols = p.Pca.Grid.Width | 0;
        const rows = p.Pca.Grid.Height | 0;
        const cellW = gridW / cols;
        const cellH = gridH / rows;
        ctx.fillStyle = "#101215";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#15171c";
        ctx.fillRect(0, 0, 46 - 2, H);
        const activeCol = (((p.PlayheadStep % cols) + cols) % cols) | 0;
        const now = toFloat64(toUnixTimeMilliseconds(utcNow()));
        if (p.IsPlaying ? true : (p.PlayheadStep !== 0)) {
            const phX = 46 + (activeCol * cellW);
            const phColor = (p.Direction.tag === 1) ? "rgba(107, 163, 199, 0.11)" : "rgba(232, 155, 60, 0.09)";
            ctx.fillStyle = phColor;
            ctx.fillRect(phX, 10, cellW, gridH);
        }
        for (let y = 0; y <= (rows - 1); y++) {
            const cy = 10 + (y * cellH);
            const noteName = midiToNoteName(rowToMidiNote(p.Transport.RootNote, p.Transport.Scale, p.Pca.BaseOctave, rows, y));
            const isHoveredRow = (hoverCell == null) ? false : (hoverCell[1] === y);
            ctx.fillStyle = (isHoveredRow ? "#eceae4" : "#7d7c76");
            ctx.font = "600 10px \'JetBrains Mono\', monospace";
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            ctx.fillText(noteName, 46 - 8, cy + (cellH * 0.5));
            for (let x = 0; x <= (cols - 1); x++) {
                const cx = 46 + (x * cellW);
                const rw = max(4, cellW - (2.5 * 2));
                const rh = max(4, cellH - (2.5 * 2));
                const isBeatCol = (x % 4) === 0;
                ctx.fillStyle = (isBeatCol ? "#1a1d23" : "#16181d");
                ctx.fillRect(cx + 2.5, cy + 2.5, rw, rh);
                ctx.strokeStyle = "rgba(255,255,255,0.045)";
                ctx.lineWidth = 1;
                ctx.strokeRect(cx + 2.5, cy + 2.5, rw, rh);
                const matchValue_1 = getCell(p.Pca.Grid, x, y);
                switch (matchValue_1.tag) {
                    case 2: {
                        ctx.fillStyle = "#39404b";
                        ctx.fillRect((cx + 2.5) + 1, (cy + 2.5) + 1, rw - 2, rh - 2);
                        ctx.strokeStyle = "#7e8a9c";
                        ctx.lineWidth = 1.25;
                        ctx.strokeRect((cx + 2.5) + 1.5, (cy + 2.5) + 1.5, rw - 3, rh - 3);
                        ctx.beginPath();
                        ctx.moveTo((cx + 2.5) + 4, ((cy + 2.5) + rh) - 4);
                        ctx.lineTo(((cx + 2.5) + rw) - 4, (cy + 2.5) + 4);
                        ctx.strokeStyle = "rgba(236, 234, 228, 0.35)";
                        ctx.stroke();
                        break;
                    }
                    case 1: {
                        const intensity = 0.42 + ((matchValue_1.fields[0] / 9) * 0.58);
                        const isTriggered = exists((f) => {
                            if (((f.TrackId === p.Track.Id) && (f.X === x)) && (f.Y === y)) {
                                return (now - f.CreatedAtMs) < 300;
                            }
                            else {
                                return false;
                            }
                        }, p.Flashes);
                        ctx.save();
                        ctx.globalAlpha = (isTriggered ? 1 : intensity);
                        ctx.fillStyle = p.Track.Color;
                        ctx.fillRect((cx + 2.5) + 1.5, (cy + 2.5) + 1.5, rw - 3, rh - 3);
                        const padInner = max(3, min(rw, rh) * 0.24);
                        ctx.fillStyle = (isTriggered ? "#fff7e8" : "rgba(255, 245, 225, 0.36)");
                        ctx.fillRect((cx + 2.5) + padInner, (cy + 2.5) + padInner, max(2, rw - (padInner * 2)), max(2, rh - (padInner * 2)));
                        if (isTriggered) {
                            ctx.strokeStyle = "#fff3d6";
                            ctx.lineWidth = 2;
                            ctx.strokeRect(cx + 2.5, cy + 2.5, rw, rh);
                        }
                        ctx.restore();
                        break;
                    }
                    default:
                        undefined;
                }
            }
        }
        if (p.ShowPhaseOverlay) {
            const phase = phaseForGeneration(p.Pca.Grid.Generation);
            const offset = ((phase.tag === 1) ? 1 : 0) | 0;
            const phaseStroke = (phase.tag === 1) ? "rgba(107, 163, 199, 0.30)" : "rgba(232, 155, 60, 0.26)";
            ctx.save();
            ctx.strokeStyle = phaseStroke;
            ctx.lineWidth = 1.15;
            ctx.setLineDash(new Float64Array([3, 3]));
            for (let by = 0; by <= (~~(rows / 2) - 1); by++) {
                const y0 = ((by * 2) + offset) | 0;
                if ((y0 + 1) < rows) {
                    for (let bx = 0; bx <= (~~(cols / 2) - 1); bx++) {
                        const x0 = ((bx * 2) + offset) | 0;
                        if ((x0 + 1) < cols) {
                            const bxPx = (46 + (x0 * cellW)) + 1;
                            const byPx = (10 + (y0 * cellH)) + 1;
                            ctx.strokeRect(bxPx, byPx, (cellW * 2) - 2, (cellH * 2) - 2);
                        }
                    }
                }
            }
            ctx.restore();
        }
        let matchResult, hx_1, hy_2;
        if (hoverCell != null) {
            if ((hy_1 = (hoverCell[1] | 0), (hx = (hoverCell[0] | 0), (((hx >= 0) && (hx < cols)) && (hy_1 >= 0)) && (hy_1 < rows)))) {
                matchResult = 0;
                hx_1 = hoverCell[0];
                hy_2 = hoverCell[1];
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
                let previewOffsets;
                const matchValue_2 = p.ActiveBrush;
                switch (matchValue_2.tag) {
                    case 3: {
                        previewOffsets = ofArray([[0, 0], [1, 1], [2, 0]]);
                        break;
                    }
                    case 4: {
                        previewOffsets = ofArray([[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]);
                        break;
                    }
                    case 5: {
                        previewOffsets = ofArray([[0, -1], [0, 1], [-1, 0], [1, 0], [0, 0]]);
                        break;
                    }
                    case 6: {
                        previewOffsets = choose((x_1) => x_1, mapIndexed((i, hit) => {
                            if (hit) {
                                return [i, 0];
                            }
                            else {
                                return undefined;
                            }
                        }, generate(matchValue_2.fields[0], matchValue_2.fields[1], matchValue_2.fields[2])));
                        break;
                    }
                    default:
                        previewOffsets = singleton([0, 0]);
                }
                let ghostStroke;
                const matchValue_3 = p.ActiveBrush;
                ghostStroke = ((matchValue_3.tag === 2) ? "#d9534f" : ((matchValue_3.tag === 1) ? "#9fb2c9" : "#eceae4"));
                ctx.save();
                ctx.strokeStyle = ghostStroke;
                ctx.lineWidth = 1.5;
                const enumerator = getEnumerator(previewOffsets);
                try {
                    while (enumerator["System.Collections.IEnumerator.MoveNext"]()) {
                        const forLoopVar = enumerator["System.Collections.Generic.IEnumerator`1.get_Current"]();
                        const tx = ((((hx_1 + forLoopVar[0]) % cols) + cols) % cols) | 0;
                        const ty = ((((hy_2 + forLoopVar[1]) % rows) + rows) % rows) | 0;
                        ctx.strokeRect((46 + (tx * cellW)) + 2, (10 + (ty * cellH)) + 2, cellW - 4, cellH - 4);
                    }
                }
                finally {
                    disposeSafe(enumerator);
                }
                ctx.restore();
                break;
            }
        }
        if (p.IsPlaying ? true : (p.PlayheadStep !== 0)) {
            const phX_1 = 46 + (activeCol * cellW);
            const markerColor = (p.Direction.tag === 1) ? "#6ba3c7" : "#e89b3c";
            ctx.fillStyle = markerColor;
            ctx.fillRect(phX_1, 0, cellW, 3);
        }
        ctx.restore();
    }
}

function LatticeCanvasView(p) {
    let elems;
    const canvasRef = reactApi.useRef(undefined);
    const patternInput = reactApi.useState(undefined);
    const setHover = patternInput[1];
    const hoverState = patternInput[0];
    const draggingRef = reactApi.useRef(0);
    const lastCellRef = reactApi.useRef(undefined);
    const locateCell = (clientX, clientY) => {
        const matchValue = canvasRef.current;
        if (matchValue != null) {
            const c = matchValue;
            const rect = c.getBoundingClientRect();
            const rx = clientX - rect.left;
            const ry = clientY - rect.top;
            const gridW = max(40, (rect.width - 46) - 12);
            const gridH = max(40, (rect.height - 10) - 10);
            const clampedRow = max(0, min(p.Pca.Grid.Height - 1, ~~Math.floor((ry - 10) / (gridH / p.Pca.Grid.Height)))) | 0;
            if (rx < 46) {
                return [-1, clampedRow, true];
            }
            else {
                return [max(0, min(p.Pca.Grid.Width - 1, ~~Math.floor((rx - 46) / (gridW / p.Pca.Grid.Width)))), clampedRow, false];
            }
        }
        else {
            return [-1, -1, false];
        }
    };
    const dependencies = [p.Pca.Grid, p.PlayheadStep, p.ShowPhaseOverlay, p.Direction, p.Transport, p.ActiveBrush, p.Flashes, hoverState, p.Track.Color];
    reactApi.useEffect(() => {
        const matchValue_1 = canvasRef.current;
        if (matchValue_1 == null) {
        }
        else {
            drawLattice(matchValue_1, p, hoverState);
        }
    }, dependencies);
    useEffectWithDeps(() => {
        const onResize = (_arg) => {
            const matchValue_2 = canvasRef.current;
            if (matchValue_2 == null) {
            }
            else {
                drawLattice(matchValue_2, p, hoverState);
            }
        };
        window.addEventListener("resize", onResize);
        return {
            Dispose() {
                window.removeEventListener("resize", onResize);
            },
        };
    }, [p.Pca.Grid]);
    return createElement("div", createObj(ofArray([["className", "canvas-frame"], (elems = [createElement("canvas", {
        id: "percadyn-pca-canvas",
        className: "pca-canvas",
        ref: (el) => {
            if (el == null) {
                canvasRef.current = undefined;
            }
            else {
                canvasRef.current = el;
            }
        },
        onContextMenu: (ev) => {
            ev.preventDefault();
        },
        onPointerDown: (ev_1) => {
            ev_1.preventDefault();
            const pid = ev_1.pointerId | 0;
            iterate((c_3) => {
                try {
                    c_3.setPointerCapture(pid);
                }
                catch (matchValue_3) {
                }
            }, toArray(canvasRef.current));
            const patternInput_1 = locateCell(ev_1.clientX, ev_1.clientY);
            const row_1 = patternInput_1[1] | 0;
            const col_1 = patternInput_1[0] | 0;
            if (patternInput_1[2]) {
                p.Dispatch(new Msg(19, [p.Track.Id, row_1]));
            }
            else if (ev_1.button === 2) {
                draggingRef.current = 2;
                lastCellRef.current = [col_1, row_1];
                p.Dispatch(new Msg(18, [p.Track.Id, col_1, row_1]));
            }
            else {
                draggingRef.current = 1;
                lastCellRef.current = [col_1, row_1];
                p.Dispatch(new Msg(17, [p.Track.Id, col_1, row_1, true]));
            }
        },
        onPointerMove: (ev_2) => {
            const patternInput_2 = locateCell(ev_2.clientX, ev_2.clientY);
            const row_2 = patternInput_2[1] | 0;
            const col_2 = patternInput_2[0] | 0;
            if (patternInput_2[2]) {
                setHover([-1, row_2]);
            }
            else {
                setHover([col_2, row_2]);
                if ((draggingRef.current !== 0) && !equals(lastCellRef.current, [col_2, row_2])) {
                    lastCellRef.current = [col_2, row_2];
                    if (draggingRef.current === 2) {
                        p.Dispatch(new Msg(18, [p.Track.Id, col_2, row_2]));
                    }
                    else {
                        p.Dispatch(new Msg(17, [p.Track.Id, col_2, row_2, false]));
                    }
                }
            }
        },
        onPointerUp: (_arg_1) => {
            draggingRef.current = 0;
            lastCellRef.current = undefined;
        },
        onPointerCancel: (_arg_2) => {
            draggingRef.current = 0;
            lastCellRef.current = undefined;
        },
        onPointerLeave: (_arg_3) => {
            draggingRef.current = 0;
            lastCellRef.current = undefined;
            setHover(undefined);
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems))])])));
}

/**
 * Complete Center Stage for a PCA Track (Brush toolbar + Euclidean bar + Canvas + Conservation bar).
 */
export function pcaStageView(model, track, pca, dispatch) {
    let elems_20;
    const activeCount = countActive(pca.Grid) | 0;
    const wallCount = countWalls(pca.Grid) | 0;
    const energySum = activeEnergySum(pca.Grid) | 0;
    const phase = phaseForGeneration(pca.Grid.Generation);
    const isEucBrush = model.ActiveBrush.tag === 6;
    const brushBtn = (id, label, isActive, brush) => createElement("button", {
        id: id,
        className: isActive ? "hw-btn sm active-amber" : "hw-btn sm",
        onClick: (_arg) => {
            dispatch(new Msg(20, [brush]));
        },
        children: label,
    });
    return createElement("section", createObj(ofArray([["className", "center-stage"], (elems_20 = toList(delay(() => {
        let elems_10, elems_3, elems, elems_2, elems_1, elems_9, elems_4, elems_8, elems_5, elems_6, elems_7;
        return append(singleton_1(createElement("div", createObj(ofArray([["className", "stage-toolbar"], (elems_10 = [createElement("div", createObj(ofArray([["className", "toolbar-cluster"], (elems_3 = [brushBtn("brush-note", "Note", model.ActiveBrush.tag === 0, new BrushTool(0, [model.BrushVelocity])), brushBtn("brush-wall", "Wall", equals(model.ActiveBrush, new BrushTool(1, [])), new BrushTool(1, [])), brushBtn("brush-erase", "Erase", equals(model.ActiveBrush, new BrushTool(2, [])), new BrushTool(2, [])), createElement("div", {
            className: "toolbar-divider tablet-up",
        }), createElement("span", createObj(ofArray([["className", "toolbar-cluster tablet-up"], (elems = [brushBtn("brush-glider", "Glider", equals(model.ActiveBrush, new BrushTool(3, [])), new BrushTool(3, [])), brushBtn("brush-orbit", "Orbit", equals(model.ActiveBrush, new BrushTool(4, [])), new BrushTool(4, [])), brushBtn("brush-cross", "Cross", equals(model.ActiveBrush, new BrushTool(5, [])), new BrushTool(5, []))], ["children", reactApi.Children.toArray(Array.from(elems))])]))), brushBtn("brush-euclid", "Euclid", isEucBrush, new BrushTool(6, [model.EucBeats, model.EucSteps, model.EucRotation])), createElement("div", {
            className: "toolbar-divider tablet-up",
        }), createElement("div", createObj(ofArray([["className", "toolbar-cluster tablet-up"], (elems_2 = [createElement("span", {
            className: "lcd-label",
            children: "VEL",
        }), createElement("div", createObj(ofArray([["style", {
            width: 62,
        }], (elems_1 = [createElement(StudioSlider, {
            id: "brush-velocity",
            minVal: 1,
            maxVal: 9,
            stepVal: 1,
            value: model.BrushVelocity,
            accentAmber: true,
            title: "Brush Velocity",
            onChange: (v) => {
                dispatch(new Msg(21, [~~round(v)]));
            },
        })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("span", {
            className: "param-val",
            style: {
                fontFamily: "var(--font-mono)",
                fontSize: 11 + "px",
            },
            children: int32ToString(model.BrushVelocity),
        })], ["children", reactApi.Children.toArray(Array.from(elems_2))])])))], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["className", "toolbar-cluster"], (elems_9 = [createElement("span", {
            className: "lcd-label",
            children: "RULE",
        }), createElement("select", createObj(ofArray([["id", "select-margolus-rule"], ["className", "lcd-select"], ["value", ruleToString(pca.Rule)], ["onChange", (ev) => {
            iterate((r) => {
                dispatch(new Msg(23, [track.Id, r]));
            }, toArray(ruleFromString(ev.target.value)));
        }], (elems_4 = toList(delay(() => map((r_1) => createElement("option", {
            value: ruleToString(r_1),
            children: ruleToString(r_1),
        }), allRules))), ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("span", createObj(ofArray([["className", "toolbar-cluster tablet-up"], (elems_8 = [createElement("span", {
            className: "lcd-label",
            children: "TRIG",
        }), createElement("select", createObj(ofArray([["id", "select-trigger-mode"], ["className", "lcd-select"], ["value", triggerToString(pca.TriggerMode)], ["onChange", (ev_1) => {
            dispatch(new Msg(24, [track.Id, triggerFromString(ev_1.target.value)]));
        }], (elems_5 = [createElement("option", {
            value: "Hybrid",
            children: "Hybrid",
        }), createElement("option", {
            value: "ColumnSweep",
            children: "Sweep",
        }), createElement("option", {
            value: "CollisionTrigger",
            children: "Collision",
        })], ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement("span", {
            className: "lcd-label",
            children: "OCT",
        }), createElement("select", createObj(ofArray([["id", "select-octave"], ["className", "lcd-select"], ["value", int32ToString(pca.BaseOctave)], ["onChange", (ev_2) => {
            let matchValue_2;
            let outArg = 0;
            matchValue_2 = [tryParse(ev_2.target.value, 511, false, 32, new FSharpRef(() => outArg, (v_1) => {
                outArg = (v_1 | 0);
            })), outArg];
            if (matchValue_2[0]) {
                dispatch(new Msg(25, [track.Id, matchValue_2[1]]));
            }
        }], (elems_6 = toList(delay(() => map((o) => createElement("option", {
            value: int32ToString(o),
            children: toText(printf("C%d"))(o),
        }), rangeDouble(1, 1, 6)))), ["children", reactApi.Children.toArray(Array.from(elems_6))])]))), createElement("span", {
            className: "lcd-label desktop-up",
            children: "EVOLVE",
        }), createElement("select", createObj(ofArray([["id", "select-evolve-every"], ["className", "lcd-select desktop-up"], ["value", int32ToString(pca.EvolveEvery)], ["onChange", (ev_3) => {
            let matchValue_3;
            let outArg_1 = 0;
            matchValue_3 = [tryParse(ev_3.target.value, 511, false, 32, new FSharpRef(() => outArg_1, (v_3) => {
                outArg_1 = (v_3 | 0);
            })), outArg_1];
            if (matchValue_3[0]) {
                dispatch(new Msg(26, [track.Id, matchValue_3[1]]));
            }
        }], (elems_7 = toList(delay(() => map((n) => createElement("option", {
            value: int32ToString(n),
            children: toText(printf("/%d"))(n),
        }), [1, 2, 4, 8, 16]))), ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])]))), createElement("button", {
            id: "btn-phase-overlay",
            className: model.ShowPhaseOverlay ? "hw-btn sm active-steel" : "hw-btn sm",
            onClick: (_arg_1) => {
                dispatch(new Msg(30, []));
            },
            children: "2×2",
        }), createElement("button", {
            id: "btn-save-seed",
            className: "hw-btn sm desktop-up",
            title: "Snapshot current lattice as Seed (Gen 0)",
            onClick: (_arg_2) => {
                dispatch(new Msg(29, [track.Id]));
            },
            children: "Seed",
        }), createElement("button", {
            id: "btn-randomize-grid",
            className: "hw-btn sm",
            onClick: (_arg_3) => {
                dispatch(new Msg(28, [track.Id]));
            },
            children: "Rand",
        }), createElement("button", {
            id: "btn-clear-grid",
            className: "hw-btn sm",
            onClick: (_arg_4) => {
                dispatch(new Msg(27, [track.Id]));
            },
            children: "Clear",
        })], ["children", reactApi.Children.toArray(Array.from(elems_9))])])))], ["children", reactApi.Children.toArray(Array.from(elems_10))])])))), delay(() => {
            let elems_11;
            const pat = generate(model.EucBeats, model.EucSteps, model.EucRotation);
            return append(singleton_1(createElement("div", createObj(ofArray([["className", isEucBrush ? "euclidean-ribbon" : "euclidean-ribbon uhd-only"], (elems_11 = [createElement("span", {
                style: {
                    color: "var(--amber)",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                },
                children: "EUCLID SEED",
            }), createElement("span", {
                children: "Beats:",
            }), createElement(NumericCommitInput, {
                id: "euc-beats",
                className: "lcd-input",
                value: model.EucBeats,
                minVal: 1,
                maxVal: model.EucSteps,
                stepVal: 1,
                decimals: 0,
                widthPx: 34,
                onCommit: (v_5) => {
                    dispatch(new Msg(22, [~~round(v_5), model.EucSteps, model.EucRotation]));
                },
            }), createElement("span", {
                children: "Steps:",
            }), createElement(NumericCommitInput, {
                id: "euc-steps",
                className: "lcd-input",
                value: model.EucSteps,
                minVal: 2,
                maxVal: 16,
                stepVal: 1,
                decimals: 0,
                widthPx: 34,
                onCommit: (v_6) => {
                    dispatch(new Msg(22, [model.EucBeats, ~~round(v_6), model.EucRotation]));
                },
            }), createElement("span", {
                children: "Rot:",
            }), createElement(NumericCommitInput, {
                id: "euc-rot",
                className: "lcd-input",
                value: model.EucRotation,
                minVal: 0,
                maxVal: max(0, model.EucSteps - 1),
                stepVal: 1,
                decimals: 0,
                widthPx: 30,
                onCommit: (v_7) => {
                    dispatch(new Msg(22, [model.EucBeats, model.EucSteps, ~~round(v_7)]));
                },
            }), createElement("span", {
                className: "euc-dots",
                children: formatPattern(pat),
            }), createElement("span", {
                className: "tablet-up",
                style: {
                    color: "var(--text-muted)",
                    marginLeft: "auto",
                    whiteSpace: "nowrap",
                },
                children: "Click row to stamp",
            })], ["children", reactApi.Children.toArray(Array.from(elems_11))])])))), delay(() => {
                let elems_19, elems_18, elems_17, elems_12, elems_13, elems_14, elems_15, elems_16;
                return singleton_1(createElement("div", createObj(ofArray([["className", "canvas-well"], (elems_19 = [createElement(LatticeCanvasView, new CanvasProps(track, pca, model.Project.Transport, model.PlayheadStep, model.IsPlaying, model.Direction, model.ShowPhaseOverlay, model.ActiveBrush, model.TriggerFlashes, dispatch)), createElement("div", createObj(ofArray([["className", "conservation-bar"], (elems_18 = [createElement("div", createObj(ofArray([["className", "conservation-stats"], (elems_17 = [createElement("span", createObj(singleton((elems_12 = [createElement("span", {
                    className: (phase.tag === 1) ? "led-dot steel" : "led-dot amber",
                    style: {
                        marginRight: 6,
                    },
                }), (phase.tag === 1) ? "PHASE B · ODD (1,1)" : "PHASE A · EVEN (0,0)"], ["children", reactApi.Children.toArray(Array.from(elems_12))])))), createElement("span", createObj(singleton((elems_13 = ["GEN: ", createElement("span", {
                    className: "stat-highlight",
                    children: toText(printf("%+d"))(pca.Grid.Generation),
                })], ["children", reactApi.Children.toArray(Array.from(elems_13))])))), createElement("span", createObj(singleton((elems_14 = ["CELLS: ", createElement("span", {
                    className: "stat-highlight",
                    style: {
                        color: "var(--sage)",
                    },
                    children: toText(printf("%d CONSERVED"))(activeCount),
                })], ["children", reactApi.Children.toArray(Array.from(elems_14))])))), createElement("span", createObj(singleton((elems_15 = ["ENERGY: ", createElement("span", {
                    className: "stat-highlight",
                    children: int32ToString(energySum),
                })], ["children", reactApi.Children.toArray(Array.from(elems_15))])))), createElement("span", createObj(singleton((elems_16 = ["WALLS: ", createElement("span", {
                    className: "stat-highlight",
                    children: int32ToString(wallCount),
                })], ["children", reactApi.Children.toArray(Array.from(elems_16))]))))], ["children", reactApi.Children.toArray(Array.from(elems_17))])]))), createElement("span", {
                    style: {
                        color: "var(--text-muted)",
                    },
                    children: ruleDescription(pca.Rule),
                })], ["children", reactApi.Children.toArray(Array.from(elems_18))])])))], ["children", reactApi.Children.toArray(Array.from(elems_19))])]))));
            }));
        }));
    })), ["children", reactApi.Children.toArray(Array.from(elems_20))])])));
}

/**
 * Center Stage for an Audio Recording Track (Live Mic / Master Bounce Deck + Waveform Clips).
 */
export function audioStageView(model, track, clips, dispatch) {
    let elems_10, elems_9;
    return createElement("section", createObj(ofArray([["className", "center-stage"], (elems_10 = [createElement("div", createObj(ofArray([["className", "audio-studio-panel"], (elems_9 = toList(delay(() => {
        let elems_2, elems, value_17, elems_1;
        return append(singleton_1(createElement("div", createObj(ofArray([["className", "record-deck"], (elems_2 = [createElement("div", createObj(ofArray([["style", {
            display: "flex",
            flexDirection: "column",
            gap: 4 + "px ",
        }], (elems = [createElement("span", {
            className: "pane-title",
            children: toText(printf("AUDIO RECORDING DECK · %s"))(track.Name),
        }), createElement("span", createObj(ofArray([["style", {
            color: "var(--text-secondary)",
            fontSize: 12 + "px",
        }], (value_17 = "Capture live microphone/line inputs or bounce the Percadyn Master Bus directly to 16/24-bit WAV clips.", ["children", value_17])])))], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "toolbar-cluster"], (elems_1 = toList(delay(() => append(singleton_1(createElement("button", {
            id: "btn-rec-src-master",
            className: equals(model.RecordSource, new RecordSource(0, [])) ? "hw-btn sm active-amber" : "hw-btn sm",
            onClick: (_arg) => {
                dispatch(new Msg(56, [new RecordSource(0, [])]));
            },
            children: "Master Bus Bounce",
        })), delay(() => append(singleton_1(createElement("button", {
            id: "btn-rec-src-mic",
            className: equals(model.RecordSource, new RecordSource(1, [])) ? "hw-btn sm active-coral" : "hw-btn sm",
            onClick: (_arg_1) => {
                dispatch(new Msg(56, [new RecordSource(1, [])]));
            },
            children: "Live Mic / Line In",
        })), delay(() => append(singleton_1(createElement("button", {
            id: "btn-track-monitor",
            className: track.Mixer.MonitorInput ? "hw-btn sm active-sage" : "hw-btn sm",
            onClick: (_arg_2) => {
                dispatch(new Msg(36, [track.Id]));
            },
            children: track.Mixer.MonitorInput ? "Monitor: ON" : "Monitor: OFF",
        })), delay(() => append(singleton_1(createElement("button", {
            id: "btn-deck-record",
            className: model.IsRecording ? "hw-btn active-coral" : "hw-btn",
            onClick: (_arg_3) => {
                dispatch(new Msg(57, []));
            },
            children: model.IsRecording ? "■ STOP RECORDING" : "● START RECORDING",
        })), delay(() => (model.LastWavAvailable ? singleton_1(createElement("button", {
            id: "btn-deck-download-wav",
            className: "hw-btn active-sage",
            onClick: (_arg_4) => {
                dispatch(new Msg(62, []));
            },
            children: "⬇ Export WAV",
        })) : empty()))))))))))), ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])])))), delay(() => {
            let matchValue;
            return append((matchValue = model.RecordError, (matchValue == null) ? singleton_1(defaultOf()) : singleton_1(createElement("div", {
                className: "error-banner",
                children: matchValue,
            }))), delay(() => {
                let elems_3, value_87;
                return isEmpty(clips) ? singleton_1(createElement("div", createObj(ofArray([["style", {
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8 + "px ",
                    border: (((1 + "px ") + "dashed") + " ") + "rgba(255,255,255,0.14)",
                    borderRadius: 10,
                    padding: 32,
                    color: "var(--text-secondary)",
                }], (elems_3 = [createElement("div", {
                    style: {
                        fontSize: 15 + "px",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                    },
                    children: "No Audio Takes Recorded Yet",
                }), createElement("div", createObj(ofArray([["style", {
                    fontSize: 12 + "px",
                    maxWidth: 460,
                    textAlign: "center",
                }], (value_87 = "Press Play on the transport and hit ● START RECORDING in Master Bus Bounce mode to resample your live Percadyn lattice into a playable stereo WAV clip — or switch to Live Mic / Line In to overdub instruments or vocals.", ["children", value_87])])))], ["children", reactApi.Children.toArray(Array.from(elems_3))])])))) : map((clip) => {
                    let elems_8, elems_6, elems_4, elems_5, elems_7;
                    return createElement("div", createObj(ofArray([["key", clip.Id], ["className", "clip-card"], (elems_8 = [createElement("div", createObj(ofArray([["style", {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }], (elems_6 = [createElement("div", createObj(ofArray([["style", {
                        display: "flex",
                        alignItems: "center",
                        gap: 10 + "px ",
                    }], (elems_4 = [createElement("span", {
                        style: {
                            fontWeight: 700,
                            fontSize: 13 + "px",
                        },
                        children: clip.Name,
                    }), createElement("span", {
                        className: "format-tag audio",
                        children: toText(printf("%.2fs · %d Hz"))(clip.DurationSec)(clip.SampleRate),
                    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "toolbar-cluster"], (elems_5 = [createElement("button", {
                        className: "hw-btn sm active-amber",
                        onClick: (_arg_5) => {
                            dispatch(new Msg(59, [track.Id, clip.Id]));
                        },
                        children: "▶ Play",
                    }), createElement("button", {
                        className: clip.Loop ? "hw-btn sm active-steel" : "hw-btn sm",
                        onClick: (_arg_6) => {
                            dispatch(new Msg(60, [track.Id, clip.Id]));
                        },
                        children: clip.Loop ? "Loop: ON" : "Loop: OFF",
                    }), createElement("button", {
                        className: "hw-btn sm",
                        onClick: (_arg_7) => {
                            dispatch(new Msg(61, [track.Id, clip.Id]));
                        },
                        children: "×",
                    })], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))), createElement("div", createObj(ofArray([["className", "waveform-bars"], (elems_7 = toList(delay(() => collect((matchValue_1) => singleton_1(createElement("div", {
                        key: int32ToString(matchValue_1[0]),
                        className: "waveform-bar",
                        style: {
                            height: max(6, min(100, matchValue_1[1] * 100)) + "%",
                        },
                    })), indexed((clip.WaveformPeaks.length > 0) ? clip.WaveformPeaks : fill(new Float64Array(64), 0, 64, 0.15))))), ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])])));
                }, clips);
            }));
        }));
    })), ["children", reactApi.Children.toArray(Array.from(elems_9))])])))], ["children", reactApi.Children.toArray(Array.from(elems_10))])])));
}

