using NorthwindLogistics.Api.Utilities;
using Xunit;

namespace NorthwindLogistics.Api.Tests;

public sealed class WeightConversionTests
{
    public static TheoryData<decimal, decimal> RoundingCases => new()
    {
        { 1.005m, 1.01m },
        { 2.675m, 2.68m },
        { -0.125m, -0.13m },
        { 0.125m, 0.13m },
        { 1.004m, 1.00m },
        { 1.006m, 1.01m },
        { -1.005m, -1.01m },
        { 9.995m, 10.00m },
        { 0m, 0m },
    };

    public static TheoryData<decimal, decimal> LbToKgCases => new()
    {
        { 0m, 0.00m },
        { 1m, 0.45m },
        { 2.5m, 1.13m },
        { 10m, 4.54m },
        { 100m, 45.36m },
        { 220.46m, 100.00m },
        { -100m, -45.36m },
    };

    public static TheoryData<decimal, decimal> KgToLbCases => new()
    {
        { 0m, 0.00m },
        { 0.45m, 0.99m },
        { 1m, 2.20m },
        { 10m, 22.05m },
        { 45.36m, 100.00m },
        { 100m, 220.46m },
        { -45.36m, -100.00m },
    };

    [Theory]
    [MemberData(nameof(RoundingCases))]
    public void RoundTo2AwayFromZero_RoundsMidpointsAwayFromZero(decimal value, decimal expected)
    {
        Assert.Equal(expected, WeightConversion.RoundTo2AwayFromZero(value));
    }

    [Theory]
    [MemberData(nameof(LbToKgCases))]
    public void LbToKg_ConvertsWithExactFactorAndRoundsTo2(decimal lb, decimal expectedKg)
    {
        Assert.Equal(expectedKg, WeightConversion.LbToKg(lb));
    }

    [Theory]
    [MemberData(nameof(KgToLbCases))]
    public void KgToLb_ConvertsWithExactFactorAndRoundsTo2(decimal kg, decimal expectedLb)
    {
        Assert.Equal(expectedLb, WeightConversion.KgToLb(kg));
    }
}
