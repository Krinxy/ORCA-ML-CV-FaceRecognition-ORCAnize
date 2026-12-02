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

namespace Orca.Gateway;

public class GatewayService(Settings settings)
{
    public string Health() => $"ok, {Routes().Count()} modules";

    public string? ModuleFor(string path) => Routes().FirstOrDefault(route => path.StartsWith(route.Route, StringComparison.Ordinal)).Name;

    private IEnumerable<(string Name, string Route)> Routes() =>
        settings.Get("services") is IDictionary<object, object> services
            ? services.Select(entry => (Name: $"{entry.Key}", Map: entry.Value as IDictionary<object, object>))
                .Where(entry => entry.Name != "gateway" && entry.Map is not null && entry.Map.ContainsKey("route") && !(entry.Map.TryGetValue("enabled", out var enabled) && $"{enabled}" == "false"))
                .Select(entry => (entry.Name, Route: $"{entry.Map!["route"]}"))
            : [];
}
