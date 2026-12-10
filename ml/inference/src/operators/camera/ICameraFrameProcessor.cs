// =============================================================================
// Copyright (c) ORCA - Open Robotic Club Ansbach. All rights reserved.
//
// Licensed under the PolyForm Noncommercial License 1.0.0.
// =============================================================================
using OpenCvSharp;

namespace Orca.Inference.Camera;

public interface ICameraFrameProcessor
{
    void Process(Mat frame);
}
