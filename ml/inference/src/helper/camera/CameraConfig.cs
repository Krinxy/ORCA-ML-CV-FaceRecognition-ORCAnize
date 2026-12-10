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

public static class CameraConfig
{
    public static string Id(Settings settings) => First(settings, "id") ?? "camera";

    public static string Source(Settings settings) => First(settings, "source") ?? "webcam";

    public static string Device(Settings settings)
    {
        var device = First(settings, "device");
        return device is not null && !device.StartsWith("/dev/", StringComparison.Ordinal)
            ? device
            : OperatingSystem.IsWindows() ? "0" : device ?? "/dev/video0";
    }

    public static int InferIntervalMs(Settings settings)
    {
        var fps = settings.Get("ml", "cameras") is IList<object> cameras
            && cameras[0] is IDictionary<object, object> map
            && map.TryGetValue("infer_fps", out var value)
            && double.TryParse(value?.ToString(), out var parsed)
            && parsed > 0
                ? parsed
                : 5;
        return (int)Math.Max(50, 1000 / fps);
    }

    private static string? First(Settings settings, string key)
    {
        var list = settings.Get("ml", "cameras") as IList<object>;
        return list is { Count: > 0 } && list[0] is IDictionary<object, object> map && map.TryGetValue(key, out var value) ? value?.ToString() : null;
    }
}
