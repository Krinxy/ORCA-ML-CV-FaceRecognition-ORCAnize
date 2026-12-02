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
using System.Text;
using Orca.Gateway;

namespace Gateway.Tests;

public class UpdateServiceTests
{
    private static string Sign(byte[] body) => "sha256=" + Convert.ToHexStringLower(HMACSHA256.HashData("k"u8.ToArray(), body));

    private static bool Post(UpdateService service, string json)
    {
        var body = Encoding.UTF8.GetBytes(json);
        return service.Accept(body, Sign(body));
    }

    [Fact]
    public void ShowsNoUpdateBeforeAnyWebhook() => Assert.False(new UpdateService("v1.0.0", new WebhookVerifier("k")).Status().Available);

    [Fact]
    public void RecordsANewerTag()
    {
        var service = new UpdateService("v1.0.0", new WebhookVerifier("k"));
        Assert.True(Post(service, """{"tag":"v1.1.0"}"""));
        Assert.Equal(("v1.0.0", "v1.1.0", true), service.Status());
    }

    [Fact]
    public void ReportsNoUpdateWhenTagIsCurrent()
    {
        var service = new UpdateService("v1.0.0", new WebhookVerifier("k"));
        Assert.True(Post(service, """{"tag":"v1.0.0"}"""));
        Assert.False(service.Status().Available);
    }

    [Theory]
    [InlineData("""{"tag":"latest; rm -rf /"}""")]
    [InlineData("""{"x":1}""")]
    [InlineData("not json")]
    public void RejectsMalformedPayloads(string json) => Assert.False(Post(new UpdateService("v1", new WebhookVerifier("k")), json));

    [Fact]
    public void RejectsWithoutSecretOrWithBadSignature()
    {
        Assert.False(Post(new UpdateService("v1", null), """{"tag":"v1.1.0"}"""));
        Assert.False(new UpdateService("v1", new WebhookVerifier("k")).Accept("{}"u8.ToArray(), "sha256=00"));
    }
}
