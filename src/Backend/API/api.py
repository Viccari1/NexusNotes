from ninja import Router
from .schemas import UserSchemaIn, FormAnotationSchemaIn
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken, AccessToken
from django.http import JsonResponse
from ninja.errors import HttpError
from .models import Anotacoes
from .auth import SimpleJWTAuth
from datetime import timezone, timedelta

api_router = Router()
auth = SimpleJWTAuth()


@api_router.post('/register/')
def register(request, payload: UserSchemaIn):
    username = payload.username
    password = payload.password

    if User.objects.filter(username=username).exists():
        raise HttpError(401, "Nome de usuário já está em uso.")

    if len(password) < 8:
        raise HttpError(401, "Senha precisa ser maior do que 8 caracteres.")

    user = User.objects.create_user(username=username, password=password)
    user.save()

    refresh = RefreshToken.for_user(user)
    refresh['username'] = user.username
    refresh['isSuperUser'] = user.is_superuser

    return JsonResponse({
        'message': 'Registration successful',
        'status': 'success',
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'username': username
    }, status=201)


@api_router.post('/login/')
def login(request, payload: UserSchemaIn):
    username = payload.username
    password = payload.password

    user = authenticate(username=username, password=password)
    if user is None:
        raise HttpError(400, "Credenciais inválidas.")

    refresh = RefreshToken.for_user(user)
    refresh['username'] = user.username
    refresh['isSuperUser'] = user.is_superuser

    return JsonResponse({
        'message': 'Login successful',
        'status': 'success',
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'username': username
    }, status=200)

@api_router.post('/isSuperUser/')
def login(request, payload: UserSchemaIn):
    username = payload.username
    password = payload.password

    user = authenticate(username=username, password=password)
    isSuperUser = user.is_superuser

    return JsonResponse({
        'message': 'Credenciais verificadas com sucesso!',
        'error': False,
        'username': username,
        'isSuperUser': isSuperUser
    }, status=200)

@api_router.get('/anotacoes/', auth=auth)
def get_anotacoes(request):
    user = request.auth
    if not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")

    anotacoes = Anotacoes.objects.filter(owner=user, status='active').values()
    # Adjust timezone to Brazil (UTC-3)
    brazil_timezone = timezone(timedelta(hours=-3))

    for anotacao in anotacoes:
        anotacao['create_date'] = anotacao['create_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
        anotacao['last_edition_date'] = anotacao['last_edition_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
    return JsonResponse({'anotacoes': list(anotacoes)}, status=200)

@api_router.post('/anotacoes/create', auth=auth)
def create_anotacao(request, payload: FormAnotationSchemaIn):
    title = payload.title
    text = payload.text

    user = request.auth
    if not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")

    anotacao = Anotacoes.objects.create(title=title, text=text, owner=user)
    anotacao.clean()
    anotacao.save()
    return JsonResponse({'message': 'Nota criada com sucesso!'}, status=200)

@api_router.get('/anotacoes/edit', auth=auth)
def get_anotacao(request, id: int):
    user = request.auth
    if not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")

    try:
        anotacao = Anotacoes.objects.get(owner=user, id=id)
    except Anotacoes.DoesNotExist:
        raise HttpError(404, "Anotação não encontrada.")

    return JsonResponse({'anotacoes': {
        'id': anotacao.id,
        'title': anotacao.title,
        'text': anotacao.text,
        'create_date': anotacao.create_date,
        'last_edition_date': anotacao.last_edition_date,
    }}, status=200)

@api_router.post('/anotacoes/edit', auth=auth)
def edit_anotacao(request, payload: FormAnotationSchemaIn):
    title = payload.title
    text = payload.text
    id = payload.id

    user = request.auth
    if not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")

    anotacao = Anotacoes.objects.get(owner=user, id=id)
    if not anotacao:
        raise HttpError(404, "Anotação não encontrada.")
    anotacao.title = title
    anotacao.text = text
    anotacao.clean()
    anotacao.save()
    return JsonResponse({'message': 'Nota editada com sucesso!'}, status=200)

@api_router.delete('/anotacoes/delete', auth=auth)
def delete_anotacoes(request, id: int):

    user = request.auth
    if not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")

    anotacao = Anotacoes.objects.get(owner=user, id=id)
    anotacao.status = 'deleted'
    anotacao.save()
    return JsonResponse({'message': 'Deletado com sucesso!'}, status=200)
