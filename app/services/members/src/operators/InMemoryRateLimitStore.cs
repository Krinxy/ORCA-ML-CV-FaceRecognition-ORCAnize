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
using System.Collections.Concurrent;

namespace Orca.Members;

public class InMemoryRateLimitStore : IRateLimitStore
{
    private sealed class Entry
    {
        public Queue<DateTimeOffset> Hits { get; } = new();

        public DateTimeOffset? BlockedUntil { get; set; }
    }

    private readonly ConcurrentDictionary<string, Entry> state = new();
    private DateTimeOffset lastSweep = DateTimeOffset.MinValue;

    public (bool Allowed, TimeSpan RetryAfter) Hit(string key, DateTimeOffset now, int max, TimeSpan window, TimeSpan block)
    {
        Sweep(now, window);
        var entry = state.GetOrAdd(key, _ => new Entry());
        lock (entry)
        {
            if (entry.BlockedUntil is { } until && until > now)
            {
                return (false, until - now);
            }
            entry.BlockedUntil = null;
            while (entry.Hits.Count > 0 && entry.Hits.Peek() <= now - window)
            {
                entry.Hits.Dequeue();
            }
            if (entry.Hits.Count >= max)
            {
                entry.Hits.Clear();
                entry.BlockedUntil = now + block;
                return (false, block);
            }
            entry.Hits.Enqueue(now);
            return (true, TimeSpan.Zero);
        }
    }

    private void Sweep(DateTimeOffset now, TimeSpan window)
    {
        if (now - lastSweep < window)
        {
            return;
        }
        lastSweep = now;
        foreach (var (key, entry) in state)
        {
            lock (entry)
            {
                if ((entry.BlockedUntil ?? DateTimeOffset.MinValue) <= now && entry.Hits.All(hit => hit <= now - window))
                {
                    state.TryRemove(key, out _);
                }
            }
        }
    }
}
