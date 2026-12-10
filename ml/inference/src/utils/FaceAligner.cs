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
using Orca.Inference.Model;

namespace Orca.Inference.Vision;

public sealed class FaceAligner(Settings settings) : IDisposable
{
    private static readonly Point2f[] Template =
    [
        new(38.2946f, 51.6963f), new(73.5318f, 51.5014f), new(56.0252f, 71.7366f), new(41.5493f, 92.3655f), new(70.7299f, 92.2041f),
    ];

    private readonly string modelPath = new ModelFile(settings).Verify(settings.Str("ml", "detector", "file"), settings.Str("ml", "detector", "sha256"));
    private readonly float scoreThreshold = (float)(settings.Num("ml", "detector", "score_threshold") ?? 0.9);
    private FaceDetectorYN? detector;
    private Size inputSize;

    public Mat? Align(Mat frame)
        => Align(frame, out _, out _);

    public Mat? Align(Mat frame, out Rect? faceBox, out int faceCount)
    {
        faceBox = null;
        using var faces = Detect(frame);
        faceCount = faces.Rows;
        if (faces.Rows == 0)
        {
            return null;
        }

        var best = Enumerable.Range(0, faces.Rows).MaxBy(row => faces.At<float>(row, 2) * faces.At<float>(row, 3));
        var aligned = AlignFace(frame, faces, best, out var bounds);
        if (aligned is not null)
        {
            faceBox = bounds;
        }

        return aligned;
    }

    public IReadOnlyList<AlignedFace> AlignAll(Mat frame)
    {
        using var faces = Detect(frame);
        var faceCount = faces.Rows;
        var alignedFaces = new List<AlignedFace>(faceCount);
        var completed = false;
        try
        {
            for (var row = 0; row < faceCount; row++)
            {
                var aligned = AlignFace(frame, faces, row, out var bounds);
                if (aligned is not null)
                {
                    alignedFaces.Add(new AlignedFace(aligned, bounds));
                }
            }

            completed = true;
            return alignedFaces;
        }
        finally
        {
            if (!completed)
            {
                foreach (var alignedFace in alignedFaces)
                {
                    alignedFace.Image.Dispose();
                }
            }
        }
    }

    private Mat Detect(Mat frame)
    {
        if (detector is null || frame.Size() != inputSize)
        {
            detector?.Dispose();
            inputSize = frame.Size();
            detector = FaceDetectorYN.Create(modelPath, string.Empty, inputSize, scoreThreshold);
        }
        using var faces = new Mat();
        (detector ?? throw new InvalidOperationException("Face detector initialization failed.")).Detect(frame, faces);
        return faces.Clone();
    }

    private static Mat? AlignFace(Mat frame, Mat faces, int row, out Rect faceBox)
    {
        var left = Math.Clamp((int)Math.Floor(faces.At<float>(row, 0)), 0, frame.Cols - 1);
        var top = Math.Clamp((int)Math.Floor(faces.At<float>(row, 1)), 0, frame.Rows - 1);
        var right = Math.Clamp((int)Math.Ceiling(faces.At<float>(row, 0) + faces.At<float>(row, 2)), left + 1, frame.Cols);
        var bottom = Math.Clamp((int)Math.Ceiling(faces.At<float>(row, 1) + faces.At<float>(row, 3)), top + 1, frame.Rows);
        faceBox = new Rect(left, top, right - left, bottom - top);
        var landmarks = Enumerable.Range(0, 5).Select(i => new Point2f(faces.At<float>(row, 4 + (2 * i)), faces.At<float>(row, 5 + (2 * i)))).ToArray();
        using var transform = Cv2.EstimateAffinePartial2D(InputArray.Create(landmarks), InputArray.Create(Template));
        if (transform is null)
        {
            return null;
        }

        using var aligned = new Mat();
        Cv2.WarpAffine(frame, aligned, transform, new Size(112, 112));
        return aligned.Clone();
    }

    public void Dispose() => detector?.Dispose();
}

public sealed record AlignedFace(Mat Image, Rect? Bounds);
