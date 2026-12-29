"""Extrait les trois colonnes publiques de l'export CSV de Cartes."""
import csv
import json
import sys

print("window.CARDS = [")
with open(sys.argv[1], encoding="utf-8-sig", newline="") as source:
    for row in csv.DictReader(source):
        card_id = row["ID"].strip()
        number = row["All numbers"].strip()
        machine = row["Nom court machine"].strip()
        if not (card_id or number or machine):
            continue
        card = {"id": card_id, "number": int(number)}
        if machine:
            card["machine"] = machine
        print(f"  {json.dumps(card)},")
print("];")
