# Configuração do Supabase Storage

Este documento descreve como configurar o Supabase Storage para o Avelar Portfolio.

## Pré-requisitos

- Conta Supabase ativa
- Projeto Supabase criado
- Credenciais configuradas em variáveis de ambiente

## Passo 1: Criar o Bucket

1. Acesse o painel do Supabase
2. Vá para **Storage** > **Buckets**
3. Clique em **Create a new bucket**
4. Nome do bucket: `avelar-photos`
5. Marque **Public bucket** para permitir acesso público às fotos
6. Clique em **Create bucket**

## Passo 2: Configurar Políticas de RLS (Row Level Security)

1. No bucket `avelar-photos`, clique em **Policies**
2. Clique em **Create policy**

### Política de Upload (Autenticados)

- **Policy name**: `Allow authenticated upload`
- **Target roles**: `authenticated`
- **Allowed operations**: `INSERT`
- **Custom expression**:
  ```
  auth.role() = 'authenticated'
  ```

### Política de Leitura (Público)

- **Policy name**: `Allow public read`
- **Target roles**: `anon, authenticated`
- **Allowed operations**: `SELECT`
- **Custom expression**:
  ```
  true
  ```

### Política de Exclusão (Autenticados)

- **Policy name**: `Allow authenticated delete`
- **Target roles**: `authenticated`
- **Allowed operations**: `DELETE`
- **Custom expression**:
  ```
  auth.role() = 'authenticated'
  ```

## Passo 3: Testar a Configuração

1. Acesse o painel administrativo do Avelar Portfolio
2. Vá para a aba **Álbuns**
3. Clique no botão **Editar** de um álbum
4. Selecione uma foto e clique em **Selecionar e Enviar Foto**
5. A foto deve ser enviada para o Supabase Storage e exibida na lista

## Solução de Problemas

### Erro: "Upload failed"

- Verifique se o bucket `avelar-photos` foi criado
- Verifique se as políticas de RLS foram configuradas corretamente
- Verifique as credenciais do Supabase em variáveis de ambiente

### Erro: "Failed to get public URL"

- Verifique se o bucket está marcado como **Public**
- Verifique se a política de leitura pública foi configurada

### Fotos não aparecem após upload

- Verifique se a URL foi salva corretamente no banco de dados
- Verifique os logs do navegador (F12 > Console)
- Verifique os logs do servidor

## Referências

- [Documentação do Supabase Storage](https://supabase.com/docs/guides/storage)
- [Políticas de RLS do Supabase](https://supabase.com/docs/guides/storage/security/access-control)
