import type { ParanormalElement, Threat } from "@/types/ordem";

function normalizeAppearanceKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Descrições puramente visuais e atmosféricas da aparência física de todas as criaturas
 * e ameaças do Bestiário (sem números de ficha, dados, DT ou regras de combate).
 */
export const CREATURE_APPEARANCES: Record<string, string> = {
  // === LIVRO BÁSICO — SANGUE ===
  lb_aberracao_de_carne:
    "Amálgama inchada e deformada de corpos costurados com pele rubra, quatro braços, quatro pernas e uma enorme boca circular repleta de dentes no abdômen.",
  lb_aniquilacao:
    "Colosso dracônico de músculos expostos, ossos retorcidos e asas membranáceas rasgadas, com múltiplas bocas verticais pulsando sob uma couraça de carne viva.",
  lb_carente:
    "Inicialmente surge como uma criança de rosto vazio e coluna torta; ao atacar, revela uma criatura insetoide e gosmenta de mais de três metros com garras curvadas e ferrão.",
  lb_dama_de_sangue:
    "Figura feminina esguia e pálida envolta em raízes carmesins e pétalas ensanguentadas, com flores carnudas desabrochando das órbitas e do tronco.",
  lb_enpap_x:
    "Humanoide colossal de musculatura hipertrofiada envolto em correntes enferrujadas, pele escarlate tensionada e feições tomadas por fúria bestial.",
  lb_kerberos:
    "Cão monstruoso de três cabeças sem pele, com mandíbulas dilaceradas escorrendo sangue escuro, espinhos ósseos ao longo do dorso e patas musculosas.",
  lb_minotauro:
    "Besta taurina de porte titânico feita de carne esfolada e ossos expostos, portando chifres colossais manchados de rubro e um machado brutal.",
  lb_mulher_afogada:
    "Cadáver feminino inchado e encharcado de sangue escuro, com cabelos longos colados ao rosto pálido, boca escancarada e líquido carmesim vertendo sem parar.",
  lb_tita_de_sangue:
    "Gigante humanoide desproporcional de carne viva e ossos projetados como armadura natural, com mandíbula partida e olhos fundos que exalam puro ódio.",
  lb_zumbi_de_sangue:
    "Humanoide de pele vermelha e gosmenta como carne viva derretida, sem olhos, com dentes enormes e pontiagudos projetados para fora da boca.",
  lb_zumbi_de_sangue_bestial:
    "Predador quadrúpede de carne rubra retorcida, membros alongados terminados em garras rasgantes e uma mandíbula descomunal sempre entreaberta.",
  lb_o_diabo:
    "Entidade aristocrática de pele carmesim, chifres imponentes e sorriso impecável vestindo trajes elegantes, cercada por uma aura opressiva de sangue e fogo.",

  // === LIVRO BÁSICO — MORTE ===
  lb_aracnasita:
    "Aranha abissal de quitina negra recoberta por Lodo viscoso, com olhos pálidos sem brilho e abdômen inchado pulsando com teias cinzentas.",
  lb_carnical_preto_da_morte:
    "Silhueta esquelética alta e curvada coberta de Lodo negro espesso, com braços desproporcionalmente longos, dedos afiados e crânio descarnado envolto em névoa cinza.",
  lb_ceifador_espiral:
    "Espectro esguio envolto em mantos esfarrapados de cinzas e espirais negras, empunhando uma foice alongada enquanto o ar ao redor parece envelhecer e secar.",
  lb_enraizado:
    "Corpo humanoide retorcido e fundido a raízes secas e galhos enegrecidos, com Lodo escorrendo pela casca fendida e folhas mortas presas aos ombros.",
  lb_escutado:
    "Cadáver ressecado em pose contorcida com a cabeça inclinada em ângulo impossível, ouvidos rasgados e espirais cinzentas gravadas na pele enegrecida.",
  lb_esqueleto_de_lodo:
    "Cadáver consumido pela Morte em forma esquelética acinzentada, com Lodo preto escorrendo continuamente por todos os orifícios.",
  lb_marionete:
    "Corpo articulado e pálido suspenso por fios quase invisíveis de Lodo negro, movendo-se com gestos quebrados e expressão vazia congelada no rosto.",
  lb_mumia_xipofaga:
    "Dois cadáveres ressecados unidos pelo tronco em um único corpo enfaixado, com ataduras apodrecidas, múltiplos braços secos e órbitas vazias vertendo cinzas.",
  lb_nidere:
    "Predador lupino esquelético de cabeça invertida e patas alongadas, com pelagem cinza-escura emaranhada em Lodo e mandíbula sempre pronta para o bote silencioso.",
  lb_sempiternal:
    "Figura altiva de ossos escurecidos e vestes cerimoniais desbotadas pelo tempo, cercada por poeira suspensa que gira lentamente em espirais.",
  lb_succ:
    "Criatura agachada e cadavérica de ventre vazio e boca circular gigantesca, com pele acinzentada e veias negras pulsando sob a superfície ressecada.",
  lb_o_deus_da_morte:
    "Colosso humanoide de Lodo negro vivo e ossos retorcidos envolto em espirais cinzentas infinitas, com presença silenciosa que faz tudo ao redor murchar.",

  // === LIVRO BÁSICO & SAH — CONHECIMENTO ===
  existido:
    "Humanoide magro e trêmulo de pele pálida inteiramente coberta por sigilos dourados gravados na carne, com olhos vazios brilhando em luz amarela.",
  vulto:
    "Sombra humanoide fina e distorcida de contornos trêmulos, com olhos dourados penetrantes que surgem de repente nos cantos escuros do ambiente.",
  espreitador:
    "Figura esguia e alongada de membros desproporcionais, rosto liso sem feições e olhos dourados múltiplos observando imóvel das frestas e tetos.",
  estrangeiro:
    "Ser alto e esquálido de cabeça alongada, pele acinzentada translúcida e feições alienígenas suaves, emanando uma aura silenciosa de terror racional.",
  magistrada:
    "Mulher serena de vestes escuras impecáveis com o rosto oculto por uma máscara dourada simétrica, cercada por sigilos luminosos flutuando no ar.",

  // === LIVRO BÁSICO — ENERGIA ===
  anarquico:
    "Humanoide frenético de pele translúcida atravessada por arcos elétricos neon, cabelo arrepiado por estática e sorriso caótico distorcido pela luz.",
  sukkalgir:
    "Espectro feminino flutuante envolto em faíscas roxas e ciano, com cabelos em suspensão elétrica e expressão distorcida por gritos de pura estática.",
  telopsia:
    "Silhueta humanoide feita de interferência televisiva, linhas de ruído e clarões de plasma, com um monitor distorcido no lugar da cabeça.",
  anomalia:
    "Distorção espacial flutuante que altera formas e cores sem padrão fixo, cercada por fragmentos de objetos, faíscas violetas e reflexos impossíveis.",
  anfitriao:
    "Figura teatral de feições mudando entre estática e fogo roxo, trajando roupas extravagantes e cercada por chamas neon, hologramas e caos luminoso.",
  simulacro_exe:
    "Projeção humanoide instável composta por polígonos luminosos, falhas de renderização e código brilhante que pisca entre o real e o digital.",

  // === LIVRO BÁSICO & SAH — MEDO ===
  degolificada:
    "Figura humanoide fantasmagórica flutuando sobre o chão, envolta em neblina de rostos atormentados, com longos cabelos negros ocultando olhos ocos e boca costurada.",
  amigo_imaginario:
    "Silhueta alta e infantilizada de proporções erradas, pele pálida como porcelana rachada e sorriso largo demais que parece nunca sair das sombras.",

  // === REALIDADE (LIVRO BÁSICO / SAH / ARQUIVOS) ===
  cultista_iniciado:
    "Humano comum vestindo manto escuro ou roupas discretas marcadas por símbolos ocultistas escondidos, com olhar fanático e mãos manchadas de tinta ritualística.",
  bandido_capanga:
    "Criminoso de aparência intimidadora em jaqueta surrada, postura alerta e armamento improvisado ou de fogo sempre ao alcance da mão.",
  policial_seguranca:
    "Agente fardado com colete tático, cinto utilitário completo e postura treinada, mantendo a arma pronta enquanto avalia a cena.",
  tarrafa:
    "Homem corpulento de olhar transtornado e expressão cruel, carregando redes pesadas, ganchos metálicos e roupas marcadas por sujeira e sangue seco.",
  serial_killer:
    "Figura aparentemente comum de olhar frio e calculista, postura controlada e gestos meticulosos que escondem uma violência silenciosa.",

  // === GUIA CONFIDENCIAL VOL. 1 ===
  gc1_prematuro:
    "Criatura fetal desproporcional de pele translúcida avermelhada, membros finos contorcidos e choro agudo que ecoa enquanto se arrasta pelo chão.",

  // === MISTÉRIOS DO OUTRO LADO — NOVAS CRIATURAS ===
  mol_larva_incubada:
    "Organismo alongado e translúcido de segmentos pálidos e filamentos nervosos expostos, pulsando em luz amarelada enquanto busca um hospedeiro.",
  mol_zumbi_prisioneiro:
    "Zumbi de Sangue com o corpo perfurado por grilhões, correntes partidas e fragmentos de metal enferrujado fundidos à carne viva.",
  mol_guardiao_esculpido:
    "Estátua humanoide de carne petrificada e músculos talhados em relevo carmesim, imóvel como monumento até despertar com estalos ósseos.",
  mol_vigilante_sombrio:
    "Vulto denso envolto em mantos de sombra sólida e sigilos dourados giratórios, com múltiplos olhos estreitos acompanhando cada passo no escuro.",
  mol_remanescente:
    "Espectro esquelético fragmentado feito de cinzas compactas e Lodo seco, preservando traços borrados de quem foi antes de ser consumido pelo tempo.",
  mol_remanescente_energizado:
    "Silhueta fantasmagórica de cinzas atravessadas por descargas elétricas violetas, crepitando com energia instável a cada movimento brusco.",
  mol_inteligencia_alterada:
    "Núcleo cibernético flutuante cercado por cabos vivos, lentes ópticas brilhantes e telas holográficas exibindo dados corrompidos em tempo real.",

  // === MISTÉRIOS DO OUTRO LADO — VARIANTES DE CRIATURAS ===
  mol_var_aberracao_asquerosa:
    "Aberração de Carne ainda mais inchada e purulenta, com pústulas rubras estourando pela pele costurada e secreção viscosa cobrindo seus múltiplos membros.",
  mol_var_aberracao_assimiladora:
    "Massa deformada de corpos fundidos com tentáculos musculares se projetando da boca abdominal, exibindo rostos humanos meio absorvidos na carne.",
  mol_var_mulher_afogada_pelagica:
    "Mulher Afogada de pele azulada e escamosa recoberta por algas escuras e sangue ralo, cercada por névoa úmida com cheiro de mar profundo.",
  mol_var_zumbi_espinhento:
    "Zumbi de Sangue eriçado de espinhos ósseos afiados rompendo a pele vermelha pelos ombros, costas e antebraços.",
  mol_var_zumbi_transformado:
    "Zumbi de Sangue em estágio avançado de mutação, com musculatura alongada, ossos expostos e feições humanas quase totalmente apagadas.",
  mol_var_zumbi_corrompido:
    "Zumbi de Sangue de carne enegrecida e veias pulsantes, com mandíbula deformada e dentes irregulares saltando para fora da boca.",
  mol_var_zumbi_robusto:
    "Zumbi de Sangue de porte maciço e ombros largos, com placas grossas de carne endurecida e mãos enormes capazes de esmagar concreto.",
  mol_var_bestial_controlador:
    "Zumbi de Sangue Bestial de crista óssea proeminente e olhar predatório atento, cuja postura dominante parece coordenar outros monstros ao redor.",
  mol_var_bestial_traicoeiro:
    "Zumbi de Sangue Bestial mais esguio e silencioso, de pele rubra escurecida e garras finas feitas para emboscadas pelas sombras.",
  mol_var_minotauro_labirinto:
    "Minotauro colossais de chifres marcados por cicatrizes rituais e correntes arrastadas, cercado por uma névoa sanguínea que distorce corredores.",
  mol_var_enraizado_nauseante:
    "Enraizado recoberto por fungos pálidos, raízes podres e esporos cinzentos que se despregam da casca molhada de Lodo.",
  mol_var_enraizado_entrelacado:
    "Enraizado formado por múltiplos troncos e cipós secos entrelaçados em volta de ossadas humanas, com gavinhas longas arrastando no chão.",
  mol_var_esqueleto_gosmento:
    "Esqueleto de Lodo completamente revestido por uma camada espessa e escorregadia de Lodo negro que pinga pesadamente a cada passo.",
  mol_var_esqueleto_curandeiro:
    "Esqueleto de Lodo com espirais cinzentas brilhando suavemente entre as costelas, rodeado por fios de Lodo que se estendem em direção a outros mortos.",
  mol_var_esqueleto_ardente:
    "Esqueleto de Lodo com brasas pálidas e chamas frias acinzentadas queimando dentro do crânio e ao longo da coluna vertebral.",
  mol_var_esqueleto_dissolvido:
    "Esqueleto de Lodo parcialmente derretido em uma poça negra amorfa, erguendo ossos soltos e mãos esqueléticas de dentro da massa escura.",
  mol_var_marionete_acolhedora:
    "Marionete de postura falsamente gentil e sorriso esculpido no rosto pálido, com braços abertos sustentados por fios tensos de Lodo.",
  mol_var_nidere_errante:
    "Nidere magro e incansável de pelagem emaranhada por poeira e folhas secas, vagando sem ruído com a cabeça invertida farejando trilhas.",
  mol_var_sempiternal_infinito:
    "Sempiternal envolto em mantos impecáveis de cinza e espirais contínuas de poeira temporal que parecem congelar o ambiente ao redor.",
  mol_var_sempiternal_conjurado:
    "Sempiternal de silhueta semitranslúcida marcada por runas de Morte, com o corpo parcialmente formado por fumaça negra e ossos flutuantes.",
  mol_var_existido_amnesico:
    "Existido de olhar completamente apagado e sigilos dourados tremeluzentes que parecem se apagar e reescrever sobre a pele pálida.",
  mol_var_existido_fortalecedor:
    "Existido ereto de postura cerimonial cujos sigilos brilham em ouro intenso, projetando linhas luminosas sutis em direção aos aliados próximos.",
  mol_var_lembrado_aterrorizado:
    "Figura pálida e encolhida coberta por memórias escritas em ouro na pele, com expressão de pânico eterno e mãos crispadas sobre o rosto.",
  mol_var_lembrado_vagante:
    "Silhueta errante de trajes antigos e rosto borrado por sigilos dourados, caminhando sem rumo como um eco preso a um lugar esquecido.",
  mol_var_lembrado_feiticeiro:
    "Lembrado envolto em faixas de pergaminho e luz dourada flutuante, com dedos finos traçando símbolos arcanos no ar sem cessar.",
  mol_var_estrangeiro_impostor:
    "Estrangeiro de feições humanas quase perfeitas mas desconfortavelmente rígidas, cujos olhos e articulações denunciam sua natureza alienígena.",
  mol_var_estrangeiro_invasor:
    "Estrangeiro imponente de crânio alongado e aura psíquica amarelada, avançando com calma absoluta enquanto distorce a percepção ao redor.",
  mol_var_rastejador_aprisionador:
    "Criatura sombria de múltiplos membros finos que desliza rente ao chão, projetando gavinhas de escuridão pontilhadas de sigilos dourados.",
  mol_var_rastejador_abissal:
    "Rastejador Sombrio de corpo ainda mais denso e alongado, onde apenas fendas douradas brilhantes revelam seus olhos no meio da penumbra.",
  mol_var_vulto_possessor:
    "Vulto de contorno fluido que se alonga como fumaça negra com brilho dourado, infiltrando-se rente às sombras de suas vítimas.",
  mol_var_vulto_transmissor:
    "Vulto vibrante atravessado por linhas geométricas douradas que piscam rapidamente, ecoando sussurros inteligíveis no silêncio.",
  mol_var_anarquico_ciberpsicopata:
    "Anárquico tomado por implantes metálicos improvisados, cabos incandescentes sob a pele e descargas neon faiscando pelos olhos.",
  mol_var_ciborgue_exterminador:
    "Amálgama brutal de corpo humano e blindagem tecnológica pesada, com armamento integrado aos braços e visor brilhando em luz roxa.",
  mol_var_ciborgue_guardiao:
    "Ciborgue maciço equipado com placas reforçadas, escudos energéticos crepitantes e postura rígida de sentinela implacável.",
  mol_var_infecticidio_interconectado:
    "Enxame biomecânico de insetos metálicos e filamentos luminosos pulsando em sincronia como uma rede viva de pura estática.",
  mol_var_perturbado_delirante:
    "Silhueta humana envolta em chamas elétricas roxas e ciano, rindo de forma errática enquanto seu contorno vibra fora de foco.",
  mol_var_sukkalgir_ecoante:
    "Sukkalgir rodeada por múltiplas imagens residuais translúcidas em neon que repetem seus gestos com um segundo de atraso.",
  mol_var_telopsia_sadico:
    "Telopsia de estática vermelha e violeta exibindo sorrisos distorcidos na tela do rosto enquanto faíscas saltam de seus dedos.",
  mol_var_tempestuoso_reativo:
    "Vórtice humanoide de nuvens carregadas, vento elétrico e relâmpagos roxos que se intensificam ao menor movimento próximo.",
  mol_var_cultista_amaldicoado:
    "Cultista de roupas rasgadas e pele marcada por cicatrizes rituais brilhantes, carregando amuletos sombrios pendurados no pescoço.",
  mol_var_lider_culto_poderoso:
    "Figura carismática em vestes cerimoniais detalhadas, portando grimórios antigos e um olhar sereno carregado de fanatismo.",
  mol_var_soldado_franco_atirador:
    "Atirador camuflado de postura imóvel, equipado com fuzil de precisão, luneta tática e roupas discretas para operar à distância.",
  mol_var_comandante_esquadrao:
    "Mercenário veterano de equipamento tático completo, rádio no ombro e postura firme acostumada a liderar sob fogo cerrado.",
  mol_var_policial_tropa_choque:
    "Operador blindado com capacete com viseira, escudo balístico pesado e uniforme escuro de proteção total.",

  // === GRIMÓRIO DO CATACLISMA ===
  gdc_demonio_do_caos:
    "Entidade demoníaca de silhueta instável envolta em chamas multicoloridas, chifres de energia pura e asas formadas por relâmpagos caóticos.",

  // === ARQUIVOS SECRETOS #1 A #9 ===
  as1_anulado:
    "Humanoide esquelético de pele escarlate ressecada e rosto apagado sem boca ou olhos, movendo-se com rigidez perturbadora.",
  as1_assecla_transtornado:
    "Seguidor agitado de roupas sujas e expressão desequilibrada, empunhando armas improvisadas com entusiasmo violento.",
  as1_investido_transtornado:
    "Membro experiente dos Transtornados coberto por cicatrizes rituais e adereços macabros, exibindo calma perturbadora em meio ao caos.",
  as1_giovanni_opspor:
    "Homem elegante de olhar calculista e postura confiante, vestindo roupas refinadas que contrastam com sua aura ameaçadora.",
  as1_tarrafa:
    "Figura corpulenta e brutal de roupas surradas, carregando redes pesadas e anzóis metálicos com um sorriso desequilibrado.",
  as1_nando_salles:
    "Homem de aparência comum e olhar tenso, com postura defensiva e sinais claros de quem convive há tempo demais com o perigo.",
  as1_cleo_brisa:
    "Mulher de estilo marcante, olhar atento e postura ágil, sempre pronta para reagir antes que percebam sua presença.",
  as1_cristino:
    "Figura reservada de expressão séria e olhar penetrante, trajando vestimentas práticas e carregando o peso de segredos antigos.",
  as2_kemi:
    "Combatente ágil de vestes escuras ajustadas e máscara expressiva ocultando o rosto, movendo-se com precisão silenciosa.",
  as2_labirinto:
    "Figura enigmática de traje escuro e máscara geométrica marcada por traços labirínticos, mantendo postura calma e imprevisível.",
  as3_ale:
    "Integrante jovem de visual alternativo e rebelde, roupas customizadas com tachas e postura provocadora de palco.",
  as3_franco:
    "Membro da Psikolera de porte firme, vestes escuras gastas e olhar intenso pronto para o confronto direto.",
  as3_caito:
    "Figura fragilizada marcada por símbolos cerimoniais e expressão assustada, trazendo sinais claros de um ritual em curso.",
  as3_chispa:
    "Integrante dos Couraças de jaqueta reforçada, acessórios metálicos pesados e sorriso confiante de quem busca briga.",
  as3_torvo:
    "Homem taciturno de olhar sombrio e vestes pesadas marcadas por rituais, irradiando tensão silenciosa.",
  as3_coruja:
    "Vigia discreta de casaco escuro com capuz, olhar aguçado e postura silenciosa como uma ave noturna.",
  as3_corvo:
    "Figura esguia em trajes negros esvoaçantes, olhar penetrante e movimentos rápidos e calculados.",
  as4_assistente_producao:
    "Funcionário apressado com crachá, fone de ouvido e expressão vidrada, repetindo ordens sob luzes artificiais fortes.",
  as4_produtor:
    "Figura impecavelmente vestida de sorriso artificial e olhar obsessivo, segurando pranchetas e controles sob brilho neon.",
  as4_diretor:
    "Presença teatral dominante em traje chamativo, gesticulando com autoridade absoluta como se toda a cena fosse seu espetáculo.",
  as4_simulacro:
    "Entidade digital humanoide formada por falhas visuais, blocos de cor neon e contornos que se desfazem em pixels brilhantes.",
  as5_hospedeiro_parasitado:
    "Pessoa de pele pálida e veias escurecidas sob o pescoço, com olhar distante e tremores sutis denunciando algo vivo sob a pele.",
  as5_interflorado:
    "Criatura alienígena de corpo orgânico fibroso e estruturas semelhantes a flores bioluminescentes abrindo-se ao longo dos ombros.",
  as5_hospedeiro_aflorado:
    "Corpo humano tomado por brotos translúcidos e filamentos estranhos rompendo a pele, movendo-se de maneira antinatural.",
  as5_fummu:
    "Silhueta escura e difusa envolta em fumaça densa e esporos flutuantes, com pontos luminosos surgindo no lugar dos olhos.",
  as5_doppelganger_civil:
    "Cópia humana quase idêntica a uma pessoa comum, mas com piscadas atrasadas, sorriso ensaiado e pequenos desvios anatômicos.",
  as5_doppelganger_combatente:
    "Imitador de porte atlético e olhar vazio, vestindo roupas táticas enquanto reproduz movimentos de combate com rigidez estranha.",
  as5_doppelganger_ocultista:
    "Cópia humana de postura cerimonial e olhar fixo, cercada por uma distorção sutil que denuncia sua origem alheia.",
  as5_rastropoda:
    "Criatura rastejante de múltiplos apêndices articulados e carapaça úmida pálida, deixando marcas viscosas por onde passa.",
  as5_memofligico:
    "Entidade translúcida de forma instável que reflete rostos conhecidos em sua superfície, causando desconforto imediato a quem a encara.",
  as6_alice_cruzes:
    "Cientista de jaleco impecável, olhar analítico e postura fria, sempre mantendo controle absoluto sobre o ambiente.",
  as6_laila_verdante:
    "Pesquisadora de expressão serena e olhar penetrante, trajando roupas técnicas da Panacea com elegância discreta.",
  as6_dr_neruda:
    "Médico mais velho de óculos finos, jaleco impecável e expressão severa, carregando a frieza de anos de experimentos secretos.",
  as6_cientista_panacea:
    "Técnico de laboratório em jaleco branco e equipamento de proteção, atento a monitores, frascos e protocolos rígidos.",
  as6_seguranca_panacea:
    "Guarda corporativo de uniforme escuro padronizado, colete tático e postura disciplinada patrulhando instalações restritas.",
  as6_experimento_ssabaka:
    "Cão deformado por experimentos com Morte, de pele cinzenta esticada sobre ossos expostos e Lodo escuro escorrendo da mandíbula.",
  as7_raziel:
    "Vampiro imponente de pele pálida, feições aristocráticas afiadas e olhar carmesim predador sob trajes escuros elegantes.",
  as7_alvira:
    "Vampira de postura hipnótica, pele alva e sorriso sutil revelando presas finas, vestida em tons escuros e rubros.",
  as7_sabara:
    "Vampira ágil de olhar feroz e movimentos felinos, com roupas práticas manchadas de carmesim e aura predatória.",
  as7_velisar:
    "Vampiro alto de semblante frio e calculista, vestes longas e olhar profundo que parece avaliar cada gota de sangue.",
  as7_zefero:
    "Vampiro esguio e inquieto de feições angulosas, movendo-se como sombra veloz com olhos acesos na penumbra.",
  as7_stryzga:
    "Criatura vampiresca bestial de corpo arqueado, garras longas ensanguentadas, boca rasgada de presas e olhar faminto.",
  as7_apostata:
    "Ocultista renegado envolto em mantos gastos e sigilos dourados corrompidos, cercado por páginas soltas e sussurros arcanos.",
  as9_ryder_staten:
    "Caçador veterano dos Hell Hunters de jaqueta gasta, olhar determinado e arsenal preparado para enfrentar o sobrenatural.",
  as9_karen_brown:
    "Integrante dos Hell Hunters de postura firme, roupas práticas de campo e expressão focada de quem não recua sob pressão.",
  as9_roy_stevens:
    "Caçador robusto de aparência rústica, equipado com roupas pesadas de estrada e armas confiáveis sempre à mão.",
  as9_jason_bloom:
    "Membro ágil dos Hell Hunters de visual urbano, olhar atento aos detalhes e postura pronta para reagir em segundos.",
  as9_troy_walker:
    "Caçador alto de semblante sério, jaqueta escura e postura disciplinada de quem já sobreviveu a muitas noites difíceis.",
  as9_stella_green:
    "Integrante perceptiva dos Hell Hunters de olhar aguçado, roupas funcionais e postura serena mesmo diante do inexplicável.",
  as9_arnold_strolley:
    "Veterano grisalho de expressão dura e roupas práticas, transmitindo experiência e desconfiança imediata.",
  as9_chloe_grey:
    "Caçadora jovem e determinada de visual discreto, olhar atento e movimentos rápidos preparados para investigação em campo.",
};

const ELEMENT_VISUAL_FALLBACK: Record<ParanormalElement, string> = {
  Sangue:
    "Entidade grotesca moldada em carne viva, músculos expostos e veias pulsantes, irradiando ferocidade brutal.",
  Morte:
    "Figura cadavérica envolta em Lodo negro e cinzas frias, com silhueta ressecada pelo avanço implacável do tempo.",
  Conhecimento:
    "Presença silenciosa de contornos precisos e pele marcada por sigilos dourados que brilham suavemente na penumbra.",
  Energia:
    "Manifestação instável cercada por faíscas neon, estática e clarões violetas que distorcem a luz ao redor.",
  Medo:
    "Aparição inquietante envolta em névoa densa e sombras impossíveis, cuja simples silhueta provoca pavor imediato.",
  Realidade:
    "Ameaça humana de aparência mundana, postura alerta e equipamento prático pronto para o confronto.",
  Variável:
    "Criatura anômala de forma mutável e traços perturbadores que desafiam qualquer classificação natural.",
};

function looksLikeMechanicalText(text: string): boolean {
  return /(\d+d\d+|\+\d+|VD\s*\d+|DT\s*\d+|PV\s*\d+|Defesa\s*\d+|Criatura de |Ameaça de )/i.test(
    text
  );
}

/**
 * Retorna sempre uma descrição puramente visual da aparência da criatura
 * (nunca texto mecânico de ataque, dano, DT ou resumo genérico de VD/tamanho).
 */
export function getCreatureAppearance(
  threat: Pick<Threat, "id" | "name" | "element" | "description">
): string {
  const byId = CREATURE_APPEARANCES[threat.id];
  if (byId) return byId;

  const normId = normalizeAppearanceKey(threat.id);
  if (CREATURE_APPEARANCES[normId]) return CREATURE_APPEARANCES[normId];

  const strippedId = normId.replace(
    /^(lb|mol_var|mol|gdc|gc1|as\d+|sah)_/,
    ""
  );
  if (CREATURE_APPEARANCES[strippedId]) return CREATURE_APPEARANCES[strippedId];
  if (CREATURE_APPEARANCES[`lb_${strippedId}`]) {
    return CREATURE_APPEARANCES[`lb_${strippedId}`];
  }

  const normName = normalizeAppearanceKey(
    threat.name.replace(/\([^)]*\)/g, "").split(/[—–]/)[0]
  );
  if (CREATURE_APPEARANCES[normName]) return CREATURE_APPEARANCES[normName];
  if (CREATURE_APPEARANCES[`lb_${normName}`]) {
    return CREATURE_APPEARANCES[`lb_${normName}`];
  }

  // Para criações Homebrew com descrição visual escrita pelo usuário
  if (threat.description && threat.description.trim().length > 15 && !looksLikeMechanicalText(threat.description)) {
    return threat.description.trim();
  }

  return ELEMENT_VISUAL_FALLBACK[threat.element] ?? ELEMENT_VISUAL_FALLBACK.Variável;
}
