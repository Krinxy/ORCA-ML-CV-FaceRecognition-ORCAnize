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

internal sealed class DesktopDiagnostics
{
    private const int MaximumLogEntries = 100;
    private readonly SystemResourceMonitor systemResources = new();
    private readonly object sync = new();
    private readonly Queue<DesktopLogEntry> logs = new();
    private readonly Stopwatch uptime = Stopwatch.StartNew();
    private long framesProcessed;
    private long facesDetected;
    private long framesWithoutFace;
    private long errors;
    private double totalProcessingMilliseconds;
    private double lastProcessingMilliseconds;
    private DateTimeOffset? lastFrameAt;

    public DesktopDiagnostics()
    {
        AddLog("Information", "Desktop and local ML pipeline started.");
    }

    public void RecordFrameProcessed(TimeSpan duration, int detectedFaces)
    {
        lock (sync)
        {
            framesProcessed++;
            totalProcessingMilliseconds += duration.TotalMilliseconds;
            lastProcessingMilliseconds = duration.TotalMilliseconds;
            lastFrameAt = DateTimeOffset.UtcNow;
            if (detectedFaces > 0)
            {
                facesDetected += detectedFaces;
            }
            else
            {
                framesWithoutFace++;
            }

            if (framesProcessed % 10 == 0)
            {
                AddLog("Information", $"Processed {framesProcessed} frames; detected {facesDetected} faces.");
            }
        }
    }

    public void RecordError(string message)
    {
        lock (sync)
        {
            errors++;
            AddLog("Warning", message);
        }
    }

    public void RecordInfo(string message)
    {
        lock (sync)
        {
            AddLog("Information", message);
        }
    }

    public DesktopDiagnosticsSnapshot Snapshot()
    {
        using var process = Process.GetCurrentProcess();
        var system = systemResources.Snapshot();
        lock (sync)
        {
            var cpuPercent = process.TotalProcessorTime.TotalMilliseconds
                / Math.Max(1, uptime.Elapsed.TotalMilliseconds)
                / Environment.ProcessorCount
                * 100;
            return new DesktopDiagnosticsSnapshot(
                uptime.Elapsed.TotalSeconds,
                Math.Clamp(cpuPercent, 0, 100),
                process.WorkingSet64 / (1024d * 1024),
                GC.GetTotalMemory(false) / (1024d * 1024),
                framesProcessed,
                facesDetected,
                framesWithoutFace,
                errors,
                framesProcessed == 0 ? 0 : totalProcessingMilliseconds / framesProcessed,
                lastProcessingMilliseconds,
                lastFrameAt,
                logs.ToArray(),
                system);
        }
    }

    private void AddLog(string level, string message)
    {
        logs.Enqueue(new DesktopLogEntry(DateTimeOffset.UtcNow, level, message));
        while (logs.Count > MaximumLogEntries)
        {
            logs.Dequeue();
        }
    }
}

internal sealed record DesktopLogEntry(DateTimeOffset Timestamp, string Level, string Message);

internal sealed record DesktopDiagnosticsSnapshot(
    double UptimeSeconds,
    double CpuPercent,
    double WorkingSetMb,
    double ManagedMemoryMb,
    long FramesProcessed,
    long FacesDetected,
    long FramesWithoutFace,
    long Errors,
    double AverageProcessingMilliseconds,
    double LastProcessingMilliseconds,
    DateTimeOffset? LastFrameAt,
    IReadOnlyList<DesktopLogEntry> Logs,
    SystemResourceSnapshot System);
