# Homologação de segurança e Passkeys

Branch de revisão, sem mudança em produção. Implementação inicial da fase 1 e piloto da fase 5: senha de 15 caracteres no cadastro e recuperação (validação no cliente), recuperação de senha no painel financeiro, verificação do usuário por Auth.getUser, allowlist de redirecionamentos, recuperação da própria conta, fluxo WebAuthn nativo nos dois logins, listagem e remoção de chaves da conta autenticada. Convites CRM preservados. SDK 2.105.0 fixado nas telas de login e segurança.

## Antes de publicar
- Verificar domínio real de produção e RP ID estável. Ativar Authentication > Passkeys no projeto uhdmjgycsyvetrjhwcpy, RP Name Smart Billingg, RP ID igual ao hostname autorizado, origins HTTPS correspondentes. Não usar domínio amplo sem verificar escopo.
- Configurar mínimo de 15 caracteres no servidor Auth, limites de tentativas, proteção contra senha vazada se disponível, URLs de recuperação. Não desligar signup global antes de validar fluxo por convite.
- Passkeys nativas são experimentais; não habilitar sem homologação em dispositivo real. Testar senha anterior, recuperação (inclusive convite), Face ID/digital/PIN, chave perdida, remoção e logout, consultor sem permissão financeira, falhas de rede.
- As demais telas ainda carregam SDK @2; revisar compatibilidade e pinagem global na homologação. Validar ausência de regressão no fluxo CRM, cobrança, checkout, webhook, contratos e automação.
- Testes nesta etapa: sintaxe de 9 arquivos e 10 verificações simuladas de helpers. Nenhum teste WebAuthn real nem mudança de Auth hospedado. Não considerar fases 2 (expiração no servidor), 3 (auditoria) e 4 (RBAC) concluídas.
- Login biométrico é opcional, não impõe MFA. Revogação de uma passkey não invalida JWT já emitido.
