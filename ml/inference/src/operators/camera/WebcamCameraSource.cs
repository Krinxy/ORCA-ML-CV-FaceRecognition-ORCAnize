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

namespace Orca.Inference.Camera;

public sealed class WebcamCameraSource : ICameraSource
{
    private readonly VideoCapture capture;
    private readonly int warmupFrames;

    public WebcamCameraSource(Settings settings)
    {
        var device = settings.Str("ml", "camera_device") ?? CameraConfig.Device(settings);
        warmupFrames = 10;
        capture = int.TryParse(device, out var index) ? new VideoCapture(index) : new VideoCapture(device);
        if (!capture.IsOpened())
        {
            throw new InvalidOperationException($"camera not available: {device}");
        }
        WarmUp();
    }

    public Mat Capture()
    {
        var frame = new Mat();
        capture.Read(frame);
        return frame.Empty() ? throw new InvalidOperationException("camera returned no frame") : frame;
    }

    private void WarmUp()
    {
        using var frame = new Mat();
        for (var i = 0; i < warmupFrames; i++)
        {
            capture.Read(frame);
        }
    }

    public void Dispose() => capture.Dispose();
}
