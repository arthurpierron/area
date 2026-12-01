plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

// Demo for the defence: `./gradlew lint -Pa11yDemo` adds a layout with
// accessibility errors to the build, and lint MUST fail on it.
val a11yDemo = providers.gradleProperty("a11yDemo").isPresent

android {
    namespace = "com.area.mobile"
    compileSdk {
        version = release(37) { minorApiLevel = 1 }
    }

    defaultConfig {
        applicationId = "com.area.mobile"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }

    // The public Android debug key signs the release APK: demo only, never for a
    // store. These values are the published defaults, not secrets.
    signingConfigs {
        create("demo") {
            storeFile = file("debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("demo")
            isMinifyEnabled = false
        }
    }

    if (a11yDemo) {
        sourceSets.getByName("main").res.directories.add("src/a11yDemo/res")
    }

    lint {
        abortOnError = true
        warningsAsErrors = false
        // Accessibility and translation checks are errors, not warnings.
        error += listOf(
            "ContentDescription",
            "ClickableViewAccessibility",
            "LabelFor",
            "MissingTranslation",
        )
    }
}

dependencies {
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.material3)
    implementation(libs.androidx.activity.compose)

    testImplementation(libs.junit)
}
