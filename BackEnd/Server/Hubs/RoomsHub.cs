using Microsoft.AspNetCore.SignalR;
using Server.Rooms;

namespace Server.Hubs;

public sealed class RoomsHub : Hub
{
    private readonly RoomVault _rooms;

    public RoomsHub(RoomVault rooms)
    {
        _rooms = rooms;
    }

    public override async Task OnConnectedAsync()
    {
        await base.OnConnectedAsync();
    }
}
