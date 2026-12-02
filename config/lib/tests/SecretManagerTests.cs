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

namespace Config.Tests;

public class SecretManagerTests
{
    [Fact]
    public void ReadsDotenvFileAndResolvesConfigReference()
    {
        var file = Path.Combine(Path.GetTempPath(), $"orca-{Guid.NewGuid():N}.env");
        File.WriteAllText(file, "# comment\nORCA_TEST_SECRET_A=abc\n");
        var settings = new Settings($"secrets:\n  provider: env\n  env_file: {file}\ndatabase:\n  password_env: ORCA_TEST_SECRET_A\n");
        var manager = new SecretManager(settings);
        Assert.Equal("abc", manager.Resolve("database", "password_env"));
        Assert.Null(manager.Find("ORCA_TEST_MISSING"));
        Assert.Throws<InvalidOperationException>(() => manager.Get("ORCA_TEST_MISSING"));
        File.Delete(file);
    }

    [Fact]
    public void AwsProviderIsNotImplementedYet() =>
        Assert.Throws<NotSupportedException>(() => new SecretManager(new Settings("secrets:\n  provider: aws\n")));

    [Fact]
    public void UnknownProviderIsRejected() =>
        Assert.Throws<ArgumentException>(() => new SecretManager(new Settings("secrets:\n  provider: nope\n")));
}
