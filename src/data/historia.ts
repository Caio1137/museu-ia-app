import type { Idioma } from '../i18n/textos';
import type { Periodo } from '../models/tipos';

/** Quem pode falar na história. */
export type FalanteId = 'narrador' | 'nico' | 'iara' | 'ruido' | 'bento' | 'valvula' | 'patinha' | 'byte' | 'lumen';

export type GuardiaoId = 'bento' | 'valvula' | 'patinha' | 'byte' | 'lumen';

export interface Linha {
  readonly falante: FalanteId;
  readonly texto: string;
}

/** Cenas ilustradas usadas no prólogo e no epílogo. */
export type CenaHistoria = 'tempestade' | 'apagao' | 'encontro' | 'ruido' | 'portais' | 'nucleo' | 'amanhecer';

export interface PainelHistoria {
  readonly cena: CenaHistoria;
  readonly linhas: readonly Linha[];
}

export interface RoteiroEra {
  readonly guardiao: GuardiaoId;
  readonly chegada: readonly Linha[];
  readonly pronto: readonly Linha[];
  readonly vitoria: readonly Linha[];
  readonly parcial: readonly Linha[];
  /** O que a IAra diz quando recupera o fragmento desta era, já com a "voz" da era seguinte. */
  readonly vozIAra: string;
  /** Como o guardião oferece a dica no duelo. */
  readonly ajuda: string;
}

export interface Historia {
  readonly nomes: Readonly<Record<FalanteId, string>>;
  readonly titulos: Readonly<Record<GuardiaoId, string>>;
  readonly prologo: readonly PainelHistoria[];
  readonly eras: Readonly<Record<Periodo, RoteiroEra>>;
  readonly ruido: { readonly provocacoes: readonly string[]; readonly atingido: readonly string[]; readonly revide: readonly string[] };
  readonly nucleo: { readonly chegada: readonly Linha[]; readonly vitoria: readonly Linha[]; readonly parcial: readonly Linha[] };
  readonly epilogo: readonly PainelHistoria[];
}

export const GUARDIAO_DA_ERA: Readonly<Record<Periodo, GuardiaoId>> = {
  1: 'bento',
  2: 'valvula',
  3: 'patinha',
  4: 'byte',
  5: 'lumen',
};

const pt: Historia = {
  nomes: {
    narrador: 'Narrador',
    nico: 'Nico',
    iara: 'IAra',
    ruido: 'O Ruído',
    bento: 'Bento',
    valvula: 'Válvula',
    patinha: 'Patinha',
    byte: 'Byte',
    lumen: 'Lumen',
  },
  titulos: {
    bento: 'Autômato de latão, guardião dos Primórdios',
    valvula: 'Robô de válvulas, guardiã da Fundação',
    patinha: 'Patinha-robô, guardiã da Expansão',
    byte: 'Cão-modem, guardião da Internet',
    lumen: 'Rede de luz, guardiã da Era da IA',
  },
  prologo: [
    {
      cena: 'tempestade',
      linhas: [
        { falante: 'narrador', texto: 'Goiânia, 23h58. Uma tempestade desaba sobre o Museu Interativo da Computação.' },
        { falante: 'narrador', texto: 'Lá dentro, Nico, o estagiário do turno da noite, faz a última ronda com a velha lanterna do museu.' },
      ],
    },
    {
      cena: 'apagao',
      linhas: [
        { falante: 'narrador', texto: 'Um raio atinge a antena do telhado. As luzes morrem. Os servidores do porão gritam em estática.' },
        { falante: 'nico', texto: 'Ótimo... Primeira semana de estágio e eu derrubo o museu inteiro.' },
      ],
    },
    {
      cena: 'encontro',
      linhas: [
        { falante: 'narrador', texto: 'No saguão escuro, só uma coisa ainda brilha: a IAra, a guia holográfica do museu.' },
        { falante: 'iara', texto: 'V-VERDADEIRO... FALSO... FALSO... VERDADEIRO...' },
        { falante: 'nico', texto: 'IAra? Sou eu, o Nico! Você me ensinou o caminho do café no primeiro dia, lembra?' },
        { falante: 'iara', texto: 'FALSO.' },
      ],
    },
    {
      cena: 'ruido',
      linhas: [
        { falante: 'narrador', texto: 'Da estática nasce uma criatura feita de dados corrompidos. Ela se alimenta de lembranças.' },
        { falante: 'ruido', texto: 'TODA MEMÓRIA... VIRA RUÍDO. TODA HISTÓRIA... VIRA ESTÁTICA.' },
        { falante: 'nico', texto: 'Fica longe dela!' },
      ],
    },
    {
      cena: 'portais',
      linhas: [
        { falante: 'narrador', texto: 'O Ruído espalhou a memória da IAra por cinco eras da história da computação. As salas do museu viraram portais.' },
        { falante: 'iara', texto: 'Nico... me ajude... a lembrar.' },
        { falante: 'nico', texto: 'Segura firme, IAra. Eu vou buscar cada pedaço de você. Era por era.' },
      ],
    },
  ],
  eras: {
    1: {
      guardiao: 'bento',
      chegada: [
        { falante: 'bento', texto: 'Tique-taque, visitante! Sou Bento, autômato de latão e guardião dos Primórdios. Conto engrenagens e ideias desde antes de existir computador.' },
        { falante: 'nico', texto: 'Bento, o Ruído apagou a memória da IAra. Os fragmentos estão aqui?' },
        { falante: 'bento', texto: 'Espalhados entre meus livros e máquinas. Antes dos computadores vieram as ideias: lógica, cálculo e um neurônio desenhado no papel.' },
        { falante: 'iara', texto: 'VERDADEIRO. FALSO. VERDADEIRO.' },
        { falante: 'bento', texto: 'Ela fala como a álgebra de Boole: só dois valores. Toque nos objetos que brilham e devolva a ela o que foi perdido.' },
      ],
      pronto: [
        { falante: 'bento', texto: 'Engrenagens alinhadas! Mas ouço estática atrás da estante... O Ruído veio cobrar a memória.' },
        { falante: 'nico', texto: 'Então que venha. Agora eu sei do que ela é feita.' },
      ],
      vitoria: [{ falante: 'bento', texto: 'Esplêndido! O Ruído se desfez como fumaça de vela. Volte sempre, jovem curador.' }],
      parcial: [{ falante: 'bento', texto: 'O Ruído recuou, mas deixou arranhões na memória. Volte quando quiser enfrentá-lo de novo.' }],
      vozIAra: 'VERDADEIRO! Fragmento recuperado. Sinto que... agora consigo fazer perguntas?',
      ajuda: 'Bento ajusta o monóculo e sussurra uma pista:',
    },
    2: {
      guardiao: 'valvula',
      chegada: [
        { falante: 'valvula', texto: 'Bzzzt! Bem-vindo ao laboratório! Sou Válvula, feita de tubos que esquentam mais que café de madrugada.' },
        { falante: 'valvula', texto: 'Aqui a área ganhou nome, “inteligência artificial”, e uma pergunta famosa: uma máquina consegue se passar por gente?' },
        { falante: 'iara', texto: 'Olá, Nico. Por que você acha que eu perdi a memória?' },
        { falante: 'nico', texto: 'Ela está devolvendo minhas perguntas...' },
        { falante: 'valvula', texto: 'É o jeito da ELIZA, de 1966! Imita conversa sem entender nada. Vamos, explore as bancadas.' },
      ],
      pronto: [
        { falante: 'valvula', texto: 'Meus tubos estão piscando vermelho! O Ruído encontrou a gente!' },
        { falante: 'nico', texto: 'Liga tudo, Válvula. Eu cuido dele.' },
      ],
      vitoria: [{ falante: 'valvula', texto: 'Que descarga! O Ruído queimou como fusível velho!' }],
      parcial: [{ falante: 'valvula', texto: 'Ufa, ele fugiu pelos cabos. Quando quiser revanche, eu esquento os tubos.' }],
      vozIAra: 'Por que você acha que eu lembrei? Talvez porque você respondeu bem. Sinto que agora consigo seguir regras.',
      ajuda: 'Válvula pisca uma luz verde e cochicha:',
    },
    3: {
      guardiao: 'patinha',
      chegada: [
        { falante: 'patinha', texto: 'Quack-bip! Oi, Nico! Eu sou a Patinha, inspirada no Patinho Feio, o computador que a USP construiu em 1972!' },
        { falante: 'patinha', texto: 'Nesta era, a IA virou especialista: regras, regras e mais regras. E também enfrentou invernos bem gelados. Olha a neve lá fora!' },
        { falante: 'iara', texto: 'REGRA 7: SE visitante chegou ENTÃO cumprimentar. Olá, Nico.' },
        { falante: 'nico', texto: 'Agora ela fala em regras!' },
        { falante: 'patinha', texto: 'Igualzinho aos sistemas especialistas! Explore os terminais, e não esquece do cantinho brasileiro.' },
      ],
      pronto: [
        { falante: 'patinha', texto: 'Quack! Os terminais estão chiando... É o Ruído!' },
        { falante: 'nico', texto: 'SE o Ruído aparecer ENTÃO a gente vence. Essa regra eu aprendi.' },
      ],
      vitoria: [{ falante: 'patinha', texto: 'Bip-bip-hurra! Pato pequeno, coragem grande!' }],
      parcial: [{ falante: 'patinha', texto: 'Ele escapou pela linha telefônica... Mas a gente tenta de novo, combinado?' }],
      vozIAra: 'REGRA 31: SE fragmento recuperado ENTÃO agradecer. Obrigada, Nico. Sinto que agora consigo aprender com dados.',
      ajuda: 'Patinha bate as asas e grasna uma dica:',
    },
    4: {
      guardiao: 'byte',
      chegada: [
        { falante: 'byte', texto: 'Au! Kshhhh-piiii-dóóóim! Desculpa, é o meu modem. Sou o Byte, guardião da era da internet.' },
        { falante: 'byte', texto: 'Aqui as máquinas aprenderam com os dados da web, venceram o campeão de xadrez e começaram a pedir que você provasse ser humano.' },
        { falante: 'iara', texto: 'Probabilidade de você ser o Nico: 97,3%.' },
        { falante: 'nico', texto: 'Só 97? Tudo bem, já é um progresso.' },
        { falante: 'byte', texto: 'Fareja a sala comigo! E cuidado com o spam no chão.' },
      ],
      pronto: [
        { falante: 'byte', texto: 'Grrr... conexão instável. O Ruído está baixando aqui!' },
        { falante: 'nico', texto: 'Desliga o modem, Byte. Agora é comigo.' },
      ],
      vitoria: [{ falante: 'byte', texto: 'Download completo! Ruído deletado! Au au!' }],
      parcial: [{ falante: 'byte', texto: 'Ele caiu da conexão, mas vai tentar reconectar. Volta quando quiser.' }],
      vozIAra: 'Probabilidade de eu estar me recuperando: 99%. Sinto que agora consigo conversar de verdade.',
      ajuda: 'Byte abana o cabo de rede e late uma dica:',
    },
    5: {
      guardiao: 'lumen',
      chegada: [
        { falante: 'lumen', texto: 'Olá, Nico. Sou Lumen, feita de bilhões de conexões. Guardo a era em que as redes neurais acordaram.' },
        { falante: 'lumen', texto: 'GPUs, AlphaGo, Transformers, modelos que escrevem... e as primeiras leis para colocar limites em tudo isso.' },
        { falante: 'iara', texto: 'Nico, eu quase lembro de tudo. Falta a parte mais recente. É a que mais muda.' },
        { falante: 'nico', texto: 'Você está falando como você mesma de novo!' },
        { falante: 'lumen', texto: 'Então vamos terminar o trabalho. Explore as constelações.' },
      ],
      pronto: [
        { falante: 'lumen', texto: 'Sinto uma perturbação nos pesos... O Ruído concentrou toda a força aqui.' },
        { falante: 'iara', texto: 'Nico, eu estou com você.' },
      ],
      vitoria: [{ falante: 'lumen', texto: 'Atenção total, Nico. Ruído dissipado. O Núcleo está aberto.' }],
      parcial: [{ falante: 'lumen', texto: 'Ele recuou para o Núcleo. Você já sabe o suficiente para segui-lo, ou pode tentar de novo.' }],
      vozIAra: 'Agora eu lembro: sou feita de mais de 80 anos de ideias, e parte delas nasceu no Brasil. Falta só pôr a memória em ordem.',
      ajuda: 'Lumen acende um caminho de luz e mostra:',
    },
  },
  ruido: {
    provocacoes: [
      'SUA MEMÓRIA É MINHA...',
      'ERRO 404: LEMBRANÇA NÃO ENCONTRADA.',
      'TUDO VIRA ESTÁTICA...',
      'VOCÊ NÃO LEMBRA. NINGUÉM LEMBRA.',
      'KSSSSHHH... A HISTÓRIA É SÓ BARULHO.',
    ],
    atingido: ['KSSHH—!', 'AAARGH... SINAL... FRACO...', 'IMPOSSÍVEL... DADO CORRETO...'],
    revide: ['HA-HA-HA... SHHHHH.', 'ESSA MEMÓRIA EU APAGO.', 'ERRADO. DELICIOSAMENTE ERRADO.'],
  },
  nucleo: {
    chegada: [
      { falante: 'iara', texto: 'Os fragmentos estão comigo, Nico. Mas fora de ordem. O Ruído embaralhou a linha do tempo.' },
      { falante: 'ruido', texto: 'SEM ORDEM... NÃO HÁ HISTÓRIA. SEM HISTÓRIA... NÃO HÁ VOCÊ.' },
      { falante: 'nico', texto: 'Então eu ponho a história no lugar. Do primeiro ao último fragmento.' },
    ],
    vitoria: [
      { falante: 'ruido', texto: 'NÃO... A LINHA... ESTÁ... COMPLETA...' },
      { falante: 'iara', texto: 'Consegui ver tudo de uma vez, Nico. Do começo ao agora.' },
    ],
    parcial: [
      { falante: 'ruido', texto: 'AINDA HÁ... DESORDEM...' },
      { falante: 'iara', texto: 'Quase lá, Nico. O que sobrou de bagunça, a gente arruma depois. O Ruído está fraco demais para ficar.' },
    ],
  },
  epilogo: [
    {
      cena: 'nucleo',
      linhas: [
        { falante: 'narrador', texto: 'Fragmento por fragmento, a linha do tempo se reacende. O Ruído se desfaz em silêncio.' },
        { falante: 'iara', texto: 'Eu lembro de Ada e de Boole, de Turing e da ELIZA, do Patinho Feio, da urna eletrônica, das redes que aprenderam a ver.' },
      ],
    },
    {
      cena: 'amanhecer',
      linhas: [
        { falante: 'nico', texto: 'Bem-vinda de volta, IAra.' },
        { falante: 'iara', texto: 'Obrigada, Nico. Uma memória só existe enquanto alguém se lembra dela.' },
        { falante: 'narrador', texto: 'Quando o sol nasce sobre Goiânia, o museu abre as portas. Os guardiões voltam às suas salas, à espera dos próximos visitantes.' },
      ],
    },
  ],
};

const en: Historia = {
  nomes: {
    narrador: 'Narrator',
    nico: 'Nico',
    iara: 'IAra',
    ruido: 'The Noise',
    bento: 'Bento',
    valvula: 'Valve',
    patinha: 'Ducky',
    byte: 'Byte',
    lumen: 'Lumen',
  },
  titulos: {
    bento: 'Brass automaton, guardian of the Dawn',
    valvula: 'Vacuum-tube robot, guardian of the Foundations',
    patinha: 'Robot duck, guardian of the Expansion',
    byte: 'Modem dog, guardian of the Internet',
    lumen: 'Web of light, guardian of the AI Era',
  },
  prologo: [
    {
      cena: 'tempestade',
      linhas: [
        { falante: 'narrador', texto: 'Goiânia, Brazil, 11:58 p.m. A storm crashes over the Interactive Museum of Computing.' },
        { falante: 'narrador', texto: "Inside, Nico, the night-shift intern, makes his last round with the museum's old lantern." },
      ],
    },
    {
      cena: 'apagao',
      linhas: [
        { falante: 'narrador', texto: 'Lightning strikes the rooftop antenna. The lights die. The servers in the basement scream in static.' },
        { falante: 'nico', texto: 'Great... First week as an intern and I take down the whole museum.' },
      ],
    },
    {
      cena: 'encontro',
      linhas: [
        { falante: 'narrador', texto: "In the dark lobby, only one thing still glows: IAra, the museum's holographic guide." },
        { falante: 'iara', texto: 'T-TRUE... FALSE... FALSE... TRUE...' },
        { falante: 'nico', texto: "IAra? It's me, Nico! You showed me the way to the coffee machine on my first day, remember?" },
        { falante: 'iara', texto: 'FALSE.' },
      ],
    },
    {
      cena: 'ruido',
      linhas: [
        { falante: 'narrador', texto: 'From the static rises a creature made of corrupted data. It feeds on memories.' },
        { falante: 'ruido', texto: 'EVERY MEMORY... BECOMES NOISE. EVERY STORY... BECOMES STATIC.' },
        { falante: 'nico', texto: 'Stay away from her!' },
      ],
    },
    {
      cena: 'portais',
      linhas: [
        { falante: 'narrador', texto: "The Noise scattered IAra's memory across five eras of computing history. The museum's halls turned into portals." },
        { falante: 'iara', texto: 'Nico... help me... remember.' },
        { falante: 'nico', texto: "Hold on, IAra. I'll bring back every piece of you. Era by era." },
      ],
    },
  ],
  eras: {
    1: {
      guardiao: 'bento',
      chegada: [
        { falante: 'bento', texto: "Tick-tock, visitor! I am Bento, brass automaton and guardian of the Dawn. I've been counting gears and ideas since before computers existed." },
        { falante: 'nico', texto: "Bento, the Noise erased IAra's memory. Are the fragments here?" },
        { falante: 'bento', texto: 'Scattered among my books and machines. Before computers came ideas: logic, calculation, and a neuron drawn on paper.' },
        { falante: 'iara', texto: 'TRUE. FALSE. TRUE.' },
        { falante: 'bento', texto: 'She speaks like Boolean algebra: only two values. Touch the glowing objects and give back what she lost.' },
      ],
      pronto: [
        { falante: 'bento', texto: 'Gears aligned! But I hear static behind the bookcase... The Noise has come to claim the memory.' },
        { falante: 'nico', texto: 'Let it come. Now I know what she is made of.' },
      ],
      vitoria: [{ falante: 'bento', texto: 'Splendid! The Noise vanished like candle smoke. Come back anytime, young curator.' }],
      parcial: [{ falante: 'bento', texto: 'The Noise retreated, but it left scratches on the memory. Come back whenever you want to face it again.' }],
      vozIAra: 'TRUE! Fragment recovered. I feel that... now I can ask questions?',
      ajuda: 'Bento adjusts his monocle and whispers a clue:',
    },
    2: {
      guardiao: 'valvula',
      chegada: [
        { falante: 'valvula', texto: "Bzzzt! Welcome to the lab! I'm Valve, made of tubes that run hotter than midnight coffee." },
        { falante: 'valvula', texto: 'Here the field got its name, “artificial intelligence”, and a famous question: can a machine pass as a person?' },
        { falante: 'iara', texto: 'Hello, Nico. Why do you think I lost my memory?' },
        { falante: 'nico', texto: "She's turning my questions back at me..." },
        { falante: 'valvula', texto: "That's ELIZA's style, from 1966! It mimics conversation without understanding a thing. Come on, explore the workbenches." },
      ],
      pronto: [
        { falante: 'valvula', texto: 'My tubes are blinking red! The Noise found us!' },
        { falante: 'nico', texto: "Power everything up, Valve. I'll handle it." },
      ],
      vitoria: [{ falante: 'valvula', texto: 'What a discharge! The Noise blew like an old fuse!' }],
      parcial: [{ falante: 'valvula', texto: "Phew, it escaped through the cables. Whenever you want a rematch, I'll warm up the tubes." }],
      vozIAra: 'Why do you think I remembered? Maybe because you answered well. I feel I can follow rules now.',
      ajuda: 'Valve blinks a green light and whispers:',
    },
    3: {
      guardiao: 'patinha',
      chegada: [
        { falante: 'patinha', texto: "Quack-beep! Hi, Nico! I'm Ducky, inspired by the Patinho Feio, the “Ugly Duckling” computer built at the University of São Paulo in 1972!" },
        { falante: 'patinha', texto: 'In this era, AI became an expert: rules, rules and more rules. It also went through some freezing winters. Look at the snow outside!' },
        { falante: 'iara', texto: 'RULE 7: IF visitor arrived THEN greet. Hello, Nico.' },
        { falante: 'nico', texto: 'Now she talks in rules!' },
        { falante: 'patinha', texto: "Just like expert systems! Explore the terminals, and don't forget the Brazilian corner." },
      ],
      pronto: [
        { falante: 'patinha', texto: "Quack! The terminals are hissing... It's the Noise!" },
        { falante: 'nico', texto: 'IF the Noise shows up THEN we win. I learned that rule.' },
      ],
      vitoria: [{ falante: 'patinha', texto: 'Beep-beep-hooray! Small duck, big courage!' }],
      parcial: [{ falante: 'patinha', texto: "It got away through the phone line... But we'll try again, deal?" }],
      vozIAra: 'RULE 31: IF fragment recovered THEN say thanks. Thank you, Nico. I feel I can learn from data now.',
      ajuda: 'Ducky flaps her wings and quacks a hint:',
    },
    4: {
      guardiao: 'byte',
      chegada: [
        { falante: 'byte', texto: "Woof! Kshhhh-peeee-doooing! Sorry, that's my modem. I'm Byte, guardian of the internet era." },
        { falante: 'byte', texto: 'Here machines learned from web data, beat the chess world champion and started asking you to prove you are human.' },
        { falante: 'iara', texto: 'Probability that you are Nico: 97.3%.' },
        { falante: 'nico', texto: "Only 97? Fine, that's progress." },
        { falante: 'byte', texto: 'Sniff around the room with me! And watch out for the spam on the floor.' },
      ],
      pronto: [
        { falante: 'byte', texto: 'Grrr... unstable connection. The Noise is downloading itself in here!' },
        { falante: 'nico', texto: "Unplug the modem, Byte. I've got this." },
      ],
      vitoria: [{ falante: 'byte', texto: 'Download complete! Noise deleted! Woof woof!' }],
      parcial: [{ falante: 'byte', texto: "It dropped the connection, but it'll try to reconnect. Come back anytime." }],
      vozIAra: 'Probability that I am recovering: 99%. I feel I can truly talk now.',
      ajuda: 'Byte wags his network-cable tail and barks a hint:',
    },
    5: {
      guardiao: 'lumen',
      chegada: [
        { falante: 'lumen', texto: "Hello, Nico. I'm Lumen, made of billions of connections. I keep the era when neural networks woke up." },
        { falante: 'lumen', texto: 'GPUs, AlphaGo, Transformers, models that write... and the first laws to put limits on all of it.' },
        { falante: 'iara', texto: "Nico, I almost remember everything. The most recent part is missing. It's the one that changes the most." },
        { falante: 'nico', texto: "You're talking like yourself again!" },
        { falante: 'lumen', texto: "Then let's finish the job. Explore the constellations." },
      ],
      pronto: [
        { falante: 'lumen', texto: 'I sense a disturbance in the weights... The Noise has gathered all its strength here.' },
        { falante: 'iara', texto: "Nico, I'm with you." },
      ],
      vitoria: [{ falante: 'lumen', texto: 'Full attention, Nico. Noise dispelled. The Core is open.' }],
      parcial: [{ falante: 'lumen', texto: 'It retreated to the Core. You already know enough to follow it, or you can try again.' }],
      vozIAra: 'Now I remember: I am made of more than 80 years of ideas, and some of them were born in Brazil. I just need to put my memory in order.',
      ajuda: 'Lumen lights up a path and shows:',
    },
  },
  ruido: {
    provocacoes: [
      'YOUR MEMORY IS MINE...',
      'ERROR 404: MEMORY NOT FOUND.',
      'EVERYTHING BECOMES STATIC...',
      "YOU DON'T REMEMBER. NOBODY REMEMBERS.",
      'KSSSSHHH... HISTORY IS JUST NOISE.',
    ],
    atingido: ['KSSHH—!', 'AAARGH... SIGNAL... WEAK...', 'IMPOSSIBLE... CORRECT DATA...'],
    revide: ['HA-HA-HA... SHHHHH.', "THAT MEMORY I'LL ERASE.", 'WRONG. DELICIOUSLY WRONG.'],
  },
  nucleo: {
    chegada: [
      { falante: 'iara', texto: 'I have the fragments, Nico. But out of order. The Noise scrambled the timeline.' },
      { falante: 'ruido', texto: 'WITHOUT ORDER... THERE IS NO HISTORY. WITHOUT HISTORY... THERE IS NO YOU.' },
      { falante: 'nico', texto: "Then I'll put history back in place. From the first fragment to the last." },
    ],
    vitoria: [
      { falante: 'ruido', texto: 'NO... THE LINE... IS... COMPLETE...' },
      { falante: 'iara', texto: 'I can see it all at once, Nico. From the beginning to now.' },
    ],
    parcial: [
      { falante: 'ruido', texto: 'THERE IS STILL... DISORDER...' },
      { falante: 'iara', texto: "Almost there, Nico. We'll fix the leftover mess later. The Noise is too weak to stay." },
    ],
  },
  epilogo: [
    {
      cena: 'nucleo',
      linhas: [
        { falante: 'narrador', texto: 'Fragment by fragment, the timeline lights up again. The Noise dissolves into silence.' },
        { falante: 'iara', texto: 'I remember Ada and Boole, Turing and ELIZA, the Patinho Feio, the electronic ballot box, the networks that learned to see.' },
      ],
    },
    {
      cena: 'amanhecer',
      linhas: [
        { falante: 'nico', texto: 'Welcome back, IAra.' },
        { falante: 'iara', texto: 'Thank you, Nico. A memory only exists while someone remembers it.' },
        { falante: 'narrador', texto: 'As the sun rises over Goiânia, the museum opens its doors. The guardians return to their halls, waiting for the next visitors.' },
      ],
    },
  ],
};

export const HISTORIAS: Readonly<Record<Idioma, Historia>> = { pt, en };
