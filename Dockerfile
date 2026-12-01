FROM node:20-alpine

WORKDIR /app

# Instalar pacotes necessários (tzdata para fuso horário de SP e dependências de build nativo)
RUN apk add --no-cache tzdata python3 make g++

# Copiar arquivos de pacote e instalar as dependências
COPY package*.json ./
RUN npm install

# Copiar todo o código-fonte restante
COPY . .

# Fazer o Build da aplicação
RUN npm run build

# Definir a variável de ambiente para fuso horário de SP
ENV TZ="America/Sao_Paulo"
ENV NODE_ENV="production"
ENV PORT=3005

# Porta que a aplicação vai escutar
EXPOSE 3005

# Script de start para Produção
CMD ["npm", "start"]
