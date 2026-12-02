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
using System.Security.Cryptography;
using Orca.Config;
using Orca.Inference.Model;

namespace Inference.Tests;

public class ModelFileTests
{
    private static (Settings Settings, string File) Build(string extra = "")
    {
        var dir = Path.Combine(Path.GetTempPath(), $"orca-{Guid.NewGuid():N}");
        Directory.CreateDirectory(dir);
        File.WriteAllText(Path.Combine(dir, "m.onnx"), "model");
        return (new Settings($"ml:\n  models:\n    dir: {dir}\n{extra}"), "m.onnx");
    }

    [Fact]
    public void AcceptsMatchingHashAndRejectsWrongOne()
    {
        var (settings, file) = Build();
        var hash = Convert.ToHexString(SHA256.HashData("model"u8.ToArray()));
        Assert.EndsWith(file, new ModelFile(settings).Verify(file, hash));
        Assert.Throws<ModelMissingException>(() => new ModelFile(settings).Verify(file, "00"));
    }

    [Fact]
    public void RejectsMissingAndOversizedFiles()
    {
        var (settings, file) = Build("    max_mb: 0\n");
        Assert.Throws<ModelMissingException>(() => new ModelFile(settings).Verify(file, null));
        Assert.Throws<ModelMissingException>(() => new ModelFile(settings).Verify("absent.onnx", null));
    }

    [Fact]
    public void FetcherRefusesPlainHttp() =>
        Assert.Throws<ArgumentException>(() => new ModelFetcher(new Settings("ml: {}\n")).Fetch("a.onnx", "http://example.invalid/a.onnx", null));
}
