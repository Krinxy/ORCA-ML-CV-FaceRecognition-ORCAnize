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
namespace Orca.Inference.Commands;

public class EnrollCommand(Context context) : ICommand
{
    public int Run(string[] args)
    {
        var (name, source, files) = (args[0], args.ElementAtOrDefault(1), args.Skip(2));
        using var camera = context.Camera(source, files);
        var gallery = context.Store.Load(context.Embedder.Id, out var stale);
        Console.WriteLine(stale ? "Model changed since last enrollment: old vectors dropped, everyone must re-enroll." : "");
        var imageCount = (int)(context.Settings.Num("ml", "enroll", "min_images") ?? 1);
        if (imageCount < 1)
        {
            throw new InvalidOperationException("ml.enroll.min_images must be at least 1.");
        }
        var views = context.Settings.Get("ml", "enroll", "views") as IList<object>;
        for (var index = 0; index < imageCount; index++)
        {
            Context.Prompt(EnrollmentInstruction(index, imageCount, views), source);
            using var frame = camera.Capture();
            using var face = context.Align(frame);
            var vector = context.EmbedAligned(face);
            gallery.Enroll(name, vector);
            Console.WriteLine($"Frame {frame.Width}x{frame.Height} -> face input {face.Width}x{face.Height} -> SFace embedding {vector.Length}D; image discarded.");
        }
        context.Store.Save(gallery, context.Embedder.Id);
        Console.WriteLine($"Enrolled {name}. {imageCount} embedding(s) stored; captured images discarded.");
        return 0;
    }

    private static string EnrollmentInstruction(int index, int count, IList<object>? views)
    {
        var view = views is not null && index < views.Count ? views[index]?.ToString() : null;
        return view switch
        {
            "front" => $"Enrollment {index + 1}/{count}: look straight into the camera.",
            "side" => $"Enrollment {index + 1}/{count}: turn your head to the side.",
            _ => $"Enrollment {index + 1}/{count}: look at the camera.",
        };
    }
}
