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
using OpenCvSharp;
using Orca.Inference.Vision;

namespace Orca.Inference.Commands;

public class SweepCommand(Context context) : ICommand
{
    private readonly int[] sizes = Read(context, "sizes", [160, 112, 80, 64, 48, 32]);
    private readonly int[] qualities = Read(context, "jpeg_quality", [95, 75, 50, 30, 10]);

    public int Run(string[] args)
    {
        var source = args.ElementAtOrDefault(0);
        using var camera = context.Camera(source, args.Skip(1));
        var gallery = context.Store.Load(context.Embedder.Id, out _);
        Context.Prompt("Sweep: look at the camera. Enrolled person should be the one shown.", source);
        using var frame = camera.Capture();
        using var face = context.Align(frame);
        Console.WriteLine("-- face resolution (aligned face reduced to this edge in px, then scaled back to the model input) --");
        Report(gallery, sizes.Select(s => ($"{s}px", Degrader.Shrink(face, s))));
        Console.WriteLine("-- JPEG quality of the aligned face --");
        Report(gallery, qualities.Select(q => ($"q{q}", Degrader.Compress(face, q))));
        return 0;
    }

    private static int[] Read(Context context, string key, int[] fallback) =>
        context.Settings.Ints("evaluate", "sweep", key) ?? fallback;

    private void Report(Recognition.Gallery gallery, IEnumerable<(string Label, Mat Image)> variants)
    {
        foreach (var (label, image) in variants)
        {
            using (image)
            {
                Console.WriteLine($"{label,6}  {Context.Describe(gallery.Decide(context.EmbedAligned(image)))}");
            }
        }
    }
}
