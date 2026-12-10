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
using Orca.Config;
using Orca.Inference.Camera;
using Orca.Inference.Model;
using Orca.Inference.Recognition;
using Orca.Inference.Vision;

namespace Orca.Inference.Commands;

public class Context(Settings settings) : IDisposable
{
    private readonly CameraRegistry cameras = new(settings);
    private readonly Preprocessor preprocessor = new(settings);
    private OnnxEmbedder? embedder;
    private FaceAligner? aligner;

    public Settings Settings { get; } = settings;

    public GalleryStore Store { get; } = new(settings);

    public IEmbedder Embedder => embedder ??= new OnnxEmbedder(Settings);

    public ICameraSource Camera(string? source, IEnumerable<string> files) => cameras.Resolve(source, files);

    public Mat Align(Mat frame)
        => Align(frame, out _, out _);

    public Mat Align(Mat frame, out Rect? faceBox, out int faceCount)
    {
        if (Settings.Str("ml", "detector", "enabled") == "false")
        {
            faceBox = null;
            faceCount = 0;
            return frame.Clone();
        }
        aligner ??= new FaceAligner(Settings);
        return aligner.Align(frame, out faceBox, out faceCount) ?? throw new NoFaceException();
    }

    public IReadOnlyList<AlignedFace> AlignAll(Mat frame)
    {
        if (Settings.Str("ml", "detector", "enabled") == "false")
        {
            return [new AlignedFace(frame.Clone(), null)];
        }

        aligner ??= new FaceAligner(Settings);
        return aligner.AlignAll(frame);
    }

    public float[] EmbedAligned(Mat face) => Embedder.Embed(preprocessor.Run(face));

    public float[] Embed(Mat frame)
    {
        using var face = Align(frame);
        return EmbedAligned(face);
    }

    public static void Prompt(string instruction, string? source)
    {
        Console.WriteLine(instruction);
        if (source != "file")
        {
            Console.Write("Press Enter to capture... ");
            Console.ReadLine();
        }
    }

    public static string Describe(Decision d) => d.Status switch
    {
        DecisionStatus.Match => $"MATCH {d.Name} (similarity {d.Similarity:F3})",
        DecisionStatus.Unknown when d.Name is { } candidate => $"CANDIDATE {candidate} (similarity {d.Similarity:F3})",
        DecisionStatus.Unknown => $"UNKNOWN / new person (best similarity {d.Similarity:F3})",
        _ => $"NO DECISION: recognition threshold is not configured. Best candidate {d.Name}, similarity {d.Similarity:F3}.",
    };

    public void Dispose()
    {
        aligner?.Dispose();
        embedder?.Dispose();
        GC.SuppressFinalize(this);
    }
}
