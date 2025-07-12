# Backend/API/scripts/populate_tabs.py
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = 'Popula a tabela de páginas com as abas padrão'

    def handle(self, *args, **kwargs):
        self.stdout.write("Populando tabelas...")

        self.populate_groups()
        self.populate_tabs()

        self.stdout.write(self.style.SUCCESS('Tabela Paginas populadas com suceso!'))

    def populate_tabs(self):
        from API.models import Pagina

        paginas = [
            {"name": "Anotações", "route": "/anotacoes", "is_header": True, "group": anotacoes[0]},
            {"name": "Nova Anotação", "route": "/anotacoes/nova", "is_header": False, "group": anotacoes[0]},
            {"name": "Editar Anotação", "route": "/anotacoes/:id/editar", "is_header": False, "group": anotacoes[0]},
            {"name": "Tarefas", "route": "/tarefas", "is_header": True, "group": tarefas[0]},
            {"name": "Nova Tarefa", "route": "/tarefas/nova", "is_header": False, "group": tarefas[0]},
            {"name": "Editar Tarefa", "route": "/tarefas/:id/editar", "is_header": False, "group": tarefas[0]},
            {"name": "Protocolos", "route": "/protocolos", "is_header": True, "group": protocolos[0]},
            {"name": "Novo Protocolo", "route": "/protocolos/novo", "is_header": False, "group": protocolos[0]},
            {"name": "Editar Protocolo", "route": "/protocolos/:id/editar", "is_header": False, "group": protocolos[0]},
            {"name": "Catálogo", "route": "/catalogo", "is_header": True, "group": catalogo[0]},
            {"name": "Detalhes do Catálogo", "route": "/catalogo/detalhes/:id", "is_header": False, "group": catalogo[0]},
            {"name": "Novo Problema", "route": "/catalogo/problema/novo", "is_header": False, "group": catalogo[0]},
            {"name": "Editar Problema", "route": "/catalogo/problema/:id/editar", "is_header": False, "group": catalogo[0]},
            {"name": "Nova Solução", "route": "/catalogo/solucao/nova/problema/:id", "is_header": False, "group": catalogo[0]},
            {"name": "Editar Solução", "route": "/catalogo/solucao/:id/editar", "is_header": False, "group": catalogo[0]},
            {"name": "Diário", "route": "/diario", "is_header": True, "group": diario[0]},
            {"name": "Configurações", "route": "/config", "is_header": True, "group": administracao[0]},
        ]
        for pagina in paginas:
            Pagina.objects.get_or_create(
                name=pagina["name"],
                route=pagina["route"],
                is_header=pagina["is_header"],
                groups=[pagina["group"]]
            )
    
    def populate_groups(self):
        from django.contrib.auth.models import Group

        Group.objects.get_or_create(name='Anotacoes')  # Ensure a default group exists
        Group.objects.get_or_create(name='Tarefas')  # Ensure a default group exists
        Group.objects.get_or_create(name='Protocolos')  # Ensure a default group exists
        Group.objects.get_or_create(name='Catalogo')  # Ensure a default group exists
        Group.objects.get_or_create(name='Diario')  # Ensure a default group exists
        Group.objects.get_or_create(name='Administrador')  # Ensure a default group exists