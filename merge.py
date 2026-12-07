# merge.py — объединяет ваш products.json с products-new.json
# Положите рядом с этим скриптом файлы products.json и products-new.json, затем: python merge.py
import json
old = json.load(open("products.json", encoding="utf-8"))
new = json.load(open("products-new.json", encoding="utf-8"))
ids = {p["id"] for p in old}
added = [p for p in new if p["id"] not in ids]
json.dump(old + added, open("products.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(f"Добавлено товаров: {len(added)}. Всего теперь: {len(old) + len(added)}")
