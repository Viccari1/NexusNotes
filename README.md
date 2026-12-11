# NexusNotes

Central de informações e produtividade pessoal/empresarial com controle de acesso por grupos, desenvolvida com **React**, **Tailwind CSS**, **Django**, **Django Ninja** e **JWT**.

![Prévia do NexusNotes](doc/img/telainicial.png)

## Funcionalidades
- **Anotações:** Criação, edição, pesquisa e remoção de notas por usuário.
- **Grupos e Tarefas:** Organização de tarefas por grupos com marcação de conclusão.
- **Kanban Customizável:** Colunas e cartões com drag-and-drop, prioridades e cores personalizáveis.
- **Diário:** Páginas sequenciais com título e conteúdo persistidos por usuário.
- **Protocolos:** Registro de procedimentos passo a passo (*o que fazer em cada caso*).
- **Catálogo de Problemas e Soluções:** Base de conhecimento com upload validado de imagens e links externos.
- **Administração e Segurança:** Painel de usuários (`/config`) restrito a administradores (criação, edição de e-mail/grupos/permissões, remoção), reset com senha temporária e troca obrigatória de senha no próximo login (`/alterar-senha`), validação de grupos no Backend e *rate limiting* no login.

## Tecnologias Utilizadas
- **Front-end:** React 19, Vite, Tailwind CSS v4, React Router, Axios, `@hello-pangea/dnd`, `react-markdown`
- **Back-end:** Python, Django, Django Ninja, Django REST Framework SimpleJWT, WhiteNoise
- **Banco de Dados & Infra:** MySQL 8.0 (Docker) ou SQLite (desenvolvimento local), Docker Compose

## Como Executar

### 1. Com Docker Compose
1. Copie `src/.env.example` para `src/.env` e preencha as variáveis de ambiente.
2. Na pasta `src/`, execute:
   ```bash
   docker-compose up --build
   ```
3. Acesse `http://localhost:5173` (Front-end) e `http://localhost:8000` (API).

### 2. Localmente sem Docker (SQLite para desenvolvimento)
**Back-end (`src/Backend`):**
```bash
python -m venv venv
# Windows: venv\Scripts\activate | Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
set USE_SQLITE=True
python manage.py migrate
python manage.py populate_paginas
python manage.py createsuperuser
python manage.py runserver
```

**Front-end (`src/FrontEnd`):**
```bash
npm install
npm run dev
```

## Testes
```bash
cd src/Backend
python manage.py test API
```

## Contato
- Email: viccariandrey@gmail.com
- GitHub: [github.com/Viccari1](https://github.com/Viccari1)
