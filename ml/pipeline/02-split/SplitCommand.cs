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
// Last modified:  2026-12-10
// =============================================================================
using Orca.Config;
using Orca.Pipeline.Ingest;

namespace Orca.Pipeline.Split;

public sealed class SplitCommand(Settings settings)
{
    public SplitManifest Run(IngestManifest manifest)
    {
        var identities = manifest.Images.Select(image => image.Identity).Distinct(StringComparer.Ordinal).Order(StringComparer.Ordinal).ToArray();
        if (identities.Length < 3)
        {
            throw new InvalidDataException("Identity-disjoint splitting requires at least three identities.");
        }

        var seed = (int)(settings.Num("data", "split", "seed") ?? 42);
        var random = new Random(seed);
        for (var index = identities.Length - 1; index > 0; index--)
        {
            var swap = random.Next(index + 1);
            (identities[index], identities[swap]) = (identities[swap], identities[index]);
        }

        var trainCount = Math.Clamp((int)Math.Round(identities.Length * (settings.Num("data", "split", "train") ?? 0.7)), 1, identities.Length - 2);
        var validationCount = Math.Clamp((int)Math.Round(identities.Length * (settings.Num("data", "split", "val") ?? 0.15)), 1, identities.Length - trainCount - 1);
        var assignments = new Dictionary<string, string>(StringComparer.Ordinal);
        for (var index = 0; index < identities.Length; index++)
        {
            var partition = index < trainCount ? "train"
                : index < trainCount + validationCount ? "val"
                : "test";
            assignments.Add(identities[index], partition);
        }

        return SplitManifest.From(manifest, assignments);
    }
}
