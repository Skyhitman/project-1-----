"""Simple input validators used by routes/services."""

def is_valid_filename(name: str) -> bool:
    if not name or '..' in name or name.startswith('/'):
        return False
    return True
