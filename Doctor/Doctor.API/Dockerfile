FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
USER $APP_UID
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["Doctor/Doctor.API/Doctor.API.csproj", "Doctor/Doctor.API/"]
COPY ["Doctor/Doctor.Application/Doctor.Application.csproj", "Doctor/Doctor.Application/"]
COPY ["Doctor/Doctor.Domain/Doctor.Domain.csproj", "Doctor/Doctor.Domain/"]
COPY ["Shared/Shared.Persistence/Shared.Persistence.csproj", "Shared/Shared.Persistence/"]
COPY ["Doctor/Doctor.Contracts/Doctor.Contracts.csproj", "Doctor/Doctor.Contracts/"]
COPY ["Shared/Shared.Extensions/Shared.Extensions.csproj", "Shared/Shared.Extensions/"]
COPY ["Doctor/Doctor.Persistence/Doctor.Persistence.csproj", "Doctor/Doctor.Persistence/"]
RUN dotnet restore "Doctor/Doctor.API/Doctor.API.csproj"
COPY . .
WORKDIR "/src/Doctor/Doctor.API"
RUN dotnet build "./Doctor.API.csproj" -c $BUILD_CONFIGURATION -o /app/build

FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "./Doctor.API.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "Doctor.API.dll"]
