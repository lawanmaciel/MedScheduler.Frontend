# MedScheduler Frontend

Interface web moderna para o sistema de agendamento médico, desenvolvida com Vue.js 3 e Bootstrap 5.

## 📋 Pré-requisitos

- [Node.js 18+](https://nodejs.org/)
- [npm 9+](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)
- [Git](https://git-scm.com/)

## 🚀 Instruções para Executar

### 1. Instalação

1. Clone o repositório e navegue até a pasta do frontend:
```bash
cd MedScheduler.Frontend
```

2. Instale as dependências:
```bash
npm install
```

### 2. Configuração

1. Configure as variáveis de ambiente criando um arquivo `.env` baseado no `env.template`:
```bash
cp env.template .env
```

2. Edite o arquivo `.env` com suas configurações:
```env
VITE_API_BASE_URL=http://localhost:5293
VITE_API_TIMEOUT=10000
VITE_DEV_SERVER_PORT=3000
VITE_DEV_SERVER_HOST=localhost
VITE_TOKEN_KEY=token
VITE_AUTH_REDIRECT_PATH=/login
VITE_APP_ENV=development
VITE_APP_NAME=MedScheduler
VITE_APP_VERSION=1.0.0
```

### Variáveis de Ambiente Disponíveis

| Variável | Descrição | Padrão |
|----------|-----------|---------|
| `VITE_API_BASE_URL` | URL base da API | `http://localhost:5293` |
| `VITE_API_TIMEOUT` | Timeout das requisições (ms) | `10000` |
| `VITE_DEV_SERVER_PORT` | Porta do servidor de desenvolvimento | `3000` |
| `VITE_DEV_SERVER_HOST` | Host do servidor de desenvolvimento | `localhost` |
| `VITE_TOKEN_KEY` | Chave para armazenar token no localStorage | `token` |
| `VITE_AUTH_REDIRECT_PATH` | Caminho para redirecionamento após logout | `/login` |
| `VITE_APP_ENV` | Ambiente da aplicação | `development` |
| `VITE_APP_NAME` | Nome da aplicação | `MedScheduler` |
| `VITE_APP_VERSION` | Versão da aplicação | `1.0.0` |

### 3. Executar o Projeto

#### Desenvolvimento
```bash
npm run dev
```
O servidor de desenvolvimento estará disponível em: `http://localhost:3000`

#### Build para Produção
```bash
npm run build
```

#### Preview da Build
```bash
npm run preview
```

## 🏗️ Arquitetura do Projeto

### 📁 Estrutura de Pastas

```
MedScheduler.Frontend/
├── public/                 # Arquivos estáticos
├── src/
│   ├── assets/            # Recursos (imagens, estilos)
│   │   └── styles/        # Estilos SCSS
│   ├── components/        # Componentes Vue reutilizáveis
│   │   └── Layout/        # Componentes de layout
│   ├── services/          # Serviços (API, utilitários)
│   ├── stores/            # Gerenciamento de estado (Pinia)
│   ├── views/             # Páginas/Views
│   ├── App.vue            # Componente raiz
│   └── main.js            # Ponto de entrada
├── index.html             # Template HTML
├── package.json           # Dependências e scripts
└── vite.config.js         # Configuração do Vite
```

### 🔧 Tecnologias Utilizadas

- **Vue.js 3** - Framework JavaScript reativo
- **Vite 6** - Build tool e dev server
- **Vue Router 4** - Roteamento SPA
- **Pinia 2** - Gerenciamento de estado
- **Bootstrap 5** - Framework CSS
- **Sass 1.80** - Pré-processador CSS
- **Axios** - Cliente HTTP
- **Popper.js** - Tooltips e dropdowns

## 🎨 Sistema de Design

### Cores Principais
```scss
$primary: #0d6efd;    // Azul principal
$secondary: #6c757d;  // Cinza
$success: #198754;    // Verde
$info: #0dcaf0;       // Azul claro
$warning: #ffc107;    // Amarelo
$danger: #dc3545;     // Vermelho
$light: #f8f9fa;      // Cinza claro
$dark: #212529;       // Preto
```

### Componentes Customizados

- **Custom Card** - Cards com sombra e bordas arredondadas
- **Custom Button** - Botões com estilo personalizado
- **Custom Form Control** - Inputs com foco customizado
- **Custom Navbar** - Navbar com gradiente
- **Sidebar** - Menu lateral responsivo

## 🔌 Integração com API

### Configuração do Axios

```javascript
// src/services/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5293',
  timeout: import.meta.env.VITE_API_TIMEOUT || 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para tratamento de erros de autenticação
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
```

### Endpoints Utilizados

- **Autenticação**: `/v1/auth/login`, `/v1/auth/register`
- **Médicos**: `/v1/doctor/schedule/all`, `/v1/doctor/schedule/create`
- **Pacientes**: `/v1/patient/schedules/my`, `/v1/patient/schedules/available`

## 📱 Responsividade

O sistema é totalmente responsivo com breakpoints:

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Classes Utilitárias

```scss
@media (max-width: 768px) {
  .main-content {
    padding: 1rem;
  }
  
  .page-header {
    margin-bottom: 1rem;
  }
}
```

## 🏥 Funcionalidades do Sistema

### Para Médicos
- **Dashboard**: Visualização de agendamentos recentes
- **Gerenciar Agendamentos**: Criar, editar e excluir horários disponíveis
- **Perfil**: Gerenciar informações pessoais e especialidade

### Para Pacientes
- **Dashboard**: Visualização de consultas agendadas
- **Agendar Consulta**: Buscar e agendar horários disponíveis
- **Meus Agendamentos**: Visualizar e cancelar consultas
- **Perfil**: Gerenciar informações pessoais

### Recursos Gerais
- **Autenticação**: Login e registro de usuários
- **Responsividade**: Interface adaptável para mobile e desktop
- **Proteção de Rotas**: Acesso baseado no tipo de usuário
- **Interceptors**: Tratamento automático de autenticação e erros

## 🔐 Autenticação

### Gerenciamento de Estado (Pinia)

```javascript
// src/stores/auth.js
import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false
  }),
  
  actions: {
    async login(credentials) {
      // Lógica de login
    },
    
    logout() {
      // Lógica de logout
    }
  }
});
```

### Proteção de Rotas

```javascript
// src/main.js
import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from './stores/auth';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/register', component: Register },
  { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/schedules', component: Schedules, meta: { requiresAuth: true, requiresDoctor: true } },
  { path: '/patient-schedules', component: PatientSchedules, meta: { requiresAuth: true } },
  { path: '/my-schedules', component: MySchedules, meta: { requiresAuth: true } },
  { path: '/profile', component: Profile, meta: { requiresAuth: true } }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Guard para verificar autenticação e tipo de usuário
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else if (to.meta.requiresDoctor) {
    const authStore = useAuthStore();
    if (!authStore.isDoctor) {
      next('/dashboard');
    } else {
      next();
    }
  } else {
    next();
  }
});
```

## 🐳 Docker

### Dockerfile

```dockerfile
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM nginx:alpine AS production

COPY --from=build /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Executar com Docker

#### Opção 1: Docker Compose (Recomendado)
```bash
docker compose up -d
```

#### Opção 2: Docker Commands
1. Construir a imagem:
```bash
docker build -t medscheduler-frontend .
```

2. Executar o container:
```bash
docker run -d -p 8080:80 --name medscheduler-frontend-container medscheduler-frontend
```

#### Acessar a aplicação:
```
http://localhost:8080
```

#### Comandos úteis:
```bash
# Parar o container
docker compose down

# Ver logs
docker compose logs -f

# Reconstruir e executar
docker compose up --build -d
```

## 📦 Scripts Disponíveis

```json
{
  "scripts": {
    "dev": "vite",                    // Servidor de desenvolvimento
    "build": "vite build",            // Build para produção
    "preview": "vite preview",        // Preview da build
    "serve": "vite preview",          // Alias para preview
    "setup": "node scripts/setup.js"  // Script de configuração
  }
}
```

## 🔧 Decisões Técnicas

### 1. **Vue.js 3 com Composition API**
- Sintaxe mais limpa e reutilizável
- Melhor TypeScript support
- Performance otimizada
- Tree-shaking melhorado

### 2. **Vite como Build Tool**
- Hot Module Replacement (HMR) rápido
- Build otimizado
- Suporte nativo a ES modules
- Plugin ecosystem rico

### 3. **Pinia para Estado Global**
- API mais simples que Vuex
- TypeScript support nativo
- DevTools integradas
- Modular por design

### 4. **Bootstrap 5 + Sass**
- Sistema de design consistente
- Componentes prontos
- Customização via Sass
- Responsividade built-in

### 5. **Axios para HTTP**
- Interceptors para auth
- Request/Response transformation
- Error handling centralizado
- Promise-based API

## 🚨 Troubleshooting

### Erro de CORS
- Verifique se o backend está configurado para aceitar requisições do frontend
- Confirme a URL da API no arquivo de configuração

### Erro de Build
- Execute `npm install` para reinstalar dependências
- Limpe o cache: `npm run build -- --force`
- Verifique a versão do Node.js

### Erro de Hot Reload
- Reinicie o servidor de desenvolvimento
- Verifique se não há conflitos de porta
- Limpe o cache do navegador

### Problemas de Autenticação
- Verifique se o token está sendo salvo no localStorage
- Confirme se o interceptor está adicionando o token nas requisições
- Verifique a expiração do token

## 📞 Suporte

Para dúvidas ou problemas, consulte:
- [Documentação do Vue.js](https://vuejs.org/guide/)
- [Documentação do Vite](https://vitejs.dev/guide/)
- [Documentação do Pinia](https://pinia.vuejs.org/)
- [Documentação do Bootstrap](https://getbootstrap.com/docs/)