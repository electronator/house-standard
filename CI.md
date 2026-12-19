# Building an Android app in this estate

Every Android app is built by one workflow, `.github/workflows/android-build.yml` in this
repository. A project does not copy the steps into its own repository; it adds a caller that
names this file, the commit it is pinned to, and the path to its Gradle project.

## The rule that produced the rest of this file

A check that has only ever been run in the direction that makes it fire has not been tested.

Every guard, alarm and diagnostic in the shared workflow has been made to fire on purpose,
and made to stay silent on a case where it should not fire, before it was trusted. One day of
this pipeline produced four of the same mistake: an alarm that fired on every project because
an unmatched glob made `ls` exit non-zero, a green that was never tried as red, a guard that
blocked a working step because it inspected the wrong tree, and a size problem diagnosed
without measuring what the size was made of.

Four rules came out of it:

- **Before a diagnostic goes in, run it on a case where it must be silent.** A diagnostic that
  fires on a normal case teaches the reader to skip it, and a reader who skips it will believe
  the wrong one. The SDK lines now print unconditionally, so a run cannot be silent about the
  path it took.
- **Measure what is big before choosing a smaller artifact.** A 30 MB debug APK whose native
  libraries total 60 KB across four ABIs is not an ABI problem; it is 42 MB of dex. A
  single-ABI build would have cost a run and changed nothing.
- **Split a file into parts when the parts fit the transfer and there is a route at the far
  end; do not split when the parts fit and there is still no route.** Say which case you are
  in when you split, so the next reader knows why it was acceptable this time.
- **A green that was never tested as red is the same defect as a red that never ran.** Both
  leave a reader unable to tell a passing check from an absent one. This pipeline has one of
  each from the same day: an SDK alarm that fired on every project because an unmatched glob
  made `ls` exit non-zero, so the red carried no information and still reached a report as a
  finding, and a guard added above the android preflight in `scripts/gate.py` in
  offline-book-ecosystem (37ab4e6, reverted in e3fb4e4) that read `android/app/build.gradle.kts`
  at the repository root for the factory's `__APPLICATION_ID__` and `__VERSION_CODE__`
  placeholders and exited 8 with a sentence saying `android/` is the factory's template rather
  than a buildable project, naming `factory.py` as the substituter. The android step it
  guarded builds a project the factory generates into its own work directory - `test-android.sh`
  says so on line 2 - so the guard read the template, fired before the generation it was meant
  to guard, and blocked a step that had run green three times that day. The rule for both is
  the same one: make the check fail on purpose once, and make it pass on purpose once, before
  anybody trusts what it says.

  The pair belongs together because both checks were right about a fact and wrong about what
  they were checking. A guard that reads a file at a path rather than the artifact the step
  actually builds will fire on the wrong object and look like diligence.

  The same rule applies to GitHub itself: **verify a commit against that commit's sha, never
  against `main`.** A check that reads `main` and calls it a commit can be right about the file
  and wrong about the tree. `raw.githubusercontent.com` served a stale copy of this file for
  minutes after a correct commit, and the first reading said the rule was missing when it was
  not; the commit was read a second time at its own sha and the rule was there.

## The emulator is part of the toolchain, and it is not pinned

The Android emulator on the build box is **37.3.10, build 16970787**. Nothing in these repositories
pins it: it arrives with the SDK image and it can change in either direction without a commit here.
A defect that only appears inside a third-party action can therefore arrive, or leave, without any
change in this estate.

One did. The emulator died half a second in with adb never seeing a device, and the cause was
SIGPIPE: the action launched it as `sh -c "emulator ... &"`, that shell exited at once, the reader of
the child's stdout pipe closed, and the emulator died at its next log line with exit 141. The fix
belongs in the workflow that starts the emulator - its log goes to a file - and not in an older
emulator version, because regressing every project's SDK to suit one action's shape is the wrong
trade.

Record the version next to the finding whenever a defect turns out to live in the toolchain rather
than in the code.

## When a step's log is truncated

A step that prints a lot is cut off in the web view - "This step has been truncated due to its
large size" - and the line that explains the failure is usually inside the cut. The runner still
has all of it. Gradle keeps its own daemon log on the box at
`_diag/../_gradle/daemon/<gradle-version>/daemon-*.out.log`, relative to the runner's directory
(for example `/opt/actions-runner-<repo>/_gradle/daemon/...`): outside the workspace, so it
outlives a cleaned checkout, and written by the daemon rather than by the step, so it survives a
step that was killed by its timeout. Read it there.

The failure-log upload in the shared workflow is a convenience on top of that, not the only
route. A repository whose own workflow has no such step is not out of evidence.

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
SDK at `/opt/android-sdk` usable, gives the build a private temp directory, prints the SDK path it
resolved and whether that is the system SDK, runs `:module:assembleDebug`, fails if no APK came out, and uploads it as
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

`3687d042159b7dde14011667a4f6f0c28e60d79f`, carried by all six callers: bookverse, quran-offline,
kanz-almohamy, waraqa-reader, docscan and sekka. Each one names that sha in its own caller file,
not a branch and not a tag. The pin moves by rolling it out one caller at a time.

Two of them are worth knowing about when reading a run. docscan's default branch is `master`, so a
change committed to `main` there produces a run of the old workflow and looks like a change that
did nothing. sekka calls the workflow twice, for its customer and captain builds.
