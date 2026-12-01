import type { InventoryItem } from "@/types/ordem";

function artifact(
  id: string,
  name: string,
  element: InventoryItem["element"],
  description: string,
  extra: Partial<InventoryItem> = {}
): InventoryItem {
  return {
    id: `acart_${id}`,
    name,
    type: "amaldicoado",
    category: 2,
    spaces: 1,
    quantity: 1,
    equipped: false,
    description,
    source: "ac_artefatos",
    element,
    tags: ["Artefato Paranormal"],
    ...extra,
  };
}

export const AC_ARTEFATOS_ITEMS: InventoryItem[] = [
  artifact(
    "cubo_destino_oculto", "Cubo do Destino Oculto", "Medo",
    "Artefato amaldiçoado especial de Medo, categoria III, 2 espaços. Com ação padrão, 3 PE e o botão em forma de olho, flutua e gira; role 1d6 para o lado (1 Sangue, 2 Morte, 3 Conhecimento, 4 Energia, 5 Medo, 6 Bibliotecários) e 1d20 para sorte/azar (ímpares: azar; pares: sorte). Bibliotecários: azar apaga por 1 minuto as memórias do último dia e impede usar 1d6 habilidades aleatórias por 10 rodadas; se o d20 for 1, o Mestre ganha uma falha crítica automática para usar num teste do agente até o fim da missão. Sorte concede sucesso automático em qualquer teste exceto ataques, utilizável até o fim da missão; com 20, dois sucessos. Azar em elemento invoca, em alcance médio, criaturas desse elemento cujo VD total seja próximo à soma dos NEX de todos os agentes na cena. Sorte permite escolher e conjurar uma vez, até o fim da próxima cena, qualquer ritual básico do elemento sem PE ou componentes; Medo também inclui rituais exclusivos de trilhas e ignora Custo do Paranormal. Cada ativação aumenta o custo em 3 PE até o fim da cena. Três azares seguidos sobrecarregam o cubo, que fica inutilizável até o fim do próximo interlúdio.",
    { category: 3, spaces: 2, interactiveAction: "roll_fate_cube" }
  ),
  artifact(
    "amuleto_sangue", "Amuleto de Controle Elemental — Sangue", "Sangue",
    "Categoria II, 1 espaço. Fornece RD 10 contra Sangue. Ao gastar 3 PE, uma criatura ou personagem com afinidade em Sangue deve gastar todas as ações para ferir um alvo escolhido pelo portador em alcance médio por 1d4+1 rodadas; seres também conectados a Sangue não são afetados. Personagens podem evitar com Vontade DT PRE+5. O portador recebe vulnerabilidade a dano do elemento opressor do item. Exige afinidade com o elemento escolhido.",
    { element: "Sangue" }
  ),
  artifact(
    "amuleto_morte", "Amuleto de Controle Elemental — Morte", "Morte",
    "Categoria II, 1 espaço. Fornece RD 10 contra Morte. Ao gastar 3 PE, recebe 1d8 PV temporários e +2 Defesa para cada criatura ou personagem com afinidade em Morte em alcance médio por 1d4+1 rodadas; cópias do mesmo ser ou enxames contam como uma criatura. O portador recebe vulnerabilidade a dano do elemento opressor do item. Exige afinidade com o elemento escolhido.",
    { element: "Morte" }
  ),
  artifact(
    "amuleto_conhecimento", "Amuleto de Controle Elemental — Conhecimento", "Conhecimento",
    "Categoria II, 1 espaço. Fornece RD 10 contra Conhecimento. Ao gastar 3 PE, criaturas ou personagens com afinidade em Conhecimento não podem tomar ações hostis contra o portador, que recebe +O em Diplomacia, Enganação e Intimidação contra eles por 1d4+1 rodadas. O portador recebe vulnerabilidade a dano do elemento opressor do item. Exige afinidade com o elemento escolhido.",
    { element: "Conhecimento" }
  ),
  artifact(
    "amuleto_energia", "Amuleto de Controle Elemental — Energia", "Energia",
    "Categoria II, 1 espaço. Fornece RD 10 contra Energia. Ao gastar 3 PE, escolha uma ação ou habilidade de uma criatura ou personagem com afinidade em Energia. Pelas próximas 1d4+1 rodadas, quando ela tentar usar essa ação contra você, role 1d20: resultado par redireciona o efeito para um alvo aleatório e ímpar faz a habilidade falhar. Personagens podem evitar com Vontade DT PRE+5. O portador recebe vulnerabilidade a dano do elemento opressor do item. Exige afinidade com o elemento escolhido.",
    { element: "Energia" }
  ),
  artifact(
    "amuleto_medo", "Amuleto de Controle Elemental — Medo", "Medo",
    "Categoria II, 1 espaço. Em vez de RD paranormal, concede +10 em Vontade. Ao gastar 3 PE, fica imune a condições Mentais ou de Medo contra ataques de criaturas de Medo por 1d4 rodadas. O portador recebe vulnerabilidade a dano do elemento opressor do item; contra Medo, também sofre dois dados adicionais de dano Mental de Presenças Perturbadoras. Exige afinidade com o elemento escolhido; para Medo, exige NEX 50%. Ao portar o amuleto de Medo, não recebe benefícios de nenhuma afinidade que possua.",
    { element: "Medo" }
  ),
  artifact(
    "musica_sangue", "Música de Invocação Sombria — Sangue", "Sangue",
    "Item amaldiçoado especial indestrutível, categoria III, 1 espaço. Quando tocada, afeta alcance médio a cada rodada e impõe –O em testes de Intelecto. “Down with the Sickness” por Disturbed (sugestão de música) causa 3d6 de dano Mental e faz personagens atacarem o ser mais próximo usando sua ação de maior potencial de dano, exceto rituais; Vontade DT 25 reduz dano à metade e evita o efeito. Se for pausada após mais de 4 rodadas sem resistir, no início da próxima cena teste Vontade DT 25; falha causa 2d6 Mental e tenta atacar um ser próximo. Quem tiver o pior resultado se transforma em um Enpap-X até a criatura ser derrotada. Efeitos musicais cessam quando a criatura invocada é derrotada.",
    { category: 3, spaces: 1, element: "Sangue", tags: ["Artefato Paranormal", "Indestrutível", "Enpap-X"] }
  ),
  artifact(
    "musica_morte", "Música de Invocação Sombria — Morte", "Morte",
    "Item amaldiçoado especial indestrutível, categoria III, 1 espaço; enquanto tocada, afeta alcance médio a cada rodada e impõe –O em testes de Intelecto. “Kashmir” por Led Zeppelin (sugestão) causa 3d6 Mental e deixa Fascinado até parar (Vontade DT 25 reduz dano à metade e evita a condição). Depois que parar, o personagem afetado testa Vontade DT 28 no início das cenas seguintes até o fim da missão; em falha perde 2d6 SAN, sente falta da música e procura escutá-la novamente. Se ficar Perturbado pela música, transforma-se em um Escutado até a criatura ser derrotada.",
    { category: 3, spaces: 1, element: "Morte", tags: ["Artefato Paranormal", "Indestrutível", "Escutado"] }
  ),
  artifact(
    "musica_conhecimento", "Música de Invocação Sombria — Conhecimento", "Conhecimento",
    "Item amaldiçoado especial indestrutível, categoria III, 1 espaço; enquanto tocada, afeta alcance médio a cada rodada e impõe –O em testes de Intelecto. “Danse Macabre” por Camille Saint-Saëns (sugestão) causa 4d6 Mental e deixa Esmorecido até parar (Vontade DT 30 reduz dano à metade e evita a condição). Quem ouvir por mais de 3 rodadas passa a ser perseguido por um Espreitador, que pode usar Espreitar a qualquer momento em alcance médio, em vez de uma vez por cena durante o sono e em alcance de toque. A vítima testa Percepção DT 32 quando vigiada para descobrir a posição da criatura. Os efeitos terminam quando a criatura invocada é derrotada.",
    { category: 3, spaces: 1, element: "Conhecimento", tags: ["Artefato Paranormal", "Indestrutível", "Espreitador"] }
  ),
  artifact(
    "musica_energia", "Música de Invocação Sombria — Energia", "Energia",
    "Item amaldiçoado especial indestrutível, categoria III, 1 espaço; enquanto tocada, afeta alcance médio a cada rodada e impõe –O em testes de Intelecto. “Brazilian Dança Phonk” por 6ynthmane e RXDXVIL (sugestão) causa 4d6 Mental e deixa Confuso até parar; Vontade DT 30 reduz o dano à metade e concede imunidade à condição até o fim da cena. Para desligar o aparelho, Tecnologia DT 32; em falha, ele explode em Energia e invoca um Anomiático. Enquanto desligado, todos em alcance curto que ouviram a canção (exceto seres com afinidade em Energia) testam Vontade DT 28 a cada rodada; em falha, procuram religar o aparelho e escutar a música. Os efeitos terminam quando a criatura invocada é derrotada.",
    { category: 3, spaces: 1, element: "Energia", tags: ["Artefato Paranormal", "Indestrutível", "Anomiático"] }
  ),
];
