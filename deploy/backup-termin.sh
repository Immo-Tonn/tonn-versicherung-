#!/usr/bin/env bash
# Kopiert die täglichen Datenbank-Sicherungen der Terminbuchung aus dem Docker-Volume auf die Festplatte des Servers (außerhalb des Volumes).
# Die Anwendung legt die Sicherung selbst an (täglich ab 03:00 Uhr, 14 Tage im Volume unter /data/backups). Dieses Skript holt sie dort heraus
# und behält die Kopien 30 Tage. Die Dateien enthalten Kundendaten: nur für root lesbar (umask 077).
# Einrichten (auf dem Server, als root), täglich um 04:00:  echo '0 4 * * * root /opt/tonn-versicherung/backup-termin.sh >> /var/log/termin-backup.log 2>&1' > /etc/cron.d/termin-backup
# Wiederherstellen: Anwendung stoppen, gewünschte Datei als /data/termin.sqlite in das Volume kopieren (alte termin.sqlite* vorher wegsichern), Anwendung starten.
set -euo pipefail
umask 077
VOLUME="${VOLUME:-tonn-versicherung_termin-data}"
DEST="${DEST:-/opt/tonn-versicherung/backups/termin}"
KEEP_DAYS="${KEEP_DAYS:-30}"

mkdir -p "$DEST"
docker run --rm -v "$VOLUME":/data:ro -v "$DEST":/out alpine sh -c 'ls /data/backups/termin-*.sqlite >/dev/null 2>&1 && cp -n /data/backups/termin-*.sqlite /out/ || echo "keine Sicherung im Volume gefunden"'
find "$DEST" -name 'termin-*.sqlite' -mtime +"$KEEP_DAYS" -delete
echo "$(date -Is) ok: $(ls -1 "$DEST" | wc -l) Sicherungen in $DEST, neueste: $(ls -1 "$DEST" | tail -1)"
