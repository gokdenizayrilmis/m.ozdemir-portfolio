# Stage 1: Build & Publish (.NET 10 SDK)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy solution and project files first for optimal Docker layer caching
COPY Clinic-MustafaOzdemir.slnx ./
COPY Core/Clinic.Domain/Clinic.Domain.csproj Core/Clinic.Domain/
COPY Core/Clinic.Application/Clinic.Application.csproj Core/Clinic.Application/
COPY Infrastructure/Clinic.Infrastructure/Clinic.Infrastructure.csproj Infrastructure/Clinic.Infrastructure/
COPY Infrastructure/Clinic.Persistence/Clinic.Persistence.csproj Infrastructure/Clinic.Persistence/
COPY Presentation/Clinic.WebAPI/Clinic.WebAPI.csproj Presentation/Clinic.WebAPI/

RUN dotnet restore Presentation/Clinic.WebAPI/Clinic.WebAPI.csproj

# Copy the rest of the backend source code
COPY . .

# Publish Release build
RUN dotnet publish Presentation/Clinic.WebAPI/Clinic.WebAPI.csproj -c Release -o /app/publish --no-restore

# Stage 2: Runtime (.NET 10 ASP.NET Runtime)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

# Images committed under wwwroot/uploads become a read-only seed. The real uploads directory
# is the Render persistent disk mounted at StorageSettings__UploadsPath; on boot the entrypoint
# copies the seed onto it without overwriting existing files.
RUN if [ -d /app/wwwroot/uploads ]; then mv /app/wwwroot/uploads /app/uploads-seed; fi \
    && mkdir -p /app/wwwroot/uploads \
    && chown "$APP_UID:$APP_UID" /app/wwwroot/uploads

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh \
    && chmod 0755 /usr/local/bin/docker-entrypoint.sh

ENV ASPNETCORE_ENVIRONMENT=Production \
    StorageSettings__UploadsPath=/app/wwwroot/uploads
EXPOSE 8080

# No `USER $APP_UID` here on purpose: Render mounts the disk as root, so the entrypoint needs
# root once to chown it. It then execs the API as $APP_UID via setpriv (non-root at runtime).
# Render: leave the service's "Docker Command" empty so this ENTRYPOINT/CMD is used.
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["dotnet", "Clinic.WebAPI.dll"]
