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
namespace Orca.Config.Secrets;

public class EnvSecretProvider(Settings settings) : ISecretProvider
{
    private readonly Lazy<Dictionary<string, string>> fileValues = new(() => Read(Path.Combine(settings.RepoRoot, settings.Str("secrets", "env_file") ?? "config/.env")));

    public string? Find(string name) =>
        Environment.GetEnvironmentVariable(name) is { Length: > 0 } value ? value : fileValues.Value.GetValueOrDefault(name) is { Length: > 0 } fromFile ? fromFile : null;

    private static Dictionary<string, string> Read(string path) => !File.Exists(path)
        ? []
        : File.ReadLines(path)
            .Select(line => line.Trim())
            .Where(line => line.Length > 0 && !line.StartsWith('#') && line.Contains('='))
            .Select(line => line.Split('=', 2))
            .DistinctBy(pair => pair[0].Trim())
            .ToDictionary(pair => pair[0].Trim(), pair => pair[1].Trim());
}
