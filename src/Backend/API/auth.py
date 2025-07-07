from ninja.security import HttpBearer
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

class SimpleJWTAuth(HttpBearer):
    def authenticate(self, request, token: str):
        jwt_authenticator = JWTAuthentication()
        try:
            validated_token = jwt_authenticator.get_validated_token(token.replace('Bearer ', ''))
            user = jwt_authenticator.get_user(validated_token)
            return user  # Isso será acessível em request.auth
        except (InvalidToken, TokenError):
            return None
