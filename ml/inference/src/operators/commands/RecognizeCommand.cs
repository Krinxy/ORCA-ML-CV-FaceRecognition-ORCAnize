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
using Orca.Inference.Recognition;

namespace Orca.Inference.Commands;

public class RecognizeCommand(Context context) : ICommand
{
    public int Run(string[] args)
    {
        var source = args.ElementAtOrDefault(0);
        using var camera = context.Camera(source, args.Skip(1));
        var gallery = context.Store.Load(context.Embedder.Id, out _);
        Context.Prompt("Recognition: walk up to the camera and look at it.", source);
        using var frame = camera.Capture();
        using var face = context.Align(frame);
        var vector = context.EmbedAligned(face);
        var decision = gallery.Decide(vector);
        Console.WriteLine($"Frame {frame.Width}x{frame.Height} -> face input {face.Width}x{face.Height} -> SFace embedding {vector.Length}D.");
        Console.WriteLine(Context.Describe(decision));
        if (decision.Status == DecisionStatus.Unknown)
        {
            var unknown = new PendingEnrollments(context.Settings).Add(vector);
            Console.WriteLine($"New here? Registration page (QR code on the display): {unknown.JoinUrl} valid until {unknown.ExpiresAt.ToLocalTime():HH:mm}.");
        }
        return 0;
    }
}
