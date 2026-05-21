using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using MyReactApp.Models;

namespace MyReactApp.Server.Data
{
    public class AppDbContext : IdentityDbContext<IdentityUser, IdentityRole, string>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Klient> Klienci { get; set; }
        public DbSet<Maszyna> Maszyny { get; set; }
        public DbSet<Wypozyczenie> Wypozyczenia { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder); 

            modelBuilder.Entity<Klient>()
                .HasIndex(k => k.Email)
                .IsUnique();

            modelBuilder.Entity<Klient>()
                .HasIndex(k => k.NumerTelefonu)
                .IsUnique();
        }
    }
}
