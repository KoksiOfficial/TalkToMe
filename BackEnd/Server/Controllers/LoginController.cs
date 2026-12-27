using Microsoft.AspNetCore.Mvc;
using Server.Auth;
using Server.Rooms;

namespace Server.Controllers;

[ApiController]
[Route("[controller]")]
public class LoginController : ControllerBase
{
    private readonly JwtTokenBuilder _tokens;

    public LoginController(JwtTokenBuilder tokens)
    {
        _tokens = tokens;
    }

    [HttpPost]
    public ActionResult<string> Login([FromForm] string displayName)
    {
        var name = displayName?.Trim() ?? string.Empty;
        if (name.Length is < Room.MinNameLength or > Room.MaxNameLength)
        {
            return BadRequest();
        }

        var userId = Guid.NewGuid();
        var accessToken = _tokens.Build(userId, name);

        return Ok(accessToken);
    }
}
