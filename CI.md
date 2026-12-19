# Building an Android app in this estate

Every Android app is built by one workflow, `.github/workflows/android-build.yml` in this
repository. A project does not copy the steps into its own repository; it adds a caller that
names this file, the commit it is pinned to, and the path to its Gradle project.

## Adding an app

Create `.github/workflows/android.yml` in the app's repository:

```yaml
name: Android build

on:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  apk:
    uses: electronator/house-standard/.github/workflows/android-build.yml@<full commit sha>
    with:
      app-dir: android          # the directory holding settings.gradle
      module: app               # optional, defaults to app
      gradle-args: ""           # optional, e.g. -PAPI_BASE=https://example.com
```

Then register the self-hosted runner to that repository (Settings → Actions → Runners → New
self-hosted runner, labels `self-hosted`, `Linux`, `X64`, `server-ci`) and run the workflow
once by hand. A caller in a repository with no runner queues forever and produces nothing;
that is the first thing to check when a run does not start.

What the shared workflow does: checks out, sets up JDK 17 and Gradle, makes the root-owned
SDK at `/opt/android-sdk` usable, gives the build a private temp directory, runs
`:module:assembleDebug`, fails if no APK came out, and uploads it as
`<owner>-<repo>-<full sha>-debug-apk`. It needs no keystore and no secrets, because a debug
APK is signed with the debug key Gradle generates.

## The two rules about the runner

The runner is one machine, `electronator-server-1`, and it also serves the live products. A
self-hosted runner executes whatever the calling workflow tells it to, so what can reach it
is a security question and not a convenience one.

**Pin the reference to a full commit SHA.** Not `@main`, not a tag. This repository is
public: a branch reference would let a change here silently change what executes on that
server, and a tag can be moved. When the workflow changes, the new SHA is rolled out one
caller at a time, which is also what makes a bad change visible in one place.

**Never point a public repository at this workflow.** The runner is registered per
repository, so today only the repositories it was added to can reach it. If a repository
with the runner is ever made public, its `pull_request` trigger becomes an open door: on a
private repository that trigger is reachable only by people who already have write access,
and on a public one it is reachable by anyone, fork included. bookverse carries that trigger
in its own `android.yml`. **If bookverse is ever made public, remove its `pull_request`
trigger first.** Nobody making that change will think about the runner.

## What a green run means

A green run means an installable debug APK exists and was uploaded. It does not mean the app
runs. That is a separate check, done by installing the APK on a device or emulator and
opening it.

The workflow fails rather than reporting success when the build fails, when the output
directory is missing, and when no APK over 100 KB was produced. A job that goes green over an
empty output directory is the failure mode this exists to prevent.

## Current pin

`e1ae3aa7c612c90d25b8d84e889fbace698ee7c3`
