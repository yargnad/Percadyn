namespace Percadyn.Domain

/// Pure functional implementation of Bjorklund's algorithm for Euclidean rhythms E(k, n),
/// bridging "Euclid's Loom" with Percadyn's Permutation Cellular Automata grids.
module Euclidean =

    let private rotateList (rotation: int) (xs: 'a list) : 'a list =
        match xs with
        | [] -> []
        | _ ->
            let len = xs.Length
            let shift = ((rotation % len) + len) % len
            if shift = 0 then xs
            else
                let left, right = List.splitAt (len - shift) xs
                right @ left

    /// Generates a boolean pattern of length `steps` with `pulses` distributed as evenly as possible.
    let generate (pulses: int) (steps: int) (rotation: int) : bool list =
        let n = max 1 steps
        let k = max 0 (min n pulses)
        if k = 0 then List.replicate n false
        elif k = n then List.replicate n true
        else
            let rec bjorklund (groups: bool list list) (remainders: bool list list) =
                match remainders with
                | [] -> List.concat groups
                | [ single ] -> List.concat (groups @ [ single ])
                | _ ->
                    let count = min groups.Length remainders.Length
                    let paired =
                        List.init count (fun i -> groups.[i] @ remainders.[i])
                    let leftOver =
                        if groups.Length > count then groups.[count..]
                        else remainders.[count..]
                    bjorklund paired leftOver

            let initialGroups = List.init k (fun _ -> [ true ])
            let initialRemainders = List.init (n - k) (fun _ -> [ false ])
            bjorklund initialGroups initialRemainders
            |> rotateList rotation

    /// Renders a Euclidean rhythm as compact display glyphs (e.g., "● · · ● · · ● ·").
    let formatPattern (pattern: bool list) : string =
        pattern
        |> List.map (fun b -> if b then "●" else "·")
        |> String.concat " "
