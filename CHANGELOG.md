# Changelog

All notable changes to GermanDubI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this
project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

During `0.x` the project file format and the HTTP API are still evolving; breaking changes
may occur in MINOR releases and are always listed here.

## [Unreleased]

## [0.6.0] - 2026-12-14

### Security

- Update the frontend lockfile to cross-spawn 7.1.2 and minimatch 11.0.10 to address
  the advisories reported by Dependabot and pnpm audit.

### Changed

- Require Python 3.14 for the application, development environment, and containers.
  Python 3.12 and 3.13 installations need to recreate their environment with Python 3.14.
- Refresh the Python, Node.js, pnpm, frontend, and CI dependencies while keeping the
  compatible CUDA 12, PyAV, and TypeScript pins.
- Report combined Python and frontend line and branch coverage in CI and publish
  the measured values in the README.

### Fixed

- Use the supported Piper module name for German speech synthesis with Piper 1.9.

### Documentation

- Update the development and container guides for Python 3.14 and move screenshots
  and the original container announcement under `docs/`.

## [0.5.8] - 2026-11-27

### Documentation

- Add README badges for the public Docker image, dependency audit, and application stack.
- Record the Compose verification of the public image.
- Clarify how to push a single release tag, recover from a failed run, and enable additional registries.

## [0.5.7] - 2026-11-27

### Security

- Update OpenTelemetry API to 1.45.2 to resolve GHSA-mf5v-w3w3-f6cg.
- Resolve patched minimatch versions through the frontend dependency tree and remove the
  temporary override for GHSA-g3hv-75wg-m249.
- Audit Python lockfile exports without downloading provider wheels.

### Fixed

- Pin PyAV to 18.1.1 so the released faster-whisper can decode audio for local transcription.

### Changed

- Refresh Python and frontend dependencies, including yt-dlp, FastAPI, SQLAlchemy, Vite,
  Vitest, and Playwright. Update Node to 24.22.3, pnpm to 12.23.0, and container uv to 0.13.10.
- Pin GitHub Actions to verified release commits.

### Documentation

- Describe GermanDubI as a working browser app with a published Docker image.
- Clarify where release artifacts are published and how to verify the container image.

## [0.5.6] - 2026-11-05

### Security

- Update vulnerable backend and frontend lockfile packages and refresh the dependency audit.

### Changed

- Refresh backend and frontend dependencies, including FastAPI, SQLAlchemy, React,
  React Query, Vitest and the Vite React plugin.
- Retain the supported CUDA 12 provider stack and TypeScript compatibility pin.

## [0.5.5] - 2026-10-11

A maintenance release: every open security advisory closed, two fixes, and a release
pipeline that can no longer publish half a release.

### Security

- The frontend dependency audit is green again, with no findings at any severity. Since
  late September it had reported eighteen advisories, eight of them high, all in build and
  test tooling rather than in the bundle: brace-expansion (GHSA-qhr7-859c-m2p7,
  GHSA-6j4f-fj2g-mc7p and others) under eslint and openapi-typescript, source-map-js
  (GHSA-68fv-2mgg-jv7q) under vite and jsdom, and undici under jsdom. Every one was
  already fixed upstream within the ranges the tools declare; the lockfile simply still
  held the old releases. Regenerating it was the whole fix, and it also made the js-yaml
  override from 0.5.4 unnecessary: `@redocly/openapi-core` 1.34.20 ships the fixed
  js-yaml itself, so the override is gone.
- urllib3 moves to 2.8.0, closing two high advisories (GHSA-8988-9cw3-xx77,
  GHSA-vxq7-64xx-v4gw); mako and virtualenv move to their fixed releases with it.
- The provider stacks move from torch 2.2.2 to 2.10.0, closing a critical advisory against
  `torch.load` (GHSA-53q9-r3pm-6pq6) and four others. The lockfile resolved for every
  platform, and demucs caps torch below 2.3 on Intel macOS, which held every platform
  there; it now resolves for Linux only, the supported platform. 2.10.0 is the last
  release on the CUDA 12 libraries; cuDNN moves from 8.9 to 9.10 with it. One low torch
  advisory, three without a fix, and one in stanza (pinned exactly by argostranslate) are
  open and assessed in the project plan.
- Dependabot security updates are enabled. An advisory against a pinned dependency now
  opens a pull request that has to pass CI, instead of waiting for someone to notice a
  red audit. Routine version bumps stay manual.

### Changed

- Dependencies are at their current releases, among them SQLAlchemy 2.1.4, FastAPI
  0.143.0, pydantic 2.14.0, ruff 0.17.0, React 19.3.0, vite 8.3.4, vitest 5.0.3, eslint
  10.12.0, Playwright 1.64.0 and pnpm 12.11.2. Node moves to 24.21.0 now that its official
  container image is published, and the image builds with uv 0.13.0. TypeScript stays at
  5.9.3: 7.x is still outside what typescript-eslint supports, and 6.0.3 is outside what
  openapi-typescript supports.
- The container image is published only after the GitHub release for its tag succeeds.
  The two used to start independently, so 0.5.0 has an image and no release, and 0.4.0
  and 0.4.1 releases and no image. A pre-release tag such as `v1.0.0-rc1` now publishes
  as a pre-release and does not move the image's `latest` tag.
- The weekly real-provider run dubs an offline narration as well as the YouTube
  reference. YouTube refuses GitHub's runners as bots, so that run had never passed; the
  real models are now exercised regardless, and a refused download is reported as such.

### Fixed

- YouTube's bot check ("Sign in to confirm you're not a bot") is no longer reported as a
  video that requires signing in. It is a refusal of the network the request came from --
  typically a VPN or a server address -- and the message now says so and suggests another
  network, instead of implying the video needs an account.
- Voice and background separation runs Demucs with the interpreter the application itself
  runs in. It used whichever `python` came first on `PATH`, so starting GermanDubI from a
  virtual environment that was not activated -- a service, a launcher,
  `.venv/bin/germandubi` -- made every separation fail on a machine `doctor` called ready.

## [0.5.4] - 2026-09-09

A maintenance release: one security advisory closed, every pinned dependency moved to its
current release. No behaviour changes.

### Security

- The frontend dependency audit is green again. `js-yaml` below 4.3.2 is a high-severity
  denial of service (GHSA-2883-xcg3-v3hh) and reached the tree through
  `openapi-typescript > @redocly/openapi-core`, which pins 4.3.1 exactly and has no 1.x
  release carrying the fix. A pnpm override lifts it to 4.3.2. The package is a build-time
  code generator, never shipped to the browser, so nothing in the bundle changes.

### Changed

- Dependencies are at their current releases: hypothesis 6.168.0, `@types/node` 26.5.0,
  typescript-eslint 8.70.0, and pnpm 12.3.4. Two were deliberately held back: TypeScript
  stays at 5.9.3 although 7.0.2 exists, because typescript-eslint declares
  `typescript >=4.8.4 <6.1.0` and typed linting is worth more than the newer major; and
  Node stays at 24.20.0 because the official container image for 24.21.0 is not published.
- Building the browser bundle from a checkout now needs pnpm 12, which no longer reads the
  `pnpm` field in `package.json` -- the frontend's settings moved to
  `frontend/pnpm-workspace.yaml`. `corepack enable pnpm` picks the right version up from
  the pinned `packageManager` field, so a checkout that follows the development guide needs
  nothing new.

## [0.5.3] - 2026-09-07

### Fixed

- YouTube videos can be dubbed from the container again. yt-dlp enables only deno by
  default, so the Node runtime the image ships was never used: yt-dlp fell back to a player
  API and reported "This video is not available" for videos YouTube serves happily, while
  `germandubi doctor` correctly reported a JavaScript runtime present. Both the probe and
  the download now name every runtime, so what `doctor` checks for and what the downloader
  is allowed to use are the same list.

## [0.5.2] - 2026-09-06

### Fixed

- Run timestamps show the reader's clock again. SQLite accepts `timezone=True` and
  discards it, so every timestamp reached the browser without an offset and `new Date(...)`
  read it as local time: a run started at 10:46 displayed "Started 08:46", and while it was
  still going it reported "running for 120 min" seconds after it began. Stored values were
  always UTC — only the label was missing — so there is nothing to migrate or backfill.

## [0.5.1] - 2026-09-06

0.5.0 published its container image and not its release: the new browser spec asserted how
many times a message appeared rather than where, and CI renders it three times where a
developer's machine renders two.

### Fixed

- The failed-stage browser spec asserts that the failure reason is attached to the stage
  that produced it, instead of counting how many places render the same sentence.

## [0.5.0] - 2026-09-06

An audit of the whole codebase and the eight findings it produced. Every High and Medium
finding from the deep review is now closed; what remains is three Low ones.

MINOR rather than PATCH: retries now wait, which changes observable behaviour, and there are
three new settings.

### Added

- **The interface says so when it breaks.** A render error used to unmount the whole page
  and leave a blank document, with the explanation in a console a reader will never open.
  There is now a crash screen that names the fault, says the projects and files are
  untouched, and offers a reload — in all four languages. It sits above every provider, so
  a failure in the theme or the language provider still reaches a page.
- `probe_provider` and `prosody_provider` settings. Source inspection and delivery analysis
  used to follow `transcription_provider`, so asking for a fake transcript silently
  replaced two unrelated ports.
- `job_retry_backoff_seconds` sets how long a failed stage waits before each retry.
- Released wheels and sdists carry build provenance. Verify one with
  `gh attestation verify <wheel> --repo marcelpetrick/GermanDubI`.

### Changed

- **A failed stage waits before it is retried** — five seconds, then a minute. All three
  attempts used to happen inside the same millisecond, which spends the whole retry budget
  on one moment: a rate-limited download or a busy GPU is in the same state a millisecond
  later, so a run failed having genuinely been tried once.
- Deleting a project removes its rows before its files, instead of both in one transaction.
  A failure after the directory was gone used to restore the rows, leaving a project the
  interface offered and could not open; now an interruption leaves an unreferenced
  directory instead, and a workspace that cannot be removed no longer undoes the deletion.
- The persistence layer is one module per aggregate rather than one 1,196-line file. A move
  only: no behaviour, signature or test changed.

### Fixed

- Frontend coverage is measured and the gate enforces a floor, at what the suite covers
  today rather than at an aspiration. It was the untested half being invisible rather than
  merely untested.
- The browser suite drives a failed stage and a stopped run, not only successful dubs.

## [0.4.2] - 2026-09-04

0.4.1 got both builders as far as building. Three more faults were waiting behind the two
that had stopped the workflow before it, each only reachable once the one before it was
fixed.

### Fixed

- The published digest survives the hand-off between the two build jobs. Each architecture
  passes its digest to the merge job as a file name, and buildx reports it with its
  `sha256:` prefix -- which an artifact path may not contain, so the amd64 image was built,
  pushed, and then thrown away one step later.
- `sphn` builds from source, which on `linux/arm64` is the only way it can be installed at
  all: it publishes Linux wheels for x86-64 only. It needed a C compiler, which the slim
  build image did not have, and then a way past the vendored libopus whose CMakeLists
  predates CMake 4.
- A worker container no longer reports itself unhealthy for its whole life. The image ships
  one entrypoint and two commands, only one of which answers HTTP, and the healthcheck
  probed HTTP whichever was running. It now asks each what it can actually answer: the
  server over HTTP, the worker by whether its data volume is writable.

## [0.4.1] - 2026-09-04

0.4.0 published no image. Both reasons were only reachable once the workflow was able to
run at all, which it never had been.

### Fixed

- The image is pushed under a lowercase name. A Docker reference must be lowercase and this
  repository is not -- `marcelpetrick/GermanDubI` -- so buildx rejected the reference before
  it built anything. GitHub expressions have no lowercase function, so the name is folded in
  a step and exported to the ones that need it.
- The `linux/arm64` build no longer fails on a missing compiler. `sphn`, which Demucs pulls
  in, publishes Linux wheels for x86-64 only, so on arm64 it is built from source; maturin
  fetches its own Rust but not a linker, and the build died on a missing `cc`. The build
  stage now carries a C toolchain, which is discarded with it and costs nothing in the
  image.

## [0.4.0] - 2026-09-04

Two ways to get the tool running that did not exist before -- a container anyone can pull,
and a build anyone can reproduce -- and the removal of the one defect that could stop a
long dub dead.

### Added

- **Run GermanDubI from a container.** A multi-stage `Dockerfile` builds the API, the
  worker and the browser bundle into one image, and `compose.yaml` runs the API and the
  worker together against a shared `/data` volume. The port is bound to `127.0.0.1`,
  because this is a workstation tool and not a public service.
- Two builds from the same file: the default carries every provider and is 2.4 GB, and
  `PROVIDERS=lean` is 814 MB for anyone supplying their own models. The full image is
  CPU-only by choice -- a CUDA build is roughly twice the size and useless without the
  NVIDIA Container Toolkit, which most people pulling it will not have.
- A `gpu` compose profile for hosts that do have that toolkit.
- The image is published to GitHub Container Registry on every version tag, for
  `linux/amd64` and `linux/arm64`, each built on a runner of its own architecture and tied
  together by one manifest, so `docker pull` fetches the right one. Docker Hub and Quay
  activate when their credentials are present and are skipped silently when they are not.
- The image carries the full set of OCI annotations, which is what a registry reads to fill
  in its listing page, and names a maintainer.
- [`docs/operations/docker.md`](docs/operations/docker.md): what to install, how to build,
  run, configure, publish, and what to do when it goes wrong -- including which claims in it
  have actually been exercised and which have not.
- **A project shows when its run started, when it finished, and how long it took.** Both
  timestamps were already recorded and neither reached the browser, so the only way to
  answer "how long did that dub take" was to read the server log. A run still going counts
  up once a second, which also tells a slow stage from a stopped one at a glance.
- `RunDetail` carries `finished_at` alongside `created_at`. Additive; no existing field
  changed.

### Fixed

- The container image workflow is valid again, and can therefore publish. GitHub rejected
  the file for testing `secrets` inside a step's `if`, which is not a context available
  there; an unparseable workflow fails in zero seconds without running a step, so no image
  was ever built and `docker pull` was answered with `denied`. The optional registry
  credentials are now tested through job-level `env`.
- Assembling the German narration no longer hangs. An open-ended `apad` behind an `amix`
  whose clips ended at different times made FFmpeg spin at 100% CPU indefinitely, at
  random: on a 40-minute dub roughly one batch in ten never finished. The pad is now
  bounded and the track cut with `-t`, which produces byte-identical audio and always
  terminates.
- Assembly reports each batch as it lands, so a long one moves the progress bar, keeps its
  lease, and can be cancelled. It previously said nothing between its first report and its
  last, which was indistinguishable from being stuck.
- Each assembly pass is bounded by the running time of the video rather than by the global
  one-hour process timeout, so a pass that is not progressing gives up in a useful time
  instead of being retried three times over three hours.

### Changed

- Organized internal product, project, and historical review documents under `docs/` and
  added a documentation index, while retaining conventional repository entry points at
  the root.
- Dependencies moved to their current patch releases. TypeScript 7 and pnpm 11 were both
  evaluated and deliberately not adopted; the reasons are recorded in the project plan.

## [0.3.0] - 2026-09-01

Running two videos at once, and everything that turned out to stand between the user and a
second dub. Three of the defects below were only reachable once the one before it was
fixed.

### Added

- The German narrator is chosen per project, from a dropdown with a play button that
  speaks a sample of each voice. Eight voices were already supported and none was
  reachable outside a machine-wide setting.
- `GET /voices` lists the narrators with their quality tier and whether the model is
  downloaded; `GET /voices/{voice}/sample` returns a cached audio sample of one.
- `GERMANDUBI_DEVICE` selects the compute device (`auto`, `cpu`, `cuda`) for the model
  providers, and `germandubi doctor` reports which one was resolved.
- Stop a project from the list or from its own page. Cancelling now terminates the tool
  actually running, rather than waiting for a stage to reach its next checkpoint.
- Delete everything: one action that cancels anything running and removes every project
  and all generated files. It asks first, because it cannot be undone.
- Every action explains what it does on hover, in all four interface languages.
- A project waiting behind another says so, with its position in the queue. It previously
  showed a progress bar at zero and no running stage, which is indistinguishable from a
  hang.
- The server keeps a rotating log at `<data_dir>/logs/germandubi.log`. Every unexpected
  error carries a reference that appears both in the browser and in the log, and the
  message, `germandubi doctor` and the help page all name the file's path.
- `make preflight` checks the four things that must be on the machine before anything is
  installed, and `make setup` runs it first.
- Two CI workflows: a daily dependency audit, and a weekly run against the real provider
  stacks that dubs an excerpt of a real source end to end.

### Changed

- Higher audio quality by default: the default voice moves from Thorsten `medium` to
  `high`, and the export from AAC 192 to 256 kbit/s. Piper's 22.05 kHz output is the
  ceiling, which is why the quality tier is shown when choosing a voice -- `x_low` voices
  render at 16 kHz.
- Voice/background separation uses the GPU when one is available. It was hardcoded to the
  CPU, so the heaviest provider in the pipeline never used the hardware present. Measured
  on 120 s of real source audio: 14.2 s on a GPU against 50.5 s on the CPU, a factor of
  3.6. Speech recognition already selected a GPU on its own and is unchanged.
- Narration assembly mixes segments in batches instead of building one filter graph over
  every segment. Measured on 400 clips: 94.4 s to 33.1 s, with identical output.
- `make install-providers` now installs voice/background separation as well, and a new
  `make setup` takes a clean checkout to a machine that can really dub in one command.
  Separation was the one provider no documented step ever installed, so following the
  instructions produced a dub with the English voice still faintly audible under the German.
- The interface is fully translated. Segment editing, error messages, status badges, stage
  names and segment flags previously rendered in English whichever language was chosen,
  which reads as broken rather than as untranslated.
- Database migrations are the only thing that creates or changes the schema. A fresh
  install previously got its schema from SQLAlchemy metadata and was never stamped, so no
  existing installation could receive a new column.
- `./localPipeline.sh` restores the provider extras it removes. Running the gate used to
  leave a machine that could no longer dub.

### Fixed

- Cancelling a run never stopped the external process doing the work. The process runner
  was created without its cancellation callback, so a stage inside a long ffmpeg or Demucs
  call ignored the request entirely.
- Adding a video while another is being dubbed no longer fails with "database is locked".
  This had two causes, fixed in turn: the worker held SQLite's write lock for the entire
  duration of a stage, and then, after that was fixed, reporting progress took the lock and
  held it for the work that followed -- "using faster-whisper" was announced and the lock
  stayed taken for the two minutes of recognition.
- Deleting a project while its stage was running no longer kills the worker. The stage
  finished and wrote an artifact row for a project that no longer existed; the resulting
  integrity error left the session unusable, recording the failure raised in turn, and the
  process ended. Every other project then sat in "probing" indefinitely. A deleted run now
  counts as cancelled, stage outcomes are recorded on a clean transaction, and the worker
  loop survives an unexpected error.
- A project creation that fails no longer leaves its workspace directory behind with no
  database row referring to it.
- The processing screen advances as a stage reports progress, instead of only at
  checkpoints.
- A stage that legitimately runs longer than its lease is no longer mistaken for an
  abandoned one, and a second worker for the same data directory is refused rather than
  quietly writing into the same workspace.
- A newly added URL is now inspected before the running dub continues, instead of queueing
  behind every one of its remaining stages.
- Starting the API and the worker together against a database that does not exist yet no
  longer fails with "table events already exists". Both migrate on start-up, and on an
  empty database neither found an `alembic_version` table to contend on, so both ran the
  first migration and one lost.

## [0.2.0] - 2026-08-31

The interface grows up, and four defects that only a real, full-length source could expose
are fixed. A dub of the reference 40-minute video now takes 509 s on CPU, a 0.21x realtime
factor, and reads correctly end to end.

### Added

- Light, dark and follow-the-system themes, chosen by the reader and remembered, on a neon
  palette. The theme is resolved before first paint, so there is no flash on load.
- The interface is available in English, German, Croatian and Mandarin. This translates the
  interface only; dubs remain English to German.
- A Help page explaining the workflow in five steps, listing all sixteen pipeline stages,
  and answering how long a dub takes, what can be edited, and what leaves the machine.
- An About page naming the author, the licence, the repository, the third-party tools and
  their licences, and the providers actually installed, read live from the API.
- The running version is shown in the header on every screen and links to the build detail.
- The segment table can be filtered to flagged, needs-review or failed segments, and
  reports how many of the total are shown.

### Changed

- A run without a real translation provider, German voice or transcript source now fails
  with the command that installs it, instead of silently substituting the placeholder
  providers used by the test suite. Those placeholders do not translate and do not speak, so
  a run that used them completed every stage, reported success, and produced no German.
  Separation keeps its fallback: without it the mix ducks the original audio rather than
  removing it, which is a worse dub but still a dub.
- `germandubi doctor` reports "Ready to dub" only when a real translator and a real German
  voice are present. FFmpeg alone was previously treated as sufficient.

### Fixed

- Scrolling captions no longer reach the dub two or three times over. YouTube restates each
  finished line in the following cue, and because those cues abut rather than overlap the
  repetition was treated as new speech, so segments read "For many years, archaeologists
  puzzled For many years, archaeologists puzzled over how...".
- Mixing a full-length video no longer fails. Ducking named every speech run in a single
  FFmpeg expression, which reached tens of kilobytes on a 40-minute source and was rejected
  with "Cannot allocate memory"; the ranges are now spread over several chained filters.
- Word timing estimated for a caption transcript stays inside its cue instead of running
  past the end and corrupting the order of the cue that follows.
- The word-order invariant accepts the slight overlaps speech recognizers ordinarily emit,
  which previously failed segmentation for any long source.
- Automatic captions are no longer mistaken for manual ones, which made the pipeline prefer
  unpunctuated text over installed speech recognition.
- Dubbing a local file no longer fails at the first stage: source inspection always chose
  the downloader, which cannot inspect a file already on disk.
- `make install-providers` installs speech recognition as well as translation and speech,
  which is what the error messages already told users it would do.
- The browser workflow no longer attaches to a developer's running `make dev` server. It
  takes its own ports and never reuses a server it did not start, so it tests the
  deterministic fixture rather than whatever happens to be listening.

## [0.1.0] - 2026-08-31

First public release. GermanDubI turns an English video into an editable, synchronized
German dub on your own machine.

The complete 40-minute reference source dubs end to end in 492 s on CPU -- a 0.21x
realtime factor -- producing an MKV with a German audio track, the original English kept
alongside it, and German and English subtitles.

### Added

- GPL-3.0-or-later project licensing, contribution guidance, and consistent package and
  API license metadata.
- Repository-wide test coverage above 95%, enforced as a 95.1% line-coverage gate.
- Browser workstation flow for creating and analyzing a project, following pipeline
  progress, previewing and downloading the export, and reviewing, correcting, regenerating,
  and approving individual German segments. Approving every segment completes the project.
- OpenAPI-generated frontend types with a staleness check in the default quality gate.
- `localPipeline.sh`, one quality gate run identically by developers and by CI, covering
  prerequisites, locked setup, every check, both builds, the browser workflow, and a
  production server smoke test.
- Release automation triggered by an annotated `vX.Y.Z` tag. It reruns the whole gate at
  the tagged commit, refuses to publish when the tag, the built version and the changelog
  disagree, verifies the wheel installs and runs, and publishes both artifacts.
- Local media files can be dubbed: they are inspected by a local `ffprobe`-backed provider
  that contacts nothing.
- `scripts/benchmark_real_dub.py`, which takes a real source through the whole pipeline
  with real providers and records a per-stage timing breakdown. Measurements live in
  `docs/benchmarks/`.
- Operations documentation for creating a release and for troubleshooting common failures.

### Changed

- The only word-alignment implementation is no longer named `FakeAlignmentProvider`. It
  runs on every caption-sourced project and is now `ProportionalAlignmentProvider`,
  reported honestly by `germandubi doctor` as an estimate rather than a measurement.

### Fixed

- Probing a long source with many formats and caption languages no longer fails with
  "the source site returned metadata this version cannot read". Captured process output
  was silently truncated at 256 KB, which cut the downloader's JSON metadata in half; a
  caller that parses output now asks for it whole, and any truncation is reported rather
  than blamed on the source.
- Mixing a full-length video no longer fails. Ducking named every speech run in a single
  FFmpeg expression, which reached tens of kilobytes on a 40-minute source and was rejected
  with "Cannot allocate memory"; the ranges are now spread over several chained filters.
- Dubbing a local file no longer fails at the first stage. Source inspection always chose
  the downloader, which cannot inspect a file that is already on disk.
- Long real sources no longer fail during segmentation. Two separate causes: word timing
  estimated for a caption transcript could run past the end of its cue and collide with the
  next one, and the word-order invariant rejected the slight overlaps that speech
  recognizers ordinarily emit.
- Automatic captions are no longer mistaken for manual ones. A source with no manual
  captions has its automatic track written under the same file name a manual track would
  use, so the pipeline preferred unpunctuated text over installed speech recognition and
  quietly produced worse German.
- An optional provider package that is only half present now degrades to the fallback
  instead of raising past the handler meant to catch it.
- `germandubi doctor` reports every selectable provider, including source inspection for
  local files and word alignment, which it previously omitted.
- Long unpunctuated transcript passages now split at word boundaries instead of producing
  an oversized dubbing segment, and yt-dlp webpage failures are no longer misclassified as
  age restrictions.
- Optional translation and speech providers that are installed but cannot be imported now
  degrade to an available fallback instead of aborting application startup or test
  collection.
- Source checkouts now calculate their version from the current Git state even when a
  previous build left a stale generated version module behind.
