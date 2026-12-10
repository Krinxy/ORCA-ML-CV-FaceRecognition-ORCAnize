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
using Orca.Inference.Commands;
using Orca.Inference.Model;

namespace Orca.Inference;

public static class InferenceService
{
    public static int Main(string[] args)
    {
        if (args.Length == 0)
        {
            Console.Error.WriteLine("usage: enroll <name> [source] [files] | recognize [source] [files] | camera-loop [source] [interval-ms] [files...] | sweep [source] [files] | list | forget <name>");
            return 2;
        }
        if (args[0] == "selftest")
        {
            return new SelfTestCommand().Run(args[1..]);
        }
        var context = new Context(Settings.Load());
        var commands = new Dictionary<string, ICommand>
        {
            ["enroll"] = new EnrollCommand(context),
            ["recognize"] = new RecognizeCommand(context),
            ["sweep"] = new SweepCommand(context),
            ["list"] = new ListCommand(context),
            ["forget"] = new ForgetCommand(context),
            ["fetch-models"] = new FetchModelsCommand(context),
            ["camera-loop"] = new CameraLoopCommand(context),
        };
        try
        {
            return commands.TryGetValue(args[0], out var command) ? command.Run(args[1..]) : 2;
        }
        catch (NoFaceException e)
        {
            Console.Error.WriteLine(e.Message);
            return 4;
        }
        catch (ModelMissingException e)
        {
            Console.Error.WriteLine(e.Message);
            return 3;
        }
    }
}
