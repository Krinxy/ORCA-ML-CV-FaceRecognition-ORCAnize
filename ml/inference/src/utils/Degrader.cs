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

namespace Orca.Inference.Vision;

public class Degrader
{
    public static Mat Shrink(Mat src, int side)
    {
        var edge = Math.Min(src.Width, src.Height);
        using var crop = new Mat(src, new Rect((src.Width - edge) / 2, (src.Height - edge) / 2, edge, edge));
        var small = new Mat();
        Cv2.Resize(crop, small, new Size(side, side), interpolation: InterpolationFlags.Area);
        return small;
    }

    public static Mat Compress(Mat src, int quality)
    {
        Cv2.ImEncode(".jpg", src, out var bytes, [new ImageEncodingParam(ImwriteFlags.JpegQuality, quality)]);
        return Cv2.ImDecode(bytes, ImreadModes.Color);
    }
}
