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
using Orca.Inference.Vision;

namespace Inference.Tests;

public class PreprocessorTests
{
    [Fact]
    public void ProducesNormalizedChwTensor()
    {
        using var frame = new Mat(240, 320, MatType.CV_8UC3, Scalar.All(127.5));
        var tensor = new Preprocessor(new Settings()).Run(frame);
        Assert.Equal([1, 3, 112, 112], tensor.Dimensions.ToArray());
        Assert.Equal(0f, tensor[0, 1, 50, 50], 2);
    }
}
