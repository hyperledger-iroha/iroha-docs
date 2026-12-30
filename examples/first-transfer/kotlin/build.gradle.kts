plugins {
    kotlin("jvm") version "2.4.21"
    application
}

repositories {
    mavenLocal()
    mavenCentral()
}

dependencies {
    implementation("org.hyperledger.iroha.sdk:core-jvm:0.1.0")
}

kotlin {
    jvmToolchain(21)
}

application {
    mainClass.set("TransferKt")
}
