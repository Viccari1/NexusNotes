from datetime import timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse
from django.core.cache import cache
from ninja.errors import HttpError

# Adjust timezone to Brazil (UTC-3)
brazil_timezone = timezone(timedelta(hours=-3))

ALLOWED_IMAGE_EXTENSIONS = {'.png', '.jpg', '.jpeg', '.webp', '.gif'}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
LOGIN_RATE_LIMIT_MAX = 10
LOGIN_RATE_LIMIT_WINDOW_SECONDS = 300  # 5 minutos


def require_group(request, group_name: str):
    """Garante que o usuário autenticado pertence ao grupo do módulo (ou é admin)."""
    user = request.auth
    if not user or not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")
    if user.is_superuser:
        return user
    if not user.groups.filter(name__in=[group_name, 'Administrador']).exists():
        raise HttpError(403, f"Você não tem permissão para acessar o módulo {group_name}.")
    return user


def validate_image_upload(image):
    """Valida tipo e tamanho de imagens enviadas para evitar uploads inseguros."""
    if not image:
        return
    ext = Path(image.name or '').suffix.lower()
    content_type = getattr(image, 'content_type', '') or ''
    if ext not in ALLOWED_IMAGE_EXTENSIONS or not content_type.startswith('image/') or content_type == 'image/svg+xml':
        raise HttpError(400, "Formato de imagem inválido. Envie PNG, JPG, WEBP ou GIF.")
    if getattr(image, 'size', 0) > MAX_IMAGE_SIZE_BYTES:
        raise HttpError(400, "Imagem excede o tamanho máximo permitido de 5 MB.")


def validate_http_url(url: str | None, field_name: str = "URL"):
    """Garante que links externos usem apenas os protocolos http ou https."""
    if not url:
        return None
    cleaned = url.strip()
    if not cleaned:
        return None
    parsed = urlparse(cleaned)
    if parsed.scheme not in ('http', 'https') or not parsed.netloc:
        raise HttpError(400, f"{field_name} inválida. Use uma URL http:// ou https://.")
    return cleaned


def _login_cache_key(request, username: str) -> str:
    ip = request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip() or request.META.get('REMOTE_ADDR', 'unknown')
    return f"login_fail:{ip}:{(username or '').strip().lower()}"


def check_login_rate_limit(request, username: str):
    attempts = cache.get(_login_cache_key(request, username), 0)
    if attempts >= LOGIN_RATE_LIMIT_MAX:
        raise HttpError(429, "Muitas tentativas de login. Aguarde alguns minutos.")


def record_login_failure(request, username: str):
    key = _login_cache_key(request, username)
    attempts = cache.get(key, 0) + 1
    cache.set(key, attempts, LOGIN_RATE_LIMIT_WINDOW_SECONDS)


def clear_login_failures(request, username: str):
    cache.delete(_login_cache_key(request, username))
