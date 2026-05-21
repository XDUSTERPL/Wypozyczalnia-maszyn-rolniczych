using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyReactApp.Models;
using MyReactApp.Server.Data;

namespace MyApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WypozyczeniaController : ControllerBase
    {
        private readonly AppDbContext _context;
        public WypozyczeniaController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Wypozyczenie>>> GetAll() =>
            await _context.Wypozyczenia
                .Include(w => w.Klient)
                .Include(w => w.Maszyna)
                .ToListAsync();

        [HttpGet("{id}")]
        public async Task<ActionResult<Wypozyczenie>> GetById(int id)
        {
            var wypozyczenie = await _context.Wypozyczenia
                .Include(w => w.Klient)
                .Include(w => w.Maszyna)
                .FirstOrDefaultAsync(w => w.IdWypozyczenia == id);
            return wypozyczenie == null ? NotFound() : wypozyczenie;
        }
        [HttpPost]
        public async Task<ActionResult<Wypozyczenie>> Create([FromBody] Wypozyczenie w)
        {
            if (w == null)
                return BadRequest("Brak danych wypożyczenia.");

            try
            {
                // Ustaw typ daty jako UTC
                w.DataWypozyczenia = DateTime.SpecifyKind(w.DataWypozyczenia, DateTimeKind.Utc);
                w.DataZwrotu = DateTime.SpecifyKind(w.DataZwrotu, DateTimeKind.Utc);

                _context.Wypozyczenia.Add(w);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetById), new { id = w.IdWypozyczenia }, w);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Błąd przy dodawaniu wypożyczenia: {ex.Message}");
                return StatusCode(500, $"Błąd serwera: {ex.Message}");
            }
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Wypozyczenie w)
        {
            if (id != w.IdWypozyczenia) return BadRequest();
            _context.Entry(w).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var wypozyczenie = await _context.Wypozyczenia.FindAsync(id);
            if (wypozyczenie == null) return NotFound();
            _context.Wypozyczenia.Remove(wypozyczenie);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}