using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

var frontendPath = Path.GetFullPath(
    Path.Combine(app.Environment.ContentRootPath, "..", "..", "FrontEnd"));
var frontendFiles = new PhysicalFileProvider(frontendPath);

var defaultFiles = new DefaultFilesOptions
{
    FileProvider = frontendFiles
};
defaultFiles.DefaultFileNames.Clear();
defaultFiles.DefaultFileNames.Add("reg.html");

app.UseDefaultFiles(defaultFiles);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = frontendFiles
});

app.UseAuthorization();

app.MapControllers();

app.Run();
