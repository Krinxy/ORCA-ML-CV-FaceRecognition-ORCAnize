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
using System.Numerics.Tensors;
using Orca.Config;

namespace Orca.Inference.Recognition;

public class Gallery(Settings settings, Dictionary<string, List<float[]>>? people = null)
{
    private readonly double? threshold = settings.Num("recognition", "threshold");
    private readonly int maxPrototypes = (int)(settings.Num("recognition", "gallery", "max_prototypes") ?? 5);

    public Dictionary<string, List<float[]>> People { get; } = people ?? [];

    public void Enroll(string name, float[] vector)
    {
        var list = People.TryGetValue(name, out var known) ? known : People[name] = [];
        list.Add(vector);
        if (list.Count > maxPrototypes)
        {
            list.RemoveAt(0);
        }
    }

    public bool Forget(string name) => People.Remove(name);

    public Decision Decide(float[] vector)
    {
        var best = People.Count == 0
            ? new Decision(DecisionStatus.Unknown, null, 0)
            : People.Select(p => new Decision(DecisionStatus.Unknown, p.Key, p.Value.Max(x => TensorPrimitives.CosineSimilarity(x, vector)))).MaxBy(d => d.Similarity)!;
        var (_, name, score) = best;
        return (name, threshold) switch
        {
            (null, _) => new Decision(DecisionStatus.Unknown, null, 0),
            (_, null) => new Decision(DecisionStatus.ThresholdUnset, name, score),
            (_, { } limit) when score >= limit => new Decision(DecisionStatus.Match, name, score),
            _ => new Decision(DecisionStatus.Unknown, null, score),
        };
    }
}
