using CareerPath.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<AppUser>(options)
{
    public DbSet<Skill> Skills => Set<Skill>();
    public DbSet<UserSkill> UserSkills => Set<UserSkill>();
    public DbSet<Profession> Professions => Set<Profession>();
    public DbSet<ProfessionSkill> ProfessionSkills => Set<ProfessionSkill>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseSkill> CourseSkills => Set<CourseSkill>();
    public DbSet<Opportunity> Opportunities => Set<Opportunity>();
    public DbSet<OpportunitySkill> OpportunitySkills => Set<OpportunitySkill>();
    public DbSet<CvDocument> CvDocuments => Set<CvDocument>();
    public DbSet<InterviewAttempt> InterviewAttempts => Set<InterviewAttempt>();
    

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b); // обязательно: создаёт таблицы Identity
        b.Entity<InterviewAttempt>(e =>
        {
            e.HasOne(a => a.User).WithMany().HasForeignKey(a => a.UserId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(a => a.UserId);
            e.Property(a => a.Profession).HasMaxLength(150);
        });

        b.Entity<Skill>().HasIndex(s => s.Name).IsUnique();
        b.Entity<Profession>().HasIndex(p => p.Name).IsUnique();

        // составные ключи для таблиц-связок
        b.Entity<UserSkill>().HasKey(x => new { x.UserId, x.SkillId });
        b.Entity<ProfessionSkill>().HasKey(x => new { x.ProfessionId, x.SkillId });
        b.Entity<CourseSkill>().HasKey(x => new { x.CourseId, x.SkillId });
        b.Entity<OpportunitySkill>().HasKey(x => new { x.OpportunityId, x.SkillId });

        b.Entity<Course>().Property(c => c.PriceAzn).HasPrecision(10, 2);

        // enum хранится в базе как текст ("Internship"), а не числом
        b.Entity<Course>().Property(c => c.Type).HasConversion<string>();
        b.Entity<Opportunity>().Property(o => o.Type).HasConversion<string>();
        b.Entity<Course>().Property(c => c.PricingType).HasConversion<string>();
    }
}