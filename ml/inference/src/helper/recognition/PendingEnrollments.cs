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
using System.Buffers.Text;
using System.Collections.Concurrent;
using System.Security.Cryptography;
using Orca.Config;

namespace Orca.Inference.Recognition;

public class PendingEnrollments(Settings settings, TimeProvider? clock = null)
{
    private readonly TimeProvider time = clock ?? TimeProvider.System;
    private readonly TimeSpan ttl = TimeSpan.FromMinutes(settings.Num("enrollment", "pending_ttl_minutes") ?? 15);
    private readonly string joinUrl = settings.Str("enrollment", "join_base_url") ?? "https://orca.local/join";
    private readonly ConcurrentDictionary<string, (float[] Vector, DateTimeOffset Expires)> pending = new();

    public UnknownFaceEvent Add(float[] vector)
    {
        Purge();
        var token = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(16));
        var now = time.GetUtcNow();
        pending[token] = (vector, now + ttl);
        return new UnknownFaceEvent(Guid.NewGuid().ToString("N"), token, now, now + ttl, $"{joinUrl}/{token}");
    }

    public float[]? Take(string token)
    {
        Purge();
        return pending.TryRemove(token, out var entry) ? entry.Vector : null;
    }

    private void Purge()
    {
        var now = time.GetUtcNow();
        foreach (var key in pending.Where(entry => entry.Value.Expires <= now).Select(entry => entry.Key))
        {
            pending.TryRemove(key, out _);
        }
    }
}
