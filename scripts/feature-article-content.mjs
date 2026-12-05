const executive = "saude-internacional-para-executivos-previsibilidade-beneficio";
const medication = "viajar-com-remedios-de-uso-continuo-exterior";
const physicians = "saude-internacional-para-medicos-autonomia-na-decisao";
const holding = "holding-familiar-saude-estrutura-patrimonial-acesso-medico";
const documents = "documentos-apolice-saude-internacional-organizacao-familiar";

export const editorial = {
  [executive]: {
    coverAlt: "Executivo caminhando com mala em um terminal de aeroporto ao entardecer",
    bodyAlt: "Viajante de negócios organizando uma viagem internacional",
    splitAt: "Acesso e custos na rotina de quem viaja",
    decisions: [
      ["Continuidade", "Confira o que acontece com a cobertura em caso de mudança de cargo ou aposentadoria."],
      ["Viagens e reembolso", "Compare a área de uso, as regras de reembolso e o desembolso previsto nas rotinas de viagem."],
      ["Proteção familiar", "Veja quem está coberto hoje e como os dependentes seriam atendidos fora do benefício da empresa."],
    ],
  },
  [medication]: {
    coverAlt: "Mulher organizando medicamentos na bagagem de mão em um aeroporto",
    bodyAlt: "Medicamentos e itens de viagem organizados para o embarque",
    splitAt: "Receita, embalagens e bagagem de mão",
    decisions: [
      ["Itinerário", "Confirme as regras do destino e de cada conexão sanitária ou aduaneira aplicável."],
      ["Documentação", "Identifique o princípio ativo e confira se são exigidas prescrição, carta médica ou autorização."],
      ["Reposição", "Planeje com antecedência onde obter orientação se a estadia for estendida."],
    ],
    checklist: [
      "Reunir destinos, conexões e datas da viagem.",
      "Conferir limites e documentação com as autoridades de cada trecho.",
      "Organizar receita e embalagens originais para apresentação na inspeção.",
    ],
  },
  [physicians]: {
    coverAlt: "Médica conversando com um colega em uma clínica iluminada",
    bodyAlt: "Profissionais de saúde analisando opções de atendimento",
    splitAt: "Especialistas, segunda opinião e reembolso",
    decisions: [
      ["Rede e segunda opinião", "Nos cenários mais relevantes, avalie o acesso a especialistas, centros de referência e segunda opinião."],
      ["Autorização e reembolso", "Leia as condições de autorização, franquia, limites e desembolso antes de comparar propostas."],
      ["Continuidade familiar", "Considere o perfil dos dependentes, a área de uso e a proteção necessária ao longo do tempo."],
    ],
  },
  [holding]: {
    coverAlt: "Família e consultor conversando sobre planejamento em uma mesa de escritório",
    bodyAlt: "Família reunida para conversar sobre planejamento e continuidade",
    splitAt: "Titularidade e continuidade para os dependentes",
    decisions: [
      ["Titularidade", "Mapeie quem é titular e se a cobertura depende de uma empresa operacional."],
      ["Dependentes", "Identifique quem precisa de continuidade e quais critérios de elegibilidade entram na análise."],
      ["Sucessão", "Avalie se o modelo continuaria fazendo sentido diante de uma mudança na estrutura familiar."],
    ],
  },
  [documents]: {
    coverAlt: "Mulher organizando documentos e um fichário em um escritório doméstico",
    bodyAlt: "Fichário e papéis organizados para consulta aos documentos do seguro",
    splitAt: "Separe contato de atendimento e documentação clínica",
    decisions: [
      ["Versão vigente", "Separe o contrato emitido da proposta comercial e confirme qual documentação está em vigor."],
      ["Acesso rápido", "Deixe o cartão e o contato de assistência fáceis de localizar por quem tem autorização."],
      ["Dados protegidos", "Guarde relatórios e recibos com acesso controlado e use os canais oficiais para enviá-los."],
    ],
    checklist: [
      "Identificar os documentos vigentes e separar as versões antigas.",
      "Conferir cartão e telefone de assistência com quem pode usá-los.",
      "Combinar quem atualiza o arquivo após cada renovação ou mudança.",
    ],
  },
};
