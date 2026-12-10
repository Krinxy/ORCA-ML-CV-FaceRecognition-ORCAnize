# syntax=docker/dockerfile:1
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY .editorconfig Directory.Build.props ./
COPY config/lib/Orca.Config.csproj config/lib/
COPY app/gateway/Orca.Gateway.csproj app/gateway/
COPY app/gateway/tests/Gateway.Tests.csproj app/gateway/tests/
RUN dotnet restore app/gateway/tests/Gateway.Tests.csproj
COPY config config
COPY app/gateway app/gateway
RUN dotnet test app/gateway/tests --no-restore -nologo
RUN dotnet publish app/gateway -c Release --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
ARG ORCA_VERSION=dev
ENV ORCA_VERSION=$ORCA_VERSION ASPNETCORE_URLS=http://+:8080 ORCA_CONFIG_DIR=/app/config
RUN apt-get update && apt-get install -y --no-install-recommends --only-upgrade libc6 libc-bin && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /out .
COPY config/config.yaml config/params.yaml /app/config/
ENTRYPOINT ["dotnet", "Orca.Gateway.dll"]

FROM base AS smoke
RUN dotnet Orca.Gateway.dll selftest && touch /app/.smoke-ok

FROM base AS final
COPY --from=smoke /app/.smoke-ok /app/.smoke-ok
USER $APP_UID
