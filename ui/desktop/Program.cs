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
using System.Diagnostics;
using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using OpenCvSharp;
using Orca.Config;
using Orca.Inference.Camera;
using Orca.Inference.Commands;
using Orca.Inference.Model;
using Orca.Inference.Recognition;
using Photino.NET;

var settings = Settings.Load();
FetchMissingModels(settings);

using var context = new Context(settings);
var camera = CameraConfig.Id(settings);
var intervalMs = CameraConfig.InferIntervalMs(settings);
var maxFrameMb = settings.Num("desktop", "api", "max_frame_mb") ?? 2;
if (!double.IsFinite(maxFrameMb) || maxFrameMb <= 0 || maxFrameMb > int.MaxValue / (1024d * 1024))
{
    throw new InvalidOperationException("desktop.api.max_frame_mb must be a positive value that fits in memory.");
}
var maxBytes = (int)(maxFrameMb * 1024 * 1024);
if (maxBytes < 1)
{
    throw new InvalidOperationException("desktop.api.max_frame_mb must allow at least one byte.");
}
const string configPath = "/api/v1/ml/config";
var mode = settings.Str("mode") ?? "live";
if (mode is not ("live" or "mock"))
{
    throw new InvalidOperationException("mode must be either live or mock.");
}
var framePath = settings.Str("desktop", "api", "frame_path") ?? "/api/v1/ml/frame";
var eventsPath = settings.Str("desktop", "api", "events_path") ?? "/api/v1/ml/events";
var enrollPath = settings.Str("desktop", "api", "enroll_path") ?? "/api/v1/ml/enroll";
var diagnosticsPath = settings.Str("desktop", "api", "diagnostics_path") ?? "/api/v1/desktop/diagnostics";
var shutdownPath = settings.Str("desktop", "api", "shutdown_path") ?? "/api/v1/desktop/shutdown";
var minimumLogLevelName = settings.Str("desktop", "logging", "minimum_level") ?? "Warning";
if (!Enum.TryParse<Microsoft.Extensions.Logging.LogLevel>(minimumLogLevelName, true, out var minimumLogLevel))
{
    throw new InvalidOperationException("desktop.logging.minimum_level must be a valid .NET log level.");
}
var appDirectory = AppContext.BaseDirectory;
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    ContentRootPath = appDirectory,
    WebRootPath = Path.Combine(appDirectory, "wwwroot"),
});
builder.Logging.SetMinimumLevel(minimumLogLevel);
builder.Services.AddSingleton(context);
builder.Services.AddSingleton<DesktopDiagnostics>();
builder.Services.AddSingleton<RecognitionService>();
builder.Services.AddSingleton<IFrameRecognizer>(services => services.GetRequiredService<RecognitionService>());
builder.Services.AddSingleton<ILocalFaceEventStream, FaceEventHub>();
var app = builder.Build();
var bindAddress = BindAddress(settings);
app.Urls.Add(bindAddress);
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/api/health", () => Results.Ok(new { status = "ok", mode = "desktop", diagnosticsPath, shutdownPath }));
app.MapGet("/api/version", () => Results.Ok(new { current = "desktop", latest = "desktop", available = false }));
app.MapGet(configPath, () => Results.Ok(new { mode, framePath, eventsPath, enrollPath, diagnosticsPath, shutdownPath, intervalMs, maxFrameBytes = maxBytes }));
app.MapPost(framePath, async (
    HttpRequest request,
    IFrameRecognizer recognition,
    ILocalFaceEventStream events,
    DesktopDiagnostics diagnostics,
    CancellationToken cancellationToken) =>
{
    if (!string.Equals(request.ContentType?.Split(';')[0], "image/jpeg", StringComparison.OrdinalIgnoreCase))
    {
        return Results.StatusCode(StatusCodes.Status415UnsupportedMediaType);
    }

    if (request.ContentLength > maxBytes)
    {
        return Results.StatusCode(StatusCodes.Status413PayloadTooLarge);
    }

    var bytes = await ReadFrameAsync(request.Body, maxBytes, cancellationToken);
    if (bytes is null)
    {
        return Results.StatusCode(StatusCodes.Status413PayloadTooLarge);
    }

    var timer = Stopwatch.StartNew();
    try
    {
        using var frame = Cv2.ImDecode(bytes, ImreadModes.Color);
        if (frame.Empty())
        {
            diagnostics.RecordError("Rejected an invalid JPEG frame.");
            return Results.BadRequest(new { error = "invalid_jpeg" });
        }

        var result = recognition.Process(frame, camera);
        diagnostics.RecordFrameProcessed(timer.Elapsed, result.Events.Count);
        if (result.Events.Count == 0)
        {
            return Results.NoContent();
        }

        events.Publish(new FaceEventBatch(result.Events));
        return Results.Accepted();
    }
    catch (NoFaceException)
    {
        diagnostics.RecordFrameProcessed(timer.Elapsed, 0);
        return Results.NoContent();
    }
    catch (ModelMissingException exception)
    {
        diagnostics.RecordError($"ML model unavailable: {exception.Message}");
        return Results.Problem(statusCode: StatusCodes.Status503ServiceUnavailable, detail: exception.Message);
    }
    catch (OpenCvSharpException)
    {
        diagnostics.RecordError("Rejected an invalid JPEG frame.");
        return Results.BadRequest(new { error = "invalid_jpeg" });
    }
});
app.MapPost($"{enrollPath}/{{pseudonym}}", async (
    HttpRequest request,
    string pseudonym,
    RecognitionService recognition,
    DesktopDiagnostics diagnostics,
    CancellationToken cancellationToken) =>
{
    if (!IsValidPseudonym(pseudonym))
    {
        return Results.BadRequest(new { error = "invalid_pseudonym" });
    }

    if (!string.Equals(request.ContentType?.Split(';')[0], "image/jpeg", StringComparison.OrdinalIgnoreCase))
    {
        return Results.StatusCode(StatusCodes.Status415UnsupportedMediaType);
    }

    if (request.ContentLength > maxBytes)
    {
        return Results.StatusCode(StatusCodes.Status413PayloadTooLarge);
    }

    var bytes = await ReadFrameAsync(request.Body, maxBytes, cancellationToken);
    if (bytes is null)
    {
        return Results.StatusCode(StatusCodes.Status413PayloadTooLarge);
    }

    try
    {
        using var frame = Cv2.ImDecode(bytes, ImreadModes.Color);
        if (frame.Empty())
        {
            return Results.BadRequest(new { error = "invalid_jpeg" });
        }

        recognition.Enroll(frame, pseudonym);
        diagnostics.RecordInfo("A consented face embedding was added to the local gallery.");
        return Results.Ok(new { status = "enrolled" });
    }
    catch (NoFaceException)
    {
        return Results.UnprocessableEntity(new { error = "face_not_found" });
    }
    catch (EnrollmentFaceCountException exception)
    {
        return Results.UnprocessableEntity(new { error = "enrollment_requires_one_face", faceCount = exception.FaceCount });
    }
    catch (ModelMissingException exception)
    {
        diagnostics.RecordError($"ML model unavailable during enrollment: {exception.Message}");
        return Results.Problem(statusCode: StatusCodes.Status503ServiceUnavailable, detail: exception.Message);
    }
    catch (OpenCvSharpException)
    {
        return Results.BadRequest(new { error = "invalid_jpeg" });
    }
});
app.MapGet(diagnosticsPath, (DesktopDiagnostics diagnostics) => Results.Ok(diagnostics.Snapshot()));
var windowCreated = new TaskCompletionSource<PhotinoWindow>(TaskCreationOptions.RunContinuationsAsynchronously);
app.MapPost(shutdownPath, async (HttpContext http) =>
{
    var origin = http.Request.Headers.Origin.ToString();
    var expectedOrigin = $"{http.Request.Scheme}://{http.Request.Host}";
    if (!string.Equals(origin, expectedOrigin, StringComparison.OrdinalIgnoreCase))
    {
        http.Response.StatusCode = StatusCodes.Status403Forbidden;
        return;
    }

    if (!windowCreated.Task.IsCompletedSuccessfully)
    {
        http.Response.StatusCode = StatusCodes.Status409Conflict;
        return;
    }

    await http.Response.WriteAsJsonAsync(new { status = "closing" }, http.RequestAborted);
    await http.Response.Body.FlushAsync(http.RequestAborted);
    var window = windowCreated.Task.Result;
    window.Invoke(window.Close);
});
app.MapGet(eventsPath, async (HttpContext http, ILocalFaceEventStream events) =>
{
    http.Response.ContentType = "text/event-stream";
    http.Response.Headers["Cache-Control"] = "no-cache";
    await foreach (var faceEvent in events.Subscribe(http.RequestAborted))
    {
        var json = JsonSerializer.Serialize(faceEvent);
        await http.Response.WriteAsync($"data: {json}\n\n", http.RequestAborted);
        await http.Response.Body.FlushAsync(http.RequestAborted);
    }
});
app.MapFallbackToFile("index.html");

await app.StartAsync();
var address = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()?.Addresses.SingleOrDefault() ?? bindAddress;
Console.WriteLine($"Orcanize desktop ready at {address}; ML frames stay on this device.");
void RunDesktopWindow()
{
    var window = new PhotinoWindow()
        .SetLogVerbosity(0)
        .SetGrantBrowserPermissions(false)
        .SetTitle("Orcanize")
        .SetSize(1100, 750)
        .Center();
    window.WindowCreatedHandler += (_, _) => windowCreated.TrySetResult(window);
    window.Load(new Uri(address)).WaitForClose();
}

if (OperatingSystem.IsWindows())
{
    var uiThread = new Thread(RunDesktopWindow);
    uiThread.SetApartmentState(ApartmentState.STA);
    uiThread.Start();
    uiThread.Join();
}
else
{
    RunDesktopWindow();
}

await app.StopAsync();
await app.DisposeAsync();

static void FetchMissingModels(Settings settings)
{
    var fetcher = new ModelFetcher(settings);
    var models = new ModelFile(settings);
    foreach (var (file, url, sha256) in fetcher.Entries())
    {
        try
        {
            models.Verify(file, sha256);
        }
        catch (ModelMissingException)
        {
            Console.WriteLine($"Downloading required model: {file}");
            fetcher.Fetch(file, url, sha256);
        }
    }
}

static string BindAddress(Settings settings)
{
    var host = settings.Str("desktop", "api", "host") ?? "127.0.0.1";
    if (!IPAddress.TryParse(host, out var address) || !IPAddress.IsLoopback(address))
    {
        throw new InvalidOperationException("desktop.api.host must be a loopback IP address.");
    }

    var configuredPort = settings.Num("desktop", "api", "port") ?? 0;
    if (!double.IsFinite(configuredPort) || configuredPort != Math.Truncate(configuredPort) || configuredPort is < 0 or > 65535)
    {
        throw new InvalidOperationException("desktop.api.port must be between 0 and 65535.");
    }
    var port = (int)configuredPort;
    var hostAddress = address.AddressFamily == AddressFamily.InterNetworkV6 ? $"[{address}]" : address.ToString();
    return $"http://{hostAddress}:{port}";
}

static bool IsValidPseudonym(string pseudonym) =>
    pseudonym.Length is >= 3 and <= 12
    && pseudonym.All(character => char.IsAsciiLetterOrDigit(character) && !char.IsUpper(character));

static async Task<byte[]?> ReadFrameAsync(Stream body, int maxBytes, CancellationToken cancellationToken)
{
    using var buffer = new MemoryStream();
    var chunk = new byte[32 * 1024];
    while (true)
    {
        var read = await body.ReadAsync(chunk, cancellationToken);
        if (read == 0)
        {
            return buffer.ToArray();
        }
        if (buffer.Length + read > maxBytes)
        {
            return null;
        }
        await buffer.WriteAsync(chunk.AsMemory(0, read), cancellationToken);
    }
}
