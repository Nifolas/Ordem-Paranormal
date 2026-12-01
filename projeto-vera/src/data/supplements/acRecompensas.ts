import type { InventoryItem } from "@/types/ordem";

function reward(
  id: string,
  name: string,
  creatureOrigin: string,
  element: InventoryItem["element"],
  category: 1 | 2 | 3 | 4,
  spaces: number,
  wearable: boolean,
  description: string
): InventoryItem {
  return {
    id: `acrec_${id}`,
    name,
    type: "amaldicoado",
    category,
    spaces,
    quantity: 1,
    equipped: false,
    description,
    source: "ac_recompensas",
    creatureOrigin,
    element,
    wearable,
    unique: true,
    tags: ["Recompensa Paranormal", "Único"],
  };
}

/** Todas as 13 recompensas presentes nas páginas 2 a 5 do PDF (13 encontradas, 13 cadastradas). */
export const AC_RECOMPENSAS_ITEMS: InventoryItem[] = [
  reward(
    "correntes_enfurecidas", "Correntes Enfurecidas", "Enpap-X", "Sangue", 2, 1, false,
    "Arma corpo a corpo tática de uma mão, dano 1d8 Impacto +1d6 Sangue, crítico 18/x2. Ao acertar, o dano de Sangue aumenta em 1d6, acumulativo, até o fim da cena; perde todos os bônus se errar um ataque."
  ),
  reward(
    "machado_corrompido", "Machado Corrompido", "Minotauro", "Sangue", 3, 2, false,
    "Arma corpo a corpo tática de duas mãos, dano 1d8 + bônus de Atletismo em Sangue, crítico 19/x3. Ao realizar investida, pode gastar 5 PE para sofrer –10 Defesa e causar +1d8 Sangue no ataque final para cada 6 m percorridos durante a ação."
  ),
  reward(
    "dentes_ensanguentados", "Dentes Ensanguentados", "Zumbi Bestial", "Sangue", 2, 1, true,
    "Arcada dentária em cordão de tendões; deve ser vestida. Ao atacar furtivamente, pode gastar 3 PE para receber +1 na margem de ameaça e converter todo o dano causado em Sangue. Cada uso exige Ocultismo DT 15 +2 por uso anterior na missão; em falha, o colar se desfaz imediatamente em sangue."
  ),
  reward(
    "pelagem_invertida", "Pelagem Invertida", "Nidere", "Morte", 4, 2, true,
    "Capa de couro e pelo grosso, precisa ser vestida. Imunidade a dano de frio, precipitações e ventos. Ao acertar alvo Desprevenido, pode gastar 3 PE para fazê-lo testar Vontade DT PRE –1 por teste anterior na mesma cena; em falha fica Apavorado por 1d3 + PRE rodadas e você conhece sua localização exata enquanto durar o efeito."
  ),
  reward(
    "raiz_consumidora", "Raiz Consumidora", "Enraizado", "Morte", 2, 1, false,
    "Muda pequena de plantas secas com raízes retorcidas. A cada 5 pontos de dano Mental sofridos pelo portador, absorve parte do potencial perdido e gera 1 PE. Armazena até 5 × VIG PE. Com ação de movimento, pode espremê-la e testar Vontade DT 15 + metade dos PE armazenados. Em sucesso, recebe todos os PE guardados; em falha, recebe-os como PE temporários até o fim da cena e fica Fraco por 1d6 rodadas."
  ),
  reward(
    "mascara_hipnotica", "Máscara Hipnótica", "Carniçal da Morte", "Morte", 2, 1, true,
    "Máscara de crânio quebrado com símbolo espiral, precisa ser vestida. Pode gastar 3 PE para hipnotizar um alvo em alcance curto, que testa Vontade DT PRE. Em falha, você recebe +10 em testes de Persuasão e muda a atitude dele contra você até o fim da cena. Em sucesso, fica Apavorado por 1 rodada e imune à máscara pelo resto da cena."
  ),
  reward(
    "aureola_do_julgamento", "Auréola do Julgamento", "Anjo", "Conhecimento", 4, 1, true,
    "Coroa dourada flutuante com olhos vivos. Deve ser vestida. Concede +5 em Intuição e em Vontade apenas em testes opostos contra Diplomacia ou Intimidação, além de RD 10 Conhecimento; impõe –5 em Enganação. Ao perceber uma mentira com sucesso, pode gastar 3 PE para causar 2d8 + PRE Conhecimento e deixar o mentiroso Pasmo por 1 rodada. Cada uso adicional contra o mesmo alvo na cena aumenta o dano em +1 dado."
  ),
  reward(
    "cabeca_perturbadora", "Cabeça Perturbadora", "Ocioso", "Conhecimento", 3, 1, false,
    "Cabeça decapitada ligada à coluna que se entrelaça no portador e observa os arredores. Concede +5 Intimidação e +5 Defesa. Com 3 PE, a cabeça escolhe aleatoriamente um ser em alcance médio e o observa, deixando-o Esmorecido e impedido de atacar você até o fim da cena; Vontade DT PRE reduz a duração para 1d4 + PRE rodadas. Se o alvo sair do alcance médio ou fechar os olhos (considerado Cego), as penalidades não se aplicam. O descanso do portador durante interlúdios fica sempre uma categoria abaixo do normal pela sensação de estar sendo observado; estar além de alcance médio evita a penalidade."
  ),
  reward(
    "braceletes_titilantes", "Braceletes Titilantes", "Bicho-Papão", "Conhecimento", 3, 1, true,
    "Anéis e pulseiras douradas conectadas por correntes; devem ser vestidos. Ataques desarmados causam +3d6 Conhecimento, ou +4d6 contra alvo Desprevenido. Em acerto furtivo, pode gastar 4 PE para deixar o alvo Paralisado por 1 rodada e Abalado até o fim da cena; Vontade DT PRE+10 reduz a duração para 3 rodadas."
  ),
  reward(
    "realidade_contida", "Realidade Contida", "Anomalia", "Energia", 4, 1, false,
    "Hipercubo de quatro dimensões feito de energia pura. Gaste 5 + INT PE para criar até o fim da cena uma dimensão paralela na forma de cubo invisível de 4,5 m³ ao seu redor. Efeitos externos não agem dentro e efeitos internos não ocorrem fora. Seres que saibam a localização do cubo podem gastar ação de movimento e 3 PE para entrar ou sair. Dentro do cubo, todos perdem 1 SAN por rodada."
  ),
  reward(
    "polaroide_opaca", "Polaroide Opaca", "Viajante", "Energia", 2, 0.5, false,
    "Fotografia borrada de uma pessoa de quem ninguém se lembra exatamente. Gaste 3 PE para projetar você ou outra pessoa na foto até o fim da cena. Quem olhar testa Vontade DT PRE+5; em falha esquece a pessoa projetada e tudo que ela fez por 1d4 cenas. Em sucesso lembra vagamente dela, mas acredita que outra pessoa realizou suas ações."
  ),
  reward(
    "televisao_possuida", "Televisão Possuída", "Telopsia", "Energia", 4, 3, false,
    "Televisão antiga de ruído estático. Ao empunhá-la, gaste 5 PE para fazer todas as ameaças e personagens com afinidade a Energia em alcance curto testarem Vontade DT PRE+10. O alvo mais próximo que falhar é aprisionado no aparelho e hiberna indefinidamente. Seres que olham para a televisão enquanto alguém está preso ficam Fascinados e sofrem 1d6 Mental por rodada. Libertar o alvo exige ação completa e 3 PE."
  ),
  reward(
    "maos_luminescentes", "Mãos Luminescentes", "Anomiático", "Energia", 3, 0.5, true,
    "Par de mãos de chamas roxas que não queimam nem se apagam; devem ser vestidas e iluminam 3 m ao redor. Ataques desarmados causam +2d8 Energia. Ao agarrar um ser, gaste 2 PE para deixá-lo Em Chamas, causando 1d12 Energia por rodada."
  ),
];
