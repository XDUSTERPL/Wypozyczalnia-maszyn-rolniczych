using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyReactApp.Models;
using MyReactApp.Server.Data;

namespace MyReactApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class KlienciController : ControllerBase
    {
        private readonly AppDbContext _context;
        public KlienciController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Klient>>> GetAll() =>
            await _context.Klienci.Include(k => k.Wypozyczenia).ToListAsync();

        [HttpGet("{id}")]
        public async Task<ActionResult<Klient>> GetById(int id)
        {
            var klient = await _context.Klienci
                .Include(k => k.Wypozyczenia)
                .FirstOrDefaultAsync(k => k.IdKlienta == id);
            return klient == null ? NotFound() : klient;
        }

        [HttpPost]
        public async Task<ActionResult<Klient>> Create(Klient k)
        {
            _context.Klienci.Add(k);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = k.IdKlienta }, k);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Klient k)
        {
            if (id != k.IdKlienta) return BadRequest();
            _context.Entry(k).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var klient = await _context.Klienci.FindAsync(id);
            if (klient == null) return NotFound();
            _context.Klienci.Remove(klient);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
