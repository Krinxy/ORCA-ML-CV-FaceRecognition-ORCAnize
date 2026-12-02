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
using Photino.NET;

// The desktop app is only a window onto the web UI. Address: argument, then ORCA_URL, then the local stack.
var url = args.FirstOrDefault() ?? Environment.GetEnvironmentVariable("ORCA_URL") ?? "http://orca.localhost/orcanize/";

new PhotinoWindow()
    .SetTitle("ORCA")
    .SetSize(1100, 750)
    .Center()
    .Load(new Uri(url))
    .WaitForClose();
