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
using OpenCvSharp;
using Orca.Config;
using Orca.Inference.Model;
using Orca.Inference.Vision;
using Orca.Pipeline.Split;

namespace Orca.Pipeline.Preprocess;

public sealed class PreprocessCommand(Settings settings)
{
    public PreprocessReport Run(SplitManifest manifest)
    {
        using var aligner = new FaceAligner(settings);
        var preprocessor = new Preprocessor(settings);
        var results = new List<PreprocessImage>(manifest.Images.Count);

        foreach (var image in manifest.Images)
        {
            var path = Path.Combine(manifest.InputDirectory, image.RelativePath);
            using var source = Cv2.ImRead(path);
            if (source.Empty())
            {
                results.Add(new PreprocessImage(image.Identity, image.RelativePath, image.Split, "rejected", "image_unreadable", 0, 0, 0, 0, null));
                continue;
            }

            try
            {
                using var face = aligner.Align(source);
                if (face is null)
                {
                    results.Add(new PreprocessImage(image.Identity, image.RelativePath, image.Split, "rejected", "face_not_found", source.Width, source.Height, 0, 0, null));
                    continue;
                }

                var tensor = preprocessor.Run(face);
                results.Add(new PreprocessImage(
                    image.Identity,
                    image.RelativePath,
                    image.Split,
                    "ok",
                    null,
                    source.Width,
                    source.Height,
                    face.Width,
                    face.Height,
                    tensor.Dimensions.ToArray()));
            }
            catch (NoFaceException)
            {
                results.Add(new PreprocessImage(image.Identity, image.RelativePath, image.Split, "rejected", "alignment_failed", source.Width, source.Height, 0, 0, null));
            }
        }

        return new PreprocessReport(results);
    }
}
