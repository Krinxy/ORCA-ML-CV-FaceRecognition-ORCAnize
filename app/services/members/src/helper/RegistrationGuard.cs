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

namespace Orca.Members;

public class RegistrationGuard(Settings settings, string pepper, IRateLimitStore store, TimeProvider? clock = null)
{
    private readonly DeviceKey keys = new(pepper);
    private readonly TimeProvider time = clock ?? TimeProvider.System;
    private readonly int perDevice = (int)(settings.Num("enrollment", "rate_limit", "max_per_window") ?? 5);
    private readonly int perIp = (int)(settings.Num("enrollment", "rate_limit", "ip_max_per_window") ?? 30);
    private readonly TimeSpan window = TimeSpan.FromMinutes(settings.Num("enrollment", "rate_limit", "window_minutes") ?? 60);
    private readonly TimeSpan block = TimeSpan.FromMinutes(settings.Num("enrollment", "rate_limit", "block_minutes") ?? 30);

    public (bool Allowed, TimeSpan RetryAfter) Check(string ip, string? deviceId)
    {
        var now = time.GetUtcNow();
        var device = store.Hit($"device:{keys.Of(ip, deviceId)}", now, perDevice, window, block);
        return device.Allowed ? store.Hit($"ip:{keys.Of(ip, null)}", now, perIp, window, block) : device;
    }
}
