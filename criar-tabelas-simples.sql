-- CRIAR TABELAS BÁSICAS (sem erro de sintaxe)
CREATE TABLE IF NOT EXISTS procedimentos (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL CHECK (tipo IN ('expert', 'diarista')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dentistas (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('expert', 'diarista')),
  telefone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS localizacoes (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  endereco TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pacientes (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  localizacao_id BIGINT NOT NULL REFERENCES localizacoes(id),
  responsavel TEXT,
  telefone TEXT,
  cpf TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cronograma (
  id BIGSERIAL PRIMARY KEY,
  paciente_id BIGINT NOT NULL REFERENCES pacientes(id),
  procedimento_id BIGINT NOT NULL REFERENCES procedimentos(id),
  dente_regiao TEXT,
  localizacao_id BIGINT NOT NULL REFERENCES localizacoes(id),
  dentista_id BIGINT NOT NULL REFERENCES dentistas(id),
  valor NUMERIC(10, 2),
  status TEXT NOT NULL DEFAULT 'nao_realizado' CHECK (status IN ('nao_realizado', 'marcado', 'realizado', 'cancelado')),
  origem TEXT DEFAULT 'manual' CHECK (origem IN ('pdf', 'manual')),
  ordem INTEGER,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_uploads (
  id BIGSERIAL PRIMARY KEY,
  nome_arquivo TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'processando' CHECK (status IN ('processando', 'sucesso', 'erro')),
  total_registros INTEGER DEFAULT 0,
  registros_criados INTEGER DEFAULT 0,
  mensagem_erro TEXT,
  dados_extraidos JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ÍNDICES
CREATE INDEX idx_cronograma_status ON cronograma(status);
CREATE INDEX idx_cronograma_paciente ON cronograma(paciente_id);
CREATE INDEX idx_cronograma_dentista ON cronograma(dentista_id);
CREATE INDEX idx_cronograma_localizacao ON cronograma(localizacao_id);
CREATE INDEX idx_pacientes_localizacao ON pacientes(localizacao_id);
CREATE INDEX idx_audit_uploads_status ON audit_uploads(status);

-- INSERIR DADOS DE TESTE
INSERT INTO procedimentos (nome, tipo) VALUES
  ('Limpeza', 'diarista'),
  ('Restauração', 'diarista'),
  ('Extração', 'expert'),
  ('Implante', 'expert'),
  ('Clareamento', 'diarista')
ON CONFLICT DO NOTHING;

INSERT INTO dentistas (nome, tipo, telefone) VALUES
  ('Dr. João Silva', 'expert', '(61) 99999-8888'),
  ('Dra. Maria Santos', 'diarista', '(61) 98888-7777'),
  ('Dr. Pedro Costa', 'expert', '(61) 97777-6666')
ON CONFLICT DO NOTHING;

INSERT INTO localizacoes (nome, endereco) VALUES
  ('Asa Norte', 'Brasília - DF'),
  ('Asa Sul', 'Brasília - DF'),
  ('Águas Claras', 'Brasília - DF')
ON CONFLICT DO NOTHING;

INSERT INTO pacientes (nome, localizacao_id, responsavel, telefone) VALUES
  ('João Carlos Silva', 1, 'Maria Silva', '(61) 98888-7777'),
  ('Ana Paula Santos', 2, 'Carlos Santos', '(61) 97777-6666')
ON CONFLICT DO NOTHING;

INSERT INTO cronograma (paciente_id, procedimento_id, dente_regiao, localizacao_id, dentista_id, valor, status, origem)
VALUES
  (1, 1, '1.1', 1, 2, 150.00, 'nao_realizado', 'manual'),
  (1, 2, '1.2', 1, 1, 200.00, 'nao_realizado', 'manual'),
  (2, 3, '2.1', 2, 1, 300.00, 'marcado', 'manual')
ON CONFLICT DO NOTHING;
