#!/bin/sh
set -eu
mkdir -p work/afroshopde
cp outputs/index.html work/afroshopde/index.html
sed 's|src="./index.html"|src="./shop.html"|' outputs/mobile.html > work/afroshopde/index.html
sed 's|href="./"|href="./shop.html"|' outputs/index.html > work/afroshopde/shop.html
sed 's|"/index.html"|"/shop.html"|' outputs/manifest.webmanifest > work/afroshopde/manifest.webmanifest
