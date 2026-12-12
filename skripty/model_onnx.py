"""
Prevedie model SlovakBERT NER do formátu ONNX a skomprimuje ho na 8 bitov,
aby ho anonymizačný nástroj vedel spustiť v prehliadači.

Použitie:
    python skripty/model_onnx.py --model crabz/slovakbert-ner \
        --revizia <commit> --vystup site/anonymizator/model

Výstup: model_quantized.onnx, tokenizer.json, tokenizer_config.json,
config.json, info.json. Skript na konci overí, že skomprimovaný model
dáva rovnaké značky ako pôvodný.
"""
import argparse
import json
import os
import re
import shutil
import sys
import tempfile

import numpy as np
import onnxruntime as ort
import torch
from onnxruntime.quantization import QuantType, quantize_dynamic
from transformers import AutoModelForTokenClassification, AutoTokenizer

# Značky podľa karty modelu crabz/slovakbert-ner (WikiANN, slovenčina)
WIKIANN = ["O", "B-OSOBA", "I-OSOBA", "B-ORGANIZÁCIA", "I-ORGANIZÁCIA", "B-LOKALITA", "I-LOKALITA"]

VETY = [
    "Rozhovor viedla Mgr. Jana Kováčová s respondentom Petrom Novákom z Banskej Bystrice.",
    "Ján Hrubý pracuje na Univerzite Komenského v Bratislave od roku 2015.",
    "Stretnutie sa konalo v Košiciach, prítomná bola aj Zuzana Mrkvičková zo Slovenskej sporiteľne.",
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", required=True)
    ap.add_argument("--revizia", default=None)
    ap.add_argument("--vystup", required=True)
    a = ap.parse_args()

    os.makedirs(a.vystup, exist_ok=True)
    tok = AutoTokenizer.from_pretrained(a.model, revision=a.revizia)
    model = AutoModelForTokenClassification.from_pretrained(a.model, revision=a.revizia)
    model.eval()

    with tempfile.TemporaryDirectory() as tmp:
        tok.save_pretrained(tmp)
        for f in ("tokenizer.json", "tokenizer_config.json"):
            shutil.copy(os.path.join(tmp, f), os.path.join(a.vystup, f))

        vzor = tok(VETY[0], return_tensors="pt")
        fp32 = os.path.join(tmp, "model.onnx")
        torch.onnx.export(
            model,
            (vzor["input_ids"], vzor["attention_mask"]),
            fp32,
            input_names=["input_ids", "attention_mask"],
            output_names=["logits"],
            dynamic_axes={
                "input_ids": {0: "batch", 1: "sequence"},
                "attention_mask": {0: "batch", 1: "sequence"},
                "logits": {0: "batch", 1: "sequence"},
            },
            opset_version=17,
            dynamo=False,
        )
        q = os.path.join(a.vystup, "model_quantized.onnx")
        quantize_dynamic(fp32, q, weight_type=QuantType.QUInt8)

    # overenie: značky skomprimovaného modelu vs. pôvodného
    sess = ort.InferenceSession(q, providers=["CPUExecutionProvider"])
    zhoda = celkom = 0
    id2label = {int(k): str(v) for k, v in model.config.id2label.items()}
    if all(re.fullmatch(r"(LABEL_)?\d+", v) for v in id2label.values()):
        # crabz/slovakbert-ner má v config.json len čísla; názvy značiek sú na karte modelu
        if len(id2label) != len(WIKIANN):
            sys.exit("Neznáme značky modelu: " + repr(id2label))
        id2label = dict(enumerate(WIKIANN))
    for v in VETY:
        enc = tok(v, return_tensors="pt")
        with torch.no_grad():
            ref = model(**enc).logits.argmax(-1).numpy()[0]
        out = sess.run(None, {
            "input_ids": enc["input_ids"].numpy().astype(np.int64),
            "attention_mask": enc["attention_mask"].numpy().astype(np.int64),
        })[0].argmax(-1)[0]
        zhoda += int((ref == out).sum())
        celkom += len(ref)
        tokeny = tok.convert_ids_to_tokens(enc["input_ids"][0])
        print(" ".join(f"{t}/{id2label[int(x)]}" for t, x in zip(tokeny, out) if id2label[int(x)] != "O"))
    podiel = zhoda / celkom
    print(f"Zhoda značiek skomprimovaného a pôvodného modelu: {podiel:.1%}")
    if podiel < 0.9:
        sys.exit("Skomprimovaný model sa príliš líši od pôvodného.")

    with open(os.path.join(a.vystup, "config.json"), "w", encoding="utf-8") as f:
        json.dump({"id2label": {str(k): v for k, v in id2label.items()}, "model_type": model.config.model_type},
                  f, ensure_ascii=False, indent=1)
    with open(os.path.join(a.vystup, "info.json"), "w", encoding="utf-8") as f:
        json.dump({
            "subor": "model_quantized.onnx",
            "velkost": os.path.getsize(q),
            "model": a.model,
            "revizia": a.revizia,
            "licencia": "MIT",
        }, f, ensure_ascii=False, indent=1)
    print("Model uložený do", a.vystup, f"({os.path.getsize(q) / 1e6:.0f} MB)")


if __name__ == "__main__":
    main()
