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
using Orca.Pipeline.Evaluate;

namespace Inference.Tests;

public class ThresholdEvaluatorTests
{
    [Fact]
    public void FindsZeroErrorThresholdForSeparatedScores()
    {
        var result = ThresholdEvaluator.Evaluate(
        [
            new ThresholdTrial(0.9, true),
            new ThresholdTrial(0.8, true),
            new ThresholdTrial(0.4, false),
            new ThresholdTrial(0.2, false),
        ]);

        Assert.Equal(0.8, result.Threshold);
        Assert.Equal(0, result.FalseAcceptRate);
        Assert.Equal(0, result.FalseRejectRate);
        Assert.Equal(0, result.EqualErrorRate);
    }

    [Fact]
    public void RequiresKnownAndUnknownProbes()
    {
        Assert.Throws<InvalidDataException>(() =>
            ThresholdEvaluator.Evaluate([new ThresholdTrial(0.9, true)]));
    }
}
