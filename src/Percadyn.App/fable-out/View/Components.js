import { createElement } from "react";
import { formatToString } from "../Percadyn.Domain/ProjectCodec.js";
import { join, isNullOrEmpty, printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { createObj } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { mapIndexed } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { min, max } from "../fable_modules/fable-library-js.4.24.0/Double.js";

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

export function paramSlider(id, label, minVal, maxVal, stepVal, value, unitStr, accentAmber, onChange) {
    let elems_1, elems;
    return createElement("div", createObj(ofArray([["className", "param-row"], (elems_1 = [createElement("div", createObj(ofArray([["className", "param-row-head"], (elems = [createElement("span", {
        children: label,
    }), createElement("span", {
        className: "param-val",
        children: formatParamValue(value, unitStr),
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("input", {
        id: id,
        type: "range",
        className: accentAmber ? "studio-slider amber" : "studio-slider",
        min: minVal,
        max: maxVal,
        step: stepVal,
        value: value,
        onChange: (ev) => {
            const value_25 = ev.target.valueAsNumber;
            if (!(value_25 == null) && !Number.isNaN(value_25)) {
                onChange(value_25);
            }
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])])));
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
    return createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
        padding: ((3 + "px ") + 7) + "px",
        backgroundColor: "#0b0d10",
        borderRadius: 5,
        border: (((1 + "px ") + "solid") + " ") + "rgba(255,255,255,0.08)",
    }], (elems_2 = [createElement("svg", createObj(ofArray([["width", ~~88], ["height", ~~28], ["viewBox", (((((0 + " ") + 0) + " ") + ~~88) + " ") + ~~28], (elements = ofArray([createElement("line", {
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

