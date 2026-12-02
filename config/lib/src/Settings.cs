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
using System.Globalization;
using YamlDotNet.Serialization;

namespace Orca.Config;

public class Settings
{
    private readonly Dictionary<object, object> root = [];

    public string RepoRoot { get; }

    public Settings(string configDir, string repoRoot)
    {
        RepoRoot = repoRoot;
        foreach (var file in new[] { "config.yaml", "params.yaml" })
        {
            Merge(File.ReadAllText(Path.Combine(configDir, file)));
        }
    }

    public Settings(params string[] yamlDocuments)
    {
        RepoRoot = Directory.GetCurrentDirectory();
        foreach (var text in yamlDocuments)
        {
            Merge(text);
        }
    }

    public static Settings Load()
    {
        var dir = Environment.GetEnvironmentVariable("ORCA_CONFIG_DIR") ?? Locate();
        return new Settings(dir, Path.GetDirectoryName(dir.TrimEnd(Path.DirectorySeparatorChar))!);
    }

    public object? Get(params string[] path)
    {
        object? node = root;
        foreach (var key in path)
        {
            if (node is not IDictionary<object, object> map || !map.TryGetValue(key, out node))
            {
                return null;
            }
        }
        return node is string text && (text == "null" || text == "~" || text == "") ? null : node;
    }

    public int[]? Ints(params string[] path) =>
        Get(path) is IList<object> items ? [.. items.Select(v => int.Parse($"{v}", CultureInfo.InvariantCulture))] : null;

    public string? Str(params string[] path) => Get(path)?.ToString();

    public double? Num(params string[] path)
    {
        var text = Str(path);
        return text is not null && double.TryParse(text, NumberStyles.Float, CultureInfo.InvariantCulture, out var value) ? value : null;
    }

    private void Merge(string text)
    {
        var doc = new DeserializerBuilder().Build().Deserialize<Dictionary<object, object>>(text);
        foreach (var pair in doc)
        {
            root[pair.Key] = pair.Value;
        }
    }

    private static string Locate()
    {
        for (var dir = new DirectoryInfo(Directory.GetCurrentDirectory()); dir is not null; dir = dir.Parent)
        {
            var candidate = Path.Combine(dir.FullName, "config");
            if (File.Exists(Path.Combine(candidate, "config.yaml")))
            {
                return candidate;
            }
        }
        throw new FileNotFoundException("config/config.yaml not found; set ORCA_CONFIG_DIR");
    }
}
