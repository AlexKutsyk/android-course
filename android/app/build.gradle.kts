plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val courseExportDir = rootProject.projectDir.parentFile.resolve("out")
val generatedCourseAssets = layout.buildDirectory.dir("generated/courseAssets")

android {
    namespace = "bot.grok.androidcourse"
    compileSdk = 35

    defaultConfig {
        applicationId = "bot.grok.androidcourse"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    sourceSets {
        getByName("main") {
            assets.srcDir(generatedCourseAssets)
        }
    }
}

val copyCourseAssets = tasks.register<Copy>("copyCourseAssets") {
    doFirst {
        if (!courseExportDir.resolve("index.html").isFile) {
            throw GradleException(
                "Static course export is missing. Run STATIC_EXPORT=1 npm run build in the repository root first.",
            )
        }
    }
    from(courseExportDir)
    into(generatedCourseAssets.map { it.dir("www") })
}

tasks.named("preBuild") {
    dependsOn(copyCourseAssets)
}

tasks.configureEach {
    if (name.startsWith("merge") && name.endsWith("Assets")) {
        dependsOn(copyCourseAssets)
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
