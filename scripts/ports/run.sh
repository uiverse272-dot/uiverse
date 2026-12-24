#!/bin/zsh
# scripts/ports/run.sh [slugs…] : writes ports/vue and ports/svelte from the React files in src/registry (see README.md)
set -e
export UIVERSE=${0:A:h:h:h}; HERE=${0:A:h}; W=$UIVERSE/.ports.nosync
cd $UIVERSE; A=(${@:-$(ls ports/vue)})
mkdir -p $W/vue-app/src/pieces $W/svelte-app/src/pieces
rm -rf $W/pre $W/post $W/out $W/{vue,svelte}-app/src/pieces/*(N); cp -R $HERE/{port,heads,bang,ignore}.cjs $HERE/pre $HERE/post $W/
cp $HERE/tsconfig.vue.json $W/vue-app/tsconfig.app.json; cp $HERE/tsconfig.svelte.json $W/svelte-app/tsconfig.app.json
# the exact versions this was checked with: another formatter version would touch every file
get() { local d=$1; shift; [[ -d $d/node_modules ]] || (cd $d; echo '{"private":true,"type":"commonjs"}' > package.json; npm install --no-fund --no-audit --loglevel=error -E $@); }
get $W prettier@3.10.3 prettier-plugin-svelte@4.2.0 svelte@5.63.0
get $W/vue-app vue@3.5.48 vue-tsc@3.4.4 @vue/tsconfig@0.9.1 typescript@6.0.3 vite@8.4.6
get $W/svelte-app svelte@5.63.0 svelte-check@4.8.2 @tsconfig/svelte@5.0.9 typescript@6.0.3 vite@8.4.6 @sveltejs/vite-plugin-svelte@7.4.0
cd $W
check() {
  (cd vue-app; npx vue-tsc -p tsconfig.app.json --noEmit > ../tsc-vue.txt 2>&1 || true)
  (cd svelte-app; npx svelte-check --tsconfig ./tsconfig.app.json --output machine > ../tsc-svelte.txt 2>&1 || true)
}
for f in vue svelte; do node port.cjs $f $A; node heads.cjs $f $A; cp -R out/$f/* $f-app/src/pieces/; done
check; node bang.cjs vue; node bang.cjs svelte; node ignore.cjs; check
left=$( (grep -h "error TS" tsc-vue.txt; grep -hE " (ERROR|WARNING) " tsc-svelte.txt; grep -hE "SOURCE|CRASH|UNFORM|POST|PRE " flags-*.txt) || true)
if [[ -n $left ]]; then echo $left | cut -c1-260; echo "Not copied to ports/: fix these first (the files are in $W/out)"; exit 1; fi
if ! grep -q "COMPLETED" tsc-svelte.txt; then echo "svelte-check didn't run: $W/tsc-svelte.txt"; exit 1; fi
for f in vue svelte; do for s in $A; do mkdir -p $UIVERSE/ports/$f; rm -rf $UIVERSE/ports/$f/$s; cp -R out/$f/$s $UIVERSE/ports/$f/$s; done; done
echo "$#A pieces, no type errors → ports/"; cd $UIVERSE; npm run --silent registry
