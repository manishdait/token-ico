#!/usr/bin/env bash
set -e
forge build
mkdir -p ../ui/src/abi

jq '.abi' "out/SimpleToken.sol/SimpleToken.json" > "../ui/src/abi/SimpleToken.json"
jq '.abi' "out/TokenIco.sol/TokenICO.json" > "../ui/src/abi/TokenICO.json"

echo "ABIs exported to ui/src/abi"