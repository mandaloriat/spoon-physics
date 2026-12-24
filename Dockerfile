# Install Python and widgets from a single pinned checkout. The separately pinned
# base image provides the binary runtime (MPI, PETSc, DOLFINx or slim).
#   # mock solvers only, ~100 MB base — what front-end work and CI need
#   docker build -t physics-lab:dev .
#
#   # full FEniCSx runtime, ~3 GB base
#   docker build -t physics-lab:fenics \
#       --build-arg FENIX_SPOON_IMAGE=ghcr.io/mandaloriat/fenix-spoon:sha-3d483a3 .

# The Fenix Spoon commit this lab is built and tested against. Upstream tagged v0.1.0, and the
# pin is still a SHA: the tag points three commits before `regions3d` exists, so pinning to the
# release would pin away the 3-D geometry the heat sink sends. See ADR-007.
ARG FENIX_SPOON_COMMIT=5e6947a9aad4095493af6929c35ddd41d5bab00e

# Binary runtime baseline, checked separately by scripts/check-pins.sh.
ARG FENIX_SPOON_IMAGE=ghcr.io/mandaloriat/fenix-spoon:sha-3d483a3-slim


# ---------------------------------------------------------------- widget build stage
FROM node:22-alpine AS widgets
ARG FENIX_SPOON_COMMIT
RUN apk add --no-cache git
WORKDIR /src

# Fetch exactly the pinned commit rather than cloning a branch: the pin is a SHA, so
# there is no history worth downloading and no way for the result to move under us.
RUN git init -q . \
 && git remote add origin https://github.com/mandaloriat/fenix-spoon.git \
 && git fetch -q --depth 1 origin "${FENIX_SPOON_COMMIT}" \
 && git checkout -q FETCH_HEAD

# `npm ci` against the committed lockfile — a reproducible install, not a resolved one.
RUN npm --prefix client ci && npm --prefix client run build


# --------------------------------------------------------------------- runtime stage
FROM ${FENIX_SPOON_IMAGE} AS runtime
ARG FENIX_SPOON_COMMIT
ARG FENIX_SPOON_IMAGE

LABEL org.opencontainers.image.title="Spoon Physics" \
      org.opencontainers.image.source="https://github.com/mandaloriat/spoon-physics" \
      org.opencontainers.image.licenses="MIT" \
      eu.andolfatto.lab.fenix-spoon-commit="${FENIX_SPOON_COMMIT}" \
      eu.andolfatto.lab.fenix-spoon-image="${FENIX_SPOON_IMAGE}"

WORKDIR /app

COPY pyproject.toml README.md /app/
COPY physics_lab/ /app/physics_lab/
COPY frontend/ /app/frontend/
COPY --from=widgets /src/client/packages/client/dist/ /app/frontend/vendor/fenix-spoon/client/
COPY --from=widgets /src/client/packages/geometry-2d/dist/ /app/frontend/vendor/fenix-spoon/geometry-2d/
COPY --from=widgets /src/client/packages/viewer/dist/ /app/frontend/vendor/fenix-spoon/viewer/
COPY --from=widgets /src/client/packages/plot/dist/ /app/frontend/vendor/fenix-spoon/plot/
RUN printf '%s\n' "${FENIX_SPOON_COMMIT}" > /app/frontend/vendor/fenix-spoon/COMMIT

# Replace the base package without resolving dependencies or changing the DOLFINx ABI.
# Both the worker and the API run this same image. Refuse stale .env overrides.
COPY --from=widgets /src/server/ /app/server/
RUN grep -Fq "fenix-spoon@${FENIX_SPOON_COMMIT}#subdirectory=server" pyproject.toml \
 && pip install --no-cache-dir --no-deps --force-reinstall /app/server \
 && pip install --no-cache-dir --no-deps /app \
 && python -c "import fenixspoon.torsion, physics_lab.main"

# Surfaced by /health, so a running container can be asked what it is made of instead of
# being identified by an image tag someone may have retagged.
ENV FENIX_SPOON_COMMIT=${FENIX_SPOON_COMMIT} \
    PYTHONUNBUFFERED=1 \
    FENIXSPOON_DATA_DIR=/data

# Run unprivileged. The only path the process writes to is the data directory, which is a
# volume in every compose file here.
RUN useradd --system --create-home --uid 10001 lab \
 && mkdir -p /data \
 && chown -R lab:lab /data
USER lab

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=4).status == 200 else 1)"

CMD ["uvicorn", "physics_lab.main:app", "--host", "0.0.0.0", "--port", "8000"]
