-- ============================================================
-- Ramos Shop — Banco de Dados MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS ramos_shop
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ramos_shop;

-- ------------------------------------------------------------
-- 1. Usuários
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_completo VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NULL,
  google_id VARCHAR(100) NULL UNIQUE,
  avatar_url VARCHAR(255) NULL,
  reset_codigo VARCHAR(10) NULL,
  reset_expira DATETIME NULL,
  aceite_privacidade_em DATETIME NULL,
  whatsapp VARCHAR(25) NULL,
  cpf VARCHAR(20) NULL,
  data_nascimento VARCHAR(20) NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- 2. Endereços de entrega
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enderecos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  cep VARCHAR(15) NOT NULL,
  bairro VARCHAR(100) NOT NULL,
  logradouro VARCHAR(180) NOT NULL,
  complemento VARCHAR(100) NULL,
  cidade_uf VARCHAR(100) NOT NULL,
  principal TINYINT(1) DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_endereco_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 3. Produtos (Roupas)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  categoria VARCHAR(60) NOT NULL,
  tipo VARCHAR(60) NOT NULL,
  preco DECIMAL(10, 2) NOT NULL,
  frete DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  tamanhos VARCHAR(60) NOT NULL COMMENT 'Ex: P,M,G,GG',
  cor VARCHAR(255) NOT NULL DEFAULT 'rose',
  imagem_url MEDIUMTEXT NULL,
  imagens_url LONGTEXT NULL COMMENT 'JSON array com as URLs/base64 das fotos',
  descricao TEXT NULL,
  composicao VARCHAR(120) NULL,
  gramatura VARCHAR(60) NULL,
  modelagem VARCHAR(120) NULL,
  cuidados VARCHAR(120) NULL,
  destaque TINYINT(1) DEFAULT 0,
  ativo TINYINT(1) DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- 3.1 Cores do catálogo
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  color_id VARCHAR(40) NOT NULL UNIQUE,
  label VARCHAR(80) NOT NULL,
  hex VARCHAR(9) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO cores (color_id, label, hex) VALUES
  ('rose', 'Rosé', '#D48A95'),
  ('burgundy', 'Bordô', '#8A3B4B'),
  ('blush', 'Blush', '#F6D3DA'),
  ('green', 'Verde', '#1E633D'),
  ('cream', 'Marfim', '#FDF3F5');

-- ------------------------------------------------------------
-- 4. Favoritos
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS favoritos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  produto_id INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_usuario_produto (usuario_id, produto_id),
  CONSTRAINT fk_favorito_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_favorito_produto
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
    ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 5. Pedidos
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  usuario_id INT NOT NULL,
  data_pedido DATE NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  forma_pagamento VARCHAR(40) NOT NULL DEFAULT 'Pix',
  status_pagamento VARCHAR(60) NOT NULL DEFAULT 'Aguardando pagamento',
  status ENUM('Confirmado', 'Em preparo', 'Em entrega', 'Entregue') NOT NULL DEFAULT 'Confirmado',
  etapa TINYINT NOT NULL DEFAULT 1 COMMENT '1=Confirmado, 2=Em preparo, 3=Em entrega, 4=Entregue',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedido_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 6. Itens do Pedido
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedido_itens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  produto_id INT NOT NULL,
  quantidade INT NOT NULL DEFAULT 1,
  tamanho VARCHAR(10) NOT NULL,
  preco_unitario DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_item_pedido
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_item_produto
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
    ON DELETE RESTRICT
);
