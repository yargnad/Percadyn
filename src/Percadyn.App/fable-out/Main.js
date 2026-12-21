import { ProgramModule_mkProgram, ProgramModule_withSubscription, ProgramModule_run } from "./fable_modules/Fable.Elmish.4.2.0/program.fs.js";
import { Program_withReactSynchronous } from "./fable_modules/Fable.Elmish.React.4.0.0/react.fs.js";
import { update, init, subscribe } from "./State.js";
import { render } from "./View/AppView.js";
import "../styles/percadyn.css";


ProgramModule_run(Program_withReactSynchronous("percadyn-root", ProgramModule_withSubscription(subscribe, ProgramModule_mkProgram(init, update, render))));

