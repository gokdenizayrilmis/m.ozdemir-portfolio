using Clinic.Application.Features.AdminUsers;
using Clinic.Domain.Constants;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Clinic.WebAPI.Controllers;

// Route: api/adminusers (inherited from BaseApiController)
[Authorize]
public class AdminUsersController : BaseApiController
{
    public AdminUsersController(IMediator mediator) : base(mediator)
    {
    }

    [HttpGet]
    [EnableRateLimiting(RateLimitPolicies.AdminRead)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken = default)
    {
        var result = await Mediator.Send(new GetAdminUsersQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.AuthSensitive)]
    public async Task<IActionResult> Create(
        [FromBody] CreateAdminUserCommand command,
        CancellationToken cancellationToken = default)
    {
        var result = await Mediator.Send(command, cancellationToken);
        return result.IsSuccess
            ? StatusCode(StatusCodes.Status201Created, result)
            : Conflict(result);
    }
}
