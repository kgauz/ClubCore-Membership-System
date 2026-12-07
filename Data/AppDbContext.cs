using Microsoft.EntityFrameworkCore;
using ClubMembershipAPI.Models;

namespace ClubMembershipAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Member> Members { get; set; }
    }
}