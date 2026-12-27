using Microsoft.AspNetCore.Mvc;
using Server.Rooms;

namespace Server.Controllers;

[ApiController]
[Route("rooms")]
public sealed class RoomsController : ControllerBase
{
    private readonly RoomVault _rooms;

    public RoomsController(RoomVault rooms)
    {
        _rooms = rooms;
    }

    [HttpPost]
    public ActionResult<Room> Create([FromBody] CreateRoomRequest request)
    {
        throw new NotImplementedException();
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(string id)
    {
        throw new NotImplementedException();
    }

    [HttpPut("{id}/users")]
    public IActionResult JoinRoom(string id, [FromBody] SetUsersRequest request)
    {
        throw new NotImplementedException();
    }
}

public sealed record CreateRoomRequest(string Name);

public sealed record SetUsersRequest(Guid UserId);
