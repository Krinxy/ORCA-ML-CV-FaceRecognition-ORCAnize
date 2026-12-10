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
// Last modified:  2026-12-10
// =============================================================================
using System.Runtime.CompilerServices;
using System.Threading.Channels;
using Orca.Inference.Recognition;

internal sealed class FaceEventHub : ILocalFaceEventStream
{
    private readonly object sync = new();
    private readonly HashSet<Channel<FaceEventBatch>> subscribers = [];

    public void Publish(FaceEventBatch faceEvents)
    {
        lock (sync)
        {
            foreach (var subscriber in subscribers)
            {
                subscriber.Writer.TryWrite(faceEvents);
            }
        }
    }

    public async IAsyncEnumerable<FaceEventBatch> Subscribe([EnumeratorCancellation] CancellationToken cancellationToken)
    {
        var channel = Channel.CreateBounded<FaceEventBatch>(new BoundedChannelOptions(8)
        {
            FullMode = BoundedChannelFullMode.DropOldest,
            SingleReader = true,
            SingleWriter = false,
        });
        lock (sync)
        {
            subscribers.Add(channel);
        }

        try
        {
            await foreach (var faceEvents in channel.Reader.ReadAllAsync(cancellationToken))
            {
                yield return faceEvents;
            }
        }
        finally
        {
            lock (sync)
            {
                subscribers.Remove(channel);
                channel.Writer.TryComplete();
            }
        }
    }
}
