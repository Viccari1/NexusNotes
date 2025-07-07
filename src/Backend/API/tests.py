# Exemplo de como verificar a senha de um usuário
from django.contrib.auth.models import User
from .models import Anotacoes

def create_test_data():
    user = User.objects.get(username='admin')
    Anotacoes.objects.create(title='Teste 1', text='Texto do teste 1', owner=user, last_edition_date='2023-10-01 12:00:00')
    Anotacoes.objects.create(title='Teste 2', text='Texto do teste 2', owner=user, last_edition_date='2023-10-02 12:00:00')
    
for anotacao in Anotacoes.objects.all():
    print(f'Título: {anotacao.title}, Texto: {anotacao.text}, Dono: {anotacao.owner.username}, Data de Edição: {anotacao.last_edition_date}')