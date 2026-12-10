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
using System.Security.Cryptography;
using Orca.Config;

namespace Orca.Inference.Model;

public class ModelFetcher(Settings settings)
{
    private readonly ModelFile models = new(settings);
    private readonly double maxMb = settings.Num("ml", "models", "max_mb") ?? 50;

    public IEnumerable<(string File, string Url, string? Sha256)> Entries()
    {
        var detector = settings.Get("ml", "detector") as IDictionary<object, object>;
        var approaches = settings.Get("ml", "approaches") as IDictionary<object, object> ?? new Dictionary<object, object>();
        return approaches.Values.Prepend(detector).OfType<IDictionary<object, object>>()
            .Where(entry => entry.ContainsKey("url") && entry.ContainsKey("file") && entry["url"] is not null)
            .Select(entry => ($"{entry["file"]}", $"{entry["url"]}", entry.TryGetValue("sha256", out var sha) && sha is not (null or "null") ? $"{sha}" : null));
    }

    public string Fetch(string file, string url, string? sha256)
    {
        if (!url.StartsWith("https://", StringComparison.Ordinal))
        {
            throw new ArgumentException($"only https model urls are allowed: {url}");
        }
        var target = models.PathFor(file);
        Directory.CreateDirectory(Path.GetDirectoryName(target)!);
        var temp = $"{target}.part";
        using (var client = new HttpClient())
        using (var source = client.GetStreamAsync(url).GetAwaiter().GetResult())
        using (var sink = File.Create(temp))
        {
            source.CopyTo(sink);
        }
        string actual;
        using (var downloadedModel = File.OpenRead(temp))
        {
            actual = Convert.ToHexString(SHA256.HashData(downloadedModel));
        }
        if (new FileInfo(temp).Length > maxMb * 1024 * 1024 || (sha256 is not null && !actual.Equals(sha256, StringComparison.OrdinalIgnoreCase)))
        {
            File.Delete(temp);
            throw new ModelMissingException($"downloaded model rejected (size over max_mb or sha256 mismatch): {file}");
        }
        File.Move(temp, target, overwrite: true);
        return actual;
    }
}
