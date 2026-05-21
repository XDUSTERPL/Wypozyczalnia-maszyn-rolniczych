
using MyReactApp.Models;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace MyReactApp.Models
{
    public class Klient
    {
        [Key]
        public int IdKlienta { get; set; }

        [Required]
        [MaxLength(50)]
        public string Imie { get; set; }

        [Required]
        [MaxLength(50)]
        public string Nazwisko { get; set; }

        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Required]
        [Phone]
        [MaxLength(15)]
        [RegularExpression(@"^(\+48)?\s?\d{9}$",
            ErrorMessage = "Podaj poprawny numer telefonu (np. 123456789 lub +48123456789).")]
        public string NumerTelefonu { get; set; }

        // Relacja 1:N z Wypozyczeniami
        [JsonIgnore]
        public ICollection<Wypozyczenie>? Wypozyczenia { get; set; }
    }
}
