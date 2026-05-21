
using MyReactApp.Models;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace MyReactApp.Models
{
    public class Maszyna
    {
        [Key]
        public int IdMaszyny { get; set; }

        [Required]
        [MaxLength(100)]
        public string Producent { get; set; }

        [Required]
        [MaxLength(300)]
        public string Model { get; set; }

        [Required]
        public int RokProdukcji{ get; set; }

        [Required]
        public string Typ { get; set; }

        // Relacja 1:N z Wypozyczeniami
        [JsonIgnore]
        public ICollection<Wypozyczenie>? Wypozyczenia { get; set; }
    }
}
