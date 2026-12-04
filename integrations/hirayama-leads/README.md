# Piloto de recepção de leads (sem alteração do site publicado)

O adaptador desta pasta é **inativo**. O site continua usando os dois fluxos atuais do Formspree. Execute `node --test integrations/hirayama-leads/hirayama-lead.test.mjs` para os testes de contrato sem dados reais.

## Contrato

- A ação final de cada formulário, não as etapas intermediárias, deverá chamar uma rota de mesma origem. A ação do navegador não recebe token. O proxy usa um token exclusivo do Saúde Internacional no servidor.
- Formulários: `cotacao_direta_saude_internacional` e `cotacao_saude_internacional`. Use um UUID por submissão e reutilize em caso de retry do mesmo conteúdo. Não crie nova oportunidade depois de um timeout que pode ter ocorrido após a gravação.
- O proxy só confirma sucesso quando a central responde JSON `{"accepted":true}`. Formulário explícito válido em estrutura, mas incompleto ou suspeito, deve ser gravado e marcado separadamente. O HTML/JavaScript atual ainda bloqueia dados de contato inválidos ou ausentes; antes da virada, adapte o botão de envio final para aceitar a ação explícita incompleta, sem capturar abandono ou digitação.
- Quando o lead for completo, dispare o evento GA4 atual somente após confirmação de gravação e apenas uma vez. Não use esse evento, teste, spam ou contato genérico como prova de cotação recebida.
- Não restaure o Formspree como fallback automático em um resultado ambíguo: isso pode disparar duplicado. Use alternância operacional deliberada/rollback.

## Entrega (ainda desligada)

- Gravar primeiro. Fila separada com uma tarefa por lead, canal e destinatário; retries controlados, saída expirada visível, prevenção de reenvio em estados ambíguos. Não expor credenciais ao navegador.
- E-mail: usar o remetente confirmado da Bazhi via credencial Hostinger no runtime autorizado. Proposta de aviso para aprovação: **Hirayama | Novo lead no Saúde Internacional**. Corpo: **Recebemos uma nova solicitação às [hora]. Status: [status]. Abra o painel privado: [link].** Testar com entrada fictícia e destinatário aprovado antes da produção. O acesso ao conector de e-mail não injeta uma credencial SMTP no site.
- WhatsApp: independente do e-mail; nenhuma entrega sem verificar o grupo/participantes. Conteúdo mínimo em grupo (site, status, link privado), nunca telefone, e-mail ou respostas do interessado. A sessão pareada não oferece garantia de disponibilidade; falha do WhatsApp não deve impedir a gravação ou o e-mail.
- Antes de desativar o Formspree, testar entrada completa, incompleta, marcada como spam e retry; confirmar recebimento no destinatário e ajustar a fonte do alerta imediato e do resumo diário. Não acionar o comercial com o teste.
