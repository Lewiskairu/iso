-- Sample ISO compliance questions for testing
-- Adjust clause_id values to match your actual clause IDs

INSERT INTO questions (clause_id, text, type, options, requires_evidence, order_num)
VALUES
  (1, 'Is there a documented information security policy in place?', 'text', '[]', false, 1),
  (1, 'Are employees regularly trained on compliance requirements?', 'choice', '["Yes","No"]', false, 2),
  (2, 'Is access to sensitive data restricted and monitored?', 'choice', '["Yes","No"]', false, 1),
  (2, 'Are risk assessments conducted at least annually?', 'choice', '["Yes","No"]', false, 2),
  (3, 'Is there a process for reporting and managing incidents?', 'text', '[]', true, 1),
  (3, 'Are third-party vendors evaluated for compliance?', 'choice', '["Yes","No"]', false, 2),
  (4, 'Is evidence of compliance (e.g., logs, reports) maintained?', 'evidence', '[]', true, 1),
  (4, 'Are corrective actions tracked and reviewed?', 'text', '[]', false, 2),
  (5, 'Is there a process for periodic review of policies?', 'choice', '["Yes","No"]', false, 1),
  (5, 'Are all legal and regulatory requirements identified and documented?', 'text', '[]', false, 2);
