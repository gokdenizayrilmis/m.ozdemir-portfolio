using System.Text.RegularExpressions;
using Clinic.Application.Common.Interfaces;
using Clinic.Domain.Entities;
using Clinic.Persistence.Context;
using MongoDB.Bson;
using MongoDB.Driver;

namespace Clinic.Persistence.Repositories;

public class TreatmentRepository : BaseSlugMongoRepository<Treatment>, ITreatmentRepository
{
    public TreatmentRepository(MongoDbContext context)
        : base(context.Treatments)
    {
    }

    public async Task<bool> IsCoverImageInUseAsync(
        string normalizedMediaPath,
        string? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(normalizedMediaPath))
            return false;

        var escaped = Regex.Escape(normalizedMediaPath.Trim());
        var filter = Builders<Treatment>.Filter.Eq(x => x.IsDeleted, false)
                   & Builders<Treatment>.Filter.Regex(x => x.CoverImageUrl, new BsonRegularExpression($"{escaped}$", "i"));

        if (!string.IsNullOrWhiteSpace(excludeId))
        {
            filter &= Builders<Treatment>.Filter.Ne(x => x.Id, excludeId);
        }

        return await Collection.Find(filter).AnyAsync(cancellationToken);
    }

    public async Task<List<Treatment>> GetAllAsync(string? categorySlug = null, bool onlyPublished = true, CancellationToken cancellationToken = default)
    {
        var builder = Builders<Treatment>.Filter;
        var filter = builder.Eq(x => x.IsDeleted, false);

        if (onlyPublished)
        {
            filter &= builder.Eq(x => x.IsPublished, true);
        }

        if (!string.IsNullOrWhiteSpace(categorySlug))
        {
            filter &= builder.Eq(x => x.CategorySlug, NormalizeSlug(categorySlug));
        }

        return await Collection
            .Find(filter)
            .SortBy(x => x.DisplayOrder)
            .ThenBy(x => x.Title)
            .ToListAsync(cancellationToken);
    }
}
