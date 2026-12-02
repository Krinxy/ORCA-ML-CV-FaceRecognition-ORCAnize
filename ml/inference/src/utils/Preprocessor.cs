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
using System.Runtime.InteropServices;
using Microsoft.ML.OnnxRuntime.Tensors;
using OpenCvSharp;
using OpenCvSharp.Dnn;
using Orca.Config;

namespace Orca.Inference.Vision;

public class Preprocessor(Settings settings)
{
    private readonly Size size = settings.Ints("preprocess", "size") is [var w, var h] ? new Size(w, h) : new Size(112, 112);
    private readonly double mean = Value(settings, "mean", 127.5);
    private readonly double std = Value(settings, "std", 128.0);

    public DenseTensor<float> Run(Mat bgr)
    {
        using var blob = CvDnn.BlobFromImage(bgr, 1.0 / std, size, new Scalar(mean, mean, mean), swapRB: true, crop: true);
        var data = new float[blob.Total()];
        Marshal.Copy(blob.Data, data, 0, data.Length);
        return new DenseTensor<float>(data, [1, 3, size.Height, size.Width]);
    }

    private static double Value(Settings settings, string key, double fallback) =>
        settings.Num("ml", "approaches", settings.Str("ml", "embedder", "approach") ?? "rgb", "preprocess", key) ?? settings.Num("preprocess", "normalize", key) ?? fallback;
}
