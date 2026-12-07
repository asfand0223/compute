# ---------- build the React app ----------
FROM node:24-alpine AS client
WORKDIR /src
COPY client/package*.json ./
RUN npm ci
COPY client/ .
RUN npm run build

# ---------- build the .NET app ----------
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS server
WORKDIR /src
COPY server/Compute.Api/Compute.Api.csproj Compute.Api/
RUN dotnet restore Compute.Api/Compute.Api.csproj
COPY server/ .
RUN dotnet publish Compute.Api/Compute.Api.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

# ---------- runtime image ----------
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=server /app/publish .
COPY --from=client /src/build/client ./wwwroot
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "Compute.Api.dll"]
