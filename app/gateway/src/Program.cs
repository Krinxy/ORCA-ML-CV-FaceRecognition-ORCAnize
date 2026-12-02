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
using Orca.Config.Secrets;
using Orca.Gateway;

var settings = Settings.Load();
var gateway = new GatewayService(settings);
if (args.Contains("selftest"))
{
    Console.WriteLine(gateway.Health());
    return;
}
var secret = new SecretManager(settings).Find(settings.Str("update", "webhook_secret_env") ?? "");
var updates = new UpdateService(Environment.GetEnvironmentVariable("ORCA_VERSION") ?? "dev", secret is null ? null : new WebhookVerifier(secret));

var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/api/health", () => gateway.Health());
app.MapGet("/api/version", () =>
{
    var status = updates.Status();
    return Results.Json(new { current = status.Current, latest = status.Latest, available = status.Available });
});
app.MapPost("/api/v1/update/webhook", async (HttpRequest request) =>
{
    using var buffer = new MemoryStream();
    await request.Body.CopyToAsync(buffer);
    return updates.Accept(buffer.ToArray(), request.Headers["X-Hub-Signature-256"]) ? Results.NoContent() : Results.Unauthorized();
});
app.Run();
