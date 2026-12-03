export interface ConfrontationCard {
  id: string;
  pillar: 'Graça & Temor' | 'Homem & Caráter' | 'Família & Honra' | 'Verdade Crua';
  title: string;
  message: string;
  verse?: string;
}

export const CONFRONTATION_CARDS: ConfrontationCard[] = [
  {
    id: 'graca-1',
    pillar: 'Graça & Temor',
    title: 'Pare de usar a graça como desculpa',
    message:
      'Você diz que ama a Deus, mas quando está sozinho troca a presença dEle por minutos de lixo numa tela. A graça de Cristo não custou barato para você transformar em licença para pecar. Levante, feche essa porta e pare de brincar com o que custou a cruz.',
    verse: 'Tito 2:11-12 — "A graça de Deus se manifestou salvadora... ensinando-nos a renunciar à impiedade e às paixões mundanas."',
  },
  {
    id: 'graca-2',
    pillar: 'Graça & Temor',
    title: 'Aba anônima não esconde nada de Deus',
    message:
      'Você apaga o histórico, tranca a porta e acha que ninguém viu. Mas o Senhor viu cada clique, cada desculpa e cada vez que você preferiu a sujeira à obediência. Não chame de "fraqueza inocente" o que você escolhe alimentar.',
    verse: 'Provérbios 5:21 — "Os caminhos do homem estão diante dos olhos do Senhor, e ele examina todas as suas veredas."',
  },
  {
    id: 'carater-1',
    pillar: 'Homem & Caráter',
    title: 'Construa hoje o homem que você quer ser',
    message:
      'Não espere o futuro chegar para começar a ter caráter. Quem não se governa sozinho agora também não vai sustentar uma casa, uma família ou um ministério amanhã. Cada escolha no secreto está moldando o tipo de homem que você está se tornando.',
  },
  {
    id: 'homem-1',
    pillar: 'Homem & Caráter',
    title: 'Homem que não se governa é escravo',
    message:
      'De que adianta ser forte no trabalho ou na frente dos outros se um desejo barato no quarto te coloca de joelhos? Enquanto você obedecer a qualquer impulso da carne, você não está no controle da própria vida. Domine a si mesmo hoje.',
  },
  {
    id: 'familia-1',
    pillar: 'Família & Honra',
    title: 'E se o seu secreto fosse projetado na sala?',
    message:
      'Pense nos seus pais, nos seus irmãos, nos seus sobrinhos, nos seus amigos. Você teria coragem de olhar no rosto de cada um deles se tudo o que você vê escondido aparecesse hoje? Pare de sustentar uma vida dupla. Sua família merece um homem inteiro, não uma fachada.',
  },
  {
    id: 'familia-2',
    pillar: 'Família & Honra',
    title: 'Que referência você está construindo?',
    message:
      'Os seus sobrinhos, amigos e quem caminha com você olham para quem você é. Quem vive preso em vícios secretos perde autoridade moral e carrega peso na consciência. Recupere o respeito por si mesmo antes de exigir respeito de qualquer pessoa.',
  },
  {
    id: 'verdade-1',
    pillar: 'Verdade Crua',
    title: 'Você já sabe como essa mentira termina',
    message:
      'O impulso promete prazer, mas sempre entrega a mesma conta: nojo, mente nublada, culpa e distância de Deus. Nunca valeu a pena. Nunca trouxe paz. Não negocie com "só uma olhadinha" — quem abre uma fresta já decidiu cair.',
  },
  {
    id: 'graca-3',
    pillar: 'Graça & Temor',
    title: 'Corte o gatilho, não passe a mão na cabeça',
    message:
      'Não adianta chorar depois se você continua levando o celular para o quarto, seguindo perfis que te provocam e ficando sozinho sem fazer nada. Arrependimento sem corte prático é teatro. Ore, mas também corte pela raiz agora.',
    verse: 'Mateus 5:29 — "Se o teu olho direito te faz tropeçar, arranca-o e lança-o fora de ti."',
  },
  {
    id: 'verdade-2',
    pillar: 'Verdade Crua',
    title: 'Tédio não é desculpa para sujeira',
    message:
      'Muitas vezes não é nem desejo — é tédio, cansaço ou fuga da responsabilidade. Em vez de encarar o que precisa ser feito ou ir descansar de verdade, você busca anestesia barata. Levante da cama, saia do quarto e resolva a sua vida.',
  },
  {
    id: 'carater-2',
    pillar: 'Homem & Caráter',
    title: 'Quem manda na sua mente: você ou o algoritmo?',
    message:
      'Um feed, uma sugestão ou um anúncio aparece e você obedece como se não tivesse vontade própria. Você foi chamado para reinar sobre os seus impulsos, não para ser guiado pelo que aparece na tela. Assuma o comando.',
    verse: 'Provérbios 25:28 — "Como cidade derrubada, que não tem muros, assim é o homem que não tem domínio próprio."',
  },
  {
    id: 'graca-4',
    pillar: 'Graça & Temor',
    title: 'Não troque paz por 5 minutos de ilusão',
    message:
      'Você sabe o quanto custa recuperar a clareza espiritual e a paz na oração depois de cair. Vale a pena vender a sua comunhão com Deus por um prazer que dura minutos e te deixa vazio logo em seguida? Não negocie.',
  },
  {
    id: 'familia-3',
    pillar: 'Família & Honra',
    title: 'Guarde os seus olhos antes de dormir',
    message:
      'A maioria das quedas acontece tarde da noite, com a luz apagada e o celular na mão. Regra simples de homem firme: celular fora do alcance da cama. Não teste a sua força no horário em que você está mais cansado.',
  },
  {
    id: 'verdade-3',
    pillar: 'Verdade Crua',
    title: 'Fugir da tentação é força, não fraqueza',
    message:
      'José não ficou debatendo com a tentação — ele correu. Quem fica "só olhando" para provar que é forte já perdeu a batalha. Quando o sinal acender, feche, levante e saia do ambiente na hora.',
    verse: '2 Timóteo 2:22 — "Foge também das paixões da mocidade e segue a justiça, a fé, o amor e a paz."',
  },
  {
    id: 'carater-3',
    pillar: 'Homem & Caráter',
    title: 'Mais um dia limpo vale mais que qualquer conforto',
    message:
      'Amanhã de manhã você vai acordar de cabeça erguida ou com peso na consciência? A decisão é tomada agora, nos próximos 60 segundos. Aguente o desconforto do impulso — ele passa, a honra fica.',
  },
];

export const RECOVERY_MILESTONES = [
  { days: 1, title: 'Dia 1 · Decisão firme', desc: 'Você quebrou a inércia e escolheu lutar hoje.' },
  { days: 3, title: 'Dia 3 · Saída da névoa', desc: 'Os primeiros 72h são o pico do impulso. Você está vencendo.' },
  { days: 7, title: '7 dias · Primeira semana livre', desc: 'Sua mente começa a desacelerar a busca por dopamina rápida.' },
  { days: 14, title: '14 dias · Clareza e presença', desc: 'Mais energia, foco no trabalho e olhar mais limpo.' },
  { days: 30, title: '30 dias · Novo padrão', desc: 'Um mês inteiro de domínio próprio e fidelidade.' },
  { days: 90, title: '90 dias · Renovação profunda', desc: 'Novos caminhos neurais consolidados. Vida transformada.' },
];

export const DEFAULT_RESCUE_ACTIONS = [
  'Largar o celular em outro cômodo imediatamente',
  'Ir para a sala ou para um lugar com pessoas',
  'Fazer 20 flexões ou lavar o rosto com água bem fria',
  'Orar em voz alta o Salmo 51 pedindo força e pureza',
  'Sair para caminhar 10 minutos sem fone nem tela',
];
