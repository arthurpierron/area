# syntax=docker/dockerfile:1
# Client mobile AREA : build de l'APK Android (release) dans Docker.
# Aucun secret n'est nécessaire au build. L'APK release est signé avec la clé
# de debug Android publique du template (android/app/debug.keystore) : il
# convient à une démo ou un émulateur, pas à un store.
#
# Deux étages : l'étage `build` contient le SDK Android, le NDK, Gradle et les
# sources (plusieurs Go) ; l'image finale ne garde que l'APK, sans SDK ni
# sources, et le recopie dans un volume monté sur /apk.
#
# MOBILE_ABIS : architectures natives compilées. Défaut arm64-v8a (vrais
# téléphones) ; utiliser `arm64-v8a,x86_64` pour un émulateur x86_64.
# Image de build amd64 uniquement : un hôte arm64 l'exécute en émulation.

FROM reactnativecommunity/react-native-android:v22.0 AS build
ARG MOBILE_ABIS=arm64-v8a

# Le projet Gradle épingle ce NDK (ndkVersion), absent de l'image de base.
RUN yes | sdkmanager "ndk;27.1.12297006" >/dev/null

WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run lint && npm run typecheck && npm test

# Le cache Gradle n'entre pas dans la couche : l'APK est donc copié dans /out
# dans la même commande.
RUN --mount=type=cache,target=/root/.gradle \
    cd android && chmod +x gradlew \
    && ./gradlew assembleRelease --no-daemon -PreactNativeArchitectures=$MOBILE_ABIS \
    && mkdir -p /out \
    && cp app/build/outputs/apk/release/app-release.apk /out/client.apk

FROM busybox:1.37
COPY --from=build /out/client.apk /out/client.apk
CMD ["cp", "/out/client.apk", "/apk/client.apk"]
