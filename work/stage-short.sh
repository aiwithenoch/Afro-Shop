#!/bin/sh
set -eu
mkdir -p work/afroshopde
cp outputs/*.webp outputs/*.woff2 outputs/icons.svg outputs/licenses.txt outputs/app.js outputs/style.css outputs/language.js outputs/install.js outputs/sw.js outputs/icon-*.png work/afroshopde/
sed 's|src="./index.html"|src="./shop.html"|' outputs/mobile.html > work/afroshopde/index.html
sed 's|href="./"|href="./shop.html"|' outputs/index.html > work/afroshopde/shop.html
sed 's|"/index.html"|"/shop.html"|' outputs/manifest.webmanifest > work/afroshopde/manifest.webmanifest
