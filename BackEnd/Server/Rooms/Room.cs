using System.Diagnostics.CodeAnalysis;

namespace Server.Rooms;

public sealed class Room
{
    public const int MinNameLength = 3;
    public const int MaxNameLength = 20;
    public required Guid Id { get; init; }

    public required string Name { get; init; }

    public required DateTime Created { get; init; }

    public int Users { get; set; }

    [SetsRequiredMembers]
    public Room(string name)
    {
        Name = name;
        if (name.Length < MinNameLength || name.Length > MaxNameLength)
        {
            throw new ArgumentException("Name must be between 3 and 20 characters");
        }
        Id = Guid.NewGuid();
        Created = DateTime.UtcNow;
        Users = 0;
    }
}
