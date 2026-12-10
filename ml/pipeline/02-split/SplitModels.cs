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
using Orca.Pipeline.Ingest;

namespace Orca.Pipeline.Split;

public sealed record SplitImage(string Identity, string RelativePath, string Sha256, string Split);

public sealed record SplitManifest(string InputDirectory, IReadOnlyList<SplitImage> Images)
{
    public static SplitManifest From(IngestManifest manifest, IReadOnlyDictionary<string, string> assignments) =>
        new(manifest.InputDirectory, manifest.Images.Select(image =>
            new SplitImage(image.Identity, image.RelativePath, image.Sha256, assignments[image.Identity])).ToArray());
}
