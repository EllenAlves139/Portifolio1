# Documentação - Avelar Portfolio

## 📋 Visão Geral

Avelar Portfolio é um site profissional de fotografia desenvolvido com React, Express, tRPC e banco de dados MySQL. O projeto oferece uma experiência elegante e romântica para exibir trabalhos de fotografia, gerenciar álbuns privados de clientes e administrar conteúdo através de um painel dedicado.

## 🎯 Funcionalidades Principais

### Página Pública
- **Home**: Hero com carrossel de fotos, seção sobre a fotógrafa, depoimentos de clientes e CTA para contato
- **Galeria**: Listagem de álbuns públicos com filtro por categoria
- **Visualização de Álbum**: Grid de fotos com lightbox em tela cheia
- **Sobre**: Informações sobre a fotógrafa
- **Contato**: Formulário de contato com validação de email

### Área do Cliente
- Acesso protegido por PIN único por álbum
- Visualização de fotos em grid responsivo
- Download individual de fotos
- Download em ZIP do álbum completo

### Painel Administrativo
- **Gerenciamento de Álbuns**: Criar, editar, excluir álbuns e regenerar PIN
- **Gerenciamento de Categorias**: Criar e excluir categorias
- **Gerenciamento de Depoimentos**: Adicionar, editar e excluir depoimentos
- **Gerenciamento de Fotos**: Upload, reordenação e exclusão de fotos
- **Visualização de Mensagens**: Mensagens de contato recebidas

### Widgets Flutuantes
- **Chat**: Formulário de contato flutuante
- **WhatsApp**: Botão direto para WhatsApp

## 🛠️ Stack Tecnológico

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Vite
- **Backend**: Express 4, Node.js, tRPC 11
- **Banco de Dados**: MySQL com Drizzle ORM
- **Autenticação**: Manus OAuth (admin)
- **Armazenamento**: Supabase Storage
- **Testes**: Vitest
- **UI Components**: shadcn/ui

## 📦 Instalação e Configuração

### Pré-requisitos
- Node.js 22+
- pnpm 10+
- Conta Supabase (para armazenamento de fotos)

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# Database
DATABASE_URL=mysql://user:password@host:port/database

# OAuth
VITE_APP_ID=seu_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://app.manus.im

# Admin
ADMIN_PASSWORD=sua_senha_admin

# Supabase
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
```

### Instalação

```bash
# Instalar dependências
pnpm install

# Executar migrações do banco de dados
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Iniciar servidor de desenvolvimento
pnpm dev
```

O site estará disponível em `http://localhost:3000`

## 📱 Estrutura do Projeto

```
avelar-portfolio/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/         # Páginas do site
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── hooks/         # Hooks customizados
│   │   ├── contexts/      # Contextos React
│   │   ├── lib/           # Utilitários
│   │   └── types/         # Tipos TypeScript
│   └── index.html
├── server/                 # Backend Express
│   ├── routers.ts         # Rotas tRPC públicas
│   ├── routers-admin.ts   # Rotas tRPC admin
│   ├── db.ts              # Queries do banco
│   └── _core/             # Configuração do framework
├── drizzle/               # Schema e migrações
│   └── schema.ts
├── shared/                # Código compartilhado
└── package.json
```

## 🔐 Autenticação Admin

### Login
1. Acesse `/admin`
2. Digite a senha do admin (configurada em `ADMIN_PASSWORD`)
3. Você será redirecionado para o painel administrativo

### Logout
Clique no botão "Sair" no canto superior direito do painel

## 📸 Gerenciamento de Fotos

### Upload de Fotos
1. No painel admin, acesse a aba "Álbuns"
2. Clique em "Novo Álbum" para criar um álbum
3. Após criar o álbum, você poderá fazer upload de fotos
4. As fotos serão armazenadas no Supabase Storage

### PIN do Álbum
- Cada álbum possui um PIN único gerado automaticamente
- O PIN pode ser regenerado a qualquer momento
- Compartilhe o PIN com o cliente para que ele acesse o álbum privado

## 🎨 Design e Personalização

### Tema
O site utiliza um tema elegante e romântico com:
- Paleta de cores em tons neutros, bege e dourado
- Tipografia serifada (Playfair Display) para títulos
- Tipografia sans-serif (Inter) para corpo
- Espaçamento e sombras sofisticadas

### Cores Principais
- **Primary**: #C97C5C (Bege quente)
- **Secondary**: #D4AF37 (Dourado)
- **Accent**: #8B7355 (Marrom)
- **Background**: #F5F1ED (Bege claro)

## 🧪 Testes

Execute os testes com:

```bash
pnpm test
```

Os testes cobrem:
- Autenticação e logout
- CRUD de álbuns, categorias, fotos e depoimentos
- Regeneração de PIN

## 📊 Banco de Dados

### Tabelas Principais

**albums**
- id, title, slug, clientSlug, subtitle, description, coverUrl, categoryId, pin, isFeatured, createdAt, updatedAt

**photos**
- id, albumId, url, name, alt, orderIndex, isCarousel, createdAt, updatedAt

**categories**
- id, name, slug, description, createdAt, updatedAt

**testimonials**
- id, clientName, content, rating, isActive, createdAt, updatedAt

**contacts**
- id, name, email, message, createdAt

**newsletter**
- id, email, createdAt

## 🚀 Deploy

### Publicar no Manus
1. Crie um checkpoint do projeto
2. Clique no botão "Publish" na interface do Manus
3. O site será publicado automaticamente

### Domínio Customizado
1. Acesse Settings → Domains
2. Compre ou conecte um domínio customizado
3. Configure o DNS conforme as instruções

## 🐛 Troubleshooting

### Erro de conexão com banco de dados
- Verifique se `DATABASE_URL` está correto
- Certifique-se de que o banco de dados está acessível

### Fotos não aparecem
- Verifique as credenciais do Supabase
- Certifique-se de que as fotos foram feitas upload corretamente

### Admin não consegue fazer login
- Verifique se `ADMIN_PASSWORD` está configurado
- Limpe o cache do navegador e tente novamente

## 📞 Suporte

Para dúvidas ou problemas, consulte a documentação do Manus em https://help.manus.im

## 📄 Licença

Este projeto é propriedade de Avelar - Fotografia Autoral e Romântica.
