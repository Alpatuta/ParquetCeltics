using Parquet.Api.Configuration;
using Shouldly;

namespace Parquet.UnitTests;

public class CorsOriginsTests
{
    [Fact]
    public void Parse_NotConfigured_ReturnsDefault() =>
        CorsOrigins.Parse(null).ShouldBe(["http://localhost:5173"]);

    [Fact]
    public void Parse_BlankEntries_AreDropped() =>
        CorsOrigins.Parse(["", " ", "http://localhost:5173/"]).ShouldBe(["http://localhost:5173"]);

    [Fact]
    public void Parse_OnlyBlankEntries_Throws() =>
        Should.Throw<InvalidOperationException>(() => CorsOrigins.Parse(["", " "]));

    [Theory]
    [InlineData("localhost:5173")]
    [InlineData("ftp://localhost")]
    [InlineData("http://localhost:5173/app")]
    [InlineData("not a url")]
    public void Parse_InvalidOrigin_Throws(string origin) =>
        Should.Throw<InvalidOperationException>(() => CorsOrigins.Parse([origin]));
}
