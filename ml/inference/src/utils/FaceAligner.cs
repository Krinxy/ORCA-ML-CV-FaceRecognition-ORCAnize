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
    {
        if (detector is null || frame.Size() != inputSize)
        {
            detector?.Dispose();
            inputSize = frame.Size();
            detector = FaceDetectorYN.Create(modelPath, string.Empty, inputSize, scoreThreshold);
        }
        using var faces = new Mat();
        detector.Detect(frame, faces);
        if (faces.Rows == 0)
        {
            return null;
        }
        var best = Enumerable.Range(0, faces.Rows).MaxBy(row => faces.At<float>(row, 2) * faces.At<float>(row, 3));
        var landmarks = Enumerable.Range(0, 5).Select(i => new Point2f(faces.At<float>(best, 4 + (2 * i)), faces.At<float>(best, 5 + (2 * i)))).ToArray();
        using var transform = Cv2.EstimateAffinePartial2D(InputArray.Create(landmarks), InputArray.Create(Template)) ?? throw new NoFaceException();
        var aligned = new Mat();
        Cv2.WarpAffine(frame, aligned, transform, new Size(112, 112));
        return aligned;
    }

    public void Dispose() => detector?.Dispose();
}
