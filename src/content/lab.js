export const attributes = ['Investigação','Combate','Diplomacia','Conhecimento paranormal','Medicina','Autocontrole'];
export const origins = ['Civil recrutado','Ex-militar','Pesquisador','Sobrevivente','Passado desconhecido','Artista e sobrevivente'];
export const genders = ['Não informar','Feminino','Masculino','Não binário','Outro'];
export const personalities = {
  'Calmo e observador':'Prefere ouvir e examinar a situação antes de agir.',
  'Sociável':'Faz perguntas e encontra pontos em comum com facilidade.',
  'Reservado':'Escolhe com cuidado o que diz e a quem.',
  'Impulsivo':'Confia nas primeiras impressões e toma a iniciativa.',
  'A definir':'A credencial registra apenas as informações que você escolheu preencher.'
};
export const divisions = {
  PHYSICS:{role:'Operações de campo',brief:'PHYSICS vai nos ajudar a manter o local seguro e a rotina do hospital funcionando.',report:'Coordene o acesso ao local com a equipe hospitalar.'},
  PSYCHE:{role:'Diplomacia e interlocução',brief:'PSYCHE vai cuidar do primeiro contato com a direção do hospital e com a enfermagem.',report:'Combine com a enfermagem como abordar pacientes e testemunhas.'},
  PTOLEMY:{role:'Suporte e pesquisa',brief:'PTOLEMY vai nos ajudar a entender quais registros podemos examinar com autorização.',report:'Verifique com a direção quais registros podem ser consultados.'}
};
export const legacyPortraits = ['ardosia','musgo','cobre','violeta'];
export const portraits = [...legacyPortraits,'hikki','mity'];
export const portraitDescriptions = {
  ardosia:'Retrato geométrico em tons azul-ardósia.',
  musgo:'Retrato geométrico em tons de verde-musgo.',
  cobre:'Retrato geométrico em tons de cobre.',
  violeta:'Retrato geométrico em tons de violeta.',
  hikki:'Retrato de cabelo branco e expressão reservada.',
  mity:'Retrato de cabelo castanho cacheado e uniforme operacional.'
};
export const profiles = {
  hikki:{name:'Hikki',age:21,gender:'Masculino',counterpart:'mity',portrait:'hikki',description:'Cabelo branco e expressão reservada. O perfil sugere uma postura calma e observadora.',stats:[8,5,7,1,3,4]},
  mity:{name:'Mity',age:18,gender:'Feminino',counterpart:'hikki',portrait:'mity',origin:'Artista e sobrevivente',personality:'A definir',description:'Cabelo castanho cacheado e uniforme da GOC. A credencial inicial fica aberta à sua personalização.'},
  custom:{name:'Personalizado',portrait:'ardosia',description:'Monte a credencial do zero e escolha a aparência da sua personagem.'}
};
export const people = {
  helena:{name:'Helena Voss',role:'Comandante de operações',age:34,portrait:'ardosia',bio:'Disciplinada e pragmática. Cobra decisões que a equipe consiga explicar depois.',quote:'Se a situação mudar, me diga. A ordem também pode mudar.'},
  lucas:{name:'Nicolas Azevedo',alias:'Nick',role:'Agente de campo',age:21,portrait:'cobre',bio:'Faz graça quando a sala fica tensa. Toma a iniciativa e se mantém à disposição da equipe.',quote:'Nick. Se te oferecerem café neste andar, pergunta antes quem fez.'},
  akemi:{name:'Akemi Nakamura',role:'Pesquisadora',age:25,portrait:'violeta',bio:'Curiosa e minuciosa. Questiona propostas de neutralização quando ainda há perguntas em aberto.',quote:'Akemi. Se duas coisas aconteceram na mesma noite, eu quero saber o que aconteceu nas outras.'},
  dante:{name:'Dante Moretti',role:'Médico de campo',age:29,portrait:'musgo',bio:'Reservado e atento ao que se passa na ala. Acompanha de perto a segurança da equipe e dos pacientes.',quote:'Dante. Se não se sentir bem, me avise cedo. Eu prefiro interromper uma conversa a interromper uma operação.'}
};
export const scenes = {
  welcome:{speaker:'helena',text:'Pode sentar. Antes de abrir seu primeiro relatório, quero que saiba o que estamos protegendo. Quem pede ajuda ainda tem direito à privacidade. O que você ouvir aqui fica entre as pessoas responsáveis pelo caso.',next:'briefing'},
  briefing:{speaker:'helena',text:'Temos relatos estranhos num hospital. A equipe precisa avaliar a ameaça. Podemos proteger o local, observar ou tentar conversar. Neutralizar é uma decisão que exige fundamento e autorização.',choices:[
    {id:'escuta',label:'Eu começaria ouvindo a equipe de enfermagem.',next:'listen'},
    {id:'protecao',label:'Eu começaria verificando se os pacientes estão seguros.',next:'protect'}
  ]},
  listen:{speaker:'helena',when:'escuta',text:'Peça que contem o que viram com as próprias palavras. Uma pergunta mal colocada vira parte do depoimento.',next:'lucas'},
  protect:{speaker:'helena',when:'protecao',text:'Comece pela equipe médica. Se for preciso mudar a rotina de alguém, precisamos da autorização do hospital e do consentimento da pessoa.',next:'lucas'},
  lucas:{speaker:'lucas',next:'akemi'},
  akemi:{speaker:'akemi',next:'dante'},
  dante:{speaker:'dante',next:'admission'},
  admission:{speaker:'helena',text:'Esta é uma orientação conjunta. {division} Sua admissão está registrada. O relatório VIGÍLIA já está no seu terminal.',effect:'admit',next:'terminal'},
  terminal:{end:true}
};
export const documents = {
  vigilia:{title:'VIGÍLIA',id:'001 / UTE-7142',subtitle:'O Visitante',sections:[
    ['Situação registrada','O hospital comunicou ocorrências à equipe. Nas gravações disponíveis, as câmeras não identificam a figura descrita.'],
    ['Relatos recebidos','Testemunhas descrevem uma figura humanoide em quartos hospitalares de madrugada. Uma enfermeira afirma ter conversado com ela. Há relatos de alívio de sintomas e perdas de memória associados às ocorrências. A associação ainda não estabelece causalidade.'],
    ['Ordem operacional','Avaliar a ocorrência e proteger os pacientes. Qualquer intervenção deve respeitar o consentimento dos envolvidos e a autorização da equipe médica. Nível de resposta provisório 2. Neutralização não autorizada.']
  ]},
  coalizao:{title:'Introdução à Coalizão',id:'ORI / 001',subtitle:'Material de orientação',sections:[
    ['Responsabilidade operacional','A Coalizão avalia ocorrências paranormais e coordena respostas. A equipe deve proteger pessoas, limitar exposição e registrar as razões de suas decisões.'],
    ['Avaliação inicial','Proteger, negociar, estudar e isolar são respostas possíveis. Decisões sobre neutralização dependem de avaliação e de autorização. PHYSICS, PSYCHE e PTOLEMY atuam em conjunto nesta orientação.']
  ]}
};
