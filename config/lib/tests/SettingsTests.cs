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

namespace Config.Tests;

public class SettingsTests
{
    [Fact]
    public void NullPlaceholderReadsAsNull()
    {
        var settings = new Settings("recognition:\n  threshold: null\n  other: 0.5\n");
        Assert.Null(settings.Num("recognition", "threshold"));
        Assert.Equal(0.5, settings.Num("recognition", "other"));
    }
}
