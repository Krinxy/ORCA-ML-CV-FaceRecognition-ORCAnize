// =============================================================================
// Copyright (c) ORCA - Open Robotic Club Ansbach. All rights reserved.
//
// This source code and all related materials are the property of ORCA - Open Robotic Club Ansbach (ORCA).
// They are made available under the PolyForm Noncommercial License 1.0.0
// (see LICENSE in the repository root). Members of ORCA and Hochschule Ansbach
// may use them for non-commercial purposes. Commercial use, and any use that
// goes beyond the license, requires prior written permission from ORCA.
//
// Written on behalf of ORCA. For questions about the origin, history or rights
// of this code, contact the author named below via GitHub.
//
// Author:         Krinxy
// Last modified:  2026-12-02
// =============================================================================
using Orca.Config;
using Orca.Updater;

var settings = Settings.Load();
using var http = new HttpClient(new HttpClientHandler { ServerCertificateCustomValidationCallback = (_, _, _, _) => true }) { Timeout = TimeSpan.FromSeconds(5) };

bool Healthy()
{
    var deadline = DateTime.UtcNow.AddSeconds(settings.Num("update", "health_timeout_seconds") ?? 60);
    while (DateTime.UtcNow < deadline)
    {
        try
        {
            if (http.GetAsync(settings.Str("update", "health_url")).GetAwaiter().GetResult().IsSuccessStatusCode)
            {
                return true;
            }
        }
        catch (HttpRequestException)
        {
        }
        Thread.Sleep(2000);
    }
    return false;
}

var updater = new Orca.Updater.Updater(settings, new ProcessRunner(), Healthy);
Dictionary<string, Func<string[], int>> commands = new()
{
    ["status"] = _ => { var s = updater.Status(); Console.WriteLine($"current={s.Current ?? "-"} previous={s.Previous ?? "-"}"); return 0; },
    ["apply"] = rest => updater.Apply(rest.Length > 0 ? rest[0] : throw new ArgumentException("usage: apply <tag>")) ? 0 : 1,
    ["rollback"] = _ => updater.Rollback() ? 0 : 1,
};
return args.Length > 0 && commands.TryGetValue(args[0], out var run) ? run(args[1..]) : Usage();

static int Usage()
{
    Console.Error.WriteLine("usage: orca-updater status | apply <tag> | rollback");
    return 2;
}
