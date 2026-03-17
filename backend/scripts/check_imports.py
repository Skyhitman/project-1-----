import importlib, sys
mods = [
    "fastapi",
    "uvicorn",
    "numpy",
    "tensorflow",
    "multipart",
    "twilio",
    "dotenv",
]
print('Python:', sys.version)
for m in mods:
    try:
        importlib.import_module(m)
        print(f'OK: {m}')
    except Exception as e:
        print(f'ERR: {m} -> {e!r}')
