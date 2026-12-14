"""
security.py
-----------
Funciones de seguridad simples para el prototipo:
- la clave se guarda como hash (PBKDF2 con sal), nunca en texto plano
- el login entrega un token aleatorio que la app envia en cada peticion
"""
import hashlib
import hmac
import secrets


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    salt, digest = stored.split("$")
    new_digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return hmac.compare_digest(new_digest, digest)


def new_token() -> str:
    return secrets.token_hex(24)
