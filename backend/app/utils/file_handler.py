import os
from fastapi import UploadFile
from app.config import UPLOAD_DIR

ALLOWED_EXTENSIONS = {".npy", ".dat", ".hea"}

def save_file(file: UploadFile) -> str:
    ext = os.path.splitext(file.filename)[1].lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported ECG file type")

    # ✅ KEEP ORIGINAL FILENAME (IMPORTANT FOR WFDB)
    filename = os.path.basename(file.filename)
    file_path = os.path.join(UPLOAD_DIR, filename)

    with open(file_path, "wb") as f:
        f.write(file.file.read())

    return file_path
