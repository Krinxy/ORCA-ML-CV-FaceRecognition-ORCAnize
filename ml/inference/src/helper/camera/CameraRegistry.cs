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

namespace Orca.Inference.Camera;

public class CameraRegistry
{
    private readonly Settings settings;
    private readonly Dictionary<string, Func<IEnumerable<string>, ICameraSource>> sources;

    public CameraRegistry(Settings settings)
    {
        this.settings = settings;
        sources = new()
        {
            ["webcam"] = _ => new WebcamCameraSource(settings),
            ["file"] = files => new FileCameraSource(files),
            ["realsense"] = _ => throw new NotSupportedException("depth camera SDK is pending hardware, use webcam or file"),
        };
    }

    public ICameraSource Resolve(string? name, IEnumerable<string> files)
    {
        var key = name ?? CameraConfig.Source(settings);
        return sources.TryGetValue(key, out var factory) ? factory(files) : throw new ArgumentException($"unknown camera source: {key}");
    }
}
