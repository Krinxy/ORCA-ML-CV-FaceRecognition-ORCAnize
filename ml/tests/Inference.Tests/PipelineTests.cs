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
using Orca.Config;
using Orca.Pipeline.Ingest;
using Orca.Pipeline.Split;

namespace Inference.Tests;

public class PipelineTests
{
    [Fact]
    public void IngestIncludesOnlyConsentGrantedIdentityImages()
    {
        var root = Path.Combine(Path.GetTempPath(), $"orca-pipeline-{Guid.NewGuid():N}");
        var identityDirectory = Path.Combine(root, "person-001");
        Directory.CreateDirectory(identityDirectory);
        try
        {
            File.WriteAllText(Path.Combine(identityDirectory, "identity.json"), """{"consent_for_offline_evaluation":true}""");
            File.WriteAllText(Path.Combine(identityDirectory, "front.jpg"), "synthetic image content");
            File.WriteAllText(Path.Combine(root, "unassigned.jpg"), "synthetic image content");

            var rejected = new List<string>();
            var images = IngestCommand.ReadImages(root, rejected);

            Assert.Single(images);
            Assert.Equal("person-001", images[0].Identity);
            Assert.Equal(64, images[0].Sha256.Length);
            Assert.Single(rejected);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
        }
    }

    [Fact]
    public void SplitKeepsEachIdentityInExactlyOnePartition()
    {
        var manifest = new IngestManifest(
            Path.GetTempPath(),
            Enumerable.Range(1, 10)
                .SelectMany(identity => Enumerable.Range(1, 2)
                    .Select(image => new IngestImage($"person-{identity:D2}", $"{identity}/{image}.jpg", new string('A', 64))))
                .ToArray(),
            []);
        var settings = new Settings("""
            data:
              split:
                train: 0.7
                val: 0.15
                test: 0.15
                seed: 42
            """);

        var split = new SplitCommand(settings).Run(manifest);

        Assert.All(split.Images.GroupBy(image => image.Identity), group => Assert.Single(group.Select(image => image.Split).Distinct()));
        Assert.Equal(3, split.Images.Select(image => image.Split).Distinct().Count());
    }
}
