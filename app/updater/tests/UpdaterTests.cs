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
using Orca.Updater;

namespace Updater.Tests;

public class UpdaterTests : IDisposable
{
    private readonly string dir = Directory.CreateTempSubdirectory().FullName;
    private readonly Fake runner = new();
    private bool health = true;

    private sealed class Fake : IProcessRunner
    {
        public List<string> Calls { get; } = [];

        public bool Run(string file, IReadOnlyList<string> arguments, IReadOnlyDictionary<string, string> environment)
        {
            Calls.Add($"{environment["ORCA_TAG"]} {string.Join(' ', arguments.Skip(5))}");
            return true;
        }
    }

    private Orca.Updater.Updater Build() =>
        new(new Settings($"update: {{compose_file: c.yaml, env_file: e.env, state_file: {Path.Combine(dir, "state")}}}"), runner, () => health);

    [Fact]
    public void AppliesATagAndRemembersThePreviousOne()
    {
        var updater = Build();
        Assert.True(updater.Apply("v1.0.0"));
        Assert.True(updater.Apply("v1.1.0"));
        Assert.Equal(("v1.1.0", "v1.0.0"), updater.Status());
        Assert.Equal(["v1.0.0 pull --ignore-buildable", "v1.0.0 up -d", "v1.1.0 pull --ignore-buildable", "v1.1.0 up -d"], runner.Calls);
    }

    [Fact]
    public void RollsBackToTheCurrentTagWhenHealthFails()
    {
        var updater = Build();
        updater.Apply("v1.0.0");
        health = false;
        Assert.False(updater.Apply("v1.1.0"));
        Assert.Equal("v1.0.0 up -d", runner.Calls[^1]);
        Assert.Equal(("v1.0.0", null), updater.Status());
    }

    [Fact]
    public void RollbackReappliesThePreviousTag()
    {
        var updater = Build();
        updater.Apply("v1.0.0");
        updater.Apply("v1.1.0");
        Assert.True(updater.Rollback());
        Assert.Equal("v1.0.0", updater.Status().Current);
    }

    [Fact]
    public void RollbackWithoutHistoryDoesNothing() => Assert.False(Build().Rollback());

    [Theory]
    [InlineData("latest")]
    [InlineData("v1.0.0; reboot")]
    [InlineData("")]
    public void RejectsInvalidTags(string tag) => Assert.Throws<ArgumentException>(() => Build().Apply(tag));

    public void Dispose()
    {
        Directory.Delete(dir, true);
        GC.SuppressFinalize(this);
    }
}
