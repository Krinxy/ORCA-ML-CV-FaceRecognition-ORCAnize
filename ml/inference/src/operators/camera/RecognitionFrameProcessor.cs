// =============================================================================
// Copyright (c) ORCA - Open Robotic Club Ansbach. All rights reserved.
//
// Licensed under the PolyForm Noncommercial License 1.0.0.
// =============================================================================
using OpenCvSharp;
using Orca.Inference.Commands;
using Orca.Inference.Recognition;

namespace Orca.Inference.Camera;

public sealed class RecognitionFrameProcessor(Context context) : ICameraFrameProcessor
{
    private readonly Gallery gallery = context.Store.Load(context.Embedder.Id, out _);

    public void Process(Mat frame)
    {
        var alignedFaces = context.AlignAll(frame);
        try
        {
            if (alignedFaces.Count == 0)
            {
                Console.WriteLine($"Frame {frame.Width}x{frame.Height} -> NO FACE");
                return;
            }

            for (var index = 0; index < alignedFaces.Count; index++)
            {
                var face = alignedFaces[index].Image;
                var vector = context.EmbedAligned(face);
                var decision = gallery.Decide(vector);
                Console.WriteLine($"Frame {frame.Width}x{frame.Height} -> face {index + 1}/{alignedFaces.Count}, input {face.Width}x{face.Height} -> SFace embedding {vector.Length}D -> {Context.Describe(decision)}");
            }
        }
        finally
        {
            foreach (var face in alignedFaces)
            {
                face.Image.Dispose();
            }
        }
    }
}
