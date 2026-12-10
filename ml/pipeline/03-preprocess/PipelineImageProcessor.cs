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
using Orca.Config;
using Orca.Inference.Vision;

namespace Orca.Pipeline.Preprocess;

public sealed class PipelineImageProcessor(Settings settings) : IDisposable
{
    private readonly FaceAligner aligner = new(settings);
    private readonly Preprocessor preprocessor = new(settings);

    public Microsoft.ML.OnnxRuntime.Tensors.DenseTensor<float>? Process(Mat source)
    {
        using var face = aligner.Align(source);
        return face is null ? null : preprocessor.Run(face);
    }

    public void Dispose() => aligner.Dispose();
}
