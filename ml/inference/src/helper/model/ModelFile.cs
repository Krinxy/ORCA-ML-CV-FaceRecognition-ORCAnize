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

namespace Orca.Inference.Model;

public class ModelFile(Settings settings)
{
    private readonly string directory = Environment.GetEnvironmentVariable("ORCA_MODEL_DIR")
        ?? Path.Combine(settings.RepoRoot, settings.Str("ml", "models", "dir") ?? "data/models");

    private readonly double maxMb = settings.Num("ml", "models", "max_mb") ?? 50;

    public string PathFor(string file) => Path.Combine(directory, file);

    public string Verify(string? file, string? sha256)
    {
        var path = Path.Combine(directory, file ?? throw new ModelMissingException("no model file configured"));
        return !File.Exists(path) ? throw new ModelMissingException($"model not found: {path}. Fetch it per config ml.models (store_url_env) or set ORCA_MODEL_DIR.")
            : new FileInfo(path).Length > maxMb * 1024 * 1024 ? throw new ModelMissingException($"model exceeds max_mb={maxMb}: {path}")
            : sha256 is not null && !Hash(path).Equals(sha256, StringComparison.OrdinalIgnoreCase) ? throw new ModelMissingException($"sha256 mismatch for {path}")
            : path;
    }

    private static string Hash(string path)
    {
        using var stream = File.OpenRead(path);
        return Convert.ToHexString(SHA256.HashData(stream));
    }
}
