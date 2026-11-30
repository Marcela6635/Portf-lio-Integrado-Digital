# MARÉ — Portfólio Integrado Digital

## Sobre o projeto

O MARÉ é um portfólio digital desenvolvido com o objetivo de reunir e apresentar os trabalhos, projetos, atividades e aprendizados adquiridos ao longo do Terceiro Ano do Ensino Médio no Sesi e do curso Técnico em Informática no Senai.

A aplicação possui uma área pública para visualização dos conteúdos e uma área administrativa para gerenciamento do portfólio.

## Objetivos

- Organizar as produções desenvolvidas durante a trajetória escolar.
- Apresentar os conhecimentos e habilidades adquiridos.
- Aplicar os conhecimentos de desenvolvimento front-end, back-end, banco de dados e testes de software.

## Tecnologias utilizadas

**Front-end:**

- HTML
- CSS
- JavaScript
- React
- Vite
- React Router

**Back-end:**

- Node.js
- Express
- Sequelize
- JWT
- Bcrypt
- Multer

**Banco de dados:**

- MySQL

**Testes:**

- Vitest
- Supertest
- React Testing Library

## Funcionalidades

- Visualização dos conteúdos do Sesi e Senai.
- Organização por áreas do conhecimento e unidades curriculares.
- Organização dos registros por bimestre ou período anual.
- Exibição de projetos em destaque.
- Login administrativo.
- Proteção de rotas administrativas.
- Cadastro, visualização, edição e exclusão de seções, registros e materiais.
- Upload de imagens, vídeos e documentos.

## Como executar o projeto

### Back-end

Acesse a pasta `backend` e instale as dependências:

```bash
npm install
```

Crie o banco de dados `portfolio_integrado` no MySQL e configure as variáveis de ambiente no arquivo `.env`.

Inicie o servidor:

```bash
npm run dev
```

O servidor será executado em `http://localhost:3333`.

### Front-end

Acesse a pasta `frontend` e instale as dependências:

```bash
npm install
```

Inicie a aplicação:

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

## Testes

Foram desenvolvidos testes automatizados para verificar o funcionamento da aplicação.

### Testes de back-end

Foram aprovados 78 testes relacionados à conexão com o banco de dados, autenticação, usuários, seções, registros, materiais e upload de arquivos.

Os testes utilizam um banco de dados separado, chamado `portfolio_integrado_test`.

### Testes de front-end

Foram aprovados quatro testes relacionados aos seguintes componentes:

- Login
- Navbar
- Footer
- Rota protegida

Para executar os testes, utilize o comando abaixo na pasta correspondente:

```bash
npm test
```

## Autoria

**Marcela Souza Bastos**

- Turma: 3º ano G
- Itinerário Formativo: Técnico em Informática
- Instituição: SESI/SENAI
- Ano: 2026
