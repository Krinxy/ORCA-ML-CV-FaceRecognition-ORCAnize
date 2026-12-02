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
using Orca.Inference.Recognition;

namespace Inference.Tests;

public class StoreAndConfigTests
{
    [Fact]
    public void GalleryRoundTripAndStaleModel()
    {
        var file = Path.Combine(Path.GetTempPath(), $"orca-{Guid.NewGuid():N}.json");
        var settings = new Settings($"ml:\n  gallery_file: {file}\n");
        var store = new GalleryStore(settings);
        var gallery = new Gallery(settings);
        gallery.Enroll("anna", [1, 0]);
        store.Save(gallery, "model-a");
        Assert.Single(store.Load("model-a", out var stale).People);
        Assert.False(stale);
        Assert.Empty(store.Load("model-b", out stale).People);
        Assert.True(stale);
        File.Delete(file);
    }
}
