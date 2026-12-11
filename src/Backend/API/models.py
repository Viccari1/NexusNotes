from django.db import models
from django.contrib.auth.models import User, Group

# Create your models here.

class Pagina(models.Model):
    name = models.CharField(max_length=100)
    route = models.CharField(max_length=255)
    groups = models.ManyToManyField(Group, related_name='paginas')
    is_header = models.BooleanField(default=False)  # Indicates if this page is a header


    def __str__(self):
        return self.name

class Anotacoes(models.Model):
    title = models.CharField(max_length=100)
    text = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    last_edition_date = models.DateTimeField(auto_now=True)  # Updates every time the object is saved
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='active')  # Default status is 'active'

    def __str__(self):
        return self.title

class DiarioPaginas(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=100)
    text = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    last_edition_date = models.DateTimeField(auto_now=True)  # Updates every time the object is saved
    page = models.IntegerField(auto_created=True)  # Default diary ID is 0
    
class GrupoTarefa(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    last_edition_date = models.DateTimeField(auto_now=True)  # Updates every time the object is saved
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='active')  # Default status is 'active'

    def __str__(self):
        return self.title

class Tarefas(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    last_edition_date = models.DateTimeField(auto_now=True)  # Updates every time the object is saved
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='active')  # Default status is 'active'
    checked = models.BooleanField(default=False)  # Indicates if the task is completed
    group = models.ForeignKey(GrupoTarefa, on_delete=models.CASCADE)  # Allows for optional grouping of tasks

    def __str__(self):
        return self.title
    
class Imagens(models.Model):
    image = models.ImageField(upload_to='images/', null=True, blank=True)  # Allows for optional image uploads
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    owner = models.ForeignKey(User, on_delete=models.CASCADE)

    def __str__(self):
        return f"Image {self.id} by {self.owner.username}" 

class Problemas(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True)
    last_edition_date = models.DateTimeField(auto_now=True)
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    image = models.ForeignKey(Imagens, on_delete=models.CASCADE, null=True, blank=True, unique=True)  # Allows for optional image uploads
    status = models.CharField(max_length=20, default='active')  # Default status is 'active'

    def __str__(self):
        return self.title

class Solucoes(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True)
    last_edition_date = models.DateTimeField(auto_now=True)
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='active')  # Default status
    problem = models.ForeignKey(Problemas, on_delete=models.CASCADE)
    image = models.ForeignKey(Imagens, on_delete=models.CASCADE, null=True, blank=True, unique=True)  # Allows for optional image uploads
    link_document = models.CharField(max_length=300)
    link_video = models.CharField(max_length=300)

    def __str__(self):
        return "Solução: " + self.title + " - Problema: " + self.problem.title

class Protocolos(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    to_do = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    last_edition_date = models.DateTimeField(auto_now=True)  # Updates every time the object is saved
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='active')  # Default status is 'active'

    def __str__(self):
        return self.title

class KanbanColunas(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    last_edition_date = models.DateTimeField(auto_now=True)  # Updates every time the object is saved
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='active')  # Default status is 'active'
    position = models.IntegerField(default=0)  # Position of the column in the board
    bg_color = models.CharField(max_length=7, default='#FFFFFF')  # Default color is white
    text_color = models.CharField(max_length=7, default='#000000')  # Default text color is black

    card_color = models.CharField(max_length=7, default='#000000')  # Default card color is black
    text_card_color = models.CharField(max_length=7, default='#FFFFFF')  # Default text card color is white

    def __str__(self):
        return self.title

class KanbanCartoes(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)
    create_date = models.DateTimeField(auto_now_add=True, auto_created=True, editable=False)  # Set only when the object is created
    last_edition_date = models.DateTimeField(auto_now=True)  # Updates every time the object is saved
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, default='active')  # Default status is 'active'
    column = models.ForeignKey(KanbanColunas, on_delete=models.CASCADE)
    priority = models.IntegerField(default=0)  # Default priority is 0
    position = models.IntegerField(default=0)  # Position of the card within the column

    def __str__(self):
        return self.title


class UserSecurityProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='security_profile')
    must_change_password = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user.username} (must_change_password={self.must_change_password})"
