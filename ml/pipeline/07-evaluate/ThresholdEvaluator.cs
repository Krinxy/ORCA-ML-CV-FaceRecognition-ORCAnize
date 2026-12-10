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
namespace Orca.Pipeline.Evaluate;

public sealed record ThresholdTrial(double Similarity, bool IsGenuine);

public sealed record ThresholdMetrics(double Threshold, double FalseAcceptRate, double FalseRejectRate, double EqualErrorRate);

public static class ThresholdEvaluator
{
    public static ThresholdMetrics Evaluate(IEnumerable<ThresholdTrial> source)
    {
        var trials = source.ToArray();
        var genuineCount = trials.Count(trial => trial.IsGenuine);
        var impostorCount = trials.Length - genuineCount;
        if (genuineCount == 0 || impostorCount == 0)
        {
            throw new InvalidDataException("Threshold evaluation requires both genuine and impostor probes.");
        }

        var candidates = trials.Select(trial => trial.Similarity).Append(1.0).Distinct().Order().ToArray();
        var best = candidates
            .Select(threshold => Measure(trials, threshold, genuineCount, impostorCount))
            .MinBy(metrics => Math.Abs(metrics.FalseAcceptRate - metrics.FalseRejectRate))!;
        return best with { EqualErrorRate = (best.FalseAcceptRate + best.FalseRejectRate) / 2 };
    }

    private static ThresholdMetrics Measure(ThresholdTrial[] trials, double threshold, int genuineCount, int impostorCount)
    {
        var falseAccepts = trials.Count(trial => !trial.IsGenuine && trial.Similarity >= threshold);
        var falseRejects = trials.Count(trial => trial.IsGenuine && trial.Similarity < threshold);
        return new ThresholdMetrics(
            threshold,
            (double)falseAccepts / impostorCount,
            (double)falseRejects / genuineCount,
            0);
    }
}
