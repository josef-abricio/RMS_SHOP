# 🎀 Ramos Shop

Site de e-commerce desenvolvido para uma pequena loja de roupas feminina, com catálogo dinâmico, área do cliente e painel administrativo completo.

## ✨ Funcionalidades

- **Catálogo de Roupas**: listagem com busca, ordenação e filtros por tipo, tamanho e faixa de preço.
- **Detalhes da Peça**: modal com imagem, descrição técnica, especificações (`composição`, `gramatura`, `modelagem`, `cuidados`) e seleção de tamanho.
- **Autenticação**: cadastro, login e recuperação de senha por código de verificação.
- **Área do Cliente** *(protegida por login)*: gerenciamento de dados pessoais, endereço de entrega, favoritos e acompanhamento de pedidos por etapas.
- **Pagamentos**: escolha entre **Pix** (QR Code + Copia e Cola) e **Pagar presencialmente**, com acompanhamento do status de pagamento.
- **Painel Administrativo**:
  - Cadastro, edição e remoção de peças (com upload de imagem por seletor de arquivos ou *drag and drop*).
  - Visualização de pedidos e atualização de status de entrega e pagamento.
  - Gráficos de **tipos de roupas mais requisitadas** e **faturamento mensal**.

## 🛠️ Tecnologias Utilizadas

- **Front-End**: React, Vite, React Router DOM
- **Back-End**: Node.js, Express, JWT, bcryptjs
- **Banco de Dados**: MySQL

## 🚀 Hospedagem

- **Front-End**: Vercel (`https://rms-shop.vercel.app/`)
- **Back-End**: Render
- **Banco de Dados**: Aiven (MySQL)

## 📁 Estrutura do Projeto

- `Front=End/` — Interface web em React + Vite
- `Back-End/` — API REST em Node.js + Express
- `Back-End/banco/ramos_shop.sql` — Script SQL para criação do banco de dados e tabelas
