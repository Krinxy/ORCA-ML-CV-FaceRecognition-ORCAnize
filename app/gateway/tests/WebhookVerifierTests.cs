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

public class WebhookVerifierTests
{
    private static string Sign(string secret, byte[] body) => "sha256=" + Convert.ToHexStringLower(HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), body));

    [Fact]
    public void AcceptsAValidSignature()
    {
        var body = "{}"u8.ToArray();
        Assert.True(new WebhookVerifier("s3cret").Verify(body, Sign("s3cret", body)));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("sha256=00")]
    [InlineData("md5=abc")]
    public void RejectsBadOrMissingSignatures(string? signature) => Assert.False(new WebhookVerifier("s3cret").Verify("{}"u8.ToArray(), signature));

    [Fact]
    public void RejectsASignatureFromAnotherSecret()
    {
        var body = "{}"u8.ToArray();
        Assert.False(new WebhookVerifier("s3cret").Verify(body, Sign("other", body)));
    }
}
