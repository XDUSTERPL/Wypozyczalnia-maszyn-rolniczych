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
    public class MaszynyController : ControllerBase
    {
        private readonly AppDbContext _context;
        public MaszynyController(AppDbContext context) => _context = context;

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Maszyna>>> GetAll() =>
            await _context.Maszyny.Include(m => m.Wypozyczenia).ToListAsync();

        [HttpGet("{id}")]
        public async Task<ActionResult<Maszyna>> GetById(int id)
        {
            var maszyna = await _context.Maszyny
                .Include(m => m.Wypozyczenia)
                .FirstOrDefaultAsync(m => m.IdMaszyny == id);
            return maszyna == null ? NotFound() : maszyna;
        }

        [HttpPost]
        public async Task<ActionResult<Maszyna>> Create(Maszyna m)
        {
            _context.Maszyny.Add(m);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = m.IdMaszyny }, m);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Maszyna m)
        {
            if (id != m.IdMaszyny) return BadRequest();
            _context.Entry(m).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var maszyna = await _context.Maszyny.FindAsync(id);
            if (maszyna == null) return NotFound();
            _context.Maszyny.Remove(maszyna);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
