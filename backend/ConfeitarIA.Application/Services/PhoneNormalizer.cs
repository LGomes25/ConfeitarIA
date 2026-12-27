namespace ConfeitarIA.Application.Services;

public static class PhoneNormalizer
{
    public static string? Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }
        if (value.Any(character => !char.IsDigit(character) && character is not '+' and not '(' and not ')' and not '-' and not ' '))
        {
            return null;
        }

        var digits = new string(value.Where(char.IsDigit).ToArray());
        return digits.Length is >= 10 and <= 13 ? digits : null;
    }
}
