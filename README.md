# 📦 RocketLog

API REST para controle de entregas de encomendas, desenvolvida durante um curso da [Rocketseat](https://www.rocketseat.com.br/). O sistema permite que uma empresa cadastre usuários, gerencie entregas e registre o histórico (log) de cada entrega até chegar ao destinatário — algo parecido com o rastreio dos Correios ou de uma transportadora.

> Projeto com fins de estudo, construído para praticar Node.js, TypeScript, banco de dados relacional, autenticação e testes automatizados.

---

## 🧠 Sobre o projeto (explicado de forma simples)

Imagine uma empresa de encomendas. Ela tem dois tipos de pessoa usando o sistema:

- **`sale`** (vendedor/atendente): cadastra entregas, atualiza o status de uma encomenda (`processing` → `shipped` → `delivered`) e adiciona atualizações de rastreio (ex: "saiu para entrega", "chegou ao centro de distribuição").
- **`customer`** (cliente): só pode consultar o andamento **da própria** encomenda, sem poder alterá-la.

O sistema garante isso através de **login com token** (JWT) e de uma checagem de **permissão por papel (role)** — ou seja, mesmo estando logado, um cliente não consegue fazer o que só o vendedor pode fazer.

---

## ✅ Funcionalidades

- Cadastro de usuários (com senha criptografada, nunca salva em texto puro)
- Login com geração de token de acesso (JWT)
- Cadastro de entregas vinculadas a um usuário
- Listagem de todas as entregas
- Atualização do status de uma entrega (`processing`, `shipped`, `delivered`)
- Criação de "logs" (atualizações de rastreio) de uma entrega, com regras de negócio (só é possível registrar um log se a entrega já estiver com status `shipped`)
- Consulta do histórico completo de uma entrega, restrita ao dono da encomenda (ou a um vendedor)
- Autenticação via token JWT
- Autorização baseada em papéis (role-based access control)
- Validação de todos os dados recebidos pela API
- Tratamento centralizado de erros, com mensagens padronizadas
- Testes automatizados de integração

---

## 🛠️ Tecnologias e pacotes utilizados

### Runtime e linguagem
| Tecnologia | Para que serve |
|---|---|
| [Node.js](https://nodejs.org/) | Ambiente que executa JavaScript/TypeScript fora do navegador (o "motor" da API) |
| [TypeScript](https://www.typescriptlang.org/) | JavaScript com tipagem estática — ajuda a evitar erros bobos antes mesmo de rodar o código |

### Dependências de produção (`dependencies`)
| Pacote | Para que serve |
|---|---|
| [`express`](https://expressjs.com/) | Framework web usado para criar as rotas e receber as requisições HTTP (o coração da API) |
| [`@prisma/client`](https://www.prisma.io/) | Cliente do Prisma ORM — permite conversar com o banco de dados usando código TypeScript em vez de escrever SQL na mão |
| [`bcrypt`](https://www.npmjs.com/package/bcrypt) | Criptografa (faz "hash") a senha do usuário antes de salvar no banco. Mesmo que o banco vaze, ninguém descobre a senha real |
| [`jsonwebtoken`](https://www.npmjs.com/package/jsonwebtoken) | Cria e valida o token JWT usado para manter o usuário autenticado |
| [`zod`](https://zod.dev/) | Valida o formato dos dados que chegam nas requisições (body, params), rejeitando dados inválidos antes de tocarem no banco |
| [`dotenv`](https://www.npmjs.com/package/dotenv) | Carrega as variáveis de ambiente do arquivo `.env` para dentro do processo do Node |

### Dependências de desenvolvimento (`devDependencies`)
| Pacote | Para que serve |
|---|---|
| [`prisma`](https://www.prisma.io/) | CLI do Prisma — usada para criar migrations, gerar o client e explorar o banco (`prisma studio`) |
| [`tsx`](https://github.com/privatenumber/tsx) | Executa arquivos TypeScript diretamente, sem precisar compilar antes. Usado no `npm run dev`, com *watch mode* (reinicia sozinho a cada alteração) |
| [`jest`](https://jestjs.io/) | Framework de testes automatizados |
| [`supertest`](https://www.npmjs.com/package/supertest) | Simula requisições HTTP contra a aplicação Express dentro dos testes, sem precisar subir um servidor real |
| [`@swc/core`](https://swc.rs/) e [`@swc/jest`](https://www.npmjs.com/package/@swc/jest) | Compilador super rápido usado pelo Jest para entender arquivos `.ts` durante os testes |
| `@types/*` (`node`, `express`, `bcrypt`, `jest`, `jsonwebtoken`, `supertest`) | Definições de tipos do TypeScript para bibliotecas escritas em JavaScript puro |

### Infraestrutura
| Tecnologia | Para que serve |
|---|---|
| [PostgreSQL](https://www.postgresql.org/) | Banco de dados relacional onde tudo é armazenado |
| [Docker / Docker Compose](https://www.docker.com/) | Sobe um PostgreSQL localmente dentro de um "container", sem precisar instalar o banco na máquina |

---

## 🗄️ Modelagem de dados

O banco tem 3 tabelas principais, definidas em [`prisma/schema.prisma`](prisma/schema.prisma):

```
User (usuários)
 ├── id, name, email (único), password (hash), role (customer | sale)
 └── 1 usuário pode ter várias Deliveries

Delivery (entregas)
 ├── id, description, status (processing | shipped | delivered)
 ├── pertence a um User (userId)
 └── 1 entrega pode ter vários Deliverylog

Deliverylog (histórico/rastreio da entrega)
 ├── id, description
 └── pertence a uma Delivery (deliveryId)
```

---

## 🔐 Autenticação e autorização

1. O usuário faz login em `POST /sessions` enviando `email` e `password`.
2. A API confere a senha (usando `bcrypt.compare`) e, se estiver correta, gera um **token JWT** válido por 1 dia, contendo o `id` e o `role` do usuário.
3. Nas rotas protegidas, o token deve ser enviado no header:
   ```
   Authorization: Bearer <token>
   ```
4. O middleware [`ensureAuthenticate`](src/middlewares/ensure-authenticate.ts) valida o token e injeta `request.user` (`id` e `role`).
5. O middleware [`verifyUserAuthorization`](src/middlewares/verifyUserAuthorization.ts) verifica se o `role` do usuário tem permissão para acessar aquela rota (ex: só `sale` pode criar entregas).

---

## 📡 Rotas da API

Base URL local: `http://localhost:3333`

### Usuários
| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/users` | Não | Cria um novo usuário |

```json
// POST /users
{
  "name": "Danilo Guimaraes",
  "email": "danilo@email.com",
  "password": "123456"
}
```

### Sessão (login)
| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/sessions` | Não | Autentica o usuário e retorna o token |

```json
// POST /sessions
{
  "email": "danilo@email.com",
  "password": "123456"
}
// Resposta: { "token": "...", "user": { ... } }
```

### Entregas
| Método | Rota | Autenticação | Role exigida | Descrição |
|---|---|---|---|---|
| `POST` | `/deliveries` | Sim | `sale` | Cria uma entrega para um usuário |
| `GET` | `/deliveries` | Sim | `sale` | Lista todas as entregas |
| `PATCH` | `/deliveries/:id/status` | Sim | `sale` | Atualiza o status da entrega (`processing`, `shipped`, `delivered`) e gera um log automático |

### Logs de entrega (rastreio)
| Método | Rota | Autenticação | Role exigida | Descrição |
|---|---|---|---|---|
| `POST` | `/delivery-logs` | Sim | `sale` | Adiciona uma atualização de rastreio (só permitido se a entrega estiver `shipped`) |
| `GET` | `/delivery-logs/:delivery_id/show` | Sim | `sale` ou `customer` | Mostra a entrega com todo o histórico. Um `customer` só pode ver a própria entrega |

---

## 📁 Estrutura de pastas

```
src/
├── app.ts                 # monta a aplicação Express (middlewares + rotas)
├── server.ts               # sobe o servidor HTTP
├── env.ts                  # valida as variáveis de ambiente com zod
├── config/
│   └── auth.ts              # configuração do JWT (segredo, expiração)
├── database/
│   └── prisma.ts             # instância única do Prisma Client
├── routes/                 # define os endpoints e liga às controllers
├── controllers/             # regra de negócio de cada recurso
├── middlewares/             # autenticação, autorização e tratamento de erro
├── utils/
│   └── AppError.ts           # classe de erro customizada (mensagem + status code)
├── types/
│   └── express.d.ts          # extensão de tipos do Express (request.user)
└── tests/                  # testes de integração (Jest + Supertest)
```

---

## 🚀 Como rodar o projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- [Docker](https://www.docker.com/products/docker-desktop/) e Docker Compose
- Um cliente HTTP para testar as rotas, como [Insomnia](https://insomnia.rest/) ou [Postman](https://www.postman.com/) (opcional, mas ajuda bastante)

### Passo a passo

**1. Clone o repositório**
```bash
git clone <url-do-repositorio>
cd rocketlog
```

**2. Instale as dependências**
```bash
npm install
```

**3. Crie o arquivo `.env` na raiz do projeto**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rocketlog?schema=public"
JWT_SECRET="escolha-um-segredo-forte-aqui"
```
> `DATABASE_URL` é o endereço de conexão com o banco. `JWT_SECRET` é a "chave" usada para assinar e validar os tokens de login — nunca use uma palavra simples em produção.

**4. Suba o banco de dados com Docker**
```bash
docker compose up -d
```
Isso cria um container PostgreSQL rodando na porta `5432`.

**5. Rode as migrations do Prisma**
```bash
npx prisma migrate dev
```
Isso cria as tabelas (`users`, `deliveries`, `delivery_logs`) no banco, de acordo com o [`schema.prisma`](prisma/schema.prisma).

**6. Inicie a API**
```bash
npm run dev
```
O servidor sobe em `http://localhost:3333`.

**7. (Opcional) Explore o banco visualmente**
```bash
npx prisma studio
```

### Rodando os testes
```bash
npm run test:dev
```

---

## 🎓 Passo a passo para treinar e refazer o projeto do zero

Se quiser praticar recriando esse projeto por conta própria, essa é a ordem em que ele foi construído (do mais simples ao mais completo):

1. **Base do projeto**: `npm init`, instalar `typescript`, `tsx`, `@types/node`, criar `tsconfig.json` com o alias `@/*` apontando para `src/*`.
2. **Servidor mínimo**: instalar `express`, criar `src/app.ts` (instância do Express) e `src/server.ts` (`app.listen`).
3. **Banco de dados**: criar `docker-compose.yml` com um PostgreSQL, instalar `prisma` e `@prisma/client`, definir o `schema.prisma` com o model `User` e rodar a primeira migration.
4. **Variáveis de ambiente**: criar `.env`, `src/env.ts` validando as variáveis com `zod`, e usar `dotenv` para carregá-las.
5. **Cadastro de usuário**: rota `POST /users`, validação do corpo da requisição com `zod`, checagem de e-mail duplicado, hash da senha com `bcrypt`.
6. **Tratamento de erros**: criar a classe `AppError` e o middleware `errorHandling`, capturando erros de negócio, erros de validação (`ZodError`) e erros inesperados.
7. **Login**: rota `POST /sessions`, comparação de senha com `bcrypt.compare`, geração de token com `jsonwebtoken`.
8. **Autenticação**: middleware `ensureAuthenticate`, lendo o header `Authorization`, validando o token e anexando o usuário logado à requisição (`request.user`).
9. **Modelagem de entregas**: adicionar os models `Delivery` e `Deliverylog` no `schema.prisma`, rodar nova migration.
10. **CRUD de entregas**: rotas `POST /deliveries`, `GET /deliveries` e `PATCH /deliveries/:id/status`.
11. **Autorização por papel (role)**: middleware `verifyUserAuthorization`, restringindo rotas por `role` (`sale`/`customer`).
12. **Logs de entrega**: rotas `POST /delivery-logs` (com regra de negócio sobre o status atual) e `GET /delivery-logs/:delivery_id/show` (com checagem de dono da entrega).
13. **Testes automatizados**: instalar `jest`, `supertest`, `@swc/jest`, configurar `jest.config.cjs` e escrever testes de integração para os controllers.

Dica: implemente uma etapa por vez e teste manualmente pelo Insomnia/Postman antes de ir para a próxima — assim fica mais fácil identificar onde um erro foi introduzido.

---

## 📚 Principais aprendizados deste projeto

- Estruturar uma API REST em camadas (`routes` → `controllers` → `database`), separando responsabilidades.
- Modelar um banco de dados relacional com Prisma (models, relacionamentos, enums e migrations).
- Implementar autenticação com JWT (login, geração e validação de token, expiração).
- Implementar autorização baseada em papéis (RBAC) através de middlewares reutilizáveis.
- Nunca salvar senha em texto puro — hash e comparação segura com `bcrypt`.
- Validar toda entrada de dados da API com `zod`, incluindo variáveis de ambiente.
- Centralizar o tratamento de erros em um único middleware, com uma classe de erro própria (`AppError`).
- Usar Docker para isolar o banco de dados do ambiente da máquina local.
- Escrever testes de integração simulando requisições HTTP reais com `supertest`.
- Configurar aliases de import (`@/*`) para deixar os imports mais limpos.

---

## 👤 Autor

Desenvolvido por **Danilo Guimarães** durante um curso da Rocketseat, como projeto de estudo.
