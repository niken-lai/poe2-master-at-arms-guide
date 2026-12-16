#!/usr/bin/env pwsh
# Rebuild the embedded tree payload (tree-data.b64.js) from the PoB2 1.0 tree_1_0.lua
# + exported build XMLs. Output: tools/out/tree-embed.gz.b64 and builds-meta.json
param(
  [string]$TreeLua = (Join-Path $PSScriptRoot '..\tree_1_0.lua'),
  [string]$BuildsDir = (Join-Path $PSScriptRoot '_builds'),
  [string]$OutDir = (Join-Path $PSScriptRoot 'out')
)
$ErrorActionPreference = 'Stop'
$node = 'C:\Users\Win11\.workbuddy-ai\binaries\node\versions\22.23.4-6\node.exe'
New-Item -ItemType Directory -Force $OutDir | Out-Null

& $node (Join-Path $PSScriptRoot 'parse-lua.mjs') $TreeLua (Join-Path $OutDir 'raw.json')
& $node (Join-Path $PSScriptRoot 'finalize2.mjs') (Join-Path $OutDir 'raw.json') (Join-Path $OutDir 'view.json')
& $node (Join-Path $PSScriptRoot 'finalize-tree.mjs') (Join-Path $OutDir 'raw.json') (Join-Path $OutDir 'core.json')
& $node (Join-Path $PSScriptRoot 'merge-final.mjs') (Join-Path $OutDir 'core.json') (Join-Path $OutDir 'view.json') (Join-Path $OutDir 'final.json') (Join-Path $OutDir 'final.gz.b64')
& $node (Join-Path $PSScriptRoot 'stringify-tree.mjs') (Join-Path $OutDir 'final.json') (Join-Path $OutDir 'str.json')
& $node (Join-Path $PSScriptRoot 'builds-meta.mjs') $BuildsDir
& $node (Join-Path $PSScriptRoot 'assemble-data.mjs') (Join-Path $OutDir 'str.json') (Join-Path $BuildsDir 'builds-meta.json') (Join-Path $OutDir 'embed.json') (Join-Path $OutDir 'tree-embed.gz.b64')
Write-Host "Done: $OutDir\tree-embed.gz.b64"
