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

public class PendingEnrollmentsTests
{
    private sealed class FakeTime(DateTimeOffset start) : TimeProvider
    {
        public DateTimeOffset Now { get; set; } = start;

        public override DateTimeOffset GetUtcNow() => Now;
    }

    private static readonly float[] Vector = [1, 0];

    private static (PendingEnrollments Pending, FakeTime Time) Build()
    {
        var time = new FakeTime(DateTimeOffset.Parse("2026-11-27T10:00:00Z", System.Globalization.CultureInfo.InvariantCulture));
        return (new PendingEnrollments(new Settings("enrollment:\n  pending_ttl_minutes: 15\n  join_base_url: https://x.test/join\n"), time), time);
    }

    [Fact]
    public void TokenWorksOnceAndBuildsTheJoinUrl()
    {
        var (pending, _) = Build();
        var unknown = pending.Add(Vector);
        Assert.StartsWith("https://x.test/join/", unknown.JoinUrl);
        Assert.Equal(Vector, pending.Take(unknown.Token));
        Assert.Null(pending.Take(unknown.Token));
    }

    [Fact]
    public void TokenExpiresAfterTtl()
    {
        var (pending, time) = Build();
        var unknown = pending.Add(Vector);
        Assert.Equal(time.Now.AddMinutes(15), unknown.ExpiresAt);
        time.Now = time.Now.AddMinutes(16);
        Assert.Null(pending.Take(unknown.Token));
    }

    [Fact]
    public void TokensAreUnique()
    {
        var (pending, _) = Build();
        Assert.NotEqual(pending.Add(Vector).Token, pending.Add(Vector).Token);
    }
}
