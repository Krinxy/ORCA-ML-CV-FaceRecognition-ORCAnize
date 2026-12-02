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
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Orca.Gateway;

public partial class UpdateService(string current, WebhookVerifier? verifier)
{
    private string? latest;

    public (string Current, string? Latest, bool Available) Status() => (current, latest, latest is not null && latest != current);

    // The webhook only records the newest tag. Applying it is the job of the updater on the Pi, never of this process.
    public bool Accept(byte[] body, string? signature)
    {
        if (verifier is null || !verifier.Verify(body, signature))
        {
            return false;
        }
        try
        {
            var tag = JsonDocument.Parse(body).RootElement.GetProperty("tag").GetString();
            if (tag is null || !TagPattern().IsMatch(tag))
            {
                return false;
            }
            latest = tag;
            return true;
        }
        catch (Exception ex) when (ex is JsonException or KeyNotFoundException or InvalidOperationException)
        {
            return false;
        }
    }

    [GeneratedRegex(@"^v?\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$")]
    private static partial Regex TagPattern();
}
