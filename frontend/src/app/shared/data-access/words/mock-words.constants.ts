import { Word } from './word.types';

/**
 * Banco de palavras usado enquanto o back do grupo não está no ar (`environment.useMock`).
 * Cada item segue o formato de `GET /ask` (ver `backend/mock/ask.json`).
 * Palavras e traduções não se repetem, para os pares do jogo nunca ficarem ambíguos.
 */
export const MOCK_WORDS: readonly Word[] = [
  {
    word: 'curious',
    translation: 'curioso',
    description: 'Que tem vontade de aprender ou descobrir algo.',
    useCase: 'She is curious about other cultures.',
  },
  {
    word: 'improve',
    translation: 'melhorar',
    description: 'Tornar algo melhor do que era.',
    useCase: 'I practice every day to improve my English.',
  },
  {
    word: 'borrow',
    translation: 'pegar emprestado',
    description: 'Pegar algo de alguém com a intenção de devolver.',
    useCase: 'Can I borrow your pen?',
  },
  {
    word: 'although',
    translation: 'embora',
    description: 'Usado para apresentar um contraste.',
    useCase: 'Although it was raining, we went for a walk.',
  },
  {
    word: 'reliable',
    translation: 'confiável',
    description: 'Em que se pode confiar.',
    useCase: 'This website is a reliable source of information.',
  },
  {
    word: 'achieve',
    translation: 'conquistar',
    description: 'Alcançar um objetivo com esforço.',
    useCase: 'She worked hard to achieve her goals.',
  },
  {
    word: 'schedule',
    translation: 'agenda',
    description: 'Plano com as datas e os horários das atividades.',
    useCase: 'My schedule is full this week.',
  },
  {
    word: 'enough',
    translation: 'suficiente',
    description: 'Na quantidade necessária.',
    useCase: 'We have enough chairs for everyone.',
  },
  {
    word: 'challenge',
    translation: 'desafio',
    description: 'Tarefa difícil que testa a habilidade de alguém.',
    useCase: 'Learning a new language is a fun challenge.',
  },
  {
    word: 'meanwhile',
    translation: 'enquanto isso',
    description: 'Ao mesmo tempo em que outra coisa acontece.',
    useCase: 'I cooked dinner; meanwhile, he set the table.',
  },
  {
    word: 'awkward',
    translation: 'constrangedor',
    description: 'Que causa desconforto ou vergonha.',
    useCase: 'There was an awkward silence after the joke.',
  },
  {
    word: 'purpose',
    translation: 'propósito',
    description: 'Motivo ou objetivo de algo.',
    useCase: 'What is the purpose of this meeting?',
  },
  {
    word: 'eventually',
    translation: 'por fim',
    description: 'Depois de algum tempo; no fim. Não quer dizer "eventualmente".',
    useCase: 'He eventually found his keys in the car.',
  },
  {
    word: 'actually',
    translation: 'na verdade',
    description: 'Usado para corrigir ou destacar o que é real. Não quer dizer "atualmente".',
    useCase: 'I actually prefer tea to coffee.',
  },
  {
    word: 'pretend',
    translation: 'fingir',
    description: 'Agir como se algo fosse verdade sem ser. Não quer dizer "pretender".',
    useCase: 'The kids pretend to be pirates.',
  },
  {
    word: 'support',
    translation: 'apoiar',
    description: 'Ajudar ou dar força a alguém ou a uma ideia.',
    useCase: 'My friends always support me.',
  },
  {
    word: 'lunch',
    translation: 'almoço',
    description: 'Refeição do meio do dia.',
    useCase: 'We have lunch at noon.',
  },
  {
    word: 'knowledge',
    translation: 'conhecimento',
    description: 'O que se sabe sobre um assunto.',
    useCase: 'Reading books expands your knowledge.',
  },
  {
    word: 'healthy',
    translation: 'saudável',
    description: 'Que faz bem ao corpo ou está com boa saúde.',
    useCase: 'Fruit is a healthy snack.',
  },
  {
    word: 'weather',
    translation: 'clima',
    description: 'Condições do ar num momento: chuva, sol, frio ou calor.',
    useCase: 'The weather is nice today.',
  },
  {
    word: 'busy',
    translation: 'ocupado',
    description: 'Com muita coisa para fazer.',
    useCase: 'I am too busy to call you now.',
  },
  {
    word: 'explain',
    translation: 'explicar',
    description: 'Tornar algo claro para alguém entender.',
    useCase: 'Can you explain this word to me?',
  },
  {
    word: 'journey',
    translation: 'viagem',
    description: 'Ida de um lugar a outro, em geral longa.',
    useCase: 'The journey took six hours by train.',
  },
  {
    word: 'grateful',
    translation: 'grato',
    description: 'Que sente gratidão por algo.',
    useCase: 'I am grateful for your help.',
  },
  {
    word: 'figure out',
    translation: 'descobrir',
    description: 'Entender ou resolver algo depois de pensar.',
    useCase: "I can't figure out this puzzle.",
  },
  {
    word: 'remember',
    translation: 'lembrar',
    description: 'Trazer algo de volta à memória.',
    useCase: 'Do you remember her name?',
  },
  {
    word: 'library',
    translation: 'biblioteca',
    description: 'Lugar onde se leem e se pegam livros emprestados. Não quer dizer "livraria".',
    useCase: 'I study at the library after class.',
  },
  {
    word: 'push',
    translation: 'empurrar',
    description: 'Mover algo para longe de si com força. Não quer dizer "puxar".',
    useCase: 'Push the door to open it.',
  },
  {
    word: 'brave',
    translation: 'corajoso',
    description: 'Que enfrenta o perigo ou o medo.',
    useCase: 'The brave firefighter saved the cat.',
  },
  {
    word: 'tidy',
    translation: 'arrumado',
    description: 'Limpo e organizado.',
    useCase: 'Keep your room tidy.',
  },
];
