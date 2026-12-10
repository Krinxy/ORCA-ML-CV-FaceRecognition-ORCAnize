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
using System.Security.Cryptography;
using System.Text.Json;

namespace Orca.Pipeline.Ingest;

public sealed class IngestCommand
{
    private static readonly HashSet<string> ImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".bmp", ".jpeg", ".jpg", ".png", ".webp",
    };

    public static IngestManifest Run(string inputDirectory)
    {
        if (!Directory.Exists(inputDirectory))
        {
            throw new DirectoryNotFoundException($"Input directory not found: {inputDirectory}");
        }

        var rejected = new List<string>();
        var images = ReadImages(inputDirectory, rejected);
        return images.Count > 0
            ? new IngestManifest(Path.GetFullPath(inputDirectory), images, rejected)
            : throw new InvalidDataException($"No readable images found under {inputDirectory}.");
    }

    public static List<IngestImage> ReadImages(string inputDirectory, List<string> rejected)
    {
        var root = Path.GetFullPath(inputDirectory);
        var images = new List<IngestImage>();
        var consent = new Dictionary<string, bool>(StringComparer.Ordinal);
        foreach (var path in Directory.EnumerateFiles(root, "*", SearchOption.AllDirectories).Order(StringComparer.Ordinal))
        {
            if (!ImageExtensions.Contains(Path.GetExtension(path)))
            {
                continue;
            }

            var relativePath = Path.GetRelativePath(root, path);
            var identity = relativePath.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)[0];
            if (identity == relativePath)
            {
                rejected.Add($"{relativePath}: image must be inside an identity folder");
                continue;
            }

            if (!consent.TryGetValue(identity, out var granted))
            {
                granted = HasConsent(root, identity, rejected);
                consent.Add(identity, granted);
            }
            if (!granted)
            {
                continue;
            }

            try
            {
                using var stream = File.OpenRead(path);
                var hash = Convert.ToHexString(SHA256.HashData(stream));
                images.Add(new IngestImage(identity, relativePath, hash));
            }
            catch (IOException exception)
            {
                rejected.Add($"{relativePath}: {exception.Message}");
            }
        }

        return images;
    }

    private static bool HasConsent(string root, string identity, List<string> rejected)
    {
        var metadataPath = Path.Combine(root, identity, "identity.json");
        try
        {
            using var document = JsonDocument.Parse(File.ReadAllText(metadataPath));
            if (document.RootElement.ValueKind == JsonValueKind.Object
                && document.RootElement.TryGetProperty("consent_for_offline_evaluation", out var consent)
                && consent.ValueKind == JsonValueKind.True)
            {
                return true;
            }
        }
        catch (IOException exception)
        {
            rejected.Add($"{identity}: cannot read identity.json: {exception.Message}");
            return false;
        }
        catch (JsonException exception)
        {
            rejected.Add($"{identity}: invalid identity.json: {exception.Message}");
            return false;
        }

        rejected.Add($"{identity}: identity.json must grant consent_for_offline_evaluation");
        return false;
    }
}
