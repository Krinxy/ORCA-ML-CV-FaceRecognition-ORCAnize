# syntax=docker/dockerfile:1
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG TARGETARCH=amd64
RUN apt-get update && (apt-get install -y --no-install-recommends libgtk-3-0t64 libatomic1 libdrm2 libx11-6 libfreetype6 libharfbuzz0b || apt-get install -y --no-install-recommends libgtk-3-0 libatomic1 libdrm2 libx11-6 libfreetype6 libharfbuzz0b) && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY .editorconfig Directory.Build.props ./
COPY config/lib/Orca.Config.csproj config/lib/
COPY config/lib/tests/Config.Tests.csproj config/lib/tests/
COPY ml/inference/OrcaInference.csproj ml/inference/
COPY ml/pipeline/Orca.Pipeline.csproj ml/pipeline/
COPY ml/tests/Inference.Tests/Inference.Tests.csproj ml/tests/Inference.Tests/
RUN dotnet restore ml/tests/Inference.Tests/Inference.Tests.csproj -p:OrcaArch=${TARGETARCH} && dotnet restore config/lib/tests/Config.Tests.csproj
COPY ml ml
COPY config config
RUN dotnet test config/lib/tests --no-restore -nologo && dotnet test ml/tests/Inference.Tests --no-restore -nologo -p:OrcaArch=${TARGETARCH}
RUN dotnet publish ml/inference -c Release --no-restore -p:OrcaArch=${TARGETARCH} -o /out

FROM mcr.microsoft.com/dotnet/runtime:10.0 AS base
RUN apt-get update && apt-get install -y --no-install-recommends --only-upgrade libc6 libc-bin && (apt-get install -y --no-install-recommends libgtk-3-0t64 libatomic1 libdrm2 libx11-6 libfreetype6 libharfbuzz0b || apt-get install -y --no-install-recommends libgtk-3-0 libatomic1 libdrm2 libx11-6 libfreetype6 libharfbuzz0b) && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /out .
ENTRYPOINT ["dotnet", "OrcaInference.dll"]

FROM base AS smoke
RUN dotnet OrcaInference.dll selftest && touch /app/.smoke-ok

FROM base AS final
COPY --from=smoke /app/.smoke-ok /app/.smoke-ok
USER $APP_UID
