namespace Percadyn.App

open Elmish
open Elmish.React
open Fable.Core.JsInterop

module Main =

    importSideEffects "./styles/percadyn.css"

    Program.mkProgram State.init State.update View.AppView.render
    |> Program.withSubscription State.subscribe
    |> Program.withReactSynchronous "percadyn-root"
    |> Program.run
