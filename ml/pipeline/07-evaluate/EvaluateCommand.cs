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
using System.Numerics.Tensors;
using OpenCvSharp;
using Orca.Config;
using Orca.Inference.Model;
using Orca.Pipeline.Preprocess;
using Orca.Pipeline.Split;

namespace Orca.Pipeline.Evaluate;

public sealed class EvaluateCommand(Settings settings)
{
    private const string Unknown = "unknown";

    public EvaluationReport Run(SplitManifest manifest)
    {
        using var processor = new PipelineImageProcessor(settings);
        using var embedder = new OnnxEmbedder(settings);
        var embeddings = new Dictionary<SplitImage, float[]>();

        foreach (var image in manifest.Images)
        {
            var path = Path.Combine(manifest.InputDirectory, image.RelativePath);
            using var source = Cv2.ImRead(path);
            if (source.Empty())
            {
                continue;
            }

            var tensor = processor.Process(source);
            if (tensor is not null)
            {
                embeddings.Add(image, embedder.Embed(tensor));
            }
        }

        var enrollmentImages = embeddings.Keys
            .Where(image => image.Split == "train")
            .GroupBy(image => image.Identity, StringComparer.Ordinal)
            .Select(group => group.First())
            .ToHashSet();
        var prototypes = enrollmentImages
            .ToDictionary(image => image.Identity, image => embeddings[image], StringComparer.Ordinal);
        if (prototypes.Count == 0)
        {
            throw new InvalidDataException("No usable training identities were found for the evaluation gallery.");
        }

        var trials = new List<ThresholdTrial>();
        var images = new List<EvaluationImage>();
        foreach (var (image, vector) in embeddings)
        {
            if (enrollmentImages.Contains(image))
            {
                continue;
            }

            var isKnown = image.Split == "train";
            var (candidate, similarity) = prototypes
                .Select(pair => (pair.Key, (double)TensorPrimitives.CosineSimilarity(pair.Value, vector)))
                .MaxBy(pair => pair.Item2);
            var expected = isKnown ? "known" : Unknown;
            trials.Add(new ThresholdTrial(similarity, isKnown));
            images.Add(new EvaluationImage(image.Identity, image.RelativePath, expected, candidate, similarity, Unknown));
        }

        var metrics = ThresholdEvaluator.Evaluate(trials);
        var evaluated = images.Select(image => image with
        {
            Predicted = image.Similarity >= metrics.Threshold ? image.Candidate : Unknown,
        }).ToArray();
        var known = trials.Count(trial => trial.IsGenuine);
        var rank1 = known == 0 ? 0 : (double)evaluated.Count(image => image.Expected == "known" && image.Candidate == image.Identity) / known;
        return new EvaluationReport(known, trials.Count - known, rank1, metrics.Threshold, metrics.FalseAcceptRate, metrics.FalseRejectRate, metrics.EqualErrorRate, evaluated);
    }
}
