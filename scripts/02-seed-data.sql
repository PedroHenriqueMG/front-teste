-- Insert sample data for testing

-- Sample forms
INSERT INTO formulario (id, titulo, descricao, ordem) VALUES 
('550e8400-e29b-41d4-a716-446655440001', 'Customer Satisfaction Survey', 'Help us improve our services', 1),
('550e8400-e29b-41d4-a716-446655440002', 'Event Registration Form', 'Register for our upcoming event', 2);

-- Sample questions for Customer Satisfaction Survey
INSERT INTO pergunta (id, id_formulario, titulo, codigo, orientacao_resposta, ordem, obrigatoria, sub_pergunta, tipo_pergunta) VALUES 
('550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440001', 'How satisfied are you with our service?', 'satisfaction', 'Please rate your overall satisfaction', 1, true, false, 'unica_escolha'),
('550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440001', 'Would you recommend us to others?', 'recommend', 'Please select yes or no', 2, true, false, 'Sim_Nao'),
('550e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440001', 'What could we improve?', 'improvements', 'Please provide specific feedback', 3, false, true, 'texto_livre');

-- Sample answer options
INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta) VALUES 
('550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440011', 'Very Satisfied', 1, false),
('550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440011', 'Satisfied', 2, false),
('550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440011', 'Neutral', 3, false),
('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440011', 'Dissatisfied', 4, false),
('550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440011', 'Very Dissatisfied', 5, false);

-- Conditional logic: Show improvement question only if user is dissatisfied
INSERT INTO opcoes_resposta_pergunta (id_opcao_resposta, id_pergunta) VALUES 
('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440013'),
('550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440013');
