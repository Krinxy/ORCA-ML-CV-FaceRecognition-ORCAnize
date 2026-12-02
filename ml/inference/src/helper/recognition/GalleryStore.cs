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
using Orca.Config;

namespace Orca.Inference.Recognition;

public class GalleryStore(Settings settings)
{
    private readonly string path = Path.Combine(settings.RepoRoot, settings.Str("ml", "gallery_file") ?? "data/gallery.json");

    public StoredGallery? Read() => File.Exists(path) ? JsonSerializer.Deserialize<StoredGallery>(File.ReadAllText(path)) : null;

    public Gallery Load(string? modelId, out bool stale)
    {
        var stored = Read();
        stale = modelId is not null && stored is not null && stored.Model != modelId;
        return new Gallery(settings, stale ? null : stored?.People);
    }

    public void Save(Gallery gallery, string modelId)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, JsonSerializer.Serialize(new StoredGallery(modelId, gallery.People)));
    }
}
