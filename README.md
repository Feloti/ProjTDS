# News Aggregator

## 1. Descrição do projeto

O **News Aggregator** é um sistema de agregação e consulta de notícias. A aplicação permite organizar notícias por categorias e fontes, pesquisar registros, importar notícias de uma API externa. 

Entre as funcionalidades estão:

- Cadastro e autenticação de usuários;
- Cadastro, consulta, atualização, ativação/desativação e remoção de noticias, categorias e fontes;
- Pesquisa de notícias por título, categoria, fonte e período;
- Importação de notícias por meio da API NewsData.io;
- Área pessoal com feed, preferências de categorias, favoritos e histórico de leitura;


## 2. Tecnologias utilizadas

### Backend

- Java 25;
- Spring Boot
- Spring Web MVC;
- JPA / Hibernate;
- Maven;
- PostgreSQL;
- Flyway;
- NewsData.io (API externa para importação de notícias).

### Frontend

- React;
- TypeScript;
- Vite;

## 3. Pré-requisitos

Antes de executar o projeto, instale e configure:

- JDK 25;
- Maven;
- PostgreSQL;
- Node.js e npm(ou outro genrenciador de pacotes);
- Uma chave de API da NewsData.io (Para utilizar a funcionalidade de importação de notícias).

## 4. Configuração do banco de dados

O projeto utiliza PostgreSQL. As configurações estão no arquivo `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/news_aggregator
spring.datasource.username=news_user
spring.datasource.password=news_pass
```


Criar o usuário e o banco

```sql
CREATE USER news_user WITH PASSWORD 'news_pass';
CREATE DATABASE news_aggregator OWNER news_user;
```


## 5. Configuração do backend

As configurações do backend estão no arquivo src/main/resources/application.properties.

Para executar localmente, não é necessário configurar a chave JWT (JWT_SECRET), pois o projeto já possui um valor padrão para desenvolvimento.

A chave da NewsData.io (NEWSDATA_API_KEY) só é necessária para utilizar a funcionalidade de importação de notícias. Sem ela, as demais funcionalidades continuam disponíveis, mas a importação de notícias não funcionará.

## 6. Como executar o projeto

### 6.1. Executar o backend

Na pasta raiz do projeto, com o PostgreSQL em execução:

```bash
mvn spring-boot:run
```

O backend Spring Boot utiliza, por padrão, a porta `8080`.

### 6.2. Executar o frontend

Em outro terminal, acesse a pasta `frontend`:

```bash
cd frontend
npm install
```

Crie o arquivo `frontend/.env` e aponte para a URL do backend:

```env
VITE_API_URL=http://localhost:8080
```

```bash
npm run dev
```

## 7. Usuários iniciais

Criado durante o V3__

| Perfil        | E-mail (login)              | Senha     |
| ------------- | --------------------------- | --------- |
| Administrador | `admin@newsaggregator.com`  | admin123  |
| Leitor        | `leitor@newsaggregator.com` | leitor123 |
