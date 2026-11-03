using Doctor.API.Swagger;
using Doctor.Service.DI;

namespace Doctor.API;

public class Program
{
    private const string CORS_POLICY = "AllowFrontendPolicy";
        
    public static async Task Main(string[] args)
    {
        DotNetEnv.Env.Load();
        
        var builder = WebApplication.CreateBuilder(args);

        #region CORS
        
        var allowedFrontendOrigins = builder.Configuration["CorsSettings:AllowedOrigins"]?
            .Split(';', StringSplitOptions.RemoveEmptyEntries)
            .Select(o => o.Trim())
            .ToArray() ?? Array.Empty<string>();

        builder.Services.AddCors(options =>
        {
            options.AddPolicy(name: CORS_POLICY,
                policy =>
                {
                    if (allowedFrontendOrigins.Length > 0)
                    {
                        policy.WithOrigins(allowedFrontendOrigins)
                            .AllowAnyHeader()
                            .AllowAnyMethod();
                    }
                });
        });
        
        #endregion
        
        builder.Services.AddControllers();
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddDoctorApplication(builder.Configuration);
        builder.Services.AddDoctorSwagger();
        
        var app = builder.Build();

        if (app.Environment.IsDevelopment())
        {
            app.UseDoctorSwagger();
        }

        app.UseHttpsRedirection();
        app.UseCors(CORS_POLICY);
        app.UseAuthorization();
        app.MapControllers();
        
        app.Run();
    }
}
