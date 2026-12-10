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
using OpenCvSharp;
using Orca.Inference.Commands;

namespace Orca.Inference.Recognition;

public sealed class RecognitionService(Context context) : IFrameRecognizer
{
    private readonly Gallery gallery = context.Store.Load(context.Embedder.Id, out _);
    private readonly object sync = new();

    public RecognitionResult Process(Mat frame, string camera)
    {
        lock (sync)
        {
            var alignedFaces = context.AlignAll(frame);
            try
            {
                var events = new List<FaceEvent>(alignedFaces.Count);
                foreach (var alignedFace in alignedFaces)
                {
                    var decision = gallery.Decide(context.EmbedAligned(alignedFace.Image));
                    var normalizedBox = alignedFace.Bounds is { } box
                        ? new FaceBounds(
                            box.X / (double)frame.Cols,
                            box.Y / (double)frame.Rows,
                            box.Width / (double)frame.Cols,
                            box.Height / (double)frame.Rows)
                        : null;
                    events.Add(new FaceEvent(
                        Guid.NewGuid().ToString("N"),
                        decision.Status == DecisionStatus.Match ? decision.Name : null,
                        decision.Status != DecisionStatus.Match ? decision.Name : null,
                        decision.Similarity,
                        DateTimeOffset.UtcNow,
                        camera,
                        normalizedBox));
                }

                return new RecognitionResult(events);
            }
            finally
            {
                foreach (var alignedFace in alignedFaces)
                {
                    alignedFace.Image.Dispose();
                }
            }
        }
    }

    public void Enroll(Mat frame, string pseudonym)
    {
        lock (sync)
        {
            using var face = context.Align(frame, out _, out var faceCount);
            if (faceCount != 1)
            {
                throw new EnrollmentFaceCountException(faceCount);
            }

            gallery.Enroll(pseudonym, context.EmbedAligned(face));
            context.Store.Save(gallery, context.Embedder.Id);
        }
    }
}

public sealed class EnrollmentFaceCountException(int faceCount)
    : Exception($"Enrollment requires exactly one face; found {faceCount}.")
{
    public int FaceCount { get; } = faceCount;
}
