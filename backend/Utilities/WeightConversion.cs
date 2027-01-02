namespace NorthwindLogistics.Api.Utilities;

public static class WeightConversion
{
    public const decimal PoundsToKilograms = 0.45359237m;

    public static decimal RoundTo2AwayFromZero(decimal value) =>
        Math.Round(value, 2, MidpointRounding.AwayFromZero);

    public static decimal LbToKg(decimal lb) =>
        RoundTo2AwayFromZero(lb * PoundsToKilograms);

    public static decimal KgToLb(decimal kg) =>
        RoundTo2AwayFromZero(kg / PoundsToKilograms);
}
