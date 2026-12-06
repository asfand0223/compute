using Compute.Api.Extensions;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddPersistence(builder.Configuration);
builder.Services.AddApplicationServices();
builder.Services.AddControllers();

var app = builder.Build();

app.MapGet("/health", () => "ok");
app.MapControllers();

app.Run();

public partial class Program;
