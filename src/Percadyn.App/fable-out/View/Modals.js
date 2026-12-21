import { length, isEmpty, ofArray, filter } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { backendFromString, backendToString, formatToString } from "../Percadyn.Domain/ProjectCodec.js";
import { join, printf, toText, isNullOrEmpty } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { createElement } from "react";
import { int32ToString, createObj } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { Msg } from "../State.js";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { collect, empty, map, singleton, append, delay, toList } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { formatBadge } from "./Components.js";
import { tryParse } from "../fable_modules/fable-library-js.4.24.0/Int32.js";
import { toString, FSharpRef } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { defaultOf } from "../fable_modules/fable-library-js.4.24.0/Util.js";

function pluginBrowserModal(model, targetTrackId, forInstrument, formatFilter, searchQuery, dispatch) {
    let elems_8, elems_7, elems_1, elems, matchValue, h, elems_6;
    const q = searchQuery.trim().toLowerCase();
    const filtered = filter((p) => {
        if ((forInstrument ? p.IsInstrument : !p.IsInstrument) && ((formatFilter === "ALL") ? true : (formatToString(p.Format) === formatFilter))) {
            if ((isNullOrEmpty(q) ? true : (p.Name.toLowerCase().indexOf(q) >= 0)) ? true : (p.Vendor.toLowerCase().indexOf(q) >= 0)) {
                return true;
            }
            else {
                return p.Category.toLowerCase().indexOf(q) >= 0;
            }
        }
        else {
            return false;
        }
    }, model.PluginCatalog);
    const targetOpt = (targetTrackId === "__master__") ? undefined : targetTrackId;
    return createElement("div", createObj(ofArray([["className", "modal-backdrop"], ["onClick", (_arg) => {
        dispatch(new Msg(86, []));
    }], (elems_8 = [createElement("div", createObj(ofArray([["id", "modal-plugin-browser"], ["className", "modal-card"], ["onClick", (ev) => {
        ev.stopPropagation();
    }], (elems_7 = [createElement("div", createObj(ofArray([["className", "modal-header"], (elems_1 = [createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 10 + "px ",
    }], (elems = [createElement("h2", {
        className: "modal-title",
        children: forInstrument ? "Instrument Plugin Browser" : "FX & Plugin Rack Browser",
    }), createElement("span", {
        className: (model.NativeHost != null) ? "format-tag vst3" : "format-tag",
        children: (matchValue = model.NativeHost, (matchValue == null) ? "WEB AUDIO + WAM2 MODE" : ((h = matchValue, toText(printf("NATIVE HOST · %s"))(h.Platform)))),
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("button", {
        className: "hw-btn sm",
        onClick: (_arg_1) => {
            dispatch(new Msg(86, []));
        },
        children: "× Close",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "modal-body"], (elems_6 = toList(delay(() => {
        let elems_2;
        return append(singleton(createElement("div", createObj(ofArray([["style", {
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 6 + "px ",
        }], (elems_2 = toList(delay(() => append(singleton(createElement("input", {
            id: "plugin-search-input",
            className: "field-input",
            style: {
                width: 220,
            },
            placeholder: "Search plugins, vendors...",
            value: searchQuery,
            onChange: (ev_1) => {
                dispatch(new Msg(79, [formatFilter, ev_1.target.value]));
            },
        })), delay(() => append(map((fmt) => createElement("button", {
            key: fmt,
            className: (formatFilter === fmt) ? "hw-btn sm active-amber" : "hw-btn sm",
            onClick: (_arg_2) => {
                dispatch(new Msg(79, [fmt, searchQuery]));
            },
            children: fmt,
        }), ["ALL", "BuiltIn", "VST3", "AU", "CLAP", "LV2", "LADSPA", "WAM2", "MIDI"]), delay(() => singleton(createElement("button", {
            id: "btn-rescan-native-plugins",
            className: "hw-btn sm active-sage",
            style: {
                marginLeft: "auto",
            },
            onClick: (_arg_3) => {
                dispatch(new Msg(61, []));
            },
            children: model.IsScanningPlugins ? "Scanning..." : "↻ Rescan Host",
        })))))))), ["children", reactApi.Children.toArray(Array.from(elems_2))])])))), delay(() => append((model.NativeHost == null) ? singleton(createElement("div", {
            style: {
                padding: ((8 + "px ") + 12) + "px",
                borderRadius: 6,
                backgroundColor: "rgba(107, 163, 199, 0.1)",
                border: (((1 + "px ") + "solid") + " ") + "rgba(107, 163, 199, 0.25)",
                fontSize: 11.5 + "px",
                color: "var(--text-secondary)",
            },
            children: toText(printf("Native percadyn-host not detected at %s. Built-in DSP synths, FX, MIDI, and WAM2 plugins are active. Start percadyn-host to scan local VST3, AU, CLAP, LV2, and LADSPA binaries."))(model.Project.Audio.NativeHostUrl),
        })) : empty(), delay(() => {
            let elems_5;
            return singleton(createElement("div", createObj(ofArray([["className", "plugin-grid"], (elems_5 = toList(delay(() => (isEmpty(filtered) ? singleton(createElement("div", {
                style: {
                    color: "var(--text-muted)",
                    padding: 18,
                },
                children: "No plugins match the current format filter. Try switching to ALL or scanning with percadyn-host.",
            })) : map((p_1) => {
                let elems_4, elems_3, arg_4;
                return createElement("div", createObj(ofArray([["key", p_1.PluginId + formatToString(p_1.Format)], ["className", "plugin-item"], ["onClick", (_arg_4) => {
                    dispatch(new Msg(51, [targetOpt, forInstrument, p_1]));
                }], (elems_4 = [createElement("div", createObj(ofArray([["style", {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6 + "px ",
                }], (elems_3 = [createElement("span", {
                    style: {
                        fontWeight: 700,
                        fontSize: 12.5 + "px",
                    },
                    children: p_1.Name,
                }), formatBadge(p_1.Format)], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("span", {
                    style: {
                        fontSize: 11 + "px",
                        color: "var(--text-secondary)",
                    },
                    children: toText(printf("%s · %s"))(p_1.Vendor)(p_1.Category),
                }), createElement("span", {
                    style: {
                        fontFamily: "var(--font-mono)",
                        fontSize: 9.5 + "px",
                        color: "var(--text-muted)",
                    },
                    children: (arg_4 = (length(p_1.Parameters) | 0), toText(printf("%d params · %s"))(arg_4)(p_1.PluginId)),
                })], ["children", reactApi.Children.toArray(Array.from(elems_4))])])));
            }, filtered)))), ["children", reactApi.Children.toArray(Array.from(elems_5))])]))));
        }))));
    })), ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])])));
}

function settingsModal(model, activeTab, dispatch) {
    let elems_28, elems_27, elems_1, elems, elems_24, elems_26, matchValue_5, h, elems_25;
    const tabBtn = (id, label) => createElement("button", {
        id: "settings-tab-" + id,
        className: (activeTab === id) ? "hw-btn sm active-amber" : "hw-btn sm",
        onClick: (_arg) => {
            dispatch(new Msg(80, [id]));
        },
        children: label,
    });
    return createElement("div", createObj(ofArray([["className", "modal-backdrop"], ["onClick", (_arg_1) => {
        dispatch(new Msg(86, []));
    }], (elems_28 = [createElement("div", createObj(ofArray([["id", "modal-daw-settings"], ["className", "modal-card"], ["onClick", (ev) => {
        ev.stopPropagation();
    }], (elems_27 = [createElement("div", createObj(ofArray([["className", "modal-header"], (elems_1 = [createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 8 + "px ",
    }], (elems = [createElement("h2", {
        className: "modal-title",
        children: "DAW & Audio Engine Settings",
    }), tabBtn("audio", "Audio & I/O"), tabBtn("project", "Project & Clock"), tabBtn("plugins", "Plugin Paths (VST3/AU/CLAP/LV2)")], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("button", {
        className: "hw-btn sm",
        onClick: (_arg_2) => {
            dispatch(new Msg(86, []));
        },
        children: "× Close",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "modal-body"], (elems_24 = toList(delay(() => {
        let elems_6, elems_2, elems_3, elems_4, elems_5, elems_8, elems_23, elems_10, elems_9, elems_11, elems_13, elems_12, elems_15, elems_14, elems_17, elems_16, elems_18, elems_20, elems_19, elems_22, elems_21;
        switch (activeTab) {
            case "project":
                return singleton(createElement("div", createObj(ofArray([["className", "settings-grid"], (elems_6 = [createElement("div", createObj(ofArray([["className", "field-group"], (elems_2 = [createElement("label", {
                    className: "field-label",
                    children: "Project Title",
                }), createElement("input", {
                    className: "field-input",
                    value: model.Project.Meta.Title,
                    onChange: (ev_1) => {
                        dispatch(new Msg(67, [ev_1.target.value]));
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_3 = [createElement("label", {
                    className: "field-label",
                    children: "Concert A4 Tuning (Hz)",
                }), createElement("input", {
                    type: "number",
                    min: 415,
                    max: 466,
                    step: 0.5,
                    className: "field-input",
                    value: model.Project.Audio.TuningHz,
                    onChange: (ev_2) => {
                        const value_65 = ev_2.target.valueAsNumber;
                        if (!(value_65 == null) && !Number.isNaN(value_65)) {
                            dispatch(new Msg(74, [value_65]));
                        }
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_4 = [createElement("label", {
                    className: "field-label",
                    children: "Global Tempo (BPM)",
                }), createElement("input", {
                    type: "number",
                    min: 20,
                    max: 300,
                    className: "field-input",
                    value: model.Project.Transport.Bpm,
                    onChange: (ev_3) => {
                        const value_83 = ev_3.target.valueAsNumber;
                        if (!(value_83 == null) && !Number.isNaN(value_83)) {
                            dispatch(new Msg(6, [value_83]));
                        }
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_5 = [createElement("label", {
                    className: "field-label",
                    children: "Groove Swing (0.0 – 0.75)",
                }), createElement("input", {
                    type: "number",
                    min: 0,
                    max: 0.75,
                    step: 0.02,
                    className: "field-input",
                    value: model.Project.Transport.Swing,
                    onChange: (ev_4) => {
                        const value_103 = ev_4.target.valueAsNumber;
                        if (!(value_103 == null) && !Number.isNaN(value_103)) {
                            dispatch(new Msg(7, [value_103]));
                        }
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))));
            case "plugins": {
                const pathBox = (fmt, title, paths) => {
                    let elems_7;
                    return createElement("div", createObj(ofArray([["className", "field-group"], (elems_7 = [createElement("label", {
                        className: "field-label",
                        children: title,
                    }), createElement("textarea", {
                        className: "field-textarea",
                        rows: 3,
                        value: join("\n", paths),
                        onChange: (ev_5) => {
                            dispatch(new Msg(77, [fmt, ev_5.target.value]));
                        },
                    })], ["children", reactApi.Children.toArray(Array.from(elems_7))])])));
                };
                return singleton(createElement("div", createObj(ofArray([["className", "settings-grid"], (elems_8 = [pathBox("VST3", "VST3 Directories (.vst3)", model.Project.Audio.PluginPaths.Vst3), pathBox("AU", "macOS Audio Units (.component)", model.Project.Audio.PluginPaths.Au), pathBox("CLAP", "CLAP Open Standard (.clap)", model.Project.Audio.PluginPaths.Clap), pathBox("LV2", "LV2 Open Standard (.lv2)", model.Project.Audio.PluginPaths.Lv2), pathBox("LADSPA", "LADSPA Directories (.so/.dylib)", model.Project.Audio.PluginPaths.Ladspa), pathBox("WAM2", "WAM2 Web Audio Module URLs", model.Project.Audio.PluginPaths.Wam2)], ["children", reactApi.Children.toArray(Array.from(elems_8))])]))));
            }
            default:
                return singleton(createElement("div", createObj(ofArray([["className", "settings-grid"], (elems_23 = [createElement("div", createObj(ofArray([["className", "field-group"], (elems_10 = [createElement("label", {
                    className: "field-label",
                    children: "Audio Backend Mode",
                }), createElement("select", createObj(ofArray([["className", "field-input"], ["value", backendToString(model.Project.Audio.Backend)], ["onChange", (ev_6) => {
                    dispatch(new Msg(68, [backendFromString(ev_6.target.value)]));
                }], (elems_9 = [createElement("option", {
                    value: "hybrid",
                    children: "Hybrid (Native Host + Web Audio Fallback)",
                }), createElement("option", {
                    value: "web-audio",
                    children: "Web Audio DSP + WAM2 Only",
                }), createElement("option", {
                    value: "native-host",
                    children: "Native Host Daemon Only",
                })], ["children", reactApi.Children.toArray(Array.from(elems_9))])])))], ["children", reactApi.Children.toArray(Array.from(elems_10))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_11 = [createElement("label", {
                    className: "field-label",
                    children: "Native percadyn-host Bridge URL",
                }), createElement("input", {
                    className: "field-input",
                    value: model.Project.Audio.NativeHostUrl,
                    onChange: (ev_7) => {
                        dispatch(new Msg(69, [ev_7.target.value]));
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_11))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_13 = [createElement("label", {
                    className: "field-label",
                    children: "Sample Rate",
                }), createElement("select", createObj(ofArray([["className", "field-input"], ["value", int32ToString(model.Project.Audio.SampleRate)], ["onChange", (ev_8) => {
                    let matchValue;
                    let outArg = 0;
                    matchValue = [tryParse(ev_8.target.value, 511, false, 32, new FSharpRef(() => outArg, (v_3) => {
                        outArg = (v_3 | 0);
                    })), outArg];
                    if (matchValue[0]) {
                        dispatch(new Msg(70, [matchValue[1]]));
                    }
                }], (elems_12 = toList(delay(() => map((sr) => createElement("option", {
                    value: int32ToString(sr),
                    children: toText(printf("%d Hz"))(sr),
                }), [44100, 48000, 88200, 96000]))), ["children", reactApi.Children.toArray(Array.from(elems_12))])])))], ["children", reactApi.Children.toArray(Array.from(elems_13))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_15 = [createElement("label", {
                    className: "field-label",
                    children: "Buffer Size (Samples)",
                }), createElement("select", createObj(ofArray([["className", "field-input"], ["value", int32ToString(model.Project.Audio.BufferSize)], ["onChange", (ev_9) => {
                    let matchValue_1;
                    let outArg_1 = 0;
                    matchValue_1 = [tryParse(ev_9.target.value, 511, false, 32, new FSharpRef(() => outArg_1, (v_5) => {
                        outArg_1 = (v_5 | 0);
                    })), outArg_1];
                    if (matchValue_1[0]) {
                        dispatch(new Msg(71, [matchValue_1[1]]));
                    }
                }], (elems_14 = toList(delay(() => map((bs) => {
                    let arg_2;
                    return createElement("option", {
                        value: int32ToString(bs),
                        children: (arg_2 = ((bs / model.Project.Audio.SampleRate) * 1000), toText(printf("%d samples (%.1f ms)"))(bs)(arg_2)),
                    });
                }, [64, 128, 256, 512, 1024]))), ["children", reactApi.Children.toArray(Array.from(elems_14))])])))], ["children", reactApi.Children.toArray(Array.from(elems_15))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_17 = [createElement("label", {
                    className: "field-label",
                    children: "Recording Bit Depth",
                }), createElement("select", createObj(ofArray([["className", "field-input"], ["value", int32ToString(model.Project.Audio.BitDepth)], ["onChange", (ev_10) => {
                    let matchValue_2;
                    let outArg_2 = 0;
                    matchValue_2 = [tryParse(ev_10.target.value, 511, false, 32, new FSharpRef(() => outArg_2, (v_7) => {
                        outArg_2 = (v_7 | 0);
                    })), outArg_2];
                    if (matchValue_2[0]) {
                        dispatch(new Msg(72, [matchValue_2[1]]));
                    }
                }], (elems_16 = [createElement("option", {
                    value: "16",
                    children: "16-bit PCM WAV",
                }), createElement("option", {
                    value: "24",
                    children: "24-bit PCM WAV",
                }), createElement("option", {
                    value: "32",
                    children: "32-bit Float",
                })], ["children", reactApi.Children.toArray(Array.from(elems_16))])])))], ["children", reactApi.Children.toArray(Array.from(elems_17))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_18 = [createElement("label", {
                    className: "field-label",
                    children: "Lookahead Scheduler Window (ms)",
                }), createElement("input", {
                    type: "number",
                    min: 20,
                    max: 400,
                    step: 10,
                    className: "field-input",
                    value: model.Project.Audio.LookaheadMs,
                    onChange: (ev_11) => {
                        const value_239 = ev_11.target.valueAsNumber;
                        if (!(value_239 == null) && !Number.isNaN(value_239)) {
                            dispatch(new Msg(73, [value_239]));
                        }
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_18))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_20 = [createElement("label", {
                    className: "field-label",
                    children: "Audio Capture Input Device",
                }), createElement("select", createObj(ofArray([["className", "field-input"], ["value", model.Project.Audio.InputDeviceId], ["onChange", (ev_12) => {
                    dispatch(new Msg(75, [ev_12.target.value]));
                }], (elems_19 = toList(delay(() => collect((matchValue_3) => singleton(createElement("option", {
                    value: matchValue_3[0],
                    children: matchValue_3[1],
                })), model.AudioInputs))), ["children", reactApi.Children.toArray(Array.from(elems_19))])])))], ["children", reactApi.Children.toArray(Array.from(elems_20))])]))), createElement("div", createObj(ofArray([["className", "field-group"], (elems_22 = [createElement("label", {
                    className: "field-label",
                    children: "Audio Playback Output Device",
                }), createElement("select", createObj(ofArray([["className", "field-input"], ["value", model.Project.Audio.OutputDeviceId], ["onChange", (ev_13) => {
                    dispatch(new Msg(76, [ev_13.target.value]));
                }], (elems_21 = toList(delay(() => collect((matchValue_4) => singleton(createElement("option", {
                    value: matchValue_4[0],
                    children: matchValue_4[1],
                })), model.AudioOutputs))), ["children", reactApi.Children.toArray(Array.from(elems_21))])])))], ["children", reactApi.Children.toArray(Array.from(elems_22))])])))], ["children", reactApi.Children.toArray(Array.from(elems_23))])]))));
        }
    })), ["children", reactApi.Children.toArray(Array.from(elems_24))])]))), createElement("div", createObj(ofArray([["className", "modal-footer"], (elems_26 = [createElement("span", {
        style: {
            fontFamily: "var(--font-mono)",
            fontSize: 11 + "px",
            color: "var(--text-secondary)",
        },
        children: (matchValue_5 = model.NativeHost, (matchValue_5 == null) ? "Native host offline · Web Audio DSP active" : ((h = matchValue_5, toText(printf("Connected to percadyn-host v%s (%s · %d scanned plugins)"))(h.Version)(h.Platform)(h.ScannedCount)))),
    }), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 8 + "px ",
    }], (elems_25 = [createElement("button", {
        className: "hw-btn sm active-sage",
        onClick: (_arg_3) => {
            dispatch(new Msg(61, []));
        },
        children: "Reconnect & Scan Native Host",
    }), createElement("button", {
        className: "hw-btn sm active-amber",
        onClick: (_arg_4) => {
            dispatch(new Msg(86, []));
        },
        children: "Done",
    })], ["children", reactApi.Children.toArray(Array.from(elems_25))])])))], ["children", reactApi.Children.toArray(Array.from(elems_26))])])))], ["children", reactApi.Children.toArray(Array.from(elems_27))])])))], ["children", reactApi.Children.toArray(Array.from(elems_28))])])));
}

function projectJsonModal(draftJson, errOpt, dispatch) {
    let elems_7, elems_6, elems_1, elems, elems_2, elems_5, elems_3, elems_4;
    return createElement("div", createObj(ofArray([["className", "modal-backdrop"], ["onClick", (_arg) => {
        dispatch(new Msg(86, []));
    }], (elems_7 = [createElement("div", createObj(ofArray([["id", "modal-project-json"], ["className", "modal-card"], ["onClick", (ev) => {
        ev.stopPropagation();
    }], (elems_6 = [createElement("div", createObj(ofArray([["className", "modal-header"], (elems_1 = [createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 10 + "px ",
    }], (elems = [createElement("h2", {
        className: "modal-title",
        children: "Human-Readable Project File (.percadyn.json)",
    }), createElement("span", {
        className: "format-tag vst3",
        children: "VS CODE JSON SCHEMA 2020-12",
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("button", {
        className: "hw-btn sm",
        onClick: (_arg_1) => {
            dispatch(new Msg(86, []));
        },
        children: "× Close",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "modal-body"], (elems_2 = toList(delay(() => {
        let value_34;
        return append(singleton(createElement("span", createObj(ofArray([["style", {
            fontSize: 12 + "px",
            color: "var(--text-secondary)",
        }], (value_34 = "Every track, ASCII PCA lattice (\'.\' silent, \'1\'-\'9\' velocity, \'W\' wall), Margolus rule, FX rack, VST3/AU/CLAP/LV2 plugin slot, and audio setting is serialized to clean JSON validated by schemas/percadyn.project.schema.json.", ["children", value_34])])))), delay(() => {
            let matchValue;
            return append((matchValue = errOpt, (matchValue == null) ? singleton(defaultOf()) : singleton(createElement("div", {
                className: "error-banner",
                children: matchValue,
            }))), delay(() => singleton(createElement("textarea", {
                id: "project-json-textarea",
                className: "json-editor",
                spellCheck: false,
                value: draftJson,
                onChange: (ev_1) => {
                    dispatch(new Msg(82, [ev_1.target.value]));
                },
            }))));
        }));
    })), ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "modal-footer"], (elems_5 = [createElement("label", createObj(ofArray([["className", "hw-btn sm"], (elems_3 = ["⬆ Import .percadyn.json", createElement("input", {
        type: "file",
        accept: ".json,.percadyn.json",
        style: {
            display: "none",
        },
        onChange: (ev_2) => {
            const input = ev_2.target;
            if (!(input.files == null) && (input.files.length > 0)) {
                const file = input.files[0];
                const reader = new FileReader();
                reader.onload = ((_arg_2) => {
                    dispatch(new Msg(85, [toString(reader.result)]));
                });
                reader.readAsText(file);
            }
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 8 + "px ",
    }], (elems_4 = [createElement("button", {
        id: "btn-download-json",
        className: "hw-btn sm",
        onClick: (_arg_3) => {
            dispatch(new Msg(84, []));
        },
        children: "⬇ Download .percadyn.json",
    }), createElement("button", {
        id: "btn-apply-json",
        className: "hw-btn sm active-amber",
        onClick: (_arg_4) => {
            dispatch(new Msg(83, []));
        },
        children: "Validate & Apply Changes",
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))], ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])])));
}

export function render(model, dispatch) {
    const matchValue = model.Modal;
    switch (matchValue.tag) {
        case 1:
            return pluginBrowserModal(model, matchValue.fields[0], matchValue.fields[1], matchValue.fields[2], matchValue.fields[3], dispatch);
        case 2:
            return settingsModal(model, matchValue.fields[0], dispatch);
        case 3:
            return projectJsonModal(matchValue.fields[0], matchValue.fields[1], dispatch);
        default:
            return defaultOf();
    }
}

