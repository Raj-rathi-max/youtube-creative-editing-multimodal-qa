#!/usr/bin/env bash
set -euo pipefail
node test.cjs
mkdir -p dist
cp index.html dist/index.html
node -e 'const fs=require("node:fs"),cp=require("node:child_process");fs.writeFileSync("dist/release.json",JSON.stringify({app:"FrameProof",commit:process.env.RENDER_GIT_COMMIT||cp.execSync("git rev-parse HEAD",{encoding:"utf8"}).trim(),mode:"static-browser",health:"ok"}));'
