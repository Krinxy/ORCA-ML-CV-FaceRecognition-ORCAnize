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
using Orca.Gateway;

namespace Gateway.Tests;

public class GatewayServiceTests
{
    private static GatewayService Build() => new(new Settings(
        "services:\n  gateway: {route: /api}\n  members: {route: /api/v1/members, enabled: true}\n  calendar: {route: /api/v1/calendar, enabled: false}\n  ml: {port: 8090}\n"));

    [Fact]
    public void RoutesToTheEnabledModule() => Assert.Equal("members", Build().ModuleFor("/api/v1/members/42"));

    [Fact]
    public void IgnoresDisabledAndUnknownModules()
    {
        Assert.Null(Build().ModuleFor("/api/v1/calendar"));
        Assert.Null(Build().ModuleFor("/other"));
    }

    [Fact]
    public void ReportsHealth() => Assert.Equal("ok, 1 modules", Build().Health());
}
