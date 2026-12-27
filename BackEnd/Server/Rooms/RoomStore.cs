using System.Collections.Concurrent;

namespace Server.Rooms;
public class RoomVault
{
    private readonly ConcurrentDictionary<Guid, Room> _rooms = new();
    public RoomVault()
    {
        _rooms = new ConcurrentDictionary<Guid, Room>();
    }

    public Room Create(string name) {
        throw new NotImplementedException();
    }

    public bool Remove(Guid id) {
        throw new NotImplementedException();
    }

    public bool JoinRoom(Guid id, Guid userId) {
        throw new NotImplementedException();
    }
}