# Backend/API/scripts/populate_tabs.py
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = 'Popula a tabela de páginas com as abas padrão'

    def handle(self, *args, **kwargs):
        self.stdout.write("Populando tabelas...")

        self.populate_tabs()

        self.stdout.write(self.style.SUCCESS('Tabela Paginas populadas com suceso!'))

    def populate_tabs(self):
        from API.models import Pagina
        from django.contrib.auth.models import Group

        # Get all required groups
        anotacoes = Group.objects.get_or_create(name='Anotacoes')
        tarefas = Group.objects.get_or_create(name='Tarefas')
        protocolos = Group.objects.get_or_create(name='Protocolos')
        catalogo = Group.objects.get_or_create(name='Catalogo')
        diario = Group.objects.get_or_create(name='Diario')
        kanban = Group.objects.get_or_create(name='Kanban')
        administracao = Group.objects.get_or_create(name='Administrador')
        # Always include 'Administrador' group
        admin_group = administracao[0]

        paginas = [
            # Anotações
            {"name": "Anotações", "route": "/anotacoes", "is_header": True, "group": anotacoes[0]},
            {"name": "Nova Anotação", "route": "/anotacoes/nova", "is_header": False, "group": anotacoes[0]},
            {"name": "Editar Anotação", "route": "/anotacoes/:id/editar", "is_header": False, "group": anotacoes[0]},
            # Grupos e Tarefas
            {"name": "Grupos", "route": "/grupos", "is_header": True, "group": tarefas[0]},
            {"name": "Novo Grupo", "route": "/grupos/novo", "is_header": False, "group": tarefas[0]},
            {"name": "Editar Grupo", "route": "/grupos/:id/editar", "is_header": False, "group": tarefas[0]},
            {"name": "Tarefas", "route": "/grupos/:id/tarefas", "is_header": False, "group": tarefas[0]},
            {"name": "Nova Tarefa", "route": "/grupos/:id/tarefas/novo", "is_header": False, "group": tarefas[0]},
            {"name": "Editar Tarefa", "route": "/grupos/:id/tarefas/:taskId/editar", "is_header": False, "group": tarefas[0]},
            # Protocolos
            {"name": "Protocolos", "route": "/protocolos", "is_header": True, "group": protocolos[0]},
            {"name": "Novo Protocolo", "route": "/protocolos/novo", "is_header": False, "group": protocolos[0]},
            {"name": "Editar Protocolo", "route": "/protocolos/:id/editar", "is_header": False, "group": protocolos[0]},
            # Catálogo
            {"name": "Catálogo", "route": "/catalogo", "is_header": True, "group": catalogo[0]},
            {"name": "Detalhes do Catálogo", "route": "/catalogo/detalhes/:id", "is_header": False, "group": catalogo[0]},
            {"name": "Novo Problema", "route": "/catalogo/problema/novo", "is_header": False, "group": catalogo[0]},
            {"name": "Editar Problema", "route": "/catalogo/problema/:id/editar", "is_header": False, "group": catalogo[0]},
            {"name": "Nova Solução", "route": "/catalogo/solucao/nova/problema/:id", "is_header": False, "group": catalogo[0]},
            {"name": "Editar Solução", "route": "/catalogo/solucao/:id/editar", "is_header": False, "group": catalogo[0]},
            # Diário
            {"name": "Diário", "route": "/diario", "is_header": True, "group": diario[0]},
            # Configurações
            {"name": "Configurações", "route": "/config", "is_header": True, "group": administracao[0]},
            # Kanban
            {"name": "Kanban", "route": "/kanban", "is_header": True, "group": kanban[0]},
            {"name": "Nova Coluna", "route": "/kanban/coluna/nova", "is_header": False, "group": kanban[0]},
            {"name": "Editar Coluna", "route": "/kanban/coluna/:id/editar", "is_header": False, "group": kanban[0]},
            {"name": "Novo Cartão", "route": "/kanban/cartao/novo", "is_header": False, "group": kanban[0]},
            {"name": "Editar Cartão", "route": "/kanban/cartao/:id/editar", "is_header": False, "group": kanban[0]},
        ]
        for pagina in paginas:
            pagina_obj, _ = Pagina.objects.get_or_create(
                name=pagina["name"],
                route=pagina["route"],
                defaults={"is_header": pagina["is_header"]},
            )
            if pagina_obj.is_header != pagina["is_header"]:
                pagina_obj.is_header = pagina["is_header"]
                pagina_obj.save(update_fields=["is_header"])
            pagina_obj.groups.set([pagina["group"], admin_group])