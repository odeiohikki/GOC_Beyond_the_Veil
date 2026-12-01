import {actions} from './vigilia.js';

const door=(id,x,y,to,entry,label)=>({id,x,y,to,entry,label,kind:'door'});
const station=(id,x,y,label,sprite,options)=>({id,x,y,label,sprite,options,kind:'station'});
const prop=(kind,x,y,w,h)=>({kind,x,y,w,h});
const room=(name,sector,size,tone,entries,doors,fixtures,stations)=>({name,sector,size,tone,entries,doors,fixtures,stations});
export const maps={
  lodge:room('Alojamento','BASE GOC',[480,304],'quarters',
    {start:[240,164],corridor:[240,249]},[
      door('out',240,271,'hall','lodge','Corredor da base')
    ],[prop('bed',42,57,59,85),prop('bed',379,57,59,85),prop('locker',127,39,54,31),prop('locker',302,39,54,31),prop('desk',306,192,76,32)],
    [station('locker',353,152,'Armário da equipe',null,['welcome'])]),
  hall:room('Corredor da base','BASE GOC',[560,304],'hall',
    {lodge:[85,227],mess:[476,227],command:[180,81],hospital:[311,81]},[
      door('lodge',85,270,'lodge','corridor','Alojamento'),
      door('mess',476,270,'mess','hall','Refeitório'),
      door('command',180,42,'command','hall','Central operacional'),
      door('hospital',311,42,'reception','base','Saída para o hospital')
    ],[prop('bench',54,95,76,24),prop('plant',35,42,22,26),prop('plant',503,44,22,26),prop('locker',422,38,66,28),prop('bench',408,143,69,23)],
    []),
  mess:room('Refeitório','BASE GOC',[480,304],'mess',
    {hall:[240,79]},[door('hall',240,42,'hall','mess','Corredor da base')],
    [prop('counter',55,58,116,37),prop('table',57,142,106,49),prop('table',310,145,108,49),prop('plant',410,55,23,26),prop('table',177,220,106,42)],
    [station('coffee',282,143,'Nick', 'nick',['coffee'])]),
  command:room('Central operacional','BASE GOC',[512,320],'command',
    {hall:[255,254],debrief:[340,208]},[door('hall',255,286,'hall','command','Corredor da base')],
    [prop('monitor',120,46,272,38),prop('console',57,102,71,43),prop('console',379,102,71,43),prop('table',203,151,102,50),prop('locker',77,245,61,34),prop('plant',436,244,24,30)],
    [station('terminal',145,128,'Terminal operacional',null,['terminal']),
      station('helena',256,111,'Helena Voss','helena',['chegada','cautela','helena']),
      station('akemi',343,168,'Akemi Nakamura','akemi',['akemi']),
      station('desk',355,230,'Mesa de relatórios',null,['report','debrief'])]),
  reception:room('Recepção','HOSPITAL',[552,320],'hospital',
    {base:[272,251],ward:[160,83],records:[280,83],security:[397,83]},[
      door('base',272,286,'hall','hospital','Saída para a base'),
      door('ward',160,42,'ward','reception','Enfermaria'),
      door('records',280,42,'records','reception','Prontuários'),
      door('security',397,42,'security','reception','Segurança')
    ],[prop('counter',51,120,124,41),prop('chairs',365,132,115,30),prop('chairs',365,183,114,30),prop('plant',478,60,24,32),prop('desk',72,226,91,32)],
    [station('lidia',193,149,'Enfermeira Lídia','nurse',['enfermeira','turno','familia']),
      station('nick',287,176,'Nick','nick',['nick']),
      station('almeida',475,235,'Visitante credenciado','liaison',['almeida'])]),
  ward:room('Enfermaria','HOSPITAL',[512,320],'ward',
    {reception:[256,252]},[door('reception',256,286,'reception','ward','Recepção')],
    [prop('hospitalbed',58,62,67,99),prop('hospitalbed',218,62,67,99),prop('hospitalbed',371,62,67,99),prop('cabinet',114,172,33,31),
     prop('cabinet',291,172,34,31),prop('cabinet',443,172,34,31),prop('flowers',342,113,23,23)],
    [station('antonio',153,139,'Antônio','patient',['antonio','consentimento']),station('ala',339,156,'Examinar a ala',null,['observar'])]),
  records:room('Prontuários','HOSPITAL',[480,304],'records',
    {reception:[239,237]},[door('reception',239,270,'reception','records','Recepção')],
    [prop('shelf',51,51,74,130),prop('shelf',358,51,75,130),prop('desk',182,86,113,38),prop('cabinet',305,218,72,34)],
    [station('dante',251,151,'Dante Moretti','dante',['registros','dante'])]),
  security:room('Segurança','HOSPITAL',[480,304],'security',
    {reception:[241,238]},[door('reception',241,270,'reception','security','Recepção')],
    [prop('monitor',111,44,258,42),prop('console',110,120,92,54),prop('locker',361,174,60,43),prop('chair',289,129,37,30)],
    [station('video',246,124,'Estação de vídeo','guard',['camera'])])
};

export const smallTalk={
  welcome:{name:'Alojamento',text:'O armário tem uma etiqueta com a sua credencial. A central fica do outro lado do corredor.'},
  coffee:{name:'Nick',text:'O café de hoje tá decente. Amanhã eu não prometo nada.'}
};

export const replies={
  chegada:[['declara','Vou me apresentar à enfermagem antes de entrar na ala.'],['confirma','Quero confirmar com a direção o que foi autorizado.']],
  enfermeira:[['ouve','Pode me contar o que lembra, na ordem em que aconteceu?'],['contexto','O que você esperava encontrar quando abriu a porta?']],
  antonio:[['conversa','Posso sentar aqui um instante?'],['respeita','Quero ouvir o senhor antes de sugerir qualquer coisa.']],
  almeida:[['limites','Posso ouvir a proposta. A custódia ainda está em discussão.'],['arquivo','Quero saber o que seu arquivo permite verificar.']]
};
export const optionLabel=id=>actions[id]?.label??({terminal:'Acessar o terminal',report:'Redigir relatório',debrief:'Ler o debriefing',welcome:'Ler a etiqueta',coffee:'Cumprimentar Nick'})[id];

export const replyFollowups={
  chegada:{declara:'Combine o que puder com a enfermagem antes de bater à porta de um quarto.',
    confirma:'A direção nos autorizou a ouvir a equipe. Solicitações de registros passam pelo canal clínico.'},
  enfermeira:{ouve:'A primeira coisa que lembro é a voz. O corredor estava cheio de ruídos da ala.',
    contexto:'Eu estava esperando um parente. Naquele horário, quase sempre é alguém que ficou preocupado.'},
  antonio:{conversa:'Sente, sim. Só deixe a porta entreaberta.',
    respeita:'Agradeço por perguntar. Muita gente aqui já chega dizendo o que vai acontecer.'},
  almeida:{limites:'Entendo. Podemos concordar sobre o que é verificável antes de discutir custódia.',
    arquivo:'Posso disponibilizar a parte que meu contato liberou. É o suficiente para começar uma comparação.'}
};
