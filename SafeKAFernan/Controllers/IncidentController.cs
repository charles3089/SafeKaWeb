using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SafeKAFernan.Data;

namespace SafeKAFernan.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class IncidentController : ControllerBase
    {
        private readonly AppDbContext _context;

        public IncidentController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Incident
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var police = await _context.Police.ToListAsync();
            var ambulance = await _context.Ambulance.ToListAsync();
            var firestation = await _context.FireStation.ToListAsync();

            // Unify all 3 tables into one format for your charts
            var allIncidents = police.Select(p => new {
                Service = "Police",
                Timestamp = p.Timestamp,
                Location = p.Location
            })
                .Concat(ambulance.Select(a => new {
                    Service = "Ambulance",
                    Timestamp = a.Timestamp,
                    Location = a.Location
                }))
                .Concat(firestation.Select(f => new {
                    Service = "FireStation",
                    Timestamp = f.Timestamp,
                    Location = f.Location
                }));

            return Ok(allIncidents);
        }
    }
}
