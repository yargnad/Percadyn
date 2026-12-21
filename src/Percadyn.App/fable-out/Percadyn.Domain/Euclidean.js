import { map, getSlice, item, initialize, singleton, head, concat, tail, replicate, append, splitAt, length, empty, isEmpty } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { min, max } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { join } from "../fable_modules/fable-library-js.4.24.0/String.js";

function rotateList(rotation, xs) {
    if (isEmpty(xs)) {
        return empty();
    }
    else {
        const len = length(xs) | 0;
        const shift = (((rotation % len) + len) % len) | 0;
        if (shift === 0) {
            return xs;
        }
        else {
            const patternInput = splitAt(len - shift, xs);
            return append(patternInput[1], patternInput[0]);
        }
    }
}

/**
 * Generates a boolean pattern of length `steps` with `pulses` distributed as evenly as possible.
 */
export function generate(pulses, steps, rotation) {
    const n = max(1, steps) | 0;
    const k = max(0, min(n, pulses)) | 0;
    if (k === 0) {
        return replicate(n, false);
    }
    else if (k === n) {
        return replicate(n, true);
    }
    else {
        const bjorklund = (groups_mut, remainders_mut) => {
            bjorklund:
            while (true) {
                const groups = groups_mut, remainders = remainders_mut;
                if (!isEmpty(remainders)) {
                    if (isEmpty(tail(remainders))) {
                        return concat(append(groups, singleton(head(remainders))));
                    }
                    else {
                        const count = min(length(groups), length(remainders)) | 0;
                        groups_mut = initialize(count, (i) => append(item(i, groups), item(i, remainders)));
                        remainders_mut = ((length(groups) > count) ? getSlice(count, undefined, groups) : getSlice(count, undefined, remainders));
                        continue bjorklund;
                    }
                }
                else {
                    return concat(groups);
                }
                break;
            }
        };
        return rotateList(rotation, bjorklund(initialize(k, (_arg) => singleton(true)), initialize(n - k, (_arg_1) => singleton(false))));
    }
}

/**
 * Renders a Euclidean rhythm as compact display glyphs (e.g., "● · · ● · · ● ·").
 */
export function formatPattern(pattern) {
    return join(" ", map((b) => {
        if (b) {
            return "●";
        }
        else {
            return "·";
        }
    }, pattern));
}

