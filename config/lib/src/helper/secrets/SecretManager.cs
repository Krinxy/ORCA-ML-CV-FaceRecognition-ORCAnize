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

public class SecretManager(Settings settings)
{
    private readonly ISecretProvider provider = Build(settings);

    public string? Find(string name) => provider.Find(name);

    public string Get(string name) => Find(name) ?? throw new InvalidOperationException($"secret not set: {name}");

    public string Resolve(params string[] path) =>
        Get(settings.Str(path) ?? throw new InvalidOperationException($"config key missing: {string.Join('.', path)}"));

    private static ISecretProvider Build(Settings settings)
    {
        var key = settings.Str("secrets", "provider") ?? "env";
        Dictionary<string, Func<ISecretProvider>> registry = new()
        {
            ["env"] = () => new EnvSecretProvider(settings),
            ["file"] = () => new FileSecretProvider(settings),
            ["aws"] = () => throw new NotSupportedException("AWS Secrets Manager provider is not implemented yet"),
        };
        return registry.TryGetValue(key, out var factory) ? factory() : throw new ArgumentException($"unknown secrets provider: {key}");
    }
}
