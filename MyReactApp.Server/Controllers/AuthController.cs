using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using MyReactApp.Server.Models;
using MyReactApp.Server.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace MyReactApp.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<IdentityUser> _userManager;
        private readonly IConfiguration _configuration;
        private readonly MongoLogService _mongoLogService;

        public AuthController(
            UserManager<IdentityUser> userManager, 
            IConfiguration configuration,
            MongoLogService mongoLogService)
        {
            _userManager = userManager;
            _configuration = configuration;
            _mongoLogService = mongoLogService;
        }

        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginViewModel model)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var userAgent = Request.Headers["User-Agent"].ToString();

            try
            {
                var user = await _userManager.FindByNameAsync(model.Email);

                if (user == null || !await _userManager.CheckPasswordAsync(user, model.Password))
                {
                    // Loguj nieudane logowanie
                    await _mongoLogService.InsertAsync(new LogDocument
                    {
                        Level = "Warning",
                        Message = "Nieudane logowanie",
                        Details = new
                        {
                            Email = model.Email,
                            IpAddress = ipAddress,
                            UserAgent = userAgent,
                            Success = false,
                            Reason = "Niepoprawny login lub hasło"
                        },
                        Timestamp = DateTime.UtcNow,
                        Source = "AuthController.Login"
                    });

                    return Unauthorized("Niepoprawny login lub hasło");
                }

                var userRoles = await _userManager.GetRolesAsync(user);

                var claims = new List<Claim>
                {
                    new Claim(ClaimTypes.Name, user.Email),
                    new Claim(ClaimTypes.NameIdentifier, user.Id)
                };

                foreach (var role in userRoles)
                {
                    claims.Add(new Claim(ClaimTypes.Role, role));
                }

                var jwtSettings = _configuration.GetSection("Jwt");
                var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]));
                var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

                var token = new JwtSecurityToken(
                    issuer: jwtSettings["Issuer"],
                    audience: jwtSettings["Audience"],
                    claims: claims,
                    expires: DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpiresInMinutes"])),
                    signingCredentials: creds
                );

                // Loguj udane logowanie
                await _mongoLogService.InsertAsync(new LogDocument
                {
                    Level = "Information",
                    Message = "Udane logowanie",
                    Details = new
                    {
                        UserId = user.Id,
                        Email = user.Email,
                        IpAddress = ipAddress,
                        UserAgent = userAgent,
                        Success = true,
                        Roles = userRoles.ToList()
                    },
                    Timestamp = DateTime.UtcNow,
                    Source = "AuthController.Login"
                });

                return Ok(new
                {
                    token = new JwtSecurityTokenHandler().WriteToken(token),
                    expires = token.ValidTo,
                    user = new
                    {
                        id = user.Id,
                        email = user.Email,
                        roles = userRoles
                    }
                });
            }
            catch (Exception ex)
            {
                // Loguj błąd systemu
                await _mongoLogService.InsertAsync(new LogDocument
                {
                    Level = "Error",
                    Message = "Błąd podczas logowania",
                    Details = new
                    {
                        Email = model.Email,
                        IpAddress = ipAddress,
                        UserAgent = userAgent,
                        Error = ex.Message,
                        StackTrace = ex.StackTrace
                    },
                    Timestamp = DateTime.UtcNow,
                    Source = "AuthController.Login"
                });

                return StatusCode(500, "Wewnętrzny błąd serwera");
            }
        }

        [Authorize]
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userEmail = User.FindFirstValue(ClaimTypes.Name);
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var userAgent = Request.Headers["User-Agent"].ToString();

            try
            {
                // Loguj wylogowanie
                await _mongoLogService.InsertAsync(new LogDocument
                {
                    Level = "Information",
                    Message = "Wylogowanie użytkownika",
                    Details = new
                    {
                        UserId = userId,
                        Email = userEmail,
                        IpAddress = ipAddress,
                        UserAgent = userAgent,
                        Success = true
                    },
                    Timestamp = DateTime.UtcNow,
                    Source = "AuthController.Logout"
                });

                return Ok(new { message = "Wylogowano pomyślnie" });
            }
            catch (Exception ex)
            {
                // Loguj błąd wylogowania
                await _mongoLogService.InsertAsync(new LogDocument
                {
                    Level = "Error",
                    Message = "Błąd podczas wylogowania",
                    Details = new
                    {
                        UserId = userId,
                        Email = userEmail,
                        IpAddress = ipAddress,
                        UserAgent = userAgent,
                        Error = ex.Message,
                        StackTrace = ex.StackTrace
                    },
                    Timestamp = DateTime.UtcNow,
                    Source = "AuthController.Logout"
                });

                return StatusCode(500, "Błąd podczas wylogowania");
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("logs")]
        public async Task<IActionResult> GetAuthLogs([FromQuery] int limit = 50)
        {
            try
            {
                var logs = await _mongoLogService.GetRecentAsync(limit);
                
                // Filtruj tylko logi związane z autoryzacją
                var authLogs = logs.Where(log => 
                    log.Source != null && log.Source.StartsWith("AuthController")).ToList();

                return Ok(authLogs);
            }
            catch (Exception ex)
            {
                await _mongoLogService.InsertAsync(new LogDocument
                {
                    Level = "Error",
                    Message = "Błąd podczas pobierania logów autoryzacji",
                    Details = new { Error = ex.Message },
                    Timestamp = DateTime.UtcNow,
                    Source = "AuthController.GetAuthLogs"
                });

                return StatusCode(500, $"Błąd pobierania logów: {ex.Message}");
            }
        }
    }
}
