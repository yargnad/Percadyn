import { createElement } from "react";
import React from "react";
import { formatToString } from "../Percadyn.Domain/ProjectCodec.js";
import { join, isNullOrEmpty, printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { createObj, round } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { isInfinity, min, max, tryParse } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { FSharpRef } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { collect, iterate, empty, singleton, append, delay, toList } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { toArray } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { getCell } from "../Percadyn.Domain/Margolus.js";
import { rangeDouble } from "../fable_modules/fable-library-js.4.24.0/Range.js";
import { mapIndexed } from "../fable_modules/fable-library-js.4.24.0/Array.js";

export function formatClass(fmt) {
    switch (fmt.tag) {
        case 1:
            return "format-tag vst3";
        case 2:
            return "format-tag au";
        case 3:
            return "format-tag clap";
        case 4:
            return "format-tag lv2";
        case 5:
            return "format-tag ladspa";
        case 6:
            return "format-tag wam2";
        case 7:
            return "format-tag";
        default:
            return "format-tag";
    }
}

export function formatBadge(fmt) {
    return createElement("span", {
        className: formatClass(fmt),
        children: formatToString(fmt),
    });
}

export function formatParamValue(v, unitStr) {
    const num = (Math.abs(v) >= 100) ? toText(printf("%.0f"))(v) : ((Math.abs(v) >= 10) ? toText(printf("%.1f"))(v) : toText(printf("%.2f"))(v));
    if (isNullOrEmpty(unitStr)) {
        return num;
    }
    else {
        return toText(printf("%s %s"))(num)(unitStr);
    }
}

function formatNumericDraft(decimals, v) {
    if (decimals <= 0) {
        const arg = round(v);
        return toText(printf("%.0f"))(arg);
    }
    else if (decimals === 1) {
        return toText(printf("%.1f"))(v);
    }
    else {
        return toText(printf("%.2f"))(v);
    }
}

/**
 * Commit-safe numeric text input: lets users clear and type multi-digit values (like BPM "140")
 * freely without premature min-value clamping; clamps and commits on Enter, Blur, or Arrow Up/Down.
 */
export function NumericCommitInput(numericCommitInputInputProps) {
    const onCommit = numericCommitInputInputProps.onCommit;
    const widthPx = numericCommitInputInputProps.widthPx;
    const decimals = numericCommitInputInputProps.decimals;
    const stepVal = numericCommitInputInputProps.stepVal;
    const maxVal = numericCommitInputInputProps.maxVal;
    const minVal = numericCommitInputInputProps.minVal;
    const value = numericCommitInputInputProps.value;
    const className = numericCommitInputInputProps.className;
    const id = numericCommitInputInputProps.id;
    let patternInput;
    const initial = formatNumericDraft(decimals, value);
    patternInput = reactApi.useState(initial);
    const setDraft = patternInput[1];
    const draft = patternInput[0];
    const isFocusedRef = reactApi.useRef(false);
    const dependencies = [value, decimals];
    reactApi.useEffect(() => {
        if (!isFocusedRef.current) {
            setDraft(formatNumericDraft(decimals, value));
        }
    }, dependencies);
    const commitText = (raw) => {
        let parsed;
        let matchValue;
        let outArg = 0;
        matchValue = [tryParse(raw.trim(), new FSharpRef(() => outArg, (v) => {
            outArg = v;
        })), outArg];
        let matchResult;
        if (matchValue[0]) {
            if ((parsed = matchValue[1], !Number.isNaN(parsed) && !isInfinity(parsed))) {
                matchResult = 0;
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
                const clamped = max(minVal, min(maxVal, matchValue[1]));
                onCommit(clamped);
                setDraft(formatNumericDraft(decimals, clamped));
                break;
            }
            case 1: {
                setDraft(formatNumericDraft(decimals, value));
                break;
            }
        }
    };
    return createElement("input", createObj(toList(delay(() => append(singleton(["id", id]), delay(() => append(singleton(["type", "text"]), delay(() => append(singleton(["inputMode", (decimals > 0) ? "decimal" : "numeric"]), delay(() => append(singleton(["className", className]), delay(() => {
        let matchValue_1;
        return append((matchValue_1 = widthPx, (matchValue_1 == null) ? (empty()) : singleton(["style", {
            width: matchValue_1,
        }])), delay(() => append(singleton(["value", draft]), delay(() => append(singleton(["onFocus", (ev) => {
            isFocusedRef.current = true;
            const el = ev.target;
            window.setTimeout(() => {
                try {
                    el.select();
                }
                catch (matchValue_2) {
                }
            }, 0);
        }]), delay(() => append(singleton(["onChange", (ev_1) => {
            setDraft(ev_1.target.value);
        }]), delay(() => append(singleton(["onBlur", (_arg) => {
            isFocusedRef.current = false;
            commitText(draft);
        }]), delay(() => singleton(["onKeyDown", (ev_2) => {
            switch (ev_2.key) {
                case "Enter": {
                    ev_2.preventDefault();
                    isFocusedRef.current = false;
                    commitText(draft);
                    ev_2.target.blur();
                    break;
                }
                case "Escape": {
                    ev_2.preventDefault();
                    isFocusedRef.current = false;
                    setDraft(formatNumericDraft(decimals, value));
                    ev_2.target.blur();
                    break;
                }
                case "ArrowUp": {
                    ev_2.preventDefault();
                    const next = max(minVal, min(maxVal, value + stepVal));
                    onCommit(next);
                    setDraft(formatNumericDraft(decimals, next));
                    break;
                }
                case "ArrowDown": {
                    ev_2.preventDefault();
                    const next_1 = max(minVal, min(maxVal, value - stepVal));
                    onCommit(next_1);
                    setDraft(formatNumericDraft(decimals, next_1));
                    break;
                }
                default:
                    undefined;
            }
        }])))))))))));
    }))))))))))));
}

/**
 * Scroll-safe custom horizontal hardware slider:
 * - Mouse: immediate click & drag adjustment.
 * - Touch / Apple Pencil: waits 8px to detect scroll vs slide intent.
 * Vertical drag passes cleanly to container scroll (never accidentally mutates parameters!);
 * Horizontal drag locks pointer capture for precision scrubbing.
 */
export function StudioSlider(studioSliderInputProps) {
    const onChange = studioSliderInputProps.onChange;
    const title = studioSliderInputProps.title;
    const accentAmber = studioSliderInputProps.accentAmber;
    const value = studioSliderInputProps.value;
    const stepVal = studioSliderInputProps.stepVal;
    const maxVal = studioSliderInputProps.maxVal;
    const minVal = studioSliderInputProps.minVal;
    const id = studioSliderInputProps.id;
    const railRef = reactApi.useRef(undefined);
    const dragModeRef = reactApi.useRef(0);
    const pointerIdRef = reactApi.useRef(-1);
    const startXRef = reactApi.useRef(0);
    const startYRef = reactApi.useRef(0);
    const patternInput = reactApi.useState(false);
    const setIsDragging = patternInput[1];
    const span = max(1E-06, maxVal - minVal);
    const pct = max(0, min(1, (value - minVal) / span)) * 100;
    const updateFromClientX = (clientX) => {
        const matchValue = railRef.current;
        if (matchValue != null) {
            const el = matchValue;
            const rect = el.getBoundingClientRect();
            if (rect.width > 1) {
                const raw = minVal + (max(0, min(1, (clientX - rect.left) / rect.width)) * span);
                onChange(max(minVal, min(maxVal, (stepVal > 0) ? ((round((raw - minVal) / stepVal) * stepVal) + minVal) : raw)));
            }
        }
    };
    return createElement("div", createObj(toList(delay(() => append(singleton(["id", id]), delay(() => append(singleton(["role", join(" ", ["slider"])]), delay(() => append(singleton(["tabIndex", 0]), delay(() => append(singleton(["aria-valuemin", minVal]), delay(() => append(singleton(["aria-valuemax", maxVal]), delay(() => append(singleton(["aria-valuenow", value]), delay(() => {
        let matchValue_1;
        return append((matchValue_1 = title, (matchValue_1 == null) ? (empty()) : singleton(["title", matchValue_1])), delay(() => append(singleton(["className", ("studio-fader-rail" + (accentAmber ? " amber" : "")) + (patternInput[0] ? " dragging" : "")]), delay(() => append(singleton(["ref", (el_1) => {
            if (el_1 == null) {
                railRef.current = undefined;
            }
            else {
                railRef.current = el_1;
            }
        }]), delay(() => append(singleton(["onKeyDown", (ev) => {
            const step = (stepVal > 0) ? stepVal : (span / 40);
            if ((ev.key === "ArrowRight") ? true : (ev.key === "ArrowUp")) {
                ev.preventDefault();
                onChange(min(maxVal, value + step));
            }
            else if ((ev.key === "ArrowLeft") ? true : (ev.key === "ArrowDown")) {
                ev.preventDefault();
                onChange(max(minVal, value - step));
            }
        }]), delay(() => append(singleton(["onPointerDown", (ev_1) => {
            const pType = ev_1.pointerType;
            const pid = ev_1.pointerId | 0;
            pointerIdRef.current = pid;
            startXRef.current = ev_1.clientX;
            startYRef.current = ev_1.clientY;
            if (pType === "mouse") {
                ev_1.preventDefault();
                dragModeRef.current = 2;
                setIsDragging(true);
                iterate((el_2) => {
                    try {
                        el_2.setPointerCapture(pid);
                    }
                    catch (matchValue_2) {
                    }
                }, toArray(railRef.current));
                updateFromClientX(ev_1.clientX);
            }
            else {
                dragModeRef.current = 1;
            }
        }]), delay(() => append(singleton(["onPointerMove", (ev_2) => {
            const mode = dragModeRef.current | 0;
            switch (mode) {
                case 2: {
                    ev_2.preventDefault();
                    updateFromClientX(ev_2.clientX);
                    break;
                }
                case 1: {
                    const dx = Math.abs(ev_2.clientX - startXRef.current);
                    const dy = Math.abs(ev_2.clientY - startYRef.current);
                    if ((dy > 8) && (dy >= dx)) {
                        dragModeRef.current = 3;
                    }
                    else if ((dx > 8) && (dx > dy)) {
                        dragModeRef.current = 2;
                        setIsDragging(true);
                        const pid_1 = pointerIdRef.current | 0;
                        iterate((el_3) => {
                            try {
                                el_3.setPointerCapture(pid_1);
                            }
                            catch (matchValue_3) {
                            }
                        }, toArray(railRef.current));
                        updateFromClientX(ev_2.clientX);
                    }
                    break;
                }
                default:
                    undefined;
            }
        }]), delay(() => append(singleton(["onPointerUp", (_arg) => {
            dragModeRef.current = 0;
            setIsDragging(false);
        }]), delay(() => append(singleton(["onPointerCancel", (_arg_1) => {
            dragModeRef.current = 0;
            setIsDragging(false);
        }]), delay(() => {
            let elems_1, elems;
            return singleton((elems_1 = [createElement("div", createObj(ofArray([["className", "studio-fader-track"], (elems = [createElement("div", {
                className: "studio-fader-fill",
                style: {
                    width: pct + "%",
                },
            }), createElement("div", {
                className: "studio-fader-thumb",
                style: {
                    left: pct + "%",
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))]));
        }))))))))))))))));
    }))))))))))))))));
}

export function paramSlider(id, label, minVal, maxVal, stepVal, value, unitStr, accentAmber, onChange) {
    let elems_1, elems;
    return createElement("div", createObj(ofArray([["className", "param-row"], (elems_1 = [createElement("div", createObj(ofArray([["className", "param-row-head"], (elems = [createElement("span", {
        children: label,
    }), createElement("span", {
        className: "param-val",
        children: formatParamValue(value, unitStr),
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement(StudioSlider, {
        id: id,
        minVal: minVal,
        maxVal: maxVal,
        stepVal: stepVal,
        value: value,
        accentAmber: accentAmber,
        title: label,
        onChange: onChange,
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])])));
}

/**
 * Compact live SVG miniature lattice thumbnail shown on ultrawide / 4K track cards.
 */
export function miniLatticePreview(grid, color) {
    let elements;
    const w = (grid.Width * 4) | 0;
    const h = (grid.Height * 3) | 0;
    return createElement("svg", createObj(ofArray([["className", "track-mini-lattice"], ["viewBox", (((((0 + " ") + 0) + " ") + w) + " ") + h], (elements = toList(delay(() => append(singleton(createElement("rect", {
        x: 0,
        y: 0,
        width: w,
        height: h,
        fill: "#0c0e11",
        rx: 2,
    })), delay(() => collect((y) => collect((x) => {
        const matchValue = getCell(grid, x, y);
        switch (matchValue.tag) {
            case 2:
                return singleton(createElement("rect", {
                    x: x * 4,
                    y: y * 3,
                    width: 4 - 1,
                    height: 3 - 1,
                    fill: "#6f7a8b",
                }));
            case 1:
                return singleton(createElement("rect", {
                    x: x * 4,
                    y: y * 3,
                    width: 4 - 1,
                    height: 3 - 1,
                    fill: color,
                    fillOpacity: 0.4 + ((matchValue.fields[0] / 9) * 0.6),
                }));
            default: {
                return empty();
            }
        }
    }, rangeDouble(0, 1, grid.Width - 1)), rangeDouble(0, 1, grid.Height - 1)))))), ["children", reactApi.Children.toArray(Array.from(elements))])])));
}

export function miniScope(samples, masterLevel) {
    let elems_2, elements, elems_1;
    let pts;
    if (samples.length === 0) {
        const arg = 28 / 2;
        const arg_2 = 28 / 2;
        pts = toText(printf("0,%.1f %.1f,%.1f"))(arg)(88)(arg_2);
    }
    else {
        pts = join(" ", mapIndexed((i, s) => {
            const x = (i / max(1, samples.length - 1)) * 88;
            const y = (28 / 2) - (max(-1, min(1, s * 2.2)) * (28 * 0.44));
            return toText(printf("%.1f,%.1f"))(x)(y);
        }, samples));
    }
    return createElement("div", createObj(ofArray([["className", "mini-scope-box"], (elems_2 = [createElement("svg", createObj(ofArray([["width", ~~88], ["height", ~~28], ["viewBox", (((((0 + " ") + 0) + " ") + ~~88) + " ") + ~~28], (elements = ofArray([createElement("line", {
        x1: 0,
        y1: ~~(28 / 2),
        x2: ~~88,
        y2: ~~(28 / 2),
        stroke: "rgba(255,255,255,0.08)",
        strokeWidth: 1,
    }), createElement("polyline", {
        fill: "none",
        stroke: (masterLevel > 0.88) ? "#d9534f" : "#e89b3c",
        strokeWidth: 1.5,
        points: pts,
    })]), ["children", reactApi.Children.toArray(Array.from(elements))])]))), createElement("div", createObj(ofArray([["style", {
        width: 6,
        height: 24,
        backgroundColor: "#16181c",
        borderRadius: 2,
        display: "flex",
        alignItems: "flex-end",
        overflow: "hidden",
    }], (elems_1 = [createElement("div", {
        style: {
            width: 100 + "%",
            height: min(100, masterLevel * 100) + "%",
            backgroundImage: "linear-gradient(0deg, #5bb98c 0%, #e89b3c 72%, #d9534f 100%)",
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])])));
}

