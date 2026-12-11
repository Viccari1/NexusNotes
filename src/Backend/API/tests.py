import json
from django.contrib.auth.models import Group, User
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase
from ninja.errors import HttpError
from rest_framework_simplejwt.tokens import RefreshToken
from .utils import validate_http_url, validate_image_upload


class NexusNotesSecurityTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = Client()
        for name in ('Anotacoes', 'Tarefas', 'Protocolos', 'Catalogo', 'Diario', 'Kanban', 'Administrador'):
            Group.objects.get_or_create(name=name)

    def _auth_headers(self, user):
        token = str(RefreshToken.for_user(user).access_token)
        return {'HTTP_AUTHORIZATION': f'Bearer {token}'}

    def test_register_assigns_default_groups(self):
        res = self.client.post(
            '/api/register/',
            data=json.dumps({'username': 'novo_user', 'password': 'SenhaForte123'}),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201)
        user = User.objects.get(username='novo_user')
        self.assertTrue(user.groups.filter(name='Anotacoes').exists())
        self.assertTrue(user.groups.filter(name='Kanban').exists())

    def test_is_super_user_invalid_credentials_returns_401(self):
        res = self.client.post(
            '/api/isSuperUser/',
            data=json.dumps({'username': 'nao_existe', 'password': 'errada'}),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 401)

    def test_group_authorization_blocks_user_without_module_group(self):
        user = User.objects.create_user(username='sem_grupo', password='SenhaForte123')
        res = self.client.get('/api/anotacoes/', **self._auth_headers(user))
        self.assertEqual(res.status_code, 403)

        user.groups.add(Group.objects.get(name='Anotacoes'))
        res_ok = self.client.get('/api/anotacoes/', **self._auth_headers(user))
        self.assertEqual(res_ok.status_code, 200)

    def test_admin_endpoints_require_superuser(self):
        normal = User.objects.create_user(username='comum', password='SenhaForte123')
        res_forbidden = self.client.get('/api/admin/users/', **self._auth_headers(normal))
        self.assertEqual(res_forbidden.status_code, 403)

        admin = User.objects.create_superuser(username='root_test', email='r@t.local', password='SenhaForte123')
        res_ok = self.client.get('/api/admin/users/', **self._auth_headers(admin))
        self.assertEqual(res_ok.status_code, 200)

    def test_validate_image_upload_and_http_url(self):
        svg_file = SimpleUploadedFile('xss.svg', b'<svg></svg>', content_type='image/svg+xml')
        with self.assertRaises(HttpError):
            validate_image_upload(svg_file)

        png_file = SimpleUploadedFile('ok.png', b'\x89PNG\r\n\x1a\n', content_type='image/png')
        validate_image_upload(png_file)

        with self.assertRaises(HttpError):
            validate_http_url('javascript:alert(1)', 'Link')

        self.assertEqual(validate_http_url('https://example.com/doc', 'Link'), 'https://example.com/doc')
