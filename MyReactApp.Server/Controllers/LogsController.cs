using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyReactApp.Server.Models;
using MyReactApp.Server.Services;
using System;
using System.Threading.Tasks;

namespace MyReactApp.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class LogsController : ControllerBase
    {
        private readonly MongoLogService _logService;

        public LogsController(MongoLogService logService)
        {
            _logService = logService;
        }

        public class LogDto
        {
            public string? Level { get; set; }
            public string? Message { get; set; }
            public object? Details { get; set; }
            public DateTime? Timestamp { get; set; }
            public string? Source { get; set; }
        }

        // POST: api/logs
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] LogDto entry)
        {
            Console.WriteLine("[LogsController] POST /api/logs called");
            if (entry == null)
            {
                Console.WriteLine("[LogsController] Body null");
                return BadRequest(new { message = "Brak danych logu." });
            }

            Console.WriteLine($"[LogsController] Received log: Level={entry.Level} Message={entry.Message} Source={entry.Source}");

            var doc = new LogDocument
            {
                Level = entry.Level,
                Message = entry.Message,
                Details = entry.Details,
                Timestamp = entry.Timestamp ?? DateTime.UtcNow,
                Source = entry.Source
            };

            try
            {
                await _logService.InsertAsync(doc);
                return NoContent();
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine("[LogsController] Mongo insert error: " + ex);
                return StatusCode(500, new { message = "Błąd zapisu logu.", detail = ex.Message });
            }
        }

        // GET: api/logs/recent?limit=20
        [HttpGet("recent")]
        public async Task<IActionResult> GetRecent([FromQuery] int limit = 50)
        {
            try
            {
                var items = await _logService.GetRecentAsync(limit);
                return Ok(items);
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine("[LogsController] Mongo read error: " + ex);
                return StatusCode(500, new { message = "Błąd odczytu logów.", detail = ex.Message });
            }
        }

        // TEST: GET api/logs/testinsert
        // Wstawia przykładowy dokument bez potrzeby POST z klienta.
        [HttpGet("testinsert")]
        public async Task<IActionResult> TestInsert()
        {
            Console.WriteLine("[LogsController] GET /api/logs/testinsert called");
            var doc = new LogDocument
            {
                Level = "info",
                Message = "Testowy wpis z endpointu testinsert",
                Details = new { by = "testinsert", time = DateTime.UtcNow },
                Timestamp = DateTime.UtcNow,
                Source = "testendpoint"
            };

            try
            {
                await _logService.InsertAsync(doc);
                Console.WriteLine("[LogsController] Test insert succeeded");
                return Ok(new { inserted = true });
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine("[LogsController] Test insert failed: " + ex);
                return StatusCode(500, new { message = "Błąd podczas testowego zapisu.", detail = ex.Message });
            }
        }
    }
}