#!/bin/sh
# Container entrypoint for Clinic.WebAPI.
#
# Render mounts persistent disks owned by root. The container therefore starts as root only
# long enough to prepare the uploads disk, then drops to the unprivileged $APP_UID user
# (provided by the .NET base image) before starting the API. The API never runs as root.
set -eu

UPLOADS_DIR="${StorageSettings__UploadsPath:-/app/wwwroot/uploads}"
APP_USER_ID="${APP_UID:-1654}"
export ASPNETCORE_URLS="http://+:${PORT:-8080}"

if [ "$(id -u)" = "0" ]; then
    mkdir -p "$UPLOADS_DIR"

    # Images committed to the repo (wwwroot/uploads) ship in the image as a seed. Copy them
    # onto the disk without overwriting anything an admin uploaded later.
    if [ -d /app/uploads-seed ]; then
        cp -R -n /app/uploads-seed/. "$UPLOADS_DIR"/ 2>/dev/null || true
    fi

    # Give the app user ownership of anything it doesn't own yet (fast on later boots,
    # when nothing needs changing).
    if ! find "$UPLOADS_DIR" ! -user "$APP_USER_ID" -exec chown "$APP_USER_ID:$APP_USER_ID" {} +; then
        echo "docker-entrypoint: UYARI: $UPLOADS_DIR sahipliği değiştirilemedi; görsel yükleme başarısız olabilir." >&2
    fi
    chmod u+rwx "$UPLOADS_DIR" || true

    if command -v setpriv >/dev/null 2>&1; then
        APP_HOME="$(getent passwd "$APP_USER_ID" | cut -d: -f6 || true)"
        export HOME="${APP_HOME:-/tmp}"
        exec setpriv --reuid="$APP_USER_ID" --regid="$APP_USER_ID" --clear-groups -- "$@"
    fi

    echo "docker-entrypoint: UYARI: 'setpriv' bulunamadı, API root kullanıcısıyla çalışıyor." >&2
fi

exec "$@"
