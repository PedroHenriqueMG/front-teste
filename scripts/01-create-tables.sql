-- Create the database schema for the dynamic form builder

-- 1. formulario (forms) table
CREATE TABLE IF NOT EXISTS formulario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT,
    ordem INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. pergunta (questions) table
CREATE TABLE IF NOT EXISTS pergunta (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_formulario UUID NOT NULL REFERENCES formulario(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    codigo VARCHAR(100) NOT NULL,
    orientacao_resposta TEXT,
    ordem INTEGER NOT NULL,
    obrigatoria BOOLEAN DEFAULT FALSE,
    sub_pergunta BOOLEAN DEFAULT FALSE,
    tipo_pergunta VARCHAR(50) NOT NULL CHECK (tipo_pergunta IN (
        'Sim_Nao', 
        'multipla_escolha', 
        'unica_escolha', 
        'texto_livre', 
        'Inteiro', 
        'Numero_com_duas_casas_decimais'
    )),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. opcoes_respostas (answer options) table
CREATE TABLE IF NOT EXISTS opcoes_respostas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_pergunta UUID NOT NULL REFERENCES pergunta(id) ON DELETE CASCADE,
    resposta TEXT NOT NULL,
    ordem INTEGER NOT NULL,
    resposta_aberta BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. opcoes_resposta_pergunta (conditional logic mapping) table
CREATE TABLE IF NOT EXISTS opcoes_resposta_pergunta (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_opcao_resposta UUID NOT NULL REFERENCES opcoes_respostas(id) ON DELETE CASCADE,
    id_pergunta UUID NOT NULL REFERENCES pergunta(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. respostas_formulario (form responses) table
CREATE TABLE IF NOT EXISTS respostas_formulario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_formulario UUID NOT NULL REFERENCES formulario(id) ON DELETE CASCADE,
    respondent_id VARCHAR(255),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. respostas_pergunta (question responses) table
CREATE TABLE IF NOT EXISTS respostas_pergunta (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_resposta_formulario UUID NOT NULL REFERENCES respostas_formulario(id) ON DELETE CASCADE,
    id_pergunta UUID NOT NULL REFERENCES pergunta(id) ON DELETE CASCADE,
    resposta TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pergunta_formulario ON pergunta(id_formulario);
CREATE INDEX IF NOT EXISTS idx_opcoes_pergunta ON opcoes_respostas(id_pergunta);
CREATE INDEX IF NOT EXISTS idx_conditional_mapping ON opcoes_resposta_pergunta(id_opcao_resposta, id_pergunta);
CREATE INDEX IF NOT EXISTS idx_respostas_formulario ON respostas_formulario(id_formulario);
CREATE INDEX IF NOT EXISTS idx_respostas_pergunta ON respostas_pergunta(id_resposta_formulario);
