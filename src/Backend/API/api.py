from ninja import Router
import secrets
from .schemas import (
    UserSchemaIn,
    FormAnotationSchemaIn,
    FormTaskSchemaIn,
    FormProtocoloSchemaIn,
    FormProblemaSchemaIn,
    FormDiarioPaginaSchemaIn,
    FormKanbanColunaSchemaIn,
    FormKanbanCartaoSchemaIn,
    MoveKanbanCartaoSchemaIn,
    MoveKanbanColunaSchemaIn,
    AdminCreateUserSchemaIn,
    AdminResetPasswordSchemaIn,
    AdminUpdateUserSchemaIn,
    ChangePasswordSchemaIn,
)
from django.contrib.auth.models import Group, User
from django.contrib.auth import authenticate
from django.db import models
from rest_framework_simplejwt.tokens import RefreshToken, AccessToken
from django.http import JsonResponse
from ninja.errors import HttpError
from .models import Anotacoes, Tarefas, Protocolos, Problemas, Solucoes, Imagens, DiarioPaginas, Pagina, GrupoTarefa, KanbanColunas, KanbanCartoes, UserSecurityProfile
from .auth import SimpleJWTAuth
from .utils import (
    brazil_timezone,
    check_login_rate_limit,
    clear_login_failures,
    record_login_failure,
    require_group,
    validate_http_url,
    validate_image_upload,
)

api_router = Router()
auth = SimpleJWTAuth()

# region Authentication

DEFAULT_USER_GROUPS = ('Anotacoes', 'Tarefas', 'Protocolos', 'Catalogo', 'Diario', 'Kanban')


@api_router.post('/register/')
def register(request, payload: UserSchemaIn):
    username = payload.username
    password = payload.password

    if not username or not password:
        raise HttpError(400, "Usuário e senha são obrigatórios.")

    if User.objects.filter(username=username).exists():
        raise HttpError(401, "Nome de usuário já está em uso.")

    if len(password) < 8:
        raise HttpError(401, "Senha precisa ser maior do que 8 caracteres.")

    user = User.objects.create_user(username=username, password=password)
    default_groups = Group.objects.filter(name__in=DEFAULT_USER_GROUPS)
    if default_groups.exists():
        user.groups.set(default_groups)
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
    username = payload.username or ''
    password = payload.password or ''

    check_login_rate_limit(request, username)

    user = authenticate(username=username, password=password)
    if user is None:
        record_login_failure(request, username)
        raise HttpError(401, "Credenciais inválidas.")

    clear_login_failures(request, username)
    profile = UserSecurityProfile.objects.filter(user=user).first()
    must_change_password = bool(profile and profile.must_change_password)

    refresh = RefreshToken.for_user(user)
    refresh['username'] = user.username
    refresh['isSuperUser'] = user.is_superuser

    return JsonResponse({
        'message': 'Login successful',
        'ok': True,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'username': username,
        'must_change_password': must_change_password,
    }, status=200)

@api_router.post('/isSuperUser/')
def is_super_user(request, payload: UserSchemaIn):
    username = payload.username or ''
    password = payload.password or ''

    check_login_rate_limit(request, username)

    user = authenticate(username=username, password=password)
    if user is None:
        record_login_failure(request, username)
        raise HttpError(401, "Credenciais inválidas.")

    clear_login_failures(request, username)
    return JsonResponse({
        'message': 'Credenciais verificadas com sucesso!',
        'error': False,
        'username': username,
        'isSuperUser': user.is_superuser
    }, status=200)

@api_router.post('/refresh/')
def refresh_token(request, payload: UserSchemaIn):
    refresh = payload.refresh

    if not refresh:
        raise HttpError(400, "Refresh token não fornecido.")

    try:
        token = RefreshToken(refresh)
    except Exception as e:
        raise HttpError(400, f"Erro ao processar o refresh token: {str(e)}")

    access_token = str(token.access_token)
    return JsonResponse({'access': access_token}, status=200)

@api_router.post('/change-password/', auth=auth)
def change_password(request, payload: ChangePasswordSchemaIn):
    user = request.auth
    if not user or not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")

    current_password = payload.current_password or ''
    new_password = (payload.new_password or '').strip()

    if not user.check_password(current_password):
        raise HttpError(400, "Senha atual incorreta.")
    if len(new_password) < 8:
        raise HttpError(400, "A nova senha deve ter pelo menos 8 caracteres.")
    if new_password == current_password:
        raise HttpError(400, "A nova senha deve ser diferente da senha atual.")

    user.set_password(new_password)
    user.save(update_fields=['password'])

    profile, _ = UserSecurityProfile.objects.get_or_create(user=user)
    if profile.must_change_password:
        profile.must_change_password = False
        profile.save(update_fields=['must_change_password'])

    return JsonResponse({'message': 'Senha alterada com sucesso!'}, status=200)


@api_router.get('tabs/', auth=auth)
def get_tabs(request):
    user = request.auth
    if not user.is_authenticated:
        raise HttpError(401, "Usuário não autenticado.")

    groups = user.groups.all()
    tabs = Pagina.objects.filter(groups__in=groups).distinct().values('name', 'route', 'is_header')

    return JsonResponse({'tabs': list(tabs)}, status=200)

# endregion Authentication

# region Anotações

@api_router.get('/anotacoes/', auth=auth)
def get_anotacoes(request):
    user = require_group(request, 'Anotacoes')

    anotacoes = Anotacoes.objects.filter(owner=user, status='active').values()

    for anotacao in anotacoes:
        anotacao['create_date'] = anotacao['create_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
        anotacao['last_edition_date'] = anotacao['last_edition_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
    return JsonResponse({'anotacoes': list(anotacoes)}, status=200)

@api_router.post('/anotacoes/create', auth=auth)
def create_anotacao(request, payload: FormAnotationSchemaIn):
    title = payload.title
    text = payload.text

    user = require_group(request, 'Anotacoes')

    anotacao = Anotacoes.objects.create(title=title, text=text, owner=user)
    anotacao.clean()
    anotacao.save()
    return JsonResponse({'message': 'Nota criada com sucesso!'}, status=200)

@api_router.get('/anotacoes/edit', auth=auth)
def get_anotacao(request, id: int):
    user = require_group(request, 'Anotacoes')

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

    user = require_group(request, 'Anotacoes')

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

    user = require_group(request, 'Anotacoes')

    anotacao = Anotacoes.objects.get(owner=user, id=id)
    anotacao.status = 'deleted'
    anotacao.save()
    return JsonResponse({'message': 'Deletado com sucesso!'}, status=200)

# endregion Anotações

# region Tarefas

@api_router.get('/grupos/', auth=auth)
def get_grupos(request):
    user = require_group(request, 'Tarefas')
    
    grupos = GrupoTarefa.objects.filter(owner=user, status='active').values()

    for grupo in grupos:
        grupo['create_date'] = grupo['create_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
        grupo['last_edition_date'] = grupo['last_edition_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
    return JsonResponse({'grupos': list(grupos)}, status=200)

@api_router.get('/grupos/get', auth=auth)
def get_grupo(request, id: int):
    user = require_group(request, 'Tarefas')

    try:
        grupo = GrupoTarefa.objects.get(owner=user, id=id)
    except GrupoTarefa.DoesNotExist:
        raise HttpError(404, "Grupo não encontrado.")

    return JsonResponse({'grupo': {
        'id': grupo.id,
        'title': grupo.title,
        'description': grupo.description,
        'create_date': grupo.create_date,
        'last_edition_date': grupo.last_edition_date,
    }}, status=200)

@api_router.post('/grupos/create', auth=auth)
def create_grupo(request, payload: FormTaskSchemaIn):
    title = payload.title
    description = payload.description

    user = require_group(request, 'Tarefas')

    grupo = GrupoTarefa.objects.create(title=title, description=description, owner=user)
    grupo.clean()
    grupo.save()
    return JsonResponse({'message': 'Grupo criado com sucesso!'}, status=200)

@api_router.get('/grupos/edit', auth=auth)
def get_grupo(request, id: int):
    user = require_group(request, 'Tarefas')

    try:
        grupo = GrupoTarefa.objects.get(owner=user, id=id)
    except GrupoTarefa.DoesNotExist:
        raise HttpError(404, "Grupo não encontrado.")

    return JsonResponse({'grupo': {
        'id': grupo.id,
        'title': grupo.title,
        'description': grupo.description,
        'create_date': grupo.create_date,
        'last_edition_date': grupo.last_edition_date,
    }}, status=200)

@api_router.post('/grupos/edit', auth=auth)
def edit_grupo(request, payload: FormTaskSchemaIn):
    groupId = payload.groupId
    title = payload.title
    description = payload.description

    user = require_group(request, 'Tarefas')

    try:
        grupo = GrupoTarefa.objects.get(owner=user, id=groupId)
    except GrupoTarefa.DoesNotExist:
        raise HttpError(404, f"Grupo não encontrado. id={groupId}")

    grupo.title = title
    grupo.description = description
    grupo.clean()
    grupo.save()
    return JsonResponse({'message': 'Grupo editado com sucesso!'}, status=200)

@api_router.delete('/grupos/delete', auth=auth)
def delete_grupo(request, id: int):
    user = require_group(request, 'Tarefas')

    try:
        grupo = GrupoTarefa.objects.get(owner=user, id=id)
    except GrupoTarefa.DoesNotExist:
        raise HttpError(404, "Grupo não encontrado.")
    
    for tarefa in Tarefas.objects.filter(group=grupo):
        tarefa.status = 'deleted'
        tarefa.save()

    grupo.status = 'deleted'
    grupo.save()
    return JsonResponse({'message': 'Grupo deletado com sucesso!'}, status=200)

@api_router.get('/grupos/tarefas/', auth=auth)
def list_tarefas(request):
    id = request.GET.get('id')

    user = require_group(request, 'Tarefas')

    tarefas = Tarefas.objects.filter(owner=user, status='active', group_id=id).values()

    for tarefa in tarefas:
        tarefa['create_date'] = tarefa['create_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
        tarefa['last_edition_date'] = tarefa['last_edition_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')

    return JsonResponse({'tarefas': list(tarefas)}, status=200)

@api_router.post('/grupos/tarefas/create', auth=auth)
def create_tarefa(request, payload: FormTaskSchemaIn):
    title = payload.title
    description = payload.description
    groupId = payload.groupId

    user = require_group(request, 'Tarefas')

    tarefa = Tarefas.objects.create(title=title, description=description, owner=user, group_id=groupId)
    tarefa.clean()
    tarefa.save()
    return JsonResponse({'message': 'Tarefa criada com sucesso!'}, status=200)

@api_router.get('/grupos/tarefas/edit', auth=auth)
def get_tarefa(request, groupId: int, taskId: int):
    user = require_group(request, 'Tarefas')

    try:
        tarefa = Tarefas.objects.get(id=taskId, owner=user, group_id=groupId)
    except Tarefas.DoesNotExist:
        raise HttpError(404, "Tarefa não encontrada.")

    return JsonResponse({'tarefa': {
        'id': tarefa.id,
        'title': tarefa.title,
        'description': tarefa.description,
        'create_date': tarefa.create_date,
        'last_edition_date': tarefa.last_edition_date,
        'group_id': tarefa.group_id,
    }}, status=200)

@api_router.post('/grupos/tarefas/edit', auth=auth)
def edit_tarefa(request, payload: FormTaskSchemaIn):
    title = payload.title
    description = payload.description
    taskId = payload.taskId
    groupId = payload.groupId

    user = require_group(request, 'Tarefas')

    try:
        tarefa = Tarefas.objects.get(owner=user, id=taskId, group_id=groupId)
    except Tarefas.DoesNotExist:
        raise HttpError(404, "Tarefa não encontrada.")
    
    tarefa.title = title
    tarefa.description = description
    tarefa.clean()
    tarefa.save()
    return JsonResponse({'message': 'Tarefa editada com sucesso!'}, status=200)

@api_router.post('/grupos/tarefas/check', auth=auth)
def check_tarefa(request, payload: FormTaskSchemaIn):
    taskId = payload.taskId
    checked = payload.checked

    user = require_group(request, 'Tarefas')

    try:
        tarefa = Tarefas.objects.get(owner=user, id=taskId)
    except Tarefas.DoesNotExist:
        raise HttpError(404, "Tarefa não encontrada.")

    tarefa.checked = checked
    tarefa.save()
    return JsonResponse({'message': 'Tarefa atualizada com sucesso!'}, status=200)

@api_router.delete('/grupos/tarefas/delete', auth=auth)
def delete_tarefa(request, id: int):
    user = require_group(request, 'Tarefas')

    tarefa = Tarefas.objects.get(owner=user, id=id)
    tarefa.status = 'deleted'
    tarefa.save()
    return JsonResponse({'message': 'Deletado com sucesso!'}, status=200)

# endregion CheckList

# region Protocolos

@api_router.get('/protocolos/', auth=auth)
def get_protocolos(request):
    user = require_group(request, 'Protocolos')

    protocolos = Protocolos.objects.filter(owner=user, status='active').values()

    for protocolo in protocolos:
        protocolo['create_date'] = protocolo['create_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
        protocolo['last_edition_date'] = protocolo['last_edition_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
    return JsonResponse({'protocolos': list(protocolos)}, status=200)

@api_router.post('/protocolos/create', auth=auth)
def create_protocolo(request, payload: FormProtocoloSchemaIn):
    title = payload.title
    description = payload.description
    to_do = payload.to_do

    user = require_group(request, 'Protocolos')

    protocolo = Protocolos.objects.create(title=title, description=description, to_do=to_do, owner=user)
    protocolo.clean()
    protocolo.save()
    return JsonResponse({'message': 'Protocolo criado com sucesso!'}, status=200)

@api_router.get('/protocolos/edit', auth=auth)
def get_protocolo(request, id: int):
    user = require_group(request, 'Protocolos')

    try:
        protocolo = Protocolos.objects.get(owner=user, id=id)
    except Protocolos.DoesNotExist:
        raise HttpError(404, "Protocolo não encontrado.")

    return JsonResponse({'protocolo': {
        'id': protocolo.id,
        'title': protocolo.title,
        'to_do': protocolo.to_do,
        'description': protocolo.description,
        'create_date': protocolo.create_date,
        'last_edition_date': protocolo.last_edition_date,
    }}, status=200)

@api_router.post('/protocolos/edit', auth=auth)
def edit_protocolo(request, payload: FormProtocoloSchemaIn):
    title = payload.title
    description = payload.description
    to_do = payload.to_do
    id = payload.id

    user = require_group(request, 'Protocolos')

    protocolo = Protocolos.objects.get(owner=user, id=id)
    if not protocolo:
        raise HttpError(404, "Protocolo não encontrado.")
    protocolo.title = title
    protocolo.description = description
    protocolo.to_do = to_do
    protocolo.clean()
    protocolo.save()
    return JsonResponse({'message': 'Protocolo editado com sucesso!'}, status=200)

@api_router.delete('/protocolos/delete', auth=auth)
def delete_protocolo(request, id: int):
    user = require_group(request, 'Protocolos')

    protocolo = Protocolos.objects.get(owner=user, id=id)
    protocolo.status = 'deleted'
    protocolo.save()
    return JsonResponse({'message': 'Deletado com sucesso!'}, status=200)

# endregion Protocolos

# region Catalogo

@api_router.get('/catalogo/', auth=auth)
def get_catalogo(request):
    user = require_group(request, 'Catalogo')

    problemas_qs = Problemas.objects.filter(status='active').order_by('-last_edition_date')
    problemas = []
    for problema in problemas_qs:
        problemas.append({
            'id': problema.id,
            'title': problema.title,
            'description': problema.description,
            'image': problema.image.image.url if problema.image else None,
            'create_date': problema.create_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
            'last_edition_date': problema.last_edition_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
            'owner': {
                'id': problema.owner.id,
                'username': problema.owner.username,
            },
        })
    return JsonResponse({'catalogo': problemas}, status=200)

# endregion Catalogo

# region Problemas

@api_router.get('/catalogo/problemas/problema', auth=auth)
def get_problemas(request, id: int):
    user = require_group(request, 'Catalogo')

    try:
        problema = Problemas.objects.get(status='active', id=id)
    except Problemas.DoesNotExist:
        raise HttpError(404, "Problema não encontrado.")
    
    return JsonResponse({
        'id': problema.id,
        'title': problema.title,
        'description': problema.description,
        'image': problema.image.image.url if problema.image and problema.image.image else None,
        'create_date': problema.create_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
        'last_edition_date': problema.last_edition_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
        'owner': {
            'id': problema.owner.id,
            'username': problema.owner.username,
            },
    }, status=200)

@api_router.post('/catalogo/problemas/create', auth=auth)
def create_problema(request):
    user = require_group(request, 'Catalogo')

    title = request.POST.get('title')
    description = request.POST.get('description')
    image = request.FILES.get('image')
    validate_image_upload(image)

    imagem = Imagens.objects.create(image=image, owner=user) if image else None

    problema = Problemas.objects.create(
        title=title,
        description=description,
        owner=user,
        image=imagem
    )
    problema.clean()
    problema.save()
    return JsonResponse({'message': 'Problema criado com sucesso!'}, status=200)

@api_router.get('catalogo/problemas/edit', auth=auth)
def get_problema(request, id: int):
    user = require_group(request, 'Catalogo')

    try:
        problema = Problemas.objects.get(owner=user, id=id)
    except Problemas.DoesNotExist:
        raise HttpError(404, "Problema não encontrado.")

    return JsonResponse({'problema': {
        'id': problema.id,
        'title': problema.title,
        'description': problema.description,
        'create_date': problema.create_date,
        'last_edition_date': problema.last_edition_date,
        'image': problema.image.image.url if problema.image.image else None,
    }}, status=200)

@api_router.post('catalogo/problemas/edit', auth=auth)
def edit_problema(request):
    id = request.POST.get('id')
    title = request.POST.get('title')
    description = request.POST.get('description')
    image = request.FILES.get('image')

    user = require_group(request, 'Catalogo')

    validate_image_upload(image)

    try:
        problema = Problemas.objects.get(owner=user, id=id)
    except Problemas.DoesNotExist:
        raise HttpError(404, "Problema não encontrado.")

    problema.title = title
    problema.description = description

    if image:
        if problema.image:
            imagem = Imagens.objects.get(id=problema.image.id)
        else:
            imagem = Imagens(owner=user)
        imagem.image = image
        imagem.save()
        problema.image = imagem

    problema.clean()
    problema.save()
    return JsonResponse({'message': 'Problema editado com sucesso!'}, status=200)

@api_router.delete('catalogo/problemas/delete', auth=auth)
def delete_problema(request, id: int):
    user = require_group(request, 'Catalogo')

    try:
        problema = Problemas.objects.get(owner=user, id=id)
    except Problemas.DoesNotExist:
        raise HttpError(404, "Problema não encontrado.")

    problema.status = 'deleted'

    problema.clean()
    problema.save()

    return JsonResponse({'message': 'Deletado com sucesso!'}, status=200)

# endregion Problemas

# region Soluções

@api_router.get('/catalogo/solucoes/', auth=auth)
def get_solucoes_by_problema(request, problema_id: int):
    user = require_group(request, 'Catalogo')

    solucoes_qs = Solucoes.objects.filter(problem=problema_id, status='active')
    solucoes = []
    for solucao in solucoes_qs:
        solucoes.append({
            'id': solucao.id,
            'title': solucao.title,
            'description': solucao.description,
            'problema_id': solucao.problem.id,
            'create_date': solucao.create_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
            'last_edition_date': solucao.last_edition_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
            'image': solucao.image.image.url if solucao.image and solucao.image.image else None,
            'owner': {
                'id': solucao.owner.id,
                'username': solucao.owner.username,
            },
            'link_document': solucao.link_document,
            'link_video': solucao.link_video,
        })
    return JsonResponse({'solucoes': solucoes}, status=200)

@api_router.post('/catalogo/solucoes/create', auth=auth)
def create_solucao(request):
    user = require_group(request, 'Catalogo')

    title = request.POST.get('title')
    description = request.POST.get('description')
    problema_id = request.POST.get('problem')
    image = request.FILES.get('image')
    document = validate_http_url(request.POST.get('link_document'), 'Link de documento')
    video = validate_http_url(request.POST.get('link_video'), 'Link de vídeo')
    validate_image_upload(image)

    try:
        problema = Problemas.objects.get(id=problema_id)
    except Problemas.DoesNotExist:
        raise HttpError(404, "Problema relacionado não encontrado.")

    imagem = Imagens.objects.create(image=image, owner=user) if image else None

    solucao = Solucoes.objects.create(
        title=title,
        description=description,
        owner=user,
        problem=problema,
        image=imagem,
        link_document=document,
        link_video=video
    )
    solucao.clean()
    solucao.save()
    return JsonResponse({'message': 'Solução criada com sucesso!'}, status=200)

@api_router.get('/catalogo/solucoes/edit', auth=auth)
def get_solucao(request, id: int):
    user = require_group(request, 'Catalogo')

    try:
        solucao = Solucoes.objects.get(owner=user, id=id)

    except Solucoes.DoesNotExist:
        raise HttpError(404, "Solução não encontrada.")

    return JsonResponse({'solucao': {
        'id': solucao.id,
        'title': solucao.title,
        'description': solucao.description,
        'problema': {
            'id': solucao.problem.id,
            'title': solucao.problem.title,
        } if solucao.problem else None,
        'create_date': solucao.create_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
        'last_edition_date': solucao.last_edition_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
        'image': solucao.image.image.url if solucao.image and solucao.image.image else None,
        'link_document': solucao.link_document,
        'link_video': solucao.link_video,
    }}, status=200)

@api_router.post('/catalogo/solucoes/edit', auth=auth)
def edit_solucao(request):
    id = request.POST.get('id')
    title = request.POST.get('title')
    description = request.POST.get('description')
    problema_id = request.POST.get('problema_id')
    image = request.FILES.get('image')
    document = validate_http_url(request.POST.get('link_document'), 'Link de documento')
    video = validate_http_url(request.POST.get('link_video'), 'Link de vídeo')

    user = require_group(request, 'Catalogo')
    validate_image_upload(image)

    try:
        solucao = Solucoes.objects.get(owner=user, id=id)
    except Solucoes.DoesNotExist:
        raise HttpError(404, "Solução não encontrada.")

    solucao.title = title
    solucao.description = description
    solucao.link_document = document
    solucao.link_video = video

    if problema_id:
        try:
            problema = Problemas.objects.get(id=problema_id)
            solucao.problem = problema
        except Problemas.DoesNotExist:
            raise HttpError(404, "Problema relacionado não encontrado.")

    if image:
        if solucao.image:
            imagem = Imagens.objects.get(id=solucao.image.id)
        else:
            imagem = Imagens(owner=user)
        imagem.image = image
        imagem.save()
        solucao.image = imagem

    solucao.clean()
    solucao.save()
    return JsonResponse({'message': 'Solução editada com sucesso!'}, status=200)

@api_router.delete('/catalogo/solucoes/delete', auth=auth)
def delete_solucao(request, id: int):
    user = require_group(request, 'Catalogo')

    try:
        solucao = Solucoes.objects.get(owner=user, id=id)
    except Solucoes.DoesNotExist:
        raise HttpError(404, "Solução não encontrada.")

    solucao.status = 'deleted'

    solucao.save()
    return JsonResponse({'message': 'Deletado com sucesso!'}, status=200)

# endregion Soluções

# region Diario

@api_router.get('/diario/', auth=auth)
def get_diario_paginas(request):
    user = require_group(request, 'Diario')

    paginas = DiarioPaginas.objects.filter(user=user).order_by('page').values()
    for pagina in paginas:
        pagina['create_date'] = pagina['create_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
        pagina['last_edition_date'] = pagina['last_edition_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
    return JsonResponse({'paginas': list(paginas)}, status=200)

@api_router.post('/diario/save', auth=auth)
def create_diario_pagina(request, payload: FormDiarioPaginaSchemaIn):
    user = require_group(request, 'Diario')

    for p in payload.pages:
        pagina, created = DiarioPaginas.objects.get_or_create(user=user, page=p.page)
        pagina.title = p.title
        pagina.text = p.text
        pagina.page = p.page
        pagina.clean()
        pagina.save()

    return JsonResponse({'message': 'Diário salvo com sucesso!'}, status=200)

@api_router.get('/diario/edit', auth=auth)
def get_diario_pagina(request, id: int):
    user = require_group(request, 'Diario')

    try:
        pagina = DiarioPaginas.objects.get(user=user, id=id)
    except DiarioPaginas.DoesNotExist:
        raise HttpError(404, "Página não encontrada.")

    return JsonResponse({'pagina': {
        'id': pagina.id,
        'title': pagina.title,
        'text': pagina.text,
        'page': pagina.page,
        'create_date': pagina.create_date,
        'last_edition_date': pagina.last_edition_date,
    }}, status=200)

@api_router.post('/diario/edit', auth=auth)
def edit_diario_pagina(request, payload: FormDiarioPaginaSchemaIn):
    user = require_group(request, 'Diario')

    try:
        pagina = DiarioPaginas.objects.get(user=user, id=payload.id)
    except DiarioPaginas.DoesNotExist:
        raise HttpError(404, "Página não encontrada.")

    pagina.title = payload.title
    pagina.text = payload.text
    pagina.page = payload.page
    pagina.clean()
    pagina.save()
    return JsonResponse({'message': 'Página editada com sucesso!'}, status=200)

@api_router.delete('/diario/delete', auth=auth)
def delete_diario_pagina(request, id: int):
    user = require_group(request, 'Diario')

    try:
        pagina = DiarioPaginas.objects.get(user=user, id=id)
    except DiarioPaginas.DoesNotExist:
        raise HttpError(404, "Página não encontrada.")

    pagina.status = 'deleted'
    pagina.save()
    return JsonResponse({'message': 'Página deletada com sucesso!'}, status=200)

# endregion Diario

# region Kanban
@api_router.get('/kanban/colunas', auth=auth)
def get_kanban_colunas(request):
    user = require_group(request, 'Kanban')

    colunas = KanbanColunas.objects.filter(owner=user, status='active').order_by('position').values()
    for coluna in colunas:
        coluna['create_date'] = coluna['create_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
        coluna['last_edition_date'] = coluna['last_edition_date'].astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S')
    return JsonResponse({'colunas': list(colunas)}, status=200)

@api_router.post('/kanban/colunas/create', auth=auth)
def create_kanban_coluna(request, payload: FormKanbanColunaSchemaIn):
    user = require_group(request, 'Kanban')

    coluna = KanbanColunas(
        owner=user,
        title=payload.title,
        description=payload.description,
        bg_color=payload.bg_color,
        text_color=payload.text_color,
        card_color=payload.card_color,
        text_card_color=payload.text_card_color
    )
    coluna.clean()
    coluna.save()
    return JsonResponse({'message': 'Coluna criada com sucesso!'}, status=201)

@api_router.get('/kanban/colunas/edit', auth=auth)
def get_kanban_coluna(request, id: int):
    user = require_group(request, 'Kanban')

    try:
        coluna = KanbanColunas.objects.get(owner=user, id=id)
    except KanbanColunas.DoesNotExist:
        raise HttpError(404, "Coluna não encontrada.")

    return JsonResponse({'coluna': {
        'id': coluna.id,
        'title': coluna.title,
        'description': coluna.description,
        'bg_color': coluna.bg_color,
        'text_color': coluna.text_color,
        'card_color': coluna.card_color,
        'text_card_color': coluna.text_card_color,
        'create_date': coluna.create_date,
        'last_edition_date': coluna.last_edition_date,
    }}, status=200)

@api_router.post('/kanban/colunas/edit', auth=auth)
def edit_kanban_coluna(request, payload: FormKanbanColunaSchemaIn):
    user = require_group(request, 'Kanban')

    try:
        coluna = KanbanColunas.objects.get(owner=user, id=payload.id)
    except KanbanColunas.DoesNotExist:
        raise HttpError(404, "Coluna não encontrada.")

    coluna.title = payload.title
    coluna.description = payload.description
    coluna.bg_color = payload.bg_color
    coluna.text_color = payload.text_color
    coluna.card_color = payload.card_color
    coluna.text_card_color = payload.text_card_color
    coluna.clean()
    coluna.save()
    return JsonResponse({'message': 'Coluna editada com sucesso!'}, status=200)

@api_router.delete('/kanban/colunas/delete', auth=auth)
def delete_kanban_coluna(request, id: int):
    user = require_group(request, 'Kanban')

    try:
        coluna = KanbanColunas.objects.get(owner=user, id=id)
    except KanbanColunas.DoesNotExist:
        raise HttpError(404, "Coluna não encontrada.")

    for card in KanbanCartoes.objects.filter(column=coluna):
        card.status = 'deleted'
        card.save()

    coluna.status = 'deleted'
    coluna.save()
    return JsonResponse({'message': 'Coluna deletada com sucesso!'}, status=200)

# Criar, editar, deletar e mover cartões
@api_router.get('/kanban/cards', auth=auth)
def get_kanban_cards(request):
    user = require_group(request, 'Kanban')
    
    # Pega o parâmetro coluna_id se existir
    coluna_id = request.GET.get('coluna_id')
    
    if coluna_id:
        try:
            coluna_id = int(coluna_id)
            cards = KanbanCartoes.objects.filter(
                owner=user, column_id=coluna_id, status='active'
            ).select_related('column').order_by('position')
        except ValueError:
            raise HttpError(400, "coluna_id deve ser um número inteiro.")
    else:
        cards = KanbanCartoes.objects.filter(
            owner=user, status='active'
        ).select_related('column').order_by('column_id', 'position')
    
    cards_data = []
    for card in cards:
        card_data = {
            'id': card.id,
            'title': card.title,
            'description': card.description,
            'create_date': card.create_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
            'last_edition_date': card.last_edition_date.astimezone(brazil_timezone).strftime('%d/%m/%Y %H:%M:%S'),
            'column_id': card.column_id,
            'priority': card.priority,
            # Cores vindas da coluna
            'card_color': card.column.card_color,
            'text_color': card.column.text_card_color
        }
        cards_data.append(card_data)
    
    return JsonResponse({'cards': cards_data}, status=200)

@api_router.post('/kanban/cards/create', auth=auth)
def create_kanban_card(request, payload: FormKanbanCartaoSchemaIn):
    user = require_group(request, 'Kanban')

    # Calcula a próxima posição na coluna
    last_position = KanbanCartoes.objects.filter(
        owner=user, 
        column_id=payload.column_id,
        status='active'
    ).aggregate(models.Max('position'))['position__max'] or -1
    
    card = KanbanCartoes(
        owner=user,
        title=payload.title,
        description=payload.description,
        priority=payload.priority,
        column_id=payload.column_id,
    )
    card.clean()
    card.save()
    return JsonResponse({'message': 'Cartão criado com sucesso!'}, status=201)

@api_router.get('/kanban/cards/edit', auth=auth)
def get_kanban_card(request, id: int):
    user = require_group(request, 'Kanban')

    try:
        card = KanbanCartoes.objects.get(owner=user, id=id)
    except KanbanCartoes.DoesNotExist:
        raise HttpError(404, "Cartão não encontrado.")

    return JsonResponse({'card': {
        'id': card.id,
        'title': card.title,
        'description': card.description,
        'priority': card.priority,
        'create_date': card.create_date,
        'last_edition_date': card.last_edition_date,
        'column_id': card.column_id,
    }}, status=200)

@api_router.post('/kanban/cards/edit', auth=auth)
def edit_kanban_card(request, payload: FormKanbanCartaoSchemaIn):
    user = require_group(request, 'Kanban')

    try:
        card = KanbanCartoes.objects.get(owner=user, id=payload.id)
    except KanbanCartoes.DoesNotExist:
        raise HttpError(404, "Cartão não encontrado.")

    card.title = payload.title
    card.description = payload.description
    card.priority = payload.priority
    card.column_id = payload.column_id
    card.clean()
    card.save()
    return JsonResponse({'message': 'Cartão editado com sucesso!'}, status=200)

@api_router.delete('/kanban/cards/delete', auth=auth)
def delete_kanban_card(request, id: int):
    user = require_group(request, 'Kanban')

    try:
        card = KanbanCartoes.objects.get(owner=user, id=id)
    except KanbanCartoes.DoesNotExist:
        raise HttpError(404, "Cartão não encontrado.")

    card.status = 'deleted'
    card.save()
    return JsonResponse({'message': 'Cartão deletado com sucesso!'}, status=200)

@api_router.post('/kanban/cards/move', auth=auth)
def move_kanban_card(request, payload: MoveKanbanCartaoSchemaIn):
    user = require_group(request, 'Kanban')

    try:
        card = KanbanCartoes.objects.get(owner=user, id=payload.card_id)
    except KanbanCartoes.DoesNotExist:
        raise HttpError(404, "Cartão não encontrado.")
    
    try:
        new_column = KanbanColunas.objects.get(owner=user, id=payload.column_id)
    except KanbanColunas.DoesNotExist:
        raise HttpError(404, "Coluna não encontrada.")

    old_column = card.column
    old_position = card.position
    new_position = payload.new_position

    # Debug logging para arquivo
    import logging
    logging.basicConfig(level=logging.INFO)
    logger = logging.getLogger(__name__)
    logger.info(f"Moving card {card.id} from column {old_column.id} pos {old_position} to column {new_column.id} pos {new_position}")

    # Se movendo para a mesma coluna
    if old_column.id == new_column.id:
        logger.info("Same column movement")
        # Reordena cartões na mesma coluna
        if new_position > old_position:
            # Movendo para baixo, diminui posição dos cartões entre old e new
            logger.info(f"Moving down: updating cards with position > {old_position} and <= {new_position}")
            affected = KanbanCartoes.objects.filter(
                owner=user, 
                column=old_column,
                position__gt=old_position, 
                position__lte=new_position,
                status='active'
            )
            logger.info(f"Affected cards: {[c.id for c in affected]}")
            affected.update(position=models.F('position') - 1)
        else:
            # Movendo para cima, aumenta posição dos cartões entre new e old
            logger.info(f"Moving up: updating cards with position >= {new_position} and < {old_position}")
            affected = KanbanCartoes.objects.filter(
                owner=user, 
                column=old_column,
                position__gte=new_position, 
                position__lt=old_position,
                status='active'
            )
            logger.info(f"Affected cards: {[c.id for c in affected]}")
            affected.update(position=models.F('position') + 1)
    else:
        logger.info("Different column movement")
        # Movendo para coluna diferente
        # Remove da coluna antiga (diminui posição dos cartões após)
        KanbanCartoes.objects.filter(
            owner=user, 
            column=old_column,
            position__gt=old_position,
            status='active'
        ).update(position=models.F('position') - 1)
        
        # Adiciona na nova coluna (aumenta posição dos cartões após)
        KanbanCartoes.objects.filter(
            owner=user, 
            column=new_column,
            position__gte=new_position,
            status='active'
        ).update(position=models.F('position') + 1)

    # Atualiza o cartão
    card.column = new_column
    card.position = new_position
    card.save()
    
    logger.info(f"Card {card.id} moved to position {card.position} in column {card.column.id}")
    
    return JsonResponse({'message': 'Cartão movido com sucesso!'}, status=200)

@api_router.post('/kanban/columns/move', auth=auth)
def move_kanban_column(request, payload: MoveKanbanColunaSchemaIn):
    user = require_group(request, 'Kanban')

    try:
        column = KanbanColunas.objects.get(owner=user, id=payload.column_id)
    except KanbanColunas.DoesNotExist:
        raise HttpError(404, "Coluna não encontrada.")

    old_position = column.position
    new_position = payload.new_position

    # Se a posição não mudou, não faz nada
    if old_position == new_position:
        return JsonResponse({'message': 'Posição não alterada!'}, status=200)

    # Atualiza as posições das outras colunas
    if new_position > old_position:
        # Movendo para direita, diminui posição das colunas entre old e new
        KanbanColunas.objects.filter(
            owner=user, 
            position__gt=old_position, 
            position__lte=new_position
        ).update(position=models.F('position') - 1)
    else:
        # Movendo para esquerda, aumenta posição das colunas entre new e old
        KanbanColunas.objects.filter(
            owner=user, 
            position__gte=new_position, 
            position__lt=old_position
        ).update(position=models.F('position') + 1)

    # Atualiza a posição da coluna movida
    column.position = new_position
    column.save()
    
    return JsonResponse({'message': 'Coluna movida com sucesso!'}, status=200)

# endregion Kanban


# region AdminUsers

def _require_superuser(request):
    user = request.auth
    if not user or not user.is_superuser:
        raise HttpError(403, "Acesso restrito a administradores.")
    return user


@api_router.get('/admin/users/', auth=auth)
def admin_list_users(request):
    _require_superuser(request)
    users = User.objects.prefetch_related('groups').select_related('security_profile').order_by('id')
    data = [
        {
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'is_superuser': u.is_superuser,
            'groups': list(u.groups.values_list('name', flat=True)),
            'must_change_password': bool(
                getattr(u, 'security_profile', None) and u.security_profile.must_change_password
            ),
        }
        for u in users
    ]
    return JsonResponse({'users': data}, status=200)


@api_router.post('/admin/users/create/', auth=auth)
def admin_create_user(request, payload: AdminCreateUserSchemaIn):
    _require_superuser(request)
    username = (payload.username or '').strip()
    if not username:
        raise HttpError(400, "Nome de usuário é obrigatório.")
    if len(payload.password or '') < 8:
        raise HttpError(400, "A senha deve ter pelo menos 8 caracteres.")
    if User.objects.filter(username=username).exists():
        raise HttpError(400, "Nome de usuário já está em uso.")

    user = User.objects.create_user(
        username=username,
        email=(payload.email or '').strip(),
        password=payload.password,
    )
    selected_groups = payload.groups or list(DEFAULT_USER_GROUPS)
    groups_qs = Group.objects.filter(name__in=selected_groups)
    if groups_qs.exists():
        user.groups.set(groups_qs)

    return JsonResponse({
        'message': 'Usuário criado com sucesso!',
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'is_superuser': user.is_superuser,
            'groups': list(user.groups.values_list('name', flat=True)),
        }
    }, status=201)


@api_router.put('/admin/users/{user_id}/', auth=auth)
def admin_update_user(request, user_id: int, payload: AdminUpdateUserSchemaIn):
    actor = _require_superuser(request)
    target = User.objects.filter(id=user_id).first()
    if target is None:
        raise HttpError(404, "Usuário não encontrado.")

    if payload.email is not None:
        target.email = payload.email.strip()

    if payload.is_superuser is not None:
        if actor.id == target.id and not payload.is_superuser:
            raise HttpError(400, "Você não pode remover seu próprio status de administrador.")
        target.is_superuser = payload.is_superuser

    target.save()

    if payload.groups is not None:
        groups_qs = Group.objects.filter(name__in=payload.groups)
        target.groups.set(groups_qs)

    profile = UserSecurityProfile.objects.filter(user=target).first()
    return JsonResponse({
        'message': 'Usuário atualizado com sucesso!',
        'user': {
            'id': target.id,
            'username': target.username,
            'email': target.email,
            'is_superuser': target.is_superuser,
            'groups': list(target.groups.values_list('name', flat=True)),
            'must_change_password': bool(profile and profile.must_change_password),
        }
    }, status=200)


@api_router.post('/admin/users/{user_id}/reset-password/', auth=auth)
def admin_reset_password(request, user_id: int, payload: AdminResetPasswordSchemaIn):
    _require_superuser(request)
    target = User.objects.filter(id=user_id).first()
    if target is None:
        raise HttpError(404, "Usuário não encontrado.")

    new_password = (payload.password or '').strip()
    if new_password and len(new_password) < 8:
        raise HttpError(400, "A nova senha deve ter pelo menos 8 caracteres.")
    if not new_password:
        new_password = secrets.token_urlsafe(10)

    target.set_password(new_password)
    target.save(update_fields=['password'])

    profile, _ = UserSecurityProfile.objects.get_or_create(user=target)
    profile.must_change_password = True
    profile.save(update_fields=['must_change_password'])

    return JsonResponse({
        'message': 'Senha redefinida com sucesso! O usuário deverá criar uma nova senha no próximo login.',
        'temporary_password': new_password,
    }, status=200)


@api_router.delete('/admin/users/{user_id}/', auth=auth)
def admin_delete_user(request, user_id: int):
    actor = _require_superuser(request)
    if actor.id == user_id:
        raise HttpError(400, "Você não pode remover sua própria conta.")

    target = User.objects.filter(id=user_id).first()
    if target is None:
        raise HttpError(404, "Usuário não encontrado.")

    target.delete()
    return JsonResponse({'message': 'Usuário removido com sucesso!'}, status=200)

# endregion AdminUsers