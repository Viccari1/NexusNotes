from django.contrib import admin
from .models import Anotacoes, Tarefas, Pagina, Imagens, Problemas, Solucoes

# Register your models here.
admin.site.register(Anotacoes)
admin.site.register(Tarefas)
admin.site.register(Imagens)
admin.site.register(Problemas)
admin.site.register(Solucoes)
admin.site.register(Pagina)

admin.site.site_header = "Nexus Notes Admin"
admin.site.site_title = "Nexus Notes Admin Portal"
admin.site.index_title = "Welcome to the Nexus Notes Admin Portal"