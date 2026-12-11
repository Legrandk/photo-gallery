#!/bin/bash
# Local preview launcher for the Alexander Haundia photography gallery.
# Run this file from the project folder.

cd "$(dirname "$0")"

PORT=8000
URL="http://localhost:${PORT}"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required. Install it from https://www.python.org/downloads/macos/"
  read -r -p "Press Enter to close..."
  exit 1
fi

python3 scripts/build.py || exit 1
python3 scripts/test_build.py || exit 1

echo "Starting the gallery preview at ${URL}"
echo "Keep this Terminal window open while viewing the gallery."
echo "To stop the server, press Control+C."

(open "$URL" >/dev/null 2>&1 || true)
python3 -m http.server "$PORT" --directory _site
