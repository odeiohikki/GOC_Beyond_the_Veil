export const locations={
  preparo:'Preparação', recepcao:'Recepção', enfermaria:'Enfermaria',
  prontuarios:'Prontuários', seguranca:'Segurança', equipe:'Equipe', contato:'Contato externo'
};
export const evidence={
  ronda:['Relato','Enfermagem','A enfermeira diz que falou com uma pessoa de aparência humana. O que ouviu foi um pedido para entrar, não uma promessa de tratamento.','Depoimento direto, sem confirmação independente.',['testemunho']],
  foto:['Fato observado','Enfermaria','Antônio não reconhece a menina da fotografia à cabeceira. O verso identifica a menina como sua neta.','Observação direta e anotação familiar.',['memoria']],
  flores:['Fato observado','Enfermaria','Há flores brancas em quartos que constam no registro de ocorrências. A enfermagem não registrou entrega.','A presença foi constatada. A origem é desconhecida.',['flores']],
  familia:['Relato','Familiares','Familiares relatam que Beatriz esqueceu o marido; Roberto, o filho. Ambos ainda reconhecem pessoas com quem têm vínculos menos próximos.','Relatos independentes, ainda sem avaliação completa.',['memoria']],
  clinica:['Fato observado','Registros autorizados','Após os episódios, a equipe registrou melhora de sintomas e perda de lembranças pessoais em Antônio, 67, Beatriz, 42, e Roberto, 53.','Registro assistencial. A ordem dos registros não comprova causa.',['clinica','memoria']],
  escala:['Fato observado','Livro de plantão','Em noites diferentes, os relatos de presença coincidem com 03:17 no relógio de cada turno.','Horário anotado por profissionais diferentes.',['tempo']],
  cameras:['Contradição','Segurança','A câmera do corredor estava ativa. A gravação não permite identificar a pessoa descrita, mesmo com o relato de passagem pela porta.','Gravação incompleta da área. Não confirma nem invalida o relato.',['testemunho','tempo']],
  serie:['Inferência','Revisão da equipe','A ordem dos registros sugere que vale testar o vínculo temporal entre os dois relatos clínicos, mantendo a autoria em aberto.','Leitura de trabalho baseada nos registros e nas entrevistas.',['clinica']],
  arquivo:['Relato','Dr. Almeida','Almeida menciona flores parecidas e um incidente de seis anos atrás. Oferece acesso parcial ao arquivo em troca de coordenação.','Informação externa ainda sem acesso integral ao material.',['flores']]
};
export const actions={
  chegada:{location:'preparo',label:'Combinar a entrada com Helena',cost:12,speaker:'helena',line:'O hospital está em atendimento. A direção abriu um canal com a enfermagem. Qualquer transferência exige consentimento e autorização médica.'},
  cautela:{location:'preparo',label:'Revisar primeiro as condições de acesso',cost:8,speaker:'helena',line:'Leve só o necessário. Evite filmar pacientes e converse com quem está no plantão antes de entrar nos quartos.'},
  enfermeira:{location:'recepcao',label:'Conversar com a enfermeira',cost:12,speaker:'Enfermeira Lídia',line:'Eu falei com ele. Perguntou se podia entrar, como qualquer pessoa. Achei que fosse alguém da família.',gives:['ronda'],skill:2,bonus:'Quando pedi que falasse sem sugerir horários, ela diferenciou o que viu do que ouviu da equipe.'},
  turno:{location:'recepcao',label:'Revisar anotações do plantão',cost:10,speaker:'Enfermeira Lídia',line:'Aqui estão as anotações de três equipes, com os nomes dos pacientes protegidos.',gives:['escala']},
  familia:{location:'recepcao',label:'Ouvir relatos autorizados de familiares',cost:15,speaker:'Enfermeira Lídia',line:'Duas famílias aceitaram que eu compartilhasse o resumo. Querem entender por que só certas lembranças parecem ter mudado.',gives:['familia']},
  antonio:{location:'enfermaria',label:'Pedir permissão para ouvir Antônio',cost:13,speaker:'Antônio',line:'Pode conversar. Mas eu fico aqui. Ele disse que voltaria e eu quero escutar o que ficou por dizer. Essa foto? Não sei quem trouxe.',gives:['foto']},
  observar:{location:'enfermaria',label:'Observar a ala com a enfermagem',cost:11,speaker:'nick',line:'As flores estão em mais de um quarto. Vou anotar onde aparecem e perguntar quem pode confirmar de onde vieram.',gives:['flores'],skill:0,bonus:'Você distingue as observações diretas dos dados que só a enfermaria poderá confirmar.'},
  consentimento:{location:'enfermaria',label:'Oferecer transferência voluntária',cost:10,speaker:'Antônio',line:'Obrigado por pedir. Eu prefiro ficar. Se precisarem, podem voltar e conversar comigo.',requires:['antonio']},
  registros:{location:'prontuarios',label:'Consultar a síntese clínica autorizada',cost:18,speaker:'dante',line:'A direção liberou a síntese. As equipes anotaram mudanças clínicas e de memória. Compare o que foi registrado, respeitando os limites do prontuário.',gives:['clinica'],skill:4,bonus:'Você nota que alívio de sintomas e mudança de memória têm critérios de registro diferentes.'},
  camera:{location:'seguranca',label:'Consultar o vídeo do corredor',cost:14,speaker:'Segurança do hospital',line:'Posso mostrar o trecho do corredor. A câmera estava ativa, mas este ângulo não identifica quem poderia ter entrado.',gives:['cameras']},
  akemi:{location:'equipe',label:'Pedir uma análise a Akemi',cost:10,speaker:'akemi',line:'Escreva o que a sua hipótese prevê. Depois procure um registro que poderia contrariá-la. Isso vale mais que acumular relatos parecidos.',skill:3,bonus:'A comparação com padrões catalogados ajuda a reconhecer o que ainda não está documentado.'},
  dante:{location:'equipe',label:'Rever os dados com Dante',cost:12,speaker:'dante',line:'Se os relatos estão de acordo quanto à sequência, registre isso. Para atribuir uma causa, ainda precisaríamos excluir mudanças no tratamento e outras explicações.',anyEvidence:['clinica','familia'],gives:['serie']},
  nick:{location:'equipe',label:'Checar a disponibilidade da ala com Nick',cost:8,speaker:'nick',line:'A circulação vai aumentar durante a troca de plantão. Posso manter um ponto de contato aqui enquanto você fala com a direção.'},
  helena:{location:'equipe',label:'Consultar Helena sobre os limites da operação',cost:7,speaker:'helena',line:'Se a situação mudar, registre a razão. Se a conclusão ainda estiver aberta, peça apoio e faça um encaminhamento que possamos rever.',skill:5,bonus:'Você separa a pressão do prazo dos critérios para tomar a decisão.'},
  almeida:{location:'contato',label:'Ouvir a proposta do Dr. Almeida',cost:14,speaker:'Dr. Almeida',line:'A Fundação solicita custódia, mas podemos coordenar primeiro. Conheço essas flores de outro incidente, seis anos atrás. Posso compartilhar o que foi liberado.',gives:['arquivo']}
};
export const hypotheses={
  associacao:'A melhora e as perdas de memória podem estar associadas.',
  acesso:'Os registros sustentam investigar o acesso aos quartos.',
  tratamento:'O tratamento habitual explica as ocorrências relatadas.',
  aberto:'Ainda não tenho uma hipótese operacional.'
};
export const decisions={
  local:'Manter acompanhamento no hospital',
  conjunto:'Propor cooperação com condições',
  apoio:'Pedir apoio e adiar uma intervenção'
};
export const certainty={baixa:'Baixa',moderada:'Moderada',alta:'Alta'};
export const feedback={
  sustentada:'Helena aceita a hipótese de trabalho e pede que a equipe teste explicações alternativas. A relação descrita continua provisória.',
  parcial:'Helena encaminha o relatório para revisão. A equipe mantém vigilância e vai buscar fontes adicionais antes de ampliar a intervenção.',
  fragil:'Dante aponta que o material citado não sustenta a conclusão registrada. Helena mantém o acompanhamento, mas pede uma segunda avaliação.',
  espera:'Helena registra a incerteza e organiza uma revisão conjunta. A equipe mantém os contatos no hospital e prioriza os pacientes.'
};
export const consequences={
  local:'A equipe mantém o ponto de contato com a enfermagem. Qualquer remoção continua condicionada ao consentimento e à autorização médica.',
  conjunto:'A proposta segue para avaliação das duas organizações. Registros identificáveis e decisões de custódia permanecem sob revisão.',
  apoio:'A próxima intervenção aguarda revisão. A equipe mantém a cobertura e registra os pontos que continuam em aberto.'
};

export const closureNotes={
  local:'A enfermagem terá um ponto de contato durante o próximo plantão. Entregue à central o resumo que pode circular sem identificar pacientes.',
  conjunto:'Separe os registros que podem ser compartilhados dos que ainda exigem permissão. A coordenação conjunta começa pela revisão desses limites.',
  apoio:'A central vai revisar a solicitação antes de mobilizar outra equipe. Enquanto isso, a enfermagem mantém o canal aberto e pode registrar novos episódios.'
};
