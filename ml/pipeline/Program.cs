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
using System.Text.Json;
using Orca.Config;
using Orca.Inference.Model;
using Orca.Pipeline.Evaluate;
using Orca.Pipeline.Ingest;
using Orca.Pipeline.Preprocess;
using Orca.Pipeline.Split;

namespace Orca.Pipeline;

internal static class Program
{
    private static readonly JsonSerializerOptions JsonOptions = new() { WriteIndented = true };

    private static int Main(string[] args)
    {
        var settings = Settings.Load();
        var outputDirectory = Path.Combine(settings.RepoRoot, "output", "ml-pipeline");
        Directory.CreateDirectory(outputDirectory);

        if (args.Length == 0)
        {
            PrintUsage();
            return 2;
        }

        switch (args[0])
        {
            case "fetch-models":
                FetchModels(settings);
                return 0;
            case "ingest":
                Ingest(settings, outputDirectory, InputArgument(args));
                return 0;
            case "split":
                Split(settings, outputDirectory);
                return 0;
            case "preprocess":
                Preprocess(settings, outputDirectory);
                return 0;
            case "evaluate":
                Evaluate(settings, outputDirectory);
                return 0;
            case "run":
                var input = InputArgument(args);
                Ingest(settings, outputDirectory, input);
                Split(settings, outputDirectory);
                Preprocess(settings, outputDirectory);
                Evaluate(settings, outputDirectory);
                return 0;
            default:
                PrintUsage();
                return 2;
        }
    }

    private static void FetchModels(Settings settings)
    {
        var fetcher = new ModelFetcher(settings);
        foreach (var (file, url, sha256) in fetcher.Entries())
        {
            Console.WriteLine($"{file}: {fetcher.Fetch(file, url, sha256)}");
        }
    }

    private static void Ingest(Settings settings, string outputDirectory, string input)
    {
        var manifest = IngestCommand.Run(input);
        WriteJson(Path.Combine(outputDirectory, "manifest.json"), manifest);
        Console.WriteLine($"Ingested {manifest.Images.Count} image(s); rejected {manifest.Rejected.Count}.");
    }

    private static void Split(Settings settings, string outputDirectory)
    {
        var manifest = ReadJson<IngestManifest>(Path.Combine(outputDirectory, "manifest.json"));
        var split = new SplitCommand(settings).Run(manifest);
        WriteJson(Path.Combine(outputDirectory, "split.json"), split);
        Console.WriteLine($"Split {split.Images.Select(image => image.Identity).Distinct().Count()} identities.");
    }

    private static void Preprocess(Settings settings, string outputDirectory)
    {
        var split = ReadJson<SplitManifest>(Path.Combine(outputDirectory, "split.json"));
        var report = new PreprocessCommand(settings).Run(split);
        WriteJson(Path.Combine(outputDirectory, "preprocess.json"), report);
        Console.WriteLine($"Processed {report.Images.Count(image => image.Status == "ok")} image(s); rejected {report.Images.Count(image => image.Status != "ok")}.");
    }

    private static void Evaluate(Settings settings, string outputDirectory)
    {
        var split = ReadJson<SplitManifest>(Path.Combine(outputDirectory, "split.json"));
        var report = new EvaluateCommand(settings).Run(split);
        WriteJson(Path.Combine(outputDirectory, "evaluation.json"), report);
        Console.WriteLine($"Evaluation: rank-1 {report.Rank1:P1}; diagnostic threshold {report.Threshold:F3}; FAR {report.FalseAcceptRate:P2}, FRR {report.FalseRejectRate:P2}.");
    }

    private static string InputArgument(string[] args)
    {
        var index = Array.IndexOf(args, "--input");
        return index >= 0 && index + 1 < args.Length
            ? Path.GetFullPath(args[index + 1])
            : throw new ArgumentException("provide --input <image-root>");
    }

    private static T ReadJson<T>(string path) =>
        JsonSerializer.Deserialize<T>(File.ReadAllText(path)) ?? throw new InvalidDataException($"Invalid pipeline file: {path}");

    private static void WriteJson<T>(string path, T value) =>
        File.WriteAllText(path, JsonSerializer.Serialize(value, JsonOptions));

    private static void PrintUsage() =>
        Console.Error.WriteLine("usage: fetch-models | ingest --input <folder> | split | preprocess | evaluate | run --input <folder>");
}
