using MyReactApp.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;


namespace MyReactApp.Models
{
    public class Wypozyczenie
    {
        [Key]
        public int IdWypozyczenia { get; set; }

        [Required]
        [ForeignKey("Maszyna")]
        public int IdMaszyny { get; set; }

        [Required]
        [ForeignKey("Klient")]
        public int IdKlienta { get; set; }

        [Required]
        public DateTime DataWypozyczenia { get; set; }

        [Required]
        public DateTime DataZwrotu { get; set; }

        [Required]
        public decimal? CenaCalkowita { get; set; }
        // Relacje
       
        public Maszyna? Maszyna { get; set; }
        public Klient? Klient { get; set; }
    }
}
