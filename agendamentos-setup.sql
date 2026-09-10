-- ═══════════════════════════════════════════════════════════
-- BANCO DE DADOS — SISTEMA DE AGENDAMENTOS PREV MDC
-- Execute no painel Supabase: SQL Editor > New Query
-- ═══════════════════════════════════════════════════════════

-- TABELA: procedimentos
CREATE TABLE IF NOT EXISTS procedimentos (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL CHECK (tipo IN ('expert', 'diarista')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABELA: dentistas
CREATE TABLE IF NOT EXISTS dentistas (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('expert', 'diarista')),
  telefone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABELA: localizacoes
CREATE TABLE IF NOT EXISTS localizacoes (
  id BIGSERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  endereco TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABELA: pacientes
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

-- TABELA: cronograma (appointments)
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

-- TABELA: audit_uploads (rastreamento de importações PDF)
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

-- ═══════════════════════════════════════════════════════════
-- ÍNDICES para Performance
-- ═══════════════════════════════════════════════════════════

CREATE INDEX idx_cronograma_status ON cronograma(status);
CREATE INDEX idx_cronograma_paciente ON cronograma(paciente_id);
CREATE INDEX idx_cronograma_dentista ON cronograma(dentista_id);
CREATE INDEX idx_cronograma_localizacao ON cronograma(localizacao_id);
CREATE INDEX idx_pacientes_localizacao ON pacientes(localizacao_id);
CREATE INDEX idx_audit_uploads_status ON audit_uploads(status);

-- ═══════════════════════════════════════════════════════════
-- VIEWS para Facilitar Queries
-- ═══════════════════════════════════════════════════════════

-- View: cronograma com dados completos
CREATE OR REPLACE VIEW cronograma_completo AS
SELECT
  c.id,
  c.paciente_id,
  c.procedimento_id,
  c.dente_regiao,
  c.localizacao_id,
  c.dentista_id,
  c.valor,
  c.status,
  c.origem,
  c.ordem,
  c.observacoes,
  c.created_at,
  c.updated_at,
  p.nome AS paciente_nome,
  pr.nome AS procedimento_nome,
  pr.tipo AS procedimento_tipo,
  d.nome AS dentista_nome,
  d.tipo AS dentista_tipo,
  l.nome AS localizacao_nome
FROM cronograma c
JOIN pacientes p ON c.paciente_id = p.id
JOIN procedimentos pr ON c.procedimento_id = pr.id
JOIN dentistas d ON c.dentista_id = d.id
JOIN localizacoes l ON c.localizacao_id = l.id;

-- View: Dashboard Stats
CREATE OR REPLACE VIEW dashboard_stats AS
SELECT
  (SELECT COUNT(*) FROM procedimentos) AS total_procedimentos,
  (SELECT COUNT(*) FROM dentistas) AS total_dentistas,
  (SELECT COUNT(*) FROM localizacoes) AS total_localizacoes,
  (SELECT COUNT(*) FROM pacientes) AS total_pacientes,
  (SELECT COUNT(*) FROM cronograma WHERE status = 'nao_realizado') AS nao_realizados,
  (SELECT COUNT(*) FROM cronograma WHERE status = 'marcado') AS marcados,
  (SELECT COUNT(*) FROM cronograma WHERE status = 'realizado') AS realizados,
  (SELECT COUNT(*) FROM cronograma WHERE status = 'cancelado') AS cancelados,
  (SELECT COALESCE(SUM(valor), 0) FROM cronograma WHERE status = 'realizado') AS faturamento_total;

-- ═══════════════════════════════════════════════════════════
-- FUNÇÃO: Contar por Status
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION contar_por_status()
RETURNS TABLE (status TEXT, quantidade INTEGER) AS $$
BEGIN
  RETURN QUERY
  SELECT
    cronograma.status,
    COUNT(*)::INTEGER
  FROM cronograma
  GROUP BY cronograma.status;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════
-- FUNÇÃO: Gerar Sugestão de Agenda (Agrupada por Localização)
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION gerar_agenda_sugestao(p_status TEXT DEFAULT 'nao_realizado')
RETURNS TABLE (
  localizacao_nome TEXT,
  localizacao_id BIGINT,
  dentista_nome TEXT,
  dentista_tipo TEXT,
  dentista_id BIGINT,
  paciente_id BIGINT,
  paciente_nome TEXT,
  procedimentos_count INTEGER,
  valor_total NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    l.nome,
    l.id,
    d.nome,
    d.tipo,
    d.id,
    p.id,
    p.nome,
    COUNT(*)::INTEGER,
    COALESCE(SUM(c.valor), 0)
  FROM cronograma c
  JOIN pacientes p ON c.paciente_id = p.id
  JOIN procedimentos pr ON c.procedimento_id = pr.id
  JOIN dentistas d ON c.dentista_id = d.id
  JOIN localizacoes l ON c.localizacao_id = l.id
  WHERE c.status = p_status
  GROUP BY l.id, l.nome, d.id, d.nome, d.tipo, p.id, p.nome
  ORDER BY l.nome, d.nome, p.nome;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════
-- TRIGGER: Atualizar updated_at
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_procedimentos BEFORE UPDATE ON procedimentos
FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

CREATE TRIGGER trigger_update_dentistas BEFORE UPDATE ON dentistas
FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

CREATE TRIGGER trigger_update_localizacoes BEFORE UPDATE ON localizacoes
FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

CREATE TRIGGER trigger_update_pacientes BEFORE UPDATE ON pacientes
FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

CREATE TRIGGER trigger_update_cronograma BEFORE UPDATE ON cronograma
FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

-- ═══════════════════════════════════════════════════════════
-- DADOS DE TESTE (opcional — delete depois)
-- ═══════════════════════════════════════════════════════════

-- Procedimentos
INSERT INTO procedimentos (nome, tipo) VALUES
  ('Limpeza', 'diarista'),
  ('Restauração', 'diarista'),
  ('Extração', 'expert'),
  ('Implante', 'expert'),
  ('Clareamento', 'diarista')
ON CONFLICT DO NOTHING;

-- Dentistas
INSERT INTO dentistas (nome, tipo, telefone) VALUES
  ('Dr. João Silva', 'expert', '(61) 99999-8888'),
  ('Dra. Maria Santos', 'diarista', '(61) 98888-7777'),
  ('Dr. Pedro Costa', 'expert', '(61) 97777-6666')
ON CONFLICT DO NOTHING;

-- Localizações
INSERT INTO localizacoes (nome, endereco) VALUES
  ('Asa Norte', 'Brasília - DF'),
  ('Asa Sul', 'Brasília - DF'),
  ('Águas Claras', 'Brasília - DF')
ON CONFLICT DO NOTHING;

-- Pacientes (ajuste os IDs de localização conforme necessário)
INSERT INTO pacientes (nome, localizacao_id, responsavel, telefone) VALUES
  ('João Carlos Silva', 1, 'Maria Silva', '(61) 98888-7777'),
  ('Ana Paula Santos', 2, 'Carlos Santos', '(61) 97777-6666')
ON CONFLICT DO NOTHING;

-- Cronograma (ajuste os IDs conforme necessário)
INSERT INTO cronograma (paciente_id, procedimento_id, dente_regiao, localizacao_id, dentista_id, valor, status, origem)
VALUES
  (1, 1, '1.1', 1, 2, 150.00, 'nao_realizado', 'manual'),
  (1, 2, '1.2', 1, 1, 200.00, 'nao_realizado', 'manual'),
  (2, 3, '2.1', 2, 1, 300.00, 'marcado', 'manual')
ON CONFLICT DO NOTHING;
