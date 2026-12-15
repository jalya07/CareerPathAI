using System.Security.Claims;
using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using CareerPath.Api.Models;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Controllers;

/// <summary>CV upload and management</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CvController(AppDbContext db, CvTextService cvText, IWebHostEnvironment env) : ControllerBase
{
    private const long MaxFileSize = 5 * 1024 * 1024; // 5 MB

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    private string StoragePath => Path.Combine(env.ContentRootPath, "Storage", "cvs");

    /// <summary>Upload a CV (PDF only, max 5 MB)</summary>
    [HttpPost("upload")]
    [RequestSizeLimit(MaxFileSize)]
    [ProducesResponseType<CvUploadResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CvUploadResponse>> Upload(IFormFile file, CancellationToken ct)
    {
        // 1. Проверки файла
        if (file is null || file.Length == 0)
            return BadRequest("Fayl seçilməyib");
        if (file.Length > MaxFileSize)
            return BadRequest("Fayl 5 MB-dan böyük ola bilməz");
        if (!Path.GetExtension(file.FileName).Equals(".pdf", StringComparison.OrdinalIgnoreCase))
            return BadRequest("Yalnız PDF faylı qəbul olunur");

        // 2. Проверяем, что это действительно PDF (файл начинается с "%PDF")
        await using var stream = file.OpenReadStream();
        var header = new byte[4];
        await stream.ReadExactlyAsync(header, ct);
        if (header[0] != '%' || header[1] != 'P' || header[2] != 'D' || header[3] != 'F')
            return BadRequest("Fayl düzgün PDF deyil");
        stream.Position = 0;

        // 3. Достаём текст
        string text;
        try
        {
            text = cvText.ExtractText(stream);
        }
        catch
        {
            return BadRequest("PDF oxunmadı. Fayl zədələnmiş ola bilər");
        }
        if (text.Length < 50)
            return BadRequest("PDF-də mətn tapılmadı. Skan edilmiş şəkil deyil, mətnli PDF yükləyin");

        // 4. Сохраняем файл под случайным именем
        Directory.CreateDirectory(StoragePath);
        var storedName = $"{Guid.NewGuid()}.pdf";
        stream.Position = 0;
        await using (var fs = System.IO.File.Create(Path.Combine(StoragePath, storedName)))
            await stream.CopyToAsync(fs, ct);

        // 5. В базу кладём текст уже без телефона и e-mail
        var cv = new CvDocument
        {
            UserId = UserId,
            OriginalFileName = Path.GetFileName(file.FileName),
            StoredFileName = storedName,
            ExtractedText = cvText.RedactPersonalData(text)
        };
        db.CvDocuments.Add(cv);
        await db.SaveChangesAsync(ct);

        return Ok(new CvUploadResponse(cv.Id, cv.OriginalFileName, cv.ExtractedText.Length, cv.UploadedAt));
    }

    /// <summary>List my uploaded CVs</summary>
    [HttpGet]
    public async Task<ActionResult<List<CvListItem>>> GetMine(CancellationToken ct)
    {
        var list = await db.CvDocuments
            .Where(c => c.UserId == UserId)
            .OrderByDescending(c => c.UploadedAt)
            .Select(c => new CvListItem(c.Id, c.OriginalFileName, c.UploadedAt, c.AnalysisJson != null))
            .ToListAsync(ct);
        return Ok(list);
    }

    /// <summary>Delete my CV (file and data)</summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var cv = await db.CvDocuments.FirstOrDefaultAsync(c => c.Id == id && c.UserId == UserId, ct);
        if (cv is null) return NotFound();

        var filePath = Path.Combine(StoragePath, cv.StoredFileName);
        if (System.IO.File.Exists(filePath))
            System.IO.File.Delete(filePath);

        db.CvDocuments.Remove(cv);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}