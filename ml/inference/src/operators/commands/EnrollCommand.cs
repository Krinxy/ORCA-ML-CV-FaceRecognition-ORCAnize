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
        foreach (var instruction in (string[])["Enrollment 1/2: look straight into the camera.", "Enrollment 2/2: turn your head to the side."])
        {
            Context.Prompt(instruction, source);
            using var frame = camera.Capture();
            gallery.Enroll(name, context.Embed(frame));
        }
        context.Store.Save(gallery, context.Embedder.Id);
        Console.WriteLine($"Enrolled {name}. Images discarded, only vectors stored.");
        return 0;
    }
}
