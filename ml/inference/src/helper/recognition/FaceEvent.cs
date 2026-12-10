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
using System.Text.Json.Serialization;

namespace Orca.Inference.Recognition;

public sealed record FaceEvent(
    [property: JsonPropertyName("eventId")] string EventId,
    [property: JsonPropertyName("pseudonym")] string? Pseudonym,
    [property: JsonPropertyName("candidatePseudonym")] string? CandidatePseudonym,
    [property: JsonPropertyName("similarity")] double Similarity,
    [property: JsonPropertyName("capturedAt")] DateTimeOffset CapturedAt,
    [property: JsonPropertyName("camera")] string Camera,
    [property: JsonPropertyName("faceBox")] FaceBounds? FaceBox);

public sealed record FaceEventBatch(
    [property: JsonPropertyName("faces")] IReadOnlyList<FaceEvent> Faces);

public sealed record FaceBounds(
    [property: JsonPropertyName("x")] double X,
    [property: JsonPropertyName("y")] double Y,
    [property: JsonPropertyName("width")] double Width,
    [property: JsonPropertyName("height")] double Height);
