// =============================================================================
// Copyright (c) ORCA - Open Robotic Club Ansbach. All rights reserved.
//
// Licensed under the PolyForm Noncommercial License 1.0.0.
// =============================================================================
using Orca.Inference.Camera;
using Orca.Inference.Model;

namespace Orca.Inference.Commands;

public sealed class CameraLoopCommand(Context context) : ICommand
{
    public int Run(string[] args)
    {
        var source = args.ElementAtOrDefault(0);
        var intervalArg = args.ElementAtOrDefault(1);
        var intervalMs = int.TryParse(intervalArg, out var configuredInterval) && configuredInterval > 0
            ? configuredInterval
            : CameraConfig.InferIntervalMs(context.Settings);
        var files = args.Skip(source is null ? 0 : intervalArg is null ? 1 : 2);

        using var camera = context.Camera(source, files);
        var processor = new RecognitionFrameProcessor(context);
        using var cancellation = new CancellationTokenSource();
        Console.CancelKeyPress += (_, eventArgs) =>
        {
            eventArgs.Cancel = true;
            cancellation.Cancel();
        };

        Console.WriteLine($"Camera pipeline started ({intervalMs} ms/frame). Press Ctrl+C to stop.");
        while (!cancellation.IsCancellationRequested)
        {
            try
            {
                using var frame = camera.Capture();
                processor.Process(frame);
            }
            catch (InvalidOperationException exception)
            {
                Console.Error.WriteLine(exception.Message);
            }
            catch (NoFaceException)
            {
                Console.WriteLine("NO FACE");
            }

            try
            {
                Thread.Sleep(intervalMs);
            }
            catch (ThreadInterruptedException)
            {
                break;
            }
        }

        Console.WriteLine("Camera pipeline stopped.");
        return 0;
    }
}
