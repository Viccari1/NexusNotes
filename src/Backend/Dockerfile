FROM python:3.12-slim

# ======================
# Dependências do sistema
# ======================
RUN apt-get update && apt-get install -y \
    build-essential \
    default-libmysqlclient-dev \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

# ======================
# Usuário não-root
# ======================
RUN useradd -ms /bin/bash django

WORKDIR /app

# ======================
# Dependências Python
# ======================
COPY requirements.txt .
RUN pip install --upgrade pip \
    && pip install -r requirements.txt

# ======================
# Código
# ======================
COPY . .

RUN chown -R django:django /app
USER django

EXPOSE 8000
