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
using Orca.Members;

namespace Members.Tests;

public class RegistrationGuardTests
{
    private sealed class FakeTime(DateTimeOffset start) : TimeProvider
    {
        public DateTimeOffset Now { get; set; } = start;

        public override DateTimeOffset GetUtcNow() => Now;
    }

    private const string Yaml = "enrollment:\n  rate_limit: {max_per_window: 5, ip_max_per_window: 8, window_minutes: 60, block_minutes: 30}\n";

    private static (RegistrationGuard Guard, FakeTime Time) Build()
    {
        var time = new FakeTime(DateTimeOffset.Parse("2026-11-27T10:00:00Z", System.Globalization.CultureInfo.InvariantCulture));
        return (new RegistrationGuard(new Settings(Yaml), "pepper", new InMemoryRateLimitStore(), time), time);
    }

    [Fact]
    public void BlocksTheSixthTryFromOneDeviceThenRecovers()
    {
        var (guard, time) = Build();
        for (var i = 0; i < 5; i++)
        {
            Assert.True(guard.Check("10.0.0.1", "dev-a").Allowed);
        }
        var blocked = guard.Check("10.0.0.1", "dev-a");
        Assert.False(blocked.Allowed);
        Assert.Equal(TimeSpan.FromMinutes(30), blocked.RetryAfter);
        time.Now = time.Now.AddMinutes(31);
        Assert.True(guard.Check("10.0.0.1", "dev-a").Allowed);
    }

    [Fact]
    public void OtherDevicesBehindTheSameIpAreNotBlocked()
    {
        var (guard, _) = Build();
        for (var i = 0; i < 5; i++)
        {
            guard.Check("10.0.0.1", "dev-a");
        }
        Assert.True(guard.Check("10.0.0.1", "dev-b").Allowed);
    }

    [Fact]
    public void ClearingTheDeviceCookieStillHitsTheIpLimit()
    {
        var (guard, _) = Build();
        var results = Enumerable.Range(0, 12).Select(i => guard.Check("10.0.0.9", $"fresh-{i}").Allowed).ToList();
        Assert.Equal(8, results.Count(allowed => allowed));
    }

    [Fact]
    public void DeviceKeyIsStableSaltedAndHidesTheIp()
    {
        var key = new DeviceKey("pepper").Of("10.0.0.1", "dev");
        Assert.Equal(key, new DeviceKey("pepper").Of("10.0.0.1", "dev"));
        Assert.NotEqual(key, new DeviceKey("other").Of("10.0.0.1", "dev"));
        Assert.DoesNotContain("10.0.0.1", key, StringComparison.Ordinal);
    }
}
