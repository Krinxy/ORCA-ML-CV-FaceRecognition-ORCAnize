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
using Orca.Config;
using Orca.Inference.Recognition;

namespace Inference.Tests;

public class GalleryTests
{
    private static readonly float[] Anna = [1, 0];
    private static readonly float[] Ben = [0, 1];
    private static readonly float[] NearAnna = [0.9f, 0.1f];
    private static readonly float[] AtThreshold = [0.8f, 0.6f];
    private static readonly float[] Between = [0.7f, 0.7f];

    private static Gallery Build(string threshold)
    {
        var gallery = new Gallery(new Settings($"recognition:\n  threshold: {threshold}\n  gallery: {{max_prototypes: 2}}\n"));
        gallery.Enroll("anna", Anna);
        gallery.Enroll("ben", Ben);
        return gallery;
    }

    [Fact]
    public void MatchesAtThreshold()
    {
        var d = Build("0.8").Decide(AtThreshold);
        Assert.Equal(DecisionStatus.Match, d.Status);
        Assert.Equal("anna", d.Name);
    }

    [Fact]
    public void BelowThresholdKeepsBestCandidateForConfirmation()
    {
        var decision = Build("0.99").Decide(Between);

        Assert.Equal(DecisionStatus.Unknown, decision.Status);
        Assert.NotNull(decision.Name);
        Assert.True(decision.Similarity < 0.99);
    }

    [Fact]
    public void PlaceholderThresholdMakesNoDecision()
    {
        var d = Build("null").Decide(Anna);
        Assert.Equal(DecisionStatus.ThresholdUnset, d.Status);
        Assert.Equal("anna", d.Name);
    }

    [Fact]
    public void EmptyGalleryHasNoCandidateAndReturnsZeroSimilarity()
    {
        var decision = new Gallery(new Settings("recognition: {}\n")).Decide(Anna);

        Assert.Equal(DecisionStatus.Unknown, decision.Status);
        Assert.Null(decision.Name);
        Assert.Equal(0, decision.Similarity);
    }
}
