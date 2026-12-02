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
using System.Numerics.Tensors;
using Microsoft.ML.OnnxRuntime;
using Microsoft.ML.OnnxRuntime.Tensors;
using Orca.Config;

namespace Orca.Inference.Model;

public sealed class OnnxEmbedder : IEmbedder
{
    private readonly InferenceSession session;
    private readonly string inputName;

    public string Id { get; }

    public OnnxEmbedder(Settings settings)
    {
        var approach = settings.Str("ml", "embedder", "approach") ?? "rgb";
        var path = new ModelFile(settings).Verify(settings.Str("ml", "approaches", approach, "file"), settings.Str("ml", "approaches", approach, "sha256"));
        OrtEnv.Instance().DisableTelemetryEvents();
        using var options = new SessionOptions
        {
            IntraOpNumThreads = (int)(settings.Num("ml", "onnx", "threads") ?? 2),
            InterOpNumThreads = 1,
            EnableCpuMemArena = false,
            LogSeverityLevel = OrtLoggingLevel.ORT_LOGGING_LEVEL_ERROR,
            GraphOptimizationLevel = GraphOptimizationLevel.ORT_ENABLE_ALL,
        };
        session = new InferenceSession(path, options);
        inputName = session.InputMetadata.Keys.First();
        Id = $"{Path.GetFileName(path)}@{new FileInfo(path).Length}";
    }

    public float[] Embed(DenseTensor<float> input)
    {
        using var results = session.Run([NamedOnnxValue.CreateFromTensor(inputName, input)]);
        var vector = results[0].AsTensor<float>().ToArray();
        TensorPrimitives.Divide(vector, TensorPrimitives.Norm(vector), vector);
        return vector;
    }

    public void Dispose() => session.Dispose();
}
