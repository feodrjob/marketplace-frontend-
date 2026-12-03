#!/usr/bin/env bash
set -euo pipefail

: "${DEPLOY_IMAGE:?Missing tested image reference}"
: "${DEPLOY_SHA:?Missing tested commit}"
[[ "$DEPLOY_SHA" =~ ^[0-9a-f]{40}$ ]]
[[ "$DEPLOY_IMAGE" == ghcr.io/*/marketplace-frontend:"$DEPLOY_SHA" ]]

cd /opt/marketplace
exec 9>.frontend-deploy.lock
flock -w 300 9

set -a
source /opt/marketplace/.env
set +a
: "${APP_DOMAIN:?Missing APP_DOMAIN in server .env}"

service=marketplace_frontend
previous_image=$(docker service inspect "$service" --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}')

restore_previous_image() {
  local result=$?
  trap - ERR
  echo "Frontend deployment failed; restoring $previous_image" >&2
  docker service update --with-registry-auth --no-resolve-image \
    --image "$previous_image" --detach=false "$service" || true
  exit "$result"
}

# Download before replacing the running container.
pulled=0
for attempt in 1 2 3; do
  if timeout 120 docker pull "$DEPLOY_IMAGE"; then
    pulled=1
    break
  fi
  echo "Image download failed (attempt $attempt/3)" >&2
  sleep 5
done
[[ "$pulled" == 1 ]]
repo_digest=$(docker image inspect "$DEPLOY_IMAGE" --format '{{index .RepoDigests 0}}')
deploy_ref="$DEPLOY_IMAGE@${repo_digest##*@}"
trap restore_previous_image ERR

docker service update --with-registry-auth --no-resolve-image \
  --image "$deploy_ref" --detach=false "$service"

# Swarm can finish with an automatic rollback; that is a failed deployment.
actual_image=$(docker service inspect "$service" --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}')
[[ "$actual_image" == "$deploy_ref" ]]

curl --fail --silent --show-error --retry 5 --retry-delay 3 --max-time 10 \
  --resolve "$APP_DOMAIN:443:127.0.0.1" "https://$APP_DOMAIN/" >/dev/null

# Pin the successful release for future backend stack deployments as well.
FRONTEND_RELEASE="$deploy_ref" python3 - <<'PY'
import os
import re
import stat
import tempfile
from pathlib import Path

path = Path('/opt/marketplace/.env')
content = path.read_text()
line = 'FRONTEND_IMAGE=' + os.environ['FRONTEND_RELEASE']
if re.search(r'^FRONTEND_IMAGE=', content, re.M):
    content = re.sub(r'^FRONTEND_IMAGE=.*$', line, content, flags=re.M)
else:
    content += '\n' + line + '\n'

fd, temporary = tempfile.mkstemp(prefix='.env.frontend-', dir=path.parent)
try:
    os.fchmod(fd, stat.S_IMODE(path.stat().st_mode))
    with os.fdopen(fd, 'w') as stream:
        stream.write(content)
        stream.flush()
        os.fsync(stream.fileno())
    os.replace(temporary, path)
finally:
    if os.path.exists(temporary):
        os.unlink(temporary)
PY

trap - ERR
printf 'Deployed frontend commit %s: %s\n' "$DEPLOY_SHA" "$deploy_ref"
