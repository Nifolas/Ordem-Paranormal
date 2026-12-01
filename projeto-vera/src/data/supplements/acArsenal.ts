import type { InventoryItem } from "@/types/ordem";

function arsenalItem(
  id: string,
  name: string,
  category: 0 | 1 | 2 | 3 | 4,
  spaces: number,
  description: string,
  extra: Partial<InventoryItem> = {}
): InventoryItem {
  return {
    id: `aca_${id}`,
    name,
    type: "arma",
    category,
    spaces,
    quantity: 1,
    equipped: false,
    description,
    source: "ac_arsenal",
    tags: ["Arsenal"],
    ...extra,
  };
}

/** Armas e equipamentos dos três PDFs de Arsenal; Fadiga e Canhão Arterial aparecem uma só vez. */
export const AC_ARSENAL_ITEMS: InventoryItem[] = [
  arsenalItem(
    "chuva_de_estrelas", "Chuva de Estrelas", 2, 1,
    "Pacote de shurikens amaldiçoados de Conhecimento que dura uma cena; com contagem de munição, contém 15 unidades. Os shurikens podem ser arremessados. Com AGI 3, você pode gastar uma ação padrão para lançar até 3; com AGI 5, até 5. Faça um teste geral para todos ou um para cada ataque. Em vez de teste de ataque, cada alvo testa Reflexos contra DT AGI + bônus de ataque que possua (incluindo efeitos que aumentem Pontaria) para desviar. Um alvo atingido fica Ofuscado; se falhar por 10 ou mais, sofre dano dobrado. Efeitos que aumentam margem de ameaça reduzem em 1 a margem necessária para a falha crítica.",
    { damageFormula: "1d4", damageType: "Conhecimento", weaponCategory: "Simples", weaponSubtype: "Disparo", weaponGrip: "Uma mão", weaponRange: "Médio", threatRange: 20, critMultiplier: 2, element: "Conhecimento", rarity: "Incomum", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "fadiga", "Fadiga", 2, 1,
    "Facão consumido por um Verme de Ithárok, com lâmina coberta de bolhas de sangue e tentáculo que se enrola no braço. Concede +2 em Sobrevivência e causa dano de Corte ou Perfuração, à escolha por ataque. Ao empunhá-la, conecta-se e amalgama-se ao usuário, que fica imune à manobra desarmar contra ela. Em acerto crítico, recupera PV iguais a um terço do dano causado. Se entrar em Morrendo enquanto conectado, faça Fortitude DT 25; em falha, o facão fica inutilizável por 1d6 rodadas e parte dele parasita o organismo (Parasitismo). É possível arrancá-lo como ação de movimento, sofrendo 3d8 PV e fazendo Fortitude DT 20 +1 por rodada conectado; em falha, perde 1 ponto de FOR até o fim da cena ou sofre uma lesão com Combate Brutal.",
    { damageFormula: "1d6+2", damageType: "Corte ou Perfuração", threatRange: 20, critMultiplier: 3, weaponCategory: "Simples", weaponSubtype: "Corpo a corpo", weaponGrip: "Uma mão", rarity: "Incomum", tags: ["Arsenal", "Amaldiçoada", "Biopunk"] }
  ),
  arsenalItem(
    "arashi", "Arashi", 2, 1,
    "Wakizashi amaldiçoada com Energia. Ao usá-la junto de uma katana com o poder Combater com Duas Armas, não sofre penalidades. Se tiver se movido pelo menos 4,5 m na rodada, causa +2d8 de dano de Energia em seus ataques com a Arashi. Um personagem que começa a cena empunhando-a recebe +5 em Iniciativa.",
    { damageFormula: "1d8", damageType: "Corte", threatRange: 19, critMultiplier: 2, weaponCategory: "Tática", weaponSubtype: "Corpo a corpo", weaponGrip: "Uma mão", element: "Energia", rarity: "Incomum", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "shikaze", "Shikaze", 3, 2,
    "Nodachi amaldiçoada com Morte. Além do dano padrão, causa +2d8 de dano de Morte. Ao atacar, atinge todos os seres em um cone de 3 m com um único teste de ataque, comparado individualmente à Defesa de cada alvo. Ao fim do ataque, pode se deslocar até 1,5 m em qualquer direção. Por seu tamanho, sofre –O para atingir alvos adjacentes.",
    { damageFormula: "2d8+2d8", damageType: "Corte e Morte", threatRange: 19, critMultiplier: 2, weaponCategory: "Tática", weaponSubtype: "Corpo a corpo", weaponGrip: "Duas mãos", weaponRange: "3 m", element: "Morte", rarity: "Restrito", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "atrator", "Atrator", 3, 1,
    "Canhão de mão compacto que pode ser acoplado ao antebraço. Ao disparar, atinge o alvo e todos em um raio de 3 m, causando Fogo; os atingidos ficam Lentos e são puxados ao centro por 2 rodadas. Os demais no raio podem fazer Fortitude DT AGI para reduzir o dano à metade. Pode disparar contra um ponto em alcance curto sem teste de ataque ou chance de erro, sem atingir diretamente um ser. Recarregar cada disparo exige uma ação de movimento.",
    { damageFormula: "5d8", damageType: "Fogo", threatRange: 19, critMultiplier: 2, weaponCategory: "Tática", weaponSubtype: "Fogo", weaponGrip: "Uma mão", weaponRange: "Curto", element: "Energia", rarity: "Restrito", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "canhao_arterial", "Canhão Arterial", 2, 1,
    "Revólver de calibre pesado com tendões conectados ao peito. Enquanto estiver sob efeito de doença, veneno, condição Mental ou Fadiga, pode gastar 3 PE para copiar a penalidade para a munição; se o próximo ataque acertar, o alvo testa Fortitude DT VIG e, em falha, sofre o mesmo efeito pelo mesmo tempo. Enquanto usa a arma, sofre –OO em Fortitude. Pode usar Balas Curtas; sem elas, usa a própria vitalidade e perde 1d6+2 PE por tiro. PE gastos assim só se recuperam com descanso; esses tiros deixam os inimigos Vulneráveis.",
    { damageFormula: "3d6", damageType: "Sangue", threatRange: 18, critMultiplier: 3, weaponCategory: "Tática", weaponSubtype: "Fogo", weaponGrip: "Uma mão", weaponRange: "Curto", element: "Sangue", rarity: "Incomum", tags: ["Arsenal", "Amaldiçoada", "Biopunk"] }
  ),
  arsenalItem(
    "absolucao", "Absolução", 3, 2,
    "Escopeta de cano duplo amaldiçoada com Morte, com espaço para duas balas. Só pode ser usada uma vez por rodada, custa 4 PE por ataque e funciona somente contra alvos vulneráveis a Morte. A cada dois ataques, recarregue com ação de movimento. Também pode gastar uma ação completa e 8 PE para disparar os dois projéteis, dobrar o dano e receber +1 na margem de ameaça; precisa recarregar na rodada seguinte. Um alvo atingido fica vulnerável a dano de Morte até o fim da rodada; acertos críticos aplicam a vulnerabilidade uma segunda vez e causam o triplo de dano. Em alcance médio ou maior, causa metade do dano. O dano é recuperado instantaneamente pelo alvo, mas se o levar a 0 PV ele deixa de existir e se desintegra.",
    { damageFormula: "2d8", damageType: "Morte", threatRange: 20, critMultiplier: 4, weaponCategory: "Tática", weaponSubtype: "Fogo", weaponGrip: "Duas mãos", weaponRange: "Curto", element: "Morte", rarity: "Restrito", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "cromatizador", "Cromatizador", 3, 2,
    "Lançador de granadas amaldiçoado que usa Tambor de Granadas por uma cena ou seis projéteis com contagem de munição. A explosão atinge alvo e seres em raio de 3 m; os demais fazem Reflexos DT AGI para reduzir o dano à metade. Pode disparar contra um ponto sem teste de ataque ou chance de erro, sem atingir diretamente um alvo. Causa um dado adicional de dano contra veículos. Com ação de movimento e 5 PE, preenche o tambor com tinta marrom paranormal até o fim da cena (ou granadas específicas por 1 PE cada); cada granada preenchida causa +1d6 de Sangue e deixa atingidos Vulneráveis por 1d4 rodadas.",
    { damageFormula: "5d6", damageType: "Impacto", threatRange: 20, critMultiplier: 2, weaponCategory: "Tática", weaponSubtype: "Fogo", weaponGrip: "Duas mãos", weaponRange: "Longo", rarity: "Restrito", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "tambor_de_granadas", "Tambor de Granadas", 1, 1,
    "Munição própria do Cromatizador: dura uma cena ou contém 6 granadas com a regra opcional de contagem de munição.",
    { type: "municao", rarity: "Comum", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "missil_psiconico", "Míssil Psicônico", 4, 4,
    "Lança-míssil teleguiado de aspecto Alheio. Após disparar, gaste uma ação padrão por rodada para controlá-lo; ele percorre 30 m por rodada. Manobras complexas podem exigir Tecnologia DT 25 +1 por rodada de controle. Em falha, sofre 1d8 de dano Mental por rodada guiando (Vontade contra a DT do teste reduz à metade) e o míssil erra o percurso; falhar por 5 ou mais também deixa o controlador Alquebrado até o fim do dia. Contra aeronaves, recebe +O em testes para atacar e guiar. O dano aumenta em +1d8 de Energia por rodada voando, não multiplicado em crítico. Ao atingir o ponto, explode em raio de 4,5 m; quem não estiver no centro pode fazer Reflexos DT AGI para reduzir o dano à metade. Enquanto guia, o personagem fica Vulnerável. Recarregar exige duas ações completas. Causa um dado adicional contra veículos e só pode ser usada por personagem treinado em Tática.",
    { damageFormula: "10d8", damageType: "Impacto + Energia", threatRange: 20, critMultiplier: 3, weaponCategory: "Pesada", weaponSubtype: "Fogo", weaponGrip: "Duas mãos", weaponRange: "Extremo", rarity: "Confidencial", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "c4_1nf3ct4d0", "C4 1nf3ct4d0", 3, 1,
    "Explosivo paranormal com temporizador de até 1 dia. Ao detonar, causa 13d6+4 de Impacto em raio de 4,5 m (Reflexos DT INT reduz à metade). Alvos sem qualquer resistência a Impacto sofrem dois dados adicionais. Quem sofrer dano testa Fortitude contra a mesma DT; em falha, rola 1d4 e contrai: 1 Febre Hemorrágica, 2 Putrefação Acelerada, 3 Mente Embaralhada, 4 Vírus do Infecticídio.",
    { type: "explosivo", damageFormula: "13d6+4", damageType: "Impacto", weaponRange: "4,5 m", rarity: "Restrito", tags: ["Arsenal", "Amaldiçoada"] }
  ),
  arsenalItem(
    "winchester_inflammatory_model", 'Winchester "Inflammatory Model"', 2, 2,
    "Rifle de caça modificado por cultistas. Usa PE e PV em vez de munição: 1 PE e 2 PV por tiro; o número de tiros por rodada é limitado pelo VIG. Cada acerto cria uma pústula vermelha; gaste 1 PE para explodi-la, causando 1d6 de Sangue por acerto anterior na cena (Fortitude DT FOR reduz à metade). Se a vítima atacar a pústula, ela explode automaticamente. Qualquer cura reduz o dano acumulado em 1d6.",
    { damageFormula: "2d8+VIG", damageType: "Balístico", threatRange: 19, critMultiplier: 2, weaponCategory: "Simples", weaponSubtype: "Fogo", weaponGrip: "Duas mãos", weaponRange: "Longo", element: "Sangue", rarity: "Incomum", tags: ["Arsenal", "Biopunk"] }
  ),
  arsenalItem(
    "lamina_muscular", "Lâmina Muscular", 2, 1,
    "Gadanho composto por lâmina, músculos e pequenos ossos, como extensão dos membros. Com ação padrão e 2 PE, amalgama ao braço e fica escondido sob a pele, concedendo +10 para ocultá-lo. Sacar custa ação de movimento e 1 PE. Com duas lâminas, após acertar pode gastar 3 PE e fazer manobra com +O para agarrar o alvo, causar 2d4 de Perfuração e arremessá-lo a um ponto à escolha num raio de 6 + FOR × 1,5 m. Também pode ser usado como picão para escalar usando deslocamento normal.",
    { damageFormula: "3d4+FOR", damageType: "Corte", threatRange: 18, critMultiplier: 3, weaponCategory: "Tática", weaponSubtype: "Corpo a corpo", weaponGrip: "Uma mão", element: "Sangue", rarity: "Incomum", tags: ["Arsenal", "Biopunk"] }
  ),
  arsenalItem(
    "impiedosa", "Impiedosa", 3, 2,
    "Motosserra de dentes ósseos e tentáculos que se entrelaçam nos braços. Com ação de movimento e 2 PE, conecta-se ao usuário e impede que seja desarmada. Em acerto crítico, deixa o alvo Sangrando, que sofre 1d10 em vez de 1d6, e reduz permanentemente em 10 uma resistência a dano à escolha (Fortitude DT FOR+10 reduz a perda para 5). Ao eliminar um inimigo, causa 3d6+FOR de dano Mental em quem testemunhar (Vontade DT FOR+5 reduz à metade e evita Abalado); depois, deslocamento +3 m e +O em ataques na próxima rodada. Ao fim de cada cena sem usá-la, faça Vontade DT 25 +2 por teste anterior na missão; em falha, ataca a si mesmo (ou o ser mais próximo se estiver Machucado). Aliado Abalado por seus assassinatos faz o usuário perder 1+VIG SAN até o próximo interlúdio.",
    { damageFormula: "4d6+6", damageType: "Corte", threatRange: 20, critMultiplier: 3, weaponCategory: "Tática", weaponSubtype: "Corpo a corpo", weaponGrip: "Duas mãos", element: "Sangue", rarity: "Restrito", tags: ["Arsenal", "Biopunk"] }
  ),
  arsenalItem(
    "praga", "Praga", 3, 1,
    "Submetralhadora com kit de carne e ossos; usa Balas Curtas e concede órgãos conforme FOR. Os órgãos podem ser distribuídos entre Cano, Carregador, Mira e Punho. Remanejá-los custa duas ações completas ou uma ação de interlúdio. Se errar ataque com 2 órgãos numa mesma parte, perde 2d6 SAN. Cano: 1 órgão +2 dano de Sangue; 2 órgãos +4 dano e, no crítico, vulnerável a Sangue por 2 rodadas. Carregador: 1 órgão, primeiro ataque da cena +2 margem de ameaça; 2 órgãos, primeiro ataque da cena +3 margem de ameaça e ignora resistências a dano. Mira: 1 órgão, alcance +3 m; 2 órgãos, alcance +6 m e, ao acertar ser de Conhecimento, +2 nos ataques contra ele até o fim da cena (acumulativo). Punho: em rajada, 1 órgão remove penalidades e permite gastar 2 PE para mudar dano para Sangue; 2 órgãos remove penalidades, causa Sangue e permite gastar 3 PE para atacar um alvo adicional; se vencer, aplica metade do dano da rajada.",
    { damageFormula: "2d8", damageType: "Balístico", threatRange: 20, critMultiplier: 2, weaponCategory: "Tática", weaponSubtype: "Fogo", weaponGrip: "Uma mão", weaponRange: "Curto", element: "Sangue", rarity: "Restrito", tags: ["Arsenal", "Biopunk"] }
  ),
  arsenalItem(
    "balas_curtas", "Balas Curtas", 0, 1,
    "Munição comum usada pela Praga e compatível com o Canhão Arterial.",
    { type: "municao", rarity: "Comum", tags: ["Arsenal", "Biopunk"] }
  ),
  arsenalItem(
    "carcaca", "Carcaça", 2, 2,
    "Balestra de tripas e gancho de ossos que não usa munição; recolha o gancho com ação de movimento após cada disparo. Ao acertar, pode gastar 3 PE e fazer manobra com +5 para puxar o alvo para adjacente. Pode puxar objetos; se ocuparem mais de 4 espaços, teste Atletismo DT 15 + espaços. Também serve como gancho de escalada com acerto automático. Se exceder a capacidade de carga suspenso, as tripas arrebentam e você cai. Para ir até o ponto acertado, teste Acrobacia DT 15 +2 para cada 3 m; em falha sofre 2d8 de Impacto por não cair no local ou forma esperados.",
    { damageFormula: "1d12+FOR", damageType: "Sangue", threatRange: 19, critMultiplier: 3, weaponCategory: "Tática", weaponSubtype: "Disparo", weaponGrip: "Duas mãos", weaponRange: "Médio", element: "Sangue", rarity: "Incomum", tags: ["Arsenal", "Biopunk"] }
  ),
  arsenalItem(
    "papillon_titubant", "Papillon Titubant", 2, 2,
    "Canivete borboleta de Morte; metade do dano é Corte e metade Morte. Ao arremessar, gaste 2 PE e 10% da Célula para fazê-lo retornar, atingindo alvos na ida e volta, ou paralisá-lo no tempo até o fim da cena. Desfazer o efeito é ação livre e retoma a trajetória. Com ação de movimento, pode dançar nos dedos e deixar Fascinado até o fim da próxima rodada um ser em alcance curto (Vontade DT PRE evita). Consome 10% da Célula por cena em uso.",
    { damageFormula: "1d6+3", damageType: "Corte e Morte", threatRange: 20, critMultiplier: 2, weaponCategory: "Tática", weaponSubtype: "Corpo a corpo", weaponGrip: "Leve", weaponRange: "Médio", element: "Morte", rarity: "Incomum", tags: ["Arsenal", "Steampunk / Arcane"] }
  ),
  arsenalItem(
    "manoplas_enraivecidas", "Manoplas Enraivecidas", 3, 2,
    "Item amaldiçoado especial de Sangue, deve ser vestido; equipar ou retirar exige ação completa. Ao acertar, empurra 1,5 m. Pode gastar 3 PE e 25% da Célula para empurrar 4,5 m × FOR; se o alvo atingir objeto rígido, sofre +1d8+10 Impacto. Se o alvo tiver atingido você ou aliado próximo na rodada anterior, o próximo ataque recebe +5 dano. Se o inimigo o deixar Morrendo na cena, recebe +2 margem de ameaça contra ele até o fim da cena. Causa dano dobrado a objetos e consome 25% da Célula por cena de uso.",
    { damageFormula: "2d8+10", damageType: "Impacto", threatRange: 19, critMultiplier: 3, weaponCategory: "Tática", weaponSubtype: "Corpo a corpo", weaponGrip: "Duas mãos", element: "Sangue", wearable: true, rarity: "Restrito", tags: ["Arsenal", "Steampunk / Arcane"] }
  ),
  arsenalItem(
    "perseguidor", "Perseguidor", 2, 1,
    "Estilingue de Conhecimento que lança dois projéteis: uma boleadeira que deixa o alvo Enredado e uma esfera metálica pontiaguda que causa o dano da tabela. O alvo pode se soltar da boleadeira com ação de movimento. Se ambos os projéteis acertarem, gaste 2 PE para energizar os olhos até o fim da cena; eles acompanham a vítima em alcance longo. Se ela for atingida novamente pelo Perseguidor, fica Abalada por 1 rodada. Além da munição, consome 20% de Célula por cena de uso.",
    { damageFormula: "1d6+4", damageType: "Impacto", threatRange: 20, critMultiplier: 2, weaponCategory: "Tática", weaponSubtype: "Disparo", weaponGrip: "Duas mãos", weaponRange: "Médio", element: "Conhecimento", rarity: "Incomum", tags: ["Arsenal", "Steampunk / Arcane"] }
  ),
  arsenalItem(
    "esferas_metalicas", "Esferas Metálicas", 0, 1,
    "Projéteis de metal para o Perseguidor.",
    { type: "municao", rarity: "Comum", tags: ["Arsenal", "Steampunk / Arcane"] }
  ),
  arsenalItem(
    "canhao_eletro_carregado", "Canhão Eletro Carregado", 3, 1,
    "Arma de Energia que dispara uma bolha elétrica contra o alvo e seres em alcance curto; os demais fazem Fortitude DT AGI para reduzir à metade. Pode atingir um ponto sem teste de ataque, mas sem acertar diretamente ninguém. O dano recebe +5 para cada ser na área. Todos num raio até alcance médio do ponto ficam Ofuscados por 2 rodadas; alvos em alcance médio além da explosão sofrem 2d10 Energia (Fortitude DT AGI reduz à metade). Após o disparo, o usuário fica Caído, Surdo e Atordoado por 2 rodadas. Reutilização após 1d4+1 rodadas; disparo exige duas ações completas e consome uma Célula inteira.",
    { damageFormula: "4d4+4", damageType: "Energia", threatRange: 18, critMultiplier: 2, weaponCategory: "Pesada", weaponSubtype: "Fogo", weaponGrip: "Duas mãos", weaponRange: "3 m", element: "Energia", rarity: "Restrito", tags: ["Arsenal", "Steampunk / Arcane"] }
  ),
  arsenalItem(
    "celula_de_energia", "Célula de Energia", 1, 1,
    "Fonte para os artefatos steampunk. Possui 15 PV e RD 5; a carga vai de 100% a 0% e só é gasta quando usada como munição. Descarregada, o artefato fica inutilizável; trocar a Célula exige ação de movimento. Adjacente a uma fonte de energia, recarrega 10% por rodada ou 100% em interlúdio; uma fonte carrega uma Célula por vez, mas várias fontes podem carregar a mesma. Se destruída, explode causando 2d8+8 Energia em raio de 3 m (Fortitude DT 30 reduz à metade). Se 3 ou mais Células soltas estiverem juntas, no início de cada rodada seres adjacentes e quem as carrega rolam 1d20; em 1–5 sofrem 2d4+4 Energia.",
    { type: "operacional", tags: ["Arsenal", "Steampunk / Arcane"] }
  ),
  arsenalItem(
    "couraca_biomecanica", "Couraça Biomecânica", 4, 3,
    "Armadura especial de Medo, cobre o corpo e precisa ser vestida. Concede +5 Defesa, RD 10 contra Impacto, Perfuração, Químico e Eletricidade; a margem de ameaça de ataques recebidos diminui em 1. No início de cada cena, gasta 3 PE (ou SAN se não houver PE) e rola 1d4 para ativar até a próxima mudança: Sangue, RD 15 Sangue, imunidade a Sangrando e +2 RD por cada 10 dano sofrido (cura reduz a RD na mesma proporção); Morte, RD 15 Morte, imunidade a Venenos e recupera PV igual a VIG no início de cada rodada; Conhecimento, RD 15 Conhecimento, imunidade a condições Mentais, Percepção às Cegas e ignora camuflagens; Energia, RD 15 Energia, imunidade a Em Chamas e braço mecânico com feixe de plasma uma vez por rodada por 10% da Célula, causa 5d6 Energia (crítico ×3) ou o dobro contra objetos. Para retirar, teste Vontade DT 25 +2 por dia de missão equipado; em sucesso perde metade dos PV atuais e sofre 5d6 Mental (sucesso por 5 ou mais reduz à metade). Em cada cena sem a armadura, faça Vontade contra essa DT; em falha procura vesti-la. Consome 20% da Célula por cena; descarregada, deixa Lento e Fatigado até recarregar ou trocar a Célula.",
    { type: "protecao", defenseBonus: 5, rdBonus: 10, element: "Medo", wearable: true, rarity: "Confidencial", tags: ["Arsenal", "Steampunk / Arcane"] }
  ),
];
