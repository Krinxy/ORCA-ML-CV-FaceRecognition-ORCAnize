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
using System.Text.RegularExpressions;
using Orca.Config;

namespace Orca.Updater;

public partial class Updater(Settings settings, IProcessRunner runner, Func<bool> healthy)
{
    private readonly string statePath = Path.Combine(settings.RepoRoot, settings.Str("update", "state_file") ?? "data/updater.state");

    public (string? Current, string? Previous) Status() =>
        File.Exists(statePath) && File.ReadAllLines(statePath) is [var current, var previous] ? (Empty(current), Empty(previous)) : (null, null);

    public bool Apply(string tag)
    {
        if (!TagPattern().IsMatch(tag))
        {
            throw new ArgumentException($"invalid tag: {tag}");
        }
        var (current, _) = Status();
        if (Compose(tag, "pull", "--ignore-buildable") && Compose(tag, "up", "-d") && healthy())
        {
            Save(tag, current);
            return true;
        }
        if (current is not null)
        {
            Compose(current, "up", "-d");
        }
        return false;
    }

    public bool Rollback() => Status().Previous is { } previous && Apply(previous);

    private bool Compose(string tag, params string[] verb) => runner.Run(
        "docker",
        ["compose", "-f", settings.Str("update", "compose_file")!, "--env-file", settings.Str("update", "env_file")!, .. verb],
        new Dictionary<string, string> { ["ORCA_TAG"] = tag });

    private void Save(string current, string? previous)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(statePath)!);
        File.WriteAllLines(statePath, [current, previous ?? string.Empty]);
    }

    private static string? Empty(string value) => value.Length == 0 ? null : value;

    [GeneratedRegex(@"^v?\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$")]
    private static partial Regex TagPattern();
}
