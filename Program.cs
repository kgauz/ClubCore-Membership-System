using Microsoft.EntityFrameworkCore;
using ClubMembershipAPI.Data;
using ClubMembershipAPI.Models;
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
var databaseUrl = builder.Configuration["DATABASE_URL"];

builder.Services.AddDbContext<AppDbContext>(options =>
{
    if (!string.IsNullOrEmpty(databaseUrl))
    {
        var uri = new Uri(databaseUrl);
        var userInfo = uri.UserInfo.Split(':', 2);

        var connectionString = new Npgsql.NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Username = Uri.UnescapeDataString(userInfo[0]),
            Password = Uri.UnescapeDataString(userInfo[1]),
            Database = uri.AbsolutePath.TrimStart('/'),
            SslMode = Npgsql.SslMode.Require,
        };

        options.UseNpgsql(connectionString.ConnectionString);
    }
    else
    {
        options.UseSqlite("Data Source=clubmembers.db");
    }
});


List<string> ValidateMember(Member member)
{
    var context = new ValidationContext(member);
    var results = new List<ValidationResult>();

    Validator.TryValidateObject(member, context, results, true);

    return results.Select(result => result.ErrorMessage ?? "Invalid input.").ToList();
}

builder.Services.AddOpenApi();

var allowedOrigins = new List<string>
{
    "http://localhost:5173"
};

var frontendUrl = builder.Configuration["FRONTEND_URL"];

if (!string.IsNullOrWhiteSpace(frontendUrl))
{
    allowedOrigins.Add(frontendUrl.TrimEnd('/'));
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactClient", policy =>
    {
        policy.WithOrigins(allowedOrigins.ToArray())
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("ReactClient");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// app.UseHttpsRedirection();

//AppDbContext db gives the endpoint access to the database.
app.MapGet("/members", async (AppDbContext db) =>
    await db.Members.ToListAsync());


// GET: Retrieve one member by ID
app.MapGet("/members/{id:int}", async (int id, AppDbContext db) =>
{
    var member = await db.Members.FindAsync(id);

    if (member == null)
    {
        return Results.NotFound();
    }

    return Results.Ok(member);
});

    //This will allow us to add new club members to the database.
app.MapPost("/members", async (Member member, AppDbContext db) =>
{
    var errors = ValidateMember(member);

    if (errors.Count > 0)
    {
        return Results.BadRequest(errors);
    }

    db.Members.Add(member);
    await db.SaveChangesAsync();

    return Results.Created($"/members/{member.Id}", member);
});

app.MapPut("/members/{id}", async (int id, Member updatedMember, AppDbContext db) =>
{
    var errors = ValidateMember(updatedMember);

    if (errors.Count > 0)
    {
        return Results.BadRequest(errors);
    }

    var member = await db.Members.FindAsync(id);

    if (member == null)
    {
        return Results.NotFound();
    }

    member.Name = updatedMember.Name;
    member.Email = updatedMember.Email;
    member.MembershipType = updatedMember.MembershipType;

    await db.SaveChangesAsync();

    return Results.Ok(member);
});

app.MapDelete("/members/{id}", async (int id, AppDbContext db) =>
{
    var member = await db.Members.FindAsync(id);

    if (member == null)
    {
        return Results.NotFound();
    }

    db.Members.Remove(member);
    await db.SaveChangesAsync();

    return Results.Ok("Member deleted successfully.");
});


var port = Environment.GetEnvironmentVariable("PORT") ?? "10000";
app.Run($"http://0.0.0.0:{port}");