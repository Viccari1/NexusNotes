from django.db import models
from django.contrib.auth.models import User

# Create your models here.

class Anotacoes(models.Model):
    title = models.CharField(max_length=100)
    text = models.TextField()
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

    def __str__(self):
        return self.title

class Problemas(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    create_date = models.DateTimeField(auto_now_add=True)
    last_edition_date = models.DateTimeField()
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    image = models.ImageField()

    def __str__(self):
        return self.title

class Solucoes(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    problem = models.ForeignKey(Problemas, on_delete=models.CASCADE)
    image = models.ImageField()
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
