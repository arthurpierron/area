# syntax=docker/dockerfile:1
# Client mobile AREA : build de l'APK Android (release) dans Docker.
# Application Kotlin + Jetpack Compose. Aucun secret n'est nécessaire au build.
# L'APK release est signé avec la clé de debug Android publique
# (app/debug.keystore) : il convient à une démo ou un émulateur, pas à un store.
#
# Deux étages : l'étage `build` contient le JDK, le SDK Android, Gradle et les
# sources ; l'image finale ne garde que l'APK, sans SDK ni sources, et le
# recopie dans un volume monté sur /apk.
# Image de build amd64 uniquement : un hôte arm64 l'exécute en émulation.

FROM eclipse-temurin:17.0.17_10-jdk-noble AS build

# Versions épinglées. Les sommes SHA-1 des outils en ligne de commande viennent
# du manifeste officiel https://dl.google.com/android/repository/repository2-3.xml
ARG CMDLINE_TOOLS_VERSION=15859902
ARG CMDLINE_TOOLS_SHA1=040d3996a65543d22ec4bf73e4c37aa37a8d4af4
ARG ANDROID_PLATFORM=android-37.1
ARG ANDROID_BUILD_TOOLS=37.0.0

ENV ANDROID_HOME=/opt/android-sdk
ENV PATH="${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/build-tools/${ANDROID_BUILD_TOOLS}"

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl unzip \
    && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL -o /tmp/cmdline-tools.zip \
        "https://dl.google.com/android/repository/commandlinetools-linux-${CMDLINE_TOOLS_VERSION}_latest.zip" \
    && echo "${CMDLINE_TOOLS_SHA1}  /tmp/cmdline-tools.zip" | sha1sum -c - \
    && mkdir -p "${ANDROID_HOME}/cmdline-tools" \
    && unzip -q /tmp/cmdline-tools.zip -d "${ANDROID_HOME}/cmdline-tools" \
    && mv "${ANDROID_HOME}/cmdline-tools/cmdline-tools" "${ANDROID_HOME}/cmdline-tools/latest" \
    && rm /tmp/cmdline-tools.zip \
    && yes | sdkmanager --licenses >/dev/null \
    && sdkmanager "platforms;${ANDROID_PLATFORM}" "build-tools;${ANDROID_BUILD_TOOLS}" >/dev/null

WORKDIR /app
COPY . .

# Le cache Gradle n'entre pas dans la couche : l'APK est donc copié dans /out
# dans la même commande. lint, tests unitaires et build échouent le build.
RUN --mount=type=cache,target=/root/.gradle \
    chmod +x gradlew \
    && ./gradlew lint testDebugUnitTest assembleRelease --no-daemon \
    && mkdir -p /out \
    && cp app/build/outputs/apk/release/app-release.apk /out/client.apk

FROM busybox:1.37
COPY --from=build /out/client.apk /out/client.apk
CMD ["cp", "/out/client.apk", "/apk/client.apk"]
