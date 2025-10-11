using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations.Schema;

namespace SafeKAFernan.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Police> Police { get; set; }
        public DbSet<Ambulance> Ambulance { get; set; }
        public DbSet<FireStation> FireStation { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Police>().ToTable("Police");
            modelBuilder.Entity<Ambulance>().ToTable("Ambulance");
            modelBuilder.Entity<FireStation>().ToTable("FireStation");
        }
    }

    public class Police
    {
        [Column("ID")]
        public int Id { get; set; }

        [Column("timeStamp")]
        public DateTime Timestamp { get; set; }

        [Column("Location")]
        public string Location { get; set; }
    }

    public class Ambulance
    {
        [Column("ID")]
        public int Id { get; set; }

        [Column("timeStamp")]
        public DateTime Timestamp { get; set; }

        [Column("Location")]
        public string Location { get; set; }
    }

    public class FireStation
    {
        [Column("ID")]
        public int Id { get; set; }

        [Column("timeStamp")]
        public DateTime Timestamp { get; set; }

        [Column("Location")]
        public string Location { get; set; }
    }
}
