#!/bin/bash
# Type-checks the Lens and its LEAF scenarios against Snap's API and package sources, with the
# declarations and compiler options that ship inside Lens Studio. Lens Studio does not have to run,
# but the project must have been opened in it once: that is what writes Support/StudioLib.d.ts.
# It does not replace compiling and running in Lens Studio.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
app="${LENS_STUDIO:-/Applications/Lens Studio.app}"
decl="$app/Contents/Plugins/Es_TypeScriptCompilationManager.bundle/TypeScript/lib/LensifyTS/Declarations"
lib="$root/Support/StudioLib.d.ts"
[ -f "$lib" ] || { echo "Missing $lib: open SixEggs.esproj in Lens Studio once."; exit 2; }
[ -d "$decl" ] || { echo "Missing $decl: set LENS_STUDIO to the app."; exit 2; }
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
paths=""
for p in InteractionKit UIKit Leaf Motion; do
  unzip -qo "$root/Packages/$p.lspkg" -d "$tmp/$p"
  paths="$paths\"$p.lspkg/*\": [\"$tmp/$p/Package/Assets/*\"],"
done
cat > "$tmp/tsconfig.json" <<JSON
{
  "compilerOptions": {
    "module": "commonjs", "target": "es2021", "lib": ["es2021"], "types": [],
    "isolatedModules": true, "noEmit": true, "skipDefaultLibCheck": true, "allowJs": true,
    "paths": {${paths%,}}
  },
  "files": ["$lib"],
  "include": ["$decl/*.d.ts", "$root/Assets/**/*.ts"]
}
JSON
npx -y -p typescript@5.9.3 tsc -p "$tmp/tsconfig.json" --pretty false && echo "Six Eggs: no type errors"
