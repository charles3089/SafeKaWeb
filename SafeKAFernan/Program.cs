using Microsoft.EntityFrameworkCore;
using SafeKAFernan.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ✅ Register DbContext with SQL Server
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    // Keep swagger available but not as the default landing page
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

// ✅ Serve static files from wwwroot
app.UseStaticFiles();

// ✅ Redirect root URL "/" to page.html
app.MapGet("/", async context =>
{
    context.Response.Redirect("/page.html");
});

// ✅ Map controllers
app.MapControllers();

app.Run();
