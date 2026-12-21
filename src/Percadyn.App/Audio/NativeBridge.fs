namespace Percadyn.App.Audio

open Fable.Core
open Fable.Core.JsInterop
open Percadyn.Domain

/// Client bridge to the cross-platform C++20 percadyn-host native plugin, ignore-list, and UDP OSC 1.0 daemon.
module NativeBridge =

    type HostStatus = {
        Connected: bool
        Version: string
        Platform: string
        SupportedFormats: string list
        AudioBackend: string
        ScannedCount: int
        IgnoredCount: int
        LocalUri: string
        HasLocalDomain: bool
        OscListening: bool
        OscListenPort: int
    }

    [<Emit("fetch($0, $1)")>]
    let private jsFetch (url: string) (opts: obj) : JS.Promise<obj> = jsNative

    let private parsePlugin (p: obj) : DiscoveredPlugin =
        let paramsArr : obj array = if isNull p?parameters then [||] else p?parameters
        let parsedParams =
            paramsArr
            |> Array.map (fun pr ->
                {
                    Id = string pr?id
                    Name = string pr?name
                    Min = unbox<float> pr?min
                    Max = unbox<float> pr?max
                    DefaultValue = unbox<float> pr?defaultValue
                    Unit = if isNull pr?unit then "" else string pr?unit
                })
            |> Array.toList
        {
            PluginId = string p?pluginId
            Name = string p?name
            Vendor = if isNull p?vendor then "Native Plugin" else string p?vendor
            Format = string p?format |> ProjectCodec.formatFromString
            IsInstrument = unbox<bool> p?isInstrument
            Category = if isNull p?category then "Effect" else string p?category
            BinaryPath = if isNull p?binaryPath then None else Some (string p?binaryPath)
            Parameters = parsedParams
        }

    let private apiEndpoint (baseUrl: string) (route: string) : string =
        let trimmed = baseUrl.TrimEnd('/')
        if trimmed = "http://127.0.0.1:47820"
           || trimmed = "http://localhost:47820"
           || trimmed = "http://percadyn.local:47820" then
            "/native-api" + route
        else
            trimmed + "/api" + route

    let checkHealth (baseUrl: string) : JS.Promise<HostStatus option> =
        let url = apiEndpoint baseUrl "/health"
        let opts = createObj [ "method" ==> "GET" ]
        let p = jsFetch url opts
        let p2 : JS.Promise<HostStatus option> =
            p?``then``(fun (resp: obj) ->
                if unbox<bool> resp?ok then
                    let jp : JS.Promise<obj> = resp?json()
                    jp?``then``(fun (data: obj) ->
                        let fmts : string array = if isNull data?supportedFormats then [||] else data?supportedFormats
                        Some {
                            Connected = true
                            Version = string data?version
                            Platform = string data?platform
                            SupportedFormats = fmts |> Array.toList
                            AudioBackend = string data?audioBackend
                            ScannedCount = if isNull data?scannedCount then 0 else unbox<int> data?scannedCount
                            IgnoredCount = if isNull data?ignoredCount then 0 else unbox<int> data?ignoredCount
                            LocalUri = if isNull data?localUri then "http://127.0.0.1:47820" else string data?localUri
                            HasLocalDomain = if isNull data?hasLocalDomain then false else unbox<bool> data?hasLocalDomain
                            OscListening = if isNull data?oscListening then false else unbox<bool> data?oscListening
                            OscListenPort = if isNull data?oscListenPort then 8000 else unbox<int> data?oscListenPort
                        })
                else
                    JS.Constructors.Promise.resolve None)
        p2?``catch``(fun _ -> None)

    let scanPlugins (baseUrl: string) (paths: PluginPaths) (safeScan: bool) (ignored: string list) : JS.Promise<DiscoveredPlugin list> =
        let url = apiEndpoint baseUrl "/plugins/scan"
        let body =
            JS.JSON.stringify (
                createObj [
                    "vst3" ==> List.toArray paths.Vst3
                    "au" ==> List.toArray paths.Au
                    "clap" ==> List.toArray paths.Clap
                    "lv2" ==> List.toArray paths.Lv2
                    "ladspa" ==> List.toArray paths.Ladspa
                    "safeScan" ==> safeScan
                    "ignored" ==> List.toArray ignored
                ]
            )
        let opts =
            createObj [
                "method" ==> "POST"
                "headers" ==> createObj [ "Content-Type" ==> "application/json" ]
                "body" ==> body
            ]
        let p = jsFetch url opts
        let p2 : JS.Promise<DiscoveredPlugin list> =
            p?``then``(fun (resp: obj) ->
                if unbox<bool> resp?ok then
                    let jp : JS.Promise<obj> = resp?json()
                    jp?``then``(fun (data: obj) ->
                        let arr : obj array = if isNull data?plugins then [||] else data?plugins
                        arr |> Array.map parsePlugin |> Array.toList)
                else
                    JS.Constructors.Promise.resolve [])
        p2?``catch``(fun _ -> [])

    let fetchIgnoredPlugins (baseUrl: string) : JS.Promise<string list> =
        let url = apiEndpoint baseUrl "/plugins/ignore"
        let opts = createObj [ "method" ==> "GET" ]
        let p = jsFetch url opts
        let p2 : JS.Promise<string list> =
            p?``then``(fun (resp: obj) ->
                if unbox<bool> resp?ok then
                    let jp : JS.Promise<obj> = resp?json()
                    jp?``then``(fun (data: obj) ->
                        let arr : string array = if isNull data?ignored then [||] else data?ignored
                        arr |> Array.toList)
                else
                    JS.Constructors.Promise.resolve [])
        p2?``catch``(fun _ -> [])

    let mutateIgnoredPlugins (baseUrl: string) (action: string) (pattern: string) : JS.Promise<string list> =
        let url = apiEndpoint baseUrl "/plugins/ignore"
        let body =
            JS.JSON.stringify (
                createObj [
                    "action" ==> action
                    "pattern" ==> pattern
                ]
            )
        let opts =
            createObj [
                "method" ==> "POST"
                "headers" ==> createObj [ "Content-Type" ==> "application/json" ]
                "body" ==> body
            ]
        let p = jsFetch url opts
        let p2 : JS.Promise<string list> =
            p?``then``(fun (resp: obj) ->
                if unbox<bool> resp?ok then
                    let jp : JS.Promise<obj> = resp?json()
                    jp?``then``(fun (data: obj) ->
                        let arr : string array = if isNull data?ignored then [||] else data?ignored
                        arr |> Array.toList)
                else
                    JS.Constructors.Promise.resolve [])
        p2?``catch``(fun _ -> [])

    let configureOsc (baseUrl: string) (osc: OscSettings) : JS.Promise<bool> =
        let url = apiEndpoint baseUrl "/osc/config"
        let body =
            JS.JSON.stringify (
                createObj [
                    "enabled" ==> osc.Enabled
                    "listenPort" ==> osc.ListenPort
                    "targetHost" ==> osc.TargetHost
                    "targetPort" ==> osc.TargetPort
                ]
            )
        let opts =
            createObj [
                "method" ==> "POST"
                "headers" ==> createObj [ "Content-Type" ==> "application/json" ]
                "body" ==> body
            ]
        let p = jsFetch url opts
        let p2 : JS.Promise<bool> =
            p?``then``(fun (resp: obj) -> unbox<bool> resp?ok)
        p2?``catch``(fun _ -> false)

    let pollOscEvents (baseUrl: string) : JS.Promise<(string * float list) list> =
        let url = apiEndpoint baseUrl "/osc/events"
        let opts = createObj [ "method" ==> "GET" ]
        let p = jsFetch url opts
        let p2 : JS.Promise<(string * float list) list> =
            p?``then``(fun (resp: obj) ->
                if unbox<bool> resp?ok then
                    let jp : JS.Promise<obj> = resp?json()
                    jp?``then``(fun (data: obj) ->
                        let arr : obj array = if isNull data?events then [||] else data?events
                        arr
                        |> Array.map (fun ev ->
                            let addr = string ev?address
                            let rawArgs : obj array = if isNull ev?args then [||] else ev?args
                            let nums =
                                rawArgs
                                |> Array.choose (fun a ->
                                    if jsTypeof a = "number" then Some (unbox<float> a)
                                    else None)
                                |> Array.toList
                            addr, nums)
                        |> Array.toList)
                else
                    JS.Constructors.Promise.resolve [])
        p2?``catch``(fun _ -> [])

    let sendOsc (baseUrl: string) (address: string) (args: float list) : unit =
        let url = apiEndpoint baseUrl "/osc/send"
        let body =
            JS.JSON.stringify (
                createObj [
                    "address" ==> address
                    "args" ==> List.toArray args
                ]
            )
        let opts =
            createObj [
                "method" ==> "POST"
                "headers" ==> createObj [ "Content-Type" ==> "application/json" ]
                "body" ==> body
            ]
        jsFetch url opts |> fun p -> p?``catch``(fun _ -> ()) |> ignore

    type ReleaseInfo = {
        TagName: string
        Title: string
        Body: string
        HtmlUrl: string
        PublishedAt: string
    }

    let checkLatestRelease (repo: string) : JS.Promise<ReleaseInfo option> =
        let url = sprintf "https://api.github.com/repos/%s/releases/latest" repo
        let opts =
            createObj [
                "method" ==> "GET"
                "headers" ==> createObj [ "Accept" ==> "application/vnd.github+json" ]
            ]
        let p = jsFetch url opts
        let p2 : JS.Promise<ReleaseInfo option> =
            p?``then``(fun (resp: obj) ->
                if unbox<bool> resp?ok then
                    let jp : JS.Promise<obj> = resp?json()
                    jp?``then``(fun (data: obj) ->
                        let tag = if isNull data?tag_name then "" else string data?tag_name
                        if System.String.IsNullOrWhiteSpace tag then None
                        else
                            Some {
                                TagName = tag
                                Title = if isNull data?name || string data?name = "" then tag else string data?name
                                Body = if isNull data?body then "" else string data?body
                                HtmlUrl = if isNull data?html_url then sprintf "https://github.com/%s/releases" repo else string data?html_url
                                PublishedAt = if isNull data?published_at then "" else string data?published_at
                            })
                else
                    JS.Constructors.Promise.resolve None)
        p2?``catch``(fun _ -> None)

    let triggerNativeUpdate (baseUrl: string) : JS.Promise<bool> =
        let url = apiEndpoint baseUrl "/update"
        let opts = createObj [ "method" ==> "POST" ]
        let p = jsFetch url opts
        let p2 : JS.Promise<bool> =
            p?``then``(fun (resp: obj) -> unbox<bool> resp?ok)
        p2?``catch``(fun _ -> false)

    [<Emit("navigator.clipboard && navigator.clipboard.writeText($0)")>]
    let copyToClipboard (text: string) : unit = jsNative

    let setPluginParameter (baseUrl: string) (slotId: string) (pluginId: string) (paramId: string) (value: float) : unit =
        let url = apiEndpoint baseUrl "/plugins/param"
        let body =
            JS.JSON.stringify (
                createObj [
                    "slotId" ==> slotId
                    "pluginId" ==> pluginId
                    "paramId" ==> paramId
                    "value" ==> value
                ]
            )
        let opts =
            createObj [
                "method" ==> "POST"
                "headers" ==> createObj [ "Content-Type" ==> "application/json" ]
                "body" ==> body
            ]
        jsFetch url opts |> fun p -> p?``catch``(fun _ -> ()) |> ignore
