using System.Text;
using CareerPath.Api.Data;
using CareerPath.Api.Models;
using CareerPath.Api.OpenApi;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// База данных
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Default")));

// Пользователи (Identity): хеширование паролей, уникальный email
builder.Services.AddIdentityCore<AppUser>(options =>
    {
        options.Password.RequiredLength = 8;
        options.Password.RequireNonAlphanumeric = false;
        options.User.RequireUniqueEmail = true;
    })
    .AddEntityFrameworkStores<AppDbContext>();

// JWT-аутентификация: проверка токена в каждом запросе
var jwt = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwt["Issuer"],
            ValidAudience = jwt["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!))
        };
    });
builder.Services.AddAuthorization();

// Наши сервисы
builder.Services.AddScoped<TokenService>();
builder.Services.AddScoped<CvTextService>();
builder.Services.AddScoped<CvAnalysisService>();
builder.Services.AddScoped<ProfessionService>();
builder.Services.AddScoped<InterviewService>();
builder.Services.AddScoped<PortfolioService>();

builder.Services.AddHttpClient<GeminiService>(client =>
{
    client.BaseAddress = new Uri("https://generativelanguage.googleapis.com/");
    client.Timeout = TimeSpan.FromSeconds(25);   // было 60: долго не ждём, есть запасной AI
});

builder.Services.AddHttpClient<OpenAiService>(client =>
{
    client.BaseAddress = new Uri("https://api.openai.com/");
    client.Timeout = TimeSpan.FromSeconds(40);
});

builder.Services.AddControllers();
builder.Services.AddOpenApi(options =>
    options.AddDocumentTransformer<BearerSecuritySchemeTransformer>());

// CORS: API принимает запросы только с нашего фронтенда (Vite)
// builder.Services.AddCors(o => o.AddPolicy("frontend", p =>
//     p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod()));

var corsOrigins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:5173"];
builder.Services.AddCors(o => o.AddPolicy("frontend", p => p
    .WithOrigins(corsOrigins)
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();

// Загружаем каталог курсов в базу (только новые)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    await DataSeeder.SeedCoursesAsync(db, app.Logger);
    await DataSeeder.SeedOpportunitiesAsync(db, app.Logger);
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options =>
    {
        options
            .WithTitle("CareerPath AI API")
            .WithTheme(ScalarTheme.Purple)
            .AddPreferredSecuritySchemes("Bearer");
    });
}

app.UseCors("frontend");
app.UseAuthentication(); // сначала «кто ты»
app.UseAuthorization();  // потом «что тебе можно»
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapControllers();

app.Run();