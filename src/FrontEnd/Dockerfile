# ======================
# Node leve para DEV
# ======================
FROM node:20-alpine

# Diretório de trabalho
WORKDIR /usr/src/app

# Copia apenas arquivos de dependência para cache
COPY package.json package-lock.json ./

# Instala dependências
RUN npm ci

# Copia o restante do código
COPY . .

# Porta Vite
EXPOSE 5173

# Comando de DEV
CMD ["npm", "run", "dev", "--", "--host"]