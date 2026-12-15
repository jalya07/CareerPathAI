using System.Text;
using System.Text.RegularExpressions;
using UglyToad.PdfPig;

namespace CareerPath.Api.Services;

public partial class CvTextService
{
    /// <summary>Достаёт весь текст из PDF</summary>
    public string ExtractText(Stream pdfStream)
    {
        using var pdf = PdfDocument.Open(pdfStream);
        var sb = new StringBuilder();
        foreach (var page in pdf.GetPages())
            sb.AppendLine(page.Text);
        return sb.ToString().Trim();
    }

    /// <summary>Удаляет e-mail и телефоны, чтобы они не попали в AI</summary>
    public string RedactPersonalData(string text)
    {
        text = EmailRegex().Replace(text, "[email]");
        text = AzPhoneRegex().Replace(text, "[phone]");
        text = InternationalPhoneRegex().Replace(text, "[phone]");
        return text;
    }

    [GeneratedRegex(@"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")]
    private static partial Regex EmailRegex();

    // Азербайджанские номера: 050 123 45 67, 050-123-45-67, 0501234567
    [GeneratedRegex(@"\b0\d{2}[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}\b")]
    private static partial Regex AzPhoneRegex();

    // Международные номера: +994 50 123 45 67, +1 (555) 123-4567
    [GeneratedRegex(@"\+\d{1,3}[\s\-]?\(?\d{1,4}\)?(?:[\s\-]?\d{2,4}){2,4}")]
    private static partial Regex InternationalPhoneRegex();
}