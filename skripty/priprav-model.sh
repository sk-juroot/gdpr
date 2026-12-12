#!/usr/bin/env bash
# Pripraví voliteľný jazykový model pre anonymizačný nástroj.
#
# Spúšťa sa po `zensical build`, výsledok ide do site/anonymizator/:
#   ort/    – ONNX Runtime Web (beh modelu v prehliadači, WebAssembly)
#   model/  – SlovakBERT NER prevedený do ONNX a skomprimovaný na 8 bitov
#
# Súbory sú veľké (~130 MB), preto nie sú v repozitári. Na webe sú
# na tej istej adrese ako manuál, nič sa nenačítava z iných serverov.
#
# Použitie: skripty/priprav-model.sh [adresár webu] [lokálny model]
set -euo pipefail

SITE="${1:-site}"
MODEL="${2:-crabz/slovakbert-ner}"
REVIZIA="5cc4f86802c2d8e6b2b2ff69b7fd805eb47122c9"   # crabz/slovakbert-ner, licencia MIT
ORT_VERZIA="1.31.1"                                 # onnxruntime-web, licencia MIT
KESA="${MODEL_KESA:-.model-cache}"
CIEL="$SITE/anonymizator"
SKRIPTY="$(cd "$(dirname "$0")" && pwd)"

mkdir -p "$CIEL/ort" "$KESA"

# 1. ONNX Runtime Web z registra npm (overené kontrolným súčtom balíka)
if [ ! -f "$KESA/ort-$ORT_VERZIA/package/dist/ort.wasm.min.mjs" ]; then
  rm -rf "$KESA/ort-$ORT_VERZIA" && mkdir -p "$KESA/ort-$ORT_VERZIA"
  (cd "$KESA/ort-$ORT_VERZIA" && npm pack "onnxruntime-web@$ORT_VERZIA" --silent >/dev/null && tar xzf onnxruntime-web-*.tgz)
fi
D="$KESA/ort-$ORT_VERZIA/package"
cp "$D/dist/ort.wasm.min.mjs" "$D/dist/ort-wasm-simd-threaded.mjs" "$D/dist/ort-wasm-simd-threaded.wasm" "$CIEL/ort/"
echo "ONNX Runtime Web $ORT_VERZIA (https://github.com/microsoft/onnxruntime), Copyright (c) Microsoft Corporation, licencia MIT." > "$CIEL/ort/LICENSE"

# 2. Model: previesť len raz, potom brať z vyrovnávacej pamäte
if [ -d "$MODEL" ]; then
  # lokálny adresár s modelom (na skúšky)
  M="$KESA/model-lokalny"
  rm -rf "$M"
  python "$SKRIPTY/model_onnx.py" --model "$MODEL" --vystup "$M"
else
  M="$KESA/model-$REVIZIA"
  if [ ! -f "$M/info.json" ]; then
    python "$SKRIPTY/model_onnx.py" --model "$MODEL" --revizia "$REVIZIA" --vystup "$M"
  fi
fi
mkdir -p "$CIEL/model"
cp "$M"/model_quantized.onnx "$M"/tokenizer.json "$M"/tokenizer_config.json "$M"/config.json "$M"/info.json "$CIEL/model/"
cat > "$CIEL/model/LICENSE" <<'TXT'
Model: crabz/slovakbert-ner (https://huggingface.co/crabz/slovakbert-ner), licencia MIT.
Vychádza z modelu SlovakBERT (Gerulata Technologies), licencia MIT.
Prevedený do formátu ONNX a skomprimovaný na 8 bitov skriptom skripty/model_onnx.py.
TXT
du -sh "$CIEL/model" "$CIEL/ort"
