/* Mapa estático das artes presentes em public/. Os URLs são relativos à raiz do site. */
export const BOOK_COVERS = {
  livro_basico: "/books/livro-basico.jpg",
  sobrevivendo_ao_horror: "/books/sobrevivendo-ao-horror.jpg",
  arquivos_secretos: "/books/arquivos-secretos.webp",
  suplementos: "/books/suplementos.jpg",
} as const;

export type BookCoverKey = keyof typeof BOOK_COVERS;

export type ElementalThemeExtraKey =
  | "conhecimento"
  | "morte"
  | "sangue"
  | "energia"
  | "medo";

/**
 * Símbolos icônicos secundários por entidade/Relíquia para o fundo dos Temas Elementais.
 * Quando `hasLocalPng` é true, renderiza via CSS mask-image; quando false, usa fallback SVG
 * fiel em `ThemeIconicSymbol.tsx` sem disparar erro 404 no console.
 */
export const ELEMENTAL_EXTRA_SYMBOLS: Record<
  ElementalThemeExtraKey,
  { label: string; pngPath: string; targetDropPath: string; hasLocalPng: boolean }
> = {
  conhecimento: {
    label: "Máscara do Desespero",
    pngPath: "/symbols/temas/mascara-desespero.png",
    targetDropPath: "public/symbols/temas/mascara-desespero.png",
    hasLocalPng: false,
  },
  morte: {
    label: "Santo Berço",
    pngPath: "/symbols/geral/santo-berco.webp",
    targetDropPath: "public/symbols/geral/santo-berco.webp",
    hasLocalPng: true,
  },
  sangue: {
    label: "Símbolo do Pacto",
    pngPath: "/symbols/temas/pacto.png",
    targetDropPath: "public/symbols/temas/pacto.png",
    hasLocalPng: false,
  },
  energia: {
    label: "Símbolo do Anfitrião",
    pngPath: "/symbols/temas/anfitriao.png",
    targetDropPath: "public/symbols/temas/anfitriao.png",
    hasLocalPng: false,
  },
  medo: {
    label: "Símbolo de Transcender",
    pngPath: "/symbols/geral/transcendencia.png",
    targetDropPath: "public/symbols/temas/transcender.png",
    hasLocalPng: true,
  },
};

export const CREATURE_IMAGE_MAP: Record<string, string> = {
  "arte-bicho-papao-livro-de-regras": "/creatures/conhecimento/arte-bicho-papao-livro-de-regras.png",
  "bicho-papao-livro-de-regras": "/creatures/conhecimento/arte-bicho-papao-livro-de-regras.png",
  "arte-bicho-papao": "/creatures/conhecimento/arte-bicho-papao-livro-de-regras.png",
  "bicho-papao": "/creatures/conhecimento/arte-bicho-papao-livro-de-regras.png",
  "arte-de-anjo-em-livro-de-regras": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "anjo-em-livro-de-regras": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "de-anjo-em-livro-de-regras": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "arte-de-anjo": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "anjo": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "de-anjo": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "arte-de-anjo-em": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "anjo-em": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "de-anjo-em": "/creatures/conhecimento/arte-de-anjo-em-livro-de-regras.png",
  "arte-de-ocioso-em-livro-de-regras": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "ocioso-em-livro-de-regras": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "de-ocioso-em-livro-de-regras": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "arte-de-ocioso": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "ocioso": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "de-ocioso": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "arte-de-ocioso-em": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "ocioso-em": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "de-ocioso-em": "/creatures/conhecimento/arte-de-ocioso-em-livro-de-regras.png",
  "arte-de-rastejador-sombrio-em-livro-de-regras": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "rastejador-sombrio-em-livro-de-regras": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "de-rastejador-sombrio-em-livro-de-regras": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "arte-de-rastejador-sombrio": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "rastejador-sombrio": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "de-rastejador-sombrio": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "arte-de-rastejador-sombrio-em": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "rastejador-sombrio-em": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "de-rastejador-sombrio-em": "/creatures/conhecimento/arte-de-rastejador-sombrio-em-livro-de-regras.png",
  "arte-de-silhueta-em-livro-de-regras": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "silhueta-em-livro-de-regras": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "de-silhueta-em-livro-de-regras": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "arte-de-silhueta": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "silhueta": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "de-silhueta": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "arte-de-silhueta-em": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "silhueta-em": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "de-silhueta-em": "/creatures/conhecimento/arte-de-silhueta-em-livro-de-regras.png",
  "arte-do-estrangeiro-em-livro-de-regras": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "estrangeiro-em-livro-de-regras": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "do-estrangeiro-em-livro-de-regras": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "arte-do-estrangeiro": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "estrangeiro": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "do-estrangeiro": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "arte-do-estrangeiro-em": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "estrangeiro-em": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "do-estrangeiro-em": "/creatures/conhecimento/arte-do-estrangeiro-em-livro-de-regras.png",
  "arte-do-existido-no-livro-de-regras": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "existido-no-livro-de-regras": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "do-existido-no-livro-de-regras": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "arte-do-existido": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "existido": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "do-existido": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "arte-do-existido-no": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "existido-no": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "do-existido-no": "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png",
  "arte-do-lembrado-no-livro-de-regras": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "lembrado-no-livro-de-regras": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "do-lembrado-no-livro-de-regras": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "arte-do-lembrado": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "lembrado": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "do-lembrado": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "arte-do-lembrado-no": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "lembrado-no": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "do-lembrado-no": "/creatures/conhecimento/arte-do-lembrado-no-livro-de-regras.png",
  "arte-do-parasita-de-culpa-no-livro-de-regras": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "parasita-de-culpa-no-livro-de-regras": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "do-parasita-de-culpa-no-livro-de-regras": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "arte-do-parasita-de-culpa": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "parasita-de-culpa": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "do-parasita-de-culpa": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "arte-do-parasita-de-culpa-no": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "parasita-de-culpa-no": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "do-parasita-de-culpa-no": "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png",
  "arte-do-vulto-no-livro-de-regras": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "vulto-no-livro-de-regras": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "do-vulto-no-livro-de-regras": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "arte-do-vulto": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "vulto": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "do-vulto": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "arte-do-vulto-no": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "vulto-no": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "do-vulto-no": "/creatures/conhecimento/arte-do-vulto-no-livro-de-regras.png",
  "miniatura-de-espreitador": "/creatures/conhecimento/miniatura-de-espreitador.png",
  "espreitador": "/creatures/conhecimento/miniatura-de-espreitador.png",
  "de-espreitador": "/creatures/conhecimento/miniatura-de-espreitador.png",
  "miniatura-existido-flutuante-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "existido-flutuante-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "miniatura-existido-flutuante-brilhando": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "existido-flutuante-brilhando": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "miniatura-existido-flutuante-brilhando-em": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "existido-flutuante-brilhando-em": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "miniatura-existido-flutuante": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "existido-flutuante": "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png",
  "miniatura-existido-flutuante-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-flutuante-em-desconjura3fo.png",
  "existido-flutuante-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-flutuante-em-desconjura3fo.png",
  "miniatura-existido-flutuante-em": "/creatures/conhecimento/miniatura-existido-flutuante-em-desconjura3fo.png",
  "existido-flutuante-em": "/creatures/conhecimento/miniatura-existido-flutuante-em-desconjura3fo.png",
  "miniatura-existido-masculino-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "existido-masculino-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido-masculino-morto": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "existido-masculino-morto": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido-masculino-morto-em": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "existido-masculino-morto-em": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido-masculino": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "existido-masculino": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido": "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "existido-musculoso-masculino-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-brilhando": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "existido-musculoso-masculino-brilhando": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-brilhando-em": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "existido-musculoso-masculino-brilhando-em": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "existido-musculoso-masculino": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-musculoso": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "existido-musculoso": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-em-desconjura3fo.png",
  "existido-musculoso-masculino-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-em": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-em-desconjura3fo.png",
  "existido-musculoso-masculino-em": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-morto-em-desconjura3fo.png",
  "existido-musculoso-masculino-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-morto": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-morto-em-desconjura3fo.png",
  "existido-musculoso-masculino-morto": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido-musculoso-masculino-morto-em": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-morto-em-desconjura3fo.png",
  "existido-musculoso-masculino-morto-em": "/creatures/conhecimento/miniatura-existido-musculoso-masculino-morto-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "existido-obeso-feminino-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-brilhando": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "existido-obeso-feminino-brilhando": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-brilhando-em": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "existido-obeso-feminino-brilhando-em": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "existido-obeso-feminino": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "existido-obeso": "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-feminino-em-desconjura3fo.png",
  "existido-obeso-feminino-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-feminino-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-em": "/creatures/conhecimento/miniatura-existido-obeso-feminino-em-desconjura3fo.png",
  "existido-obeso-feminino-em": "/creatures/conhecimento/miniatura-existido-obeso-feminino-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-feminino-morto-em-desconjura3fo.png",
  "existido-obeso-feminino-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-feminino-morto-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-morto": "/creatures/conhecimento/miniatura-existido-obeso-feminino-morto-em-desconjura3fo.png",
  "existido-obeso-feminino-morto": "/creatures/conhecimento/miniatura-existido-obeso-feminino-morto-em-desconjura3fo.png",
  "miniatura-existido-obeso-feminino-morto-em": "/creatures/conhecimento/miniatura-existido-obeso-feminino-morto-em-desconjura3fo.png",
  "existido-obeso-feminino-morto-em": "/creatures/conhecimento/miniatura-existido-obeso-feminino-morto-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "existido-obeso-masculino-brilhando-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-brilhando": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "existido-obeso-masculino-brilhando": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-brilhando-em": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "existido-obeso-masculino-brilhando-em": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "existido-obeso-masculino": "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-masculino-em-desconjura3fo.png",
  "existido-obeso-masculino-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-masculino-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-em": "/creatures/conhecimento/miniatura-existido-obeso-masculino-em-desconjura3fo.png",
  "existido-obeso-masculino-em": "/creatures/conhecimento/miniatura-existido-obeso-masculino-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "existido-obeso-masculino-nu-morto-em-desconjura3fo": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-nu-morto": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "existido-obeso-masculino-nu-morto": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-nu-morto-em": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "existido-obeso-masculino-nu-morto-em": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "miniatura-existido-obeso-masculino-nu": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "existido-obeso-masculino-nu": "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png",
  "miniatura-parasita-de-culpa-em-o-segredo-na-floresta": "/creatures/conhecimento/miniatura-parasita-de-culpa-em-o-segredo-na-floresta.png",
  "parasita-de-culpa-em-o-segredo-na-floresta": "/creatures/conhecimento/miniatura-parasita-de-culpa-em-o-segredo-na-floresta.png",
  "miniatura-parasita-de-culpa": "/creatures/conhecimento/miniatura-parasita-de-culpa-em-o-segredo-na-floresta.png",
  "miniatura-parasita-de-culpa-em-o": "/creatures/conhecimento/miniatura-parasita-de-culpa-em-o-segredo-na-floresta.png",
  "parasita-de-culpa-em-o": "/creatures/conhecimento/miniatura-parasita-de-culpa-em-o-segredo-na-floresta.png",
  "arte-de-anomalia-em-livro-de-regras": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "anomalia-em-livro-de-regras": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "de-anomalia-em-livro-de-regras": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "arte-de-anomalia": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "anomalia": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "de-anomalia": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "arte-de-anomalia-em": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "anomalia-em": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "de-anomalia-em": "/creatures/energia/arte-de-anomalia-em-livro-de-regras.png",
  "arte-de-infecticidio-em-livro-de-regras": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "infecticidio-em-livro-de-regras": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "de-infecticidio-em-livro-de-regras": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "arte-de-infecticidio": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "infecticidio": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "de-infecticidio": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "arte-de-infecticidio-em": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "infecticidio-em": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "de-infecticidio-em": "/creatures/energia/arte-de-infecticidio-em-livro-de-regras.png",
  "arte-de-tempestuoso-em-livro-de-regras": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "tempestuoso-em-livro-de-regras": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "de-tempestuoso-em-livro-de-regras": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "arte-de-tempestuoso": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "tempestuoso": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "de-tempestuoso": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "arte-de-tempestuoso-em": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "tempestuoso-em": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "de-tempestuoso-em": "/creatures/energia/arte-de-tempestuoso-em-livro-de-regras.png",
  "arte-do-anarquico-descontrolado-no-livro-de-regras": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "anarquico-descontrolado-no-livro-de-regras": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "do-anarquico-descontrolado-no-livro-de-regras": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "arte-do-anarquico-descontrolado": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "anarquico-descontrolado": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "do-anarquico-descontrolado": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "arte-do-anarquico-descontrolado-no": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "anarquico-descontrolado-no": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "do-anarquico-descontrolado-no": "/creatures/energia/arte-do-anarquico-descontrolado-no-livro-de-regras.png",
  "arte-do-anarquico-no-livro-de-regras": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "anarquico-no-livro-de-regras": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "do-anarquico-no-livro-de-regras": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "arte-do-anarquico": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "anarquico": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "do-anarquico": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "arte-do-anarquico-no": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "anarquico-no": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "do-anarquico-no": "/creatures/energia/arte-do-anarquico-no-livro-de-regras.png",
  "arte-do-anormiatico-no-livro-de-regras": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "anormiatico-no-livro-de-regras": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "do-anormiatico-no-livro-de-regras": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "arte-do-anormiatico": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "anormiatico": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "do-anormiatico": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "arte-do-anormiatico-no": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "anormiatico-no": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "do-anormiatico-no": "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png",
  "arte-do-ciborgue-no-livro-de-regras": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "ciborgue-no-livro-de-regras": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "do-ciborgue-no-livro-de-regras": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "arte-do-ciborgue": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "ciborgue": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "do-ciborgue": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "arte-do-ciborgue-no": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "ciborgue-no": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "do-ciborgue-no": "/creatures/energia/arte-do-ciborgue-no-livro-de-regras.png",
  "miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo.png",
  "perturbado-de-energia-avermelhado-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-avermelhado": "/creatures/energia/miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo.png",
  "perturbado-de-energia-avermelhado": "/creatures/energia/miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-avermelhado-em": "/creatures/energia/miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo.png",
  "perturbado-de-energia-avermelhado-em": "/creatures/energia/miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-azul-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-azul-em-desconjura3fo.png",
  "perturbado-de-energia-azul-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-azul-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-azul": "/creatures/energia/miniatura-perturbado-de-energia-azul-em-desconjura3fo.png",
  "perturbado-de-energia-azul": "/creatures/energia/miniatura-perturbado-de-energia-azul-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-azul-em": "/creatures/energia/miniatura-perturbado-de-energia-azul-em-desconjura3fo.png",
  "perturbado-de-energia-azul-em": "/creatures/energia/miniatura-perturbado-de-energia-azul-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-duas-cabecas": "/creatures/energia/miniatura-perturbado-de-energia-duas-cabecas.png",
  "perturbado-de-energia-duas-cabecas": "/creatures/energia/miniatura-perturbado-de-energia-duas-cabecas.png",
  "miniatura-perturbado-de-energia-rosa-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-rosa-em-desconjura3fo.png",
  "perturbado-de-energia-rosa-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-rosa-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-rosa": "/creatures/energia/miniatura-perturbado-de-energia-rosa-em-desconjura3fo.png",
  "perturbado-de-energia-rosa": "/creatures/energia/miniatura-perturbado-de-energia-rosa-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-rosa-em": "/creatures/energia/miniatura-perturbado-de-energia-rosa-em-desconjura3fo.png",
  "perturbado-de-energia-rosa-em": "/creatures/energia/miniatura-perturbado-de-energia-rosa-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-roxo-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-roxo-em-desconjura3fo.png",
  "perturbado-de-energia-roxo-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-roxo-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-roxo": "/creatures/energia/miniatura-perturbado-de-energia-roxo-em-desconjura3fo.png",
  "perturbado-de-energia-roxo": "/creatures/energia/miniatura-perturbado-de-energia-roxo-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-roxo-em": "/creatures/energia/miniatura-perturbado-de-energia-roxo-em-desconjura3fo.png",
  "perturbado-de-energia-roxo-em": "/creatures/energia/miniatura-perturbado-de-energia-roxo-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo.png",
  "perturbado-de-energia-tr3fas-em-desconjura3fo": "/creatures/energia/miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-tr3fas": "/creatures/energia/miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo.png",
  "perturbado-de-energia-tr3fas": "/creatures/energia/miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo.png",
  "miniatura-perturbado-de-energia-tr3fas-em": "/creatures/energia/miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo.png",
  "perturbado-de-energia-tr3fas-em": "/creatures/energia/miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo.png",
  "miniatura-sukkalgir-em-desconjura3fo": "/creatures/energia/miniatura-sukkalgir-em-desconjura3fo.png",
  "sukkalgir-em-desconjura3fo": "/creatures/energia/miniatura-sukkalgir-em-desconjura3fo.png",
  "miniatura-sukkalgir": "/creatures/energia/miniatura-sukkalgir-em-desconjura3fo.png",
  "sukkalgir": "/creatures/energia/miniatura-sukkalgir-em-desconjura3fo.png",
  "miniatura-sukkalgir-em": "/creatures/energia/miniatura-sukkalgir-em-desconjura3fo.png",
  "sukkalgir-em": "/creatures/energia/miniatura-sukkalgir-em-desconjura3fo.png",
  "miniatura-sukkalgir-transformada-em-desconjura3fo": "/creatures/energia/miniatura-sukkalgir-transformada-em-desconjura3fo.png",
  "sukkalgir-transformada-em-desconjura3fo": "/creatures/energia/miniatura-sukkalgir-transformada-em-desconjura3fo.png",
  "miniatura-sukkalgir-transformada": "/creatures/energia/miniatura-sukkalgir-transformada-em-desconjura3fo.png",
  "sukkalgir-transformada": "/creatures/energia/miniatura-sukkalgir-transformada-em-desconjura3fo.png",
  "miniatura-sukkalgir-transformada-em": "/creatures/energia/miniatura-sukkalgir-transformada-em-desconjura3fo.png",
  "sukkalgir-transformada-em": "/creatures/energia/miniatura-sukkalgir-transformada-em-desconjura3fo.png",
  "miniatura-viajante-em-desconjura3fo": "/creatures/energia/miniatura-viajante-em-desconjura3fo.png",
  "viajante-em-desconjura3fo": "/creatures/energia/miniatura-viajante-em-desconjura3fo.png",
  "miniatura-viajante": "/creatures/energia/miniatura-viajante-em-desconjura3fo.png",
  "viajante": "/creatures/energia/miniatura-viajante-em-desconjura3fo.png",
  "miniatura-viajante-em": "/creatures/energia/miniatura-viajante-em-desconjura3fo.png",
  "viajante-em": "/creatures/energia/miniatura-viajante-em-desconjura3fo.png",
  "miniatura-viajante-morto-em-desconjura3fo": "/creatures/energia/miniatura-viajante-morto-em-desconjura3fo.png",
  "viajante-morto-em-desconjura3fo": "/creatures/energia/miniatura-viajante-morto-em-desconjura3fo.png",
  "miniatura-viajante-morto": "/creatures/energia/miniatura-viajante-morto-em-desconjura3fo.png",
  "viajante-morto": "/creatures/energia/miniatura-viajante-morto-em-desconjura3fo.png",
  "miniatura-viajante-morto-em": "/creatures/energia/miniatura-viajante-morto-em-desconjura3fo.png",
  "viajante-morto-em": "/creatures/energia/miniatura-viajante-morto-em-desconjura3fo.png",
  "miniatura-viajante-silhueta-em-desconjura3fo": "/creatures/energia/miniatura-viajante-silhueta-em-desconjura3fo.png",
  "viajante-silhueta-em-desconjura3fo": "/creatures/energia/miniatura-viajante-silhueta-em-desconjura3fo.png",
  "miniatura-viajante-silhueta": "/creatures/energia/miniatura-viajante-silhueta-em-desconjura3fo.png",
  "viajante-silhueta": "/creatures/energia/miniatura-viajante-silhueta-em-desconjura3fo.png",
  "miniatura-viajante-silhueta-em": "/creatures/energia/miniatura-viajante-silhueta-em-desconjura3fo.png",
  "viajante-silhueta-em": "/creatures/energia/miniatura-viajante-silhueta-em-desconjura3fo.png",
  "telopsia": "/creatures/energia/telopsia.png",
  "arte-da-aracnasita-no-livro-de-regras": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "aracnasita-no-livro-de-regras": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "da-aracnasita-no-livro-de-regras": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "arte-da-aracnasita": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "aracnasita": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "da-aracnasita": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "arte-da-aracnasita-no": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "aracnasita-no": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "da-aracnasita-no": "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png",
  "arte-de-ceifador-espiral-em-livro-de-regras": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "ceifador-espiral-em-livro-de-regras": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "de-ceifador-espiral-em-livro-de-regras": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "arte-de-ceifador-espiral": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "ceifador-espiral": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "de-ceifador-espiral": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "arte-de-ceifador-espiral-em": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "ceifador-espiral-em": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "de-ceifador-espiral-em": "/creatures/morte/arte-de-ceifador-espiral-em-livro-de-regras.png",
  "arte-do-carnical-preto-da-morte-no-livro-de-regras": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "carnical-preto-da-morte-no-livro-de-regras": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "do-carnical-preto-da-morte-no-livro-de-regras": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "arte-do-carnical-preto-da-morte": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "carnical-preto-da-morte": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "do-carnical-preto-da-morte": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "arte-do-carnical-preto-da-morte-no": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "carnical-preto-da-morte-no": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "do-carnical-preto-da-morte-no": "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png",
  "arte-do-deus-da-morte-no-livro-de-regras": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "deus-da-morte-no-livro-de-regras": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "do-deus-da-morte-no-livro-de-regras": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "arte-do-deus-da-morte": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "deus-da-morte": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "do-deus-da-morte": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "arte-do-deus-da-morte-no": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "deus-da-morte-no": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "do-deus-da-morte-no": "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png",
  "arte-do-enraizado-no-livro-de-regras": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "enraizado-no-livro-de-regras": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "do-enraizado-no-livro-de-regras": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "arte-do-enraizado": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "enraizado": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "do-enraizado": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "arte-do-enraizado-no": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "enraizado-no": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "do-enraizado-no": "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png",
  "arte-do-esqueleto-de-lodo-no-livro-de-regras": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "esqueleto-de-lodo-no-livro-de-regras": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "do-esqueleto-de-lodo-no-livro-de-regras": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "arte-do-esqueleto-de-lodo": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "esqueleto-de-lodo": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "do-esqueleto-de-lodo": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "arte-do-esqueleto-de-lodo-no": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "esqueleto-de-lodo-no": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "do-esqueleto-de-lodo-no": "/creatures/morte/arte-do-esqueleto-de-lodo-no-livro-de-regras.png",
  "arte-do-sempiternal-no-livro-de-regras": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "sempiternal-no-livro-de-regras": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "do-sempiternal-no-livro-de-regras": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "arte-do-sempiternal": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "sempiternal": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "do-sempiternal": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "arte-do-sempiternal-no": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "sempiternal-no": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "do-sempiternal-no": "/creatures/morte/arte-do-sempiternal-no-livro-de-regras.png",
  "arte-do-succ-no-livro-de-regras": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "succ-no-livro-de-regras": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "do-succ-no-livro-de-regras": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "arte-do-succ": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "succ": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "do-succ": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "arte-do-succ-no": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "succ-no": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "do-succ-no": "/creatures/morte/arte-do-succ-no-livro-de-regras.png",
  "miniatura-aranha-preta-gigante-em-o-segredo-na-floresta": "/creatures/morte/miniatura-aranha-preta-gigante-em-o-segredo-na-floresta.png",
  "aranha-preta-gigante-em-o-segredo-na-floresta": "/creatures/morte/miniatura-aranha-preta-gigante-em-o-segredo-na-floresta.png",
  "miniatura-aranha-preta-gigante": "/creatures/morte/miniatura-aranha-preta-gigante-em-o-segredo-na-floresta.png",
  "aranha-preta-gigante": "/creatures/morte/miniatura-aranha-preta-gigante-em-o-segredo-na-floresta.png",
  "miniatura-aranha-preta-gigante-em-o": "/creatures/morte/miniatura-aranha-preta-gigante-em-o-segredo-na-floresta.png",
  "aranha-preta-gigante-em-o": "/creatures/morte/miniatura-aranha-preta-gigante-em-o-segredo-na-floresta.png",
  "miniatura-cabe3f-3fo": "/creatures/morte/miniatura-cabe3f-3fo.png",
  "cabe3f-3fo": "/creatures/morte/miniatura-cabe3f-3fo.png",
  "miniatura-cabeca-token": "/creatures/morte/miniatura-cabeca-token.png",
  "cabeca-token": "/creatures/morte/miniatura-cabeca-token.png",
  "miniatura-carni-3fal-preto-em-o-segredo-na-floresta": "/creatures/morte/miniatura-carni-3fal-preto-em-o-segredo-na-floresta.png",
  "carni-3fal-preto-em-o-segredo-na-floresta": "/creatures/morte/miniatura-carni-3fal-preto-em-o-segredo-na-floresta.png",
  "miniatura-carni-3fal-preto": "/creatures/morte/miniatura-carni-3fal-preto-em-o-segredo-na-floresta.png",
  "carni-3fal-preto": "/creatures/morte/miniatura-carni-3fal-preto-em-o-segredo-na-floresta.png",
  "miniatura-carni-3fal-preto-em-o": "/creatures/morte/miniatura-carni-3fal-preto-em-o-segredo-na-floresta.png",
  "carni-3fal-preto-em-o": "/creatures/morte/miniatura-carni-3fal-preto-em-o-segredo-na-floresta.png",
  "miniatura-da-marionete-em-calamidade": "/creatures/morte/miniatura-da-marionete-em-calamidade.png",
  "marionete-em-calamidade": "/creatures/morte/miniatura-da-marionete-em-calamidade.png",
  "da-marionete-em-calamidade": "/creatures/morte/miniatura-da-marionete-em-calamidade.png",
  "miniatura-da-marionete": "/creatures/morte/miniatura-da-marionete-em-calamidade.png",
  "marionete": "/creatures/morte/miniatura-da-marionete-em-calamidade.png",
  "da-marionete": "/creatures/morte/miniatura-da-marionete-em-calamidade.png",
  "miniatura-da-marionete-morta-em-calamidade": "/creatures/morte/miniatura-da-marionete-morta-em-calamidade.png",
  "marionete-morta-em-calamidade": "/creatures/morte/miniatura-da-marionete-morta-em-calamidade.png",
  "da-marionete-morta-em-calamidade": "/creatures/morte/miniatura-da-marionete-morta-em-calamidade.png",
  "miniatura-da-marionete-morta": "/creatures/morte/miniatura-da-marionete-morta-em-calamidade.png",
  "marionete-morta": "/creatures/morte/miniatura-da-marionete-morta-em-calamidade.png",
  "da-marionete-morta": "/creatures/morte/miniatura-da-marionete-morta-em-calamidade.png",
  "miniatura-deus-da-morte-em-o-segredo-na-floresta": "/creatures/morte/miniatura-deus-da-morte-em-o-segredo-na-floresta.png",
  "deus-da-morte-em-o-segredo-na-floresta": "/creatures/morte/miniatura-deus-da-morte-em-o-segredo-na-floresta.png",
  "miniatura-deus-da-morte": "/creatures/morte/miniatura-deus-da-morte-em-o-segredo-na-floresta.png",
  "miniatura-deus-da-morte-em-o": "/creatures/morte/miniatura-deus-da-morte-em-o-segredo-na-floresta.png",
  "deus-da-morte-em-o": "/creatures/morte/miniatura-deus-da-morte-em-o-segredo-na-floresta.png",
  "miniatura-enraizado-em-o-segredo-na-floresta": "/creatures/morte/miniatura-enraizado-em-o-segredo-na-floresta.png",
  "enraizado-em-o-segredo-na-floresta": "/creatures/morte/miniatura-enraizado-em-o-segredo-na-floresta.png",
  "miniatura-enraizado": "/creatures/morte/miniatura-enraizado-em-o-segredo-na-floresta.png",
  "miniatura-enraizado-em-o": "/creatures/morte/miniatura-enraizado-em-o-segredo-na-floresta.png",
  "enraizado-em-o": "/creatures/morte/miniatura-enraizado-em-o-segredo-na-floresta.png",
  "miniatura-enraizado-morto-em-o-segredo-na-floresta": "/creatures/morte/miniatura-enraizado-morto-em-o-segredo-na-floresta.png",
  "enraizado-morto-em-o-segredo-na-floresta": "/creatures/morte/miniatura-enraizado-morto-em-o-segredo-na-floresta.png",
  "miniatura-enraizado-morto": "/creatures/morte/miniatura-enraizado-morto-em-o-segredo-na-floresta.png",
  "enraizado-morto": "/creatures/morte/miniatura-enraizado-morto-em-o-segredo-na-floresta.png",
  "miniatura-enraizado-morto-em-o": "/creatures/morte/miniatura-enraizado-morto-em-o-segredo-na-floresta.png",
  "enraizado-morto-em-o": "/creatures/morte/miniatura-enraizado-morto-em-o-segredo-na-floresta.png",
  "miniatura-escutado-em-desconjura3fo": "/creatures/morte/miniatura-escutado-em-desconjura3fo.png",
  "escutado-em-desconjura3fo": "/creatures/morte/miniatura-escutado-em-desconjura3fo.png",
  "miniatura-escutado": "/creatures/morte/miniatura-escutado-em-desconjura3fo.png",
  "escutado": "/creatures/morte/miniatura-escutado-em-desconjura3fo.png",
  "miniatura-escutado-em": "/creatures/morte/miniatura-escutado-em-desconjura3fo.png",
  "escutado-em": "/creatures/morte/miniatura-escutado-em-desconjura3fo.png",
  "miniatura-escutado-morto-em-desconjura3fo": "/creatures/morte/miniatura-escutado-morto-em-desconjura3fo.png",
  "escutado-morto-em-desconjura3fo": "/creatures/morte/miniatura-escutado-morto-em-desconjura3fo.png",
  "miniatura-escutado-morto": "/creatures/morte/miniatura-escutado-morto-em-desconjura3fo.png",
  "escutado-morto": "/creatures/morte/miniatura-escutado-morto-em-desconjura3fo.png",
  "miniatura-escutado-morto-em": "/creatures/morte/miniatura-escutado-morto-em-desconjura3fo.png",
  "escutado-morto-em": "/creatures/morte/miniatura-escutado-morto-em-desconjura3fo.png",
  "miniatura-escutado-sem-cabeca": "/creatures/morte/miniatura-escutado-sem-cabeca.png",
  "escutado-sem-cabeca": "/creatures/morte/miniatura-escutado-sem-cabeca.png",
  "miniatura-m-3fmia-amalgamada-em-calamidade": "/creatures/morte/miniatura-m-3fmia-amalgamada-em-calamidade.png",
  "m-3fmia-amalgamada-em-calamidade": "/creatures/morte/miniatura-m-3fmia-amalgamada-em-calamidade.png",
  "miniatura-m-3fmia-amalgamada": "/creatures/morte/miniatura-m-3fmia-amalgamada-em-calamidade.png",
  "m-3fmia-amalgamada": "/creatures/morte/miniatura-m-3fmia-amalgamada-em-calamidade.png",
  "miniatura-m-3fmia-amalgamada-morta-em-calamidade": "/creatures/morte/miniatura-m-3fmia-amalgamada-morta-em-calamidade.png",
  "m-3fmia-amalgamada-morta-em-calamidade": "/creatures/morte/miniatura-m-3fmia-amalgamada-morta-em-calamidade.png",
  "miniatura-m-3fmia-amalgamada-morta": "/creatures/morte/miniatura-m-3fmia-amalgamada-morta-em-calamidade.png",
  "m-3fmia-amalgamada-morta": "/creatures/morte/miniatura-m-3fmia-amalgamada-morta-em-calamidade.png",
  "miniatura-m-3fmia-em-calamidade": "/creatures/morte/miniatura-m-3fmia-em-calamidade.png",
  "m-3fmia-em-calamidade": "/creatures/morte/miniatura-m-3fmia-em-calamidade.png",
  "miniatura-m-3fmia": "/creatures/morte/miniatura-m-3fmia-em-calamidade.png",
  "m-3fmia": "/creatures/morte/miniatura-m-3fmia-em-calamidade.png",
  "miniatura-m-3fmia-morta-em-calamidade": "/creatures/morte/miniatura-m-3fmia-morta-em-calamidade.png",
  "m-3fmia-morta-em-calamidade": "/creatures/morte/miniatura-m-3fmia-morta-em-calamidade.png",
  "miniatura-m-3fmia-morta": "/creatures/morte/miniatura-m-3fmia-morta-em-calamidade.png",
  "m-3fmia-morta": "/creatures/morte/miniatura-m-3fmia-morta-em-calamidade.png",
  "miniatura-m3fpaga-em-calamidade": "/creatures/morte/miniatura-m3fpaga-em-calamidade.png",
  "m3fpaga-em-calamidade": "/creatures/morte/miniatura-m3fpaga-em-calamidade.png",
  "miniatura-m3fpaga": "/creatures/morte/miniatura-m3fpaga-em-calamidade.png",
  "m3fpaga": "/creatures/morte/miniatura-m3fpaga-em-calamidade.png",
  "miniatura-m3fpaga-morta-em-calamidade": "/creatures/morte/miniatura-m3fpaga-morta-em-calamidade.png",
  "m3fpaga-morta-em-calamidade": "/creatures/morte/miniatura-m3fpaga-morta-em-calamidade.png",
  "miniatura-m3fpaga-morta": "/creatures/morte/miniatura-m3fpaga-morta-em-calamidade.png",
  "m3fpaga-morta": "/creatures/morte/miniatura-m3fpaga-morta-em-calamidade.png",
  "miniatura-nidere-em-o-segredo-na-floresta": "/creatures/morte/miniatura-nidere-em-o-segredo-na-floresta.png",
  "nidere-em-o-segredo-na-floresta": "/creatures/morte/miniatura-nidere-em-o-segredo-na-floresta.png",
  "miniatura-nidere": "/creatures/morte/miniatura-nidere-em-o-segredo-na-floresta.png",
  "nidere": "/creatures/morte/miniatura-nidere-em-o-segredo-na-floresta.png",
  "miniatura-nidere-em-o": "/creatures/morte/miniatura-nidere-em-o-segredo-na-floresta.png",
  "nidere-em-o": "/creatures/morte/miniatura-nidere-em-o-segredo-na-floresta.png",
  "miniatura-succ-em-o-segredo-na-floresta": "/creatures/morte/miniatura-succ-em-o-segredo-na-floresta.png",
  "succ-em-o-segredo-na-floresta": "/creatures/morte/miniatura-succ-em-o-segredo-na-floresta.png",
  "miniatura-succ": "/creatures/morte/miniatura-succ-em-o-segredo-na-floresta.png",
  "miniatura-succ-em-o": "/creatures/morte/miniatura-succ-em-o-segredo-na-floresta.png",
  "succ-em-o": "/creatures/morte/miniatura-succ-em-o-segredo-na-floresta.png",
  "nidere-no-livro-de-regras": "/creatures/morte/nidere-no-livro-de-regras.png",
  "nidere-no": "/creatures/morte/nidere-no-livro-de-regras.png",
  "aniquilacao-no-livro-de-regras": "/creatures/sangue/aniquilacao-no-livro-de-regras.png",
  "aniquilacao": "/creatures/sangue/aniquilacao-no-livro-de-regras.png",
  "aniquilacao-no": "/creatures/sangue/aniquilacao-no-livro-de-regras.png",
  "arte-aberracao-de-carne-no-livro-de-regras": "/creatures/sangue/arte-aberracao-de-carne-no-livro-de-regras.png",
  "aberracao-de-carne-no-livro-de-regras": "/creatures/sangue/arte-aberracao-de-carne-no-livro-de-regras.png",
  "arte-aberracao-de-carne": "/creatures/sangue/arte-aberracao-de-carne-no-livro-de-regras.png",
  "aberracao-de-carne": "/creatures/sangue/arte-aberracao-de-carne-no-livro-de-regras.png",
  "arte-aberracao-de-carne-no": "/creatures/sangue/arte-aberracao-de-carne-no-livro-de-regras.png",
  "aberracao-de-carne-no": "/creatures/sangue/arte-aberracao-de-carne-no-livro-de-regras.png",
  "arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate": "/creatures/sangue/arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate.png",
  "dama-de-sangue-em-os-espinhos-da-aurora-escarlate": "/creatures/sangue/arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate.png",
  "da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate": "/creatures/sangue/arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate.png",
  "arte-da-dama-de-sangue": "/creatures/sangue/arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate.png",
  "dama-de-sangue": "/creatures/sangue/arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate.png",
  "da-dama-de-sangue": "/creatures/sangue/arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate.png",
  "arte-do-kerberos-em-livro-de-regras": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "kerberos-em-livro-de-regras": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "do-kerberos-em-livro-de-regras": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "arte-do-kerberos": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "kerberos": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "do-kerberos": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "arte-do-kerberos-em": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "kerberos-em": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "do-kerberos-em": "/creatures/sangue/arte-do-kerberos-em-livro-de-regras.png",
  "bestial-em-desconjuracao": "/creatures/sangue/bestial-em-desconjuracao.png",
  "bestial": "/creatures/sangue/bestial-em-desconjuracao.png",
  "bestial-em": "/creatures/sangue/bestial-em-desconjuracao.png",
  "miniatura-bestial-em-desconjura3fo": "/creatures/sangue/miniatura-bestial-em-desconjura3fo.png",
  "bestial-em-desconjura3fo": "/creatures/sangue/miniatura-bestial-em-desconjura3fo.png",
  "miniatura-bestial": "/creatures/sangue/miniatura-bestial-em-desconjura3fo.png",
  "miniatura-bestial-em": "/creatures/sangue/miniatura-bestial-em-desconjura3fo.png",
  "miniatura-cad-3fver-da-elza-zumbi-de-sangue": "/creatures/sangue/miniatura-cad-3fver-da-elza-zumbi-de-sangue.png",
  "cad-3fver-da-elza-zumbi-de-sangue": "/creatures/sangue/miniatura-cad-3fver-da-elza-zumbi-de-sangue.png",
  "miniatura-carente-crian-3fa-em-calamidade": "/creatures/sangue/miniatura-carente-crian-3fa-em-calamidade.png",
  "carente-crian-3fa-em-calamidade": "/creatures/sangue/miniatura-carente-crian-3fa-em-calamidade.png",
  "miniatura-carente-crian-3fa": "/creatures/sangue/miniatura-carente-crian-3fa-em-calamidade.png",
  "carente-crian-3fa": "/creatures/sangue/miniatura-carente-crian-3fa-em-calamidade.png",
  "miniatura-carente-em-calamidade": "/creatures/sangue/miniatura-carente-em-calamidade.png",
  "carente-em-calamidade": "/creatures/sangue/miniatura-carente-em-calamidade.png",
  "miniatura-carente": "/creatures/sangue/miniatura-carente-em-calamidade.png",
  "carente": "/creatures/sangue/miniatura-carente-em-calamidade.png",
  "miniatura-carente-morto-em-calamidade": "/creatures/sangue/miniatura-carente-morto-em-calamidade.png",
  "carente-morto-em-calamidade": "/creatures/sangue/miniatura-carente-morto-em-calamidade.png",
  "miniatura-carente-morto": "/creatures/sangue/miniatura-carente-morto-em-calamidade.png",
  "carente-morto": "/creatures/sangue/miniatura-carente-morto-em-calamidade.png",
  "miniatura-dama-de-sangue-em-espinhos-da-aurora-escarlate": "/creatures/sangue/miniatura-dama-de-sangue-em-espinhos-da-aurora-escarlate.png",
  "dama-de-sangue-em-espinhos-da-aurora-escarlate": "/creatures/sangue/miniatura-dama-de-sangue-em-espinhos-da-aurora-escarlate.png",
  "miniatura-dama-de-sangue": "/creatures/sangue/miniatura-dama-de-sangue-em-espinhos-da-aurora-escarlate.png",
  "miniatura-elza-zumbi-de-sangue-em-calamidade": "/creatures/sangue/miniatura-elza-zumbi-de-sangue-em-calamidade.png",
  "elza-zumbi-de-sangue-em-calamidade": "/creatures/sangue/miniatura-elza-zumbi-de-sangue-em-calamidade.png",
  "miniatura-elza-zumbi-de-sangue": "/creatures/sangue/miniatura-elza-zumbi-de-sangue-em-calamidade.png",
  "elza-zumbi-de-sangue": "/creatures/sangue/miniatura-elza-zumbi-de-sangue-em-calamidade.png",
  "miniatura-enpap-x-em-desconjura3fo": "/creatures/sangue/miniatura-enpap-x-em-desconjura3fo.png",
  "enpap-x-em-desconjura3fo": "/creatures/sangue/miniatura-enpap-x-em-desconjura3fo.png",
  "miniatura-enpap-x": "/creatures/sangue/miniatura-enpap-x-em-desconjura3fo.png",
  "enpap-x": "/creatures/sangue/miniatura-enpap-x-em-desconjura3fo.png",
  "miniatura-enpap-x-em": "/creatures/sangue/miniatura-enpap-x-em-desconjura3fo.png",
  "enpap-x-em": "/creatures/sangue/miniatura-enpap-x-em-desconjura3fo.png",
  "miniatura-enpap-x-morto-em-desconjura3fo": "/creatures/sangue/miniatura-enpap-x-morto-em-desconjura3fo.png",
  "enpap-x-morto-em-desconjura3fo": "/creatures/sangue/miniatura-enpap-x-morto-em-desconjura3fo.png",
  "miniatura-enpap-x-morto": "/creatures/sangue/miniatura-enpap-x-morto-em-desconjura3fo.png",
  "enpap-x-morto": "/creatures/sangue/miniatura-enpap-x-morto-em-desconjura3fo.png",
  "miniatura-enpap-x-morto-em": "/creatures/sangue/miniatura-enpap-x-morto-em-desconjura3fo.png",
  "enpap-x-morto-em": "/creatures/sangue/miniatura-enpap-x-morto-em-desconjura3fo.png",
  "miniatura-enpap-x-transformado-em-desconjura3fo": "/creatures/sangue/miniatura-enpap-x-transformado-em-desconjura3fo.png",
  "enpap-x-transformado-em-desconjura3fo": "/creatures/sangue/miniatura-enpap-x-transformado-em-desconjura3fo.png",
  "miniatura-enpap-x-transformado": "/creatures/sangue/miniatura-enpap-x-transformado-em-desconjura3fo.png",
  "enpap-x-transformado": "/creatures/sangue/miniatura-enpap-x-transformado-em-desconjura3fo.png",
  "miniatura-enpap-x-transformado-em": "/creatures/sangue/miniatura-enpap-x-transformado-em-desconjura3fo.png",
  "enpap-x-transformado-em": "/creatures/sangue/miniatura-enpap-x-transformado-em-desconjura3fo.png",
  "miniatura-minotauro-em-calamidade": "/creatures/sangue/miniatura-minotauro-em-calamidade.png",
  "minotauro-em-calamidade": "/creatures/sangue/miniatura-minotauro-em-calamidade.png",
  "miniatura-minotauro": "/creatures/sangue/miniatura-minotauro-em-calamidade.png",
  "minotauro": "/creatures/sangue/miniatura-minotauro-em-calamidade.png",
  "miniatura-minotauro-morto-em-calamidade": "/creatures/sangue/miniatura-minotauro-morto-em-calamidade.png",
  "minotauro-morto-em-calamidade": "/creatures/sangue/miniatura-minotauro-morto-em-calamidade.png",
  "miniatura-minotauro-morto": "/creatures/sangue/miniatura-minotauro-morto-em-calamidade.png",
  "minotauro-morto": "/creatures/sangue/miniatura-minotauro-morto-em-calamidade.png",
  "miniatura-mulher-afogada-em-desconjura3fo": "/creatures/sangue/miniatura-mulher-afogada-em-desconjura3fo.png",
  "mulher-afogada-em-desconjura3fo": "/creatures/sangue/miniatura-mulher-afogada-em-desconjura3fo.png",
  "miniatura-mulher-afogada": "/creatures/sangue/miniatura-mulher-afogada-em-desconjura3fo.png",
  "mulher-afogada": "/creatures/sangue/miniatura-mulher-afogada-em-desconjura3fo.png",
  "miniatura-mulher-afogada-em": "/creatures/sangue/miniatura-mulher-afogada-em-desconjura3fo.png",
  "mulher-afogada-em": "/creatures/sangue/miniatura-mulher-afogada-em-desconjura3fo.png",
  "miniatura-patrizia-leone-transformada-em-zumbi-de-sangue-colossal": "/creatures/sangue/miniatura-patrizia-leone-transformada-em-zumbi-de-sangue-colossal.png",
  "patrizia-leone-transformada-em-zumbi-de-sangue-colossal": "/creatures/sangue/miniatura-patrizia-leone-transformada-em-zumbi-de-sangue-colossal.png",
  "miniatura-po3f-3fo": "/creatures/sangue/miniatura-po3f-3fo.png",
  "po3f-3fo": "/creatures/sangue/miniatura-po3f-3fo.png",
  "miniatura-rana-transforma-em-bestial-em-calamidade": "/creatures/sangue/miniatura-rana-transforma-em-bestial-em-calamidade.png",
  "rana-transforma-em-bestial-em-calamidade": "/creatures/sangue/miniatura-rana-transforma-em-bestial-em-calamidade.png",
  "miniatura-rana-transforma-em-bestial": "/creatures/sangue/miniatura-rana-transforma-em-bestial-em-calamidade.png",
  "rana-transforma-em-bestial": "/creatures/sangue/miniatura-rana-transforma-em-bestial-em-calamidade.png",
  "miniatura-zumbi-armadurado-varia3fo-2-em-calamidade": "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png",
  "zumbi-armadurado-varia3fo-2-em-calamidade": "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png",
  "miniatura-zumbi-armadurado-varia3fo-2": "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png",
  "zumbi-armadurado-varia3fo-2": "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png",
  "miniatura-zumbi-colossal-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-colossal-morto-em-calamidade.png",
  "zumbi-colossal-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-colossal-morto-em-calamidade.png",
  "miniatura-zumbi-colossal-morto": "/creatures/sangue/miniatura-zumbi-colossal-morto-em-calamidade.png",
  "zumbi-colossal-morto": "/creatures/sangue/miniatura-zumbi-colossal-morto-em-calamidade.png",
  "miniatura-zumbi-colossal": "/creatures/sangue/miniatura-zumbi-colossal-morto-em-calamidade.png",
  "zumbi-colossal": "/creatures/sangue/miniatura-zumbi-colossal-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade.png",
  "zumbi-de-sangue-armadurado-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-armadurado-morto": "/creatures/sangue/miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade.png",
  "zumbi-de-sangue-armadurado-morto": "/creatures/sangue/miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-armadurado": "/creatures/sangue/miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade.png",
  "zumbi-de-sangue-armadurado": "/creatures/sangue/miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-com-armadura-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png",
  "zumbi-de-sangue-com-armadura-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png",
  "miniatura-zumbi-de-sangue-com-armadura": "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png",
  "zumbi-de-sangue-com-armadura": "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png",
  "miniatura-zumbi-de-sangue-com-espinhos": "/creatures/sangue/miniatura-zumbi-de-sangue-com-espinhos.png",
  "zumbi-de-sangue-com-espinhos": "/creatures/sangue/miniatura-zumbi-de-sangue-com-espinhos.png",
  "miniatura-zumbi-de-sangue-dentado-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png",
  "zumbi-de-sangue-dentado-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png",
  "miniatura-zumbi-de-sangue-dentado": "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png",
  "zumbi-de-sangue-dentado": "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png",
  "miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade.png",
  "zumbi-de-sangue-desconhecido-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-desconhecido-morto": "/creatures/sangue/miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade.png",
  "zumbi-de-sangue-desconhecido-morto": "/creatures/sangue/miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-desconhecido": "/creatures/sangue/miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade.png",
  "zumbi-de-sangue-desconhecido": "/creatures/sangue/miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-em-desconjura3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-em-desconjura3fo.png",
  "zumbi-de-sangue-em-desconjura3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue": "/creatures/sangue/miniatura-zumbi-de-sangue-em-desconjura3fo.png",
  "zumbi-de-sangue": "/creatures/sangue/miniatura-zumbi-de-sangue-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue-em": "/creatures/sangue/miniatura-zumbi-de-sangue-em-desconjura3fo.png",
  "zumbi-de-sangue-em": "/creatures/sangue/miniatura-zumbi-de-sangue-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png",
  "zumbi-de-sangue-espinhento-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-espinhento-morto": "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png",
  "zumbi-de-sangue-espinhento-morto": "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-espinhento": "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png",
  "zumbi-de-sangue-espinhento": "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png",
  "miniatura-zumbi-de-sangue-parcial-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-parcial-em-calamidade.png",
  "zumbi-de-sangue-parcial-em-calamidade": "/creatures/sangue/miniatura-zumbi-de-sangue-parcial-em-calamidade.png",
  "miniatura-zumbi-de-sangue-parcial": "/creatures/sangue/miniatura-zumbi-de-sangue-parcial-em-calamidade.png",
  "zumbi-de-sangue-parcial": "/creatures/sangue/miniatura-zumbi-de-sangue-parcial-em-calamidade.png",
  "miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo.png",
  "zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue-segunda-varia3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo.png",
  "zumbi-de-sangue-segunda-varia3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue-segunda-varia3fo-em": "/creatures/sangue/miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo.png",
  "zumbi-de-sangue-segunda-varia3fo-em": "/creatures/sangue/miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo.png",
  "zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue-terceira-varia3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo.png",
  "zumbi-de-sangue-terceira-varia3fo": "/creatures/sangue/miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo.png",
  "miniatura-zumbi-de-sangue-terceira-varia3fo-em": "/creatures/sangue/miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo.png",
  "zumbi-de-sangue-terceira-varia3fo-em": "/creatures/sangue/miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo.png",
  "miniatura-zumbi-dentado-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png",
  "zumbi-dentado-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png",
  "miniatura-zumbi-dentado-morto": "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png",
  "zumbi-dentado-morto": "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png",
  "miniatura-zumbi-dentado": "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png",
  "zumbi-dentado": "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png",
  "miniatura-zumbi-semi-transformado-2-em-calamidade": "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png",
  "zumbi-semi-transformado-2-em-calamidade": "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png",
  "miniatura-zumbi-semi-transformado-2": "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png",
  "zumbi-semi-transformado-2": "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png",
  "miniatura-zumbi-semi-transformado-3-em-calamidade": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-em-calamidade.png",
  "zumbi-semi-transformado-3-em-calamidade": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-em-calamidade.png",
  "miniatura-zumbi-semi-transformado-3": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-em-calamidade.png",
  "zumbi-semi-transformado-3": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-em-calamidade.png",
  "miniatura-zumbi-semi-transformado-3-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-morto-em-calamidade.png",
  "zumbi-semi-transformado-3-morto-em-calamidade": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-morto-em-calamidade.png",
  "miniatura-zumbi-semi-transformado-3-morto": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-morto-em-calamidade.png",
  "zumbi-semi-transformado-3-morto": "/creatures/sangue/miniatura-zumbi-semi-transformado-3-morto-em-calamidade.png",
  "variacao-zumbi-de-sangue-colossal-no-livro-de-regras": "/creatures/sangue/variacao-zumbi-de-sangue-colossal-no-livro-de-regras.png",
  "variacao-zumbi-de-sangue-colossal": "/creatures/sangue/variacao-zumbi-de-sangue-colossal-no-livro-de-regras.png",
  "variacao-zumbi-de-sangue-colossal-no": "/creatures/sangue/variacao-zumbi-de-sangue-colossal-no-livro-de-regras.png"
};

export const RITUAL_IMAGE_MAP: Record<string, string> = {
  "alterar-memoria": "/rituals/alterar-memoria.png",
  "amaldicoar-arma-com-morte": "/rituals/amaldicoar-arma-com-morte.png",
  "amaldicoar-arma-com-sangue": "/rituals/amaldicoar-arma-com-sangue.png",
  "amaldicoar-tecnologia": "/rituals/amaldicoar-tecnologia.png",
  "ancora-temporal": "/rituals/ancora-temporal.png",
  "aprimoramento-mental": "/rituals/aprimoramento-mental.png",
  "armadura-de-sangue": "/rituals/armadura-de-sangue.png",
  "chamas-do-caos": "/rituals/chamas-do-caos.png",
  "cicatrizacao": "/rituals/cicatrizacao.png",
  "cineraria": "/rituals/cineraria.png",
  "coincidencia-forcada": "/rituals/coincidencia-forcada.png",
  "compreensao-paranormal": "/rituals/compreensao-paranormal.png",
  "consumir-manacial": "/rituals/consumir-manacial.png",
  "contato-paranormal": "/rituals/contato-paranormal.png",
  "controle-mental-absorcao-2": "/rituals/controle-mental-absorcao-2.png",
  "controle-mental-absorcao": "/rituals/controle-mental-absorcao.png",
  "controle-mental-emissao-2": "/rituals/controle-mental-emissao-2.png",
  "controle-mental-emissao": "/rituals/controle-mental-emissao.png",
  "convocacao-instantanea": "/rituals/convocacao-instantanea.png",
  "corpo-adaptado": "/rituals/corpo-adaptado.png",
  "decadencia": "/rituals/decadencia.png",
  "definhar": "/rituals/definhar.png",
  "desacelerar-impacto": "/rituals/desacelerar-impacto.png",
  "descarnar": "/rituals/descarnar.png",
  "distorcao-temporal": "/rituals/distorcao-temporal.png",
  "distorcer-aparencia": "/rituals/distorcer-aparencia.png",
  "eco-espiral": "/rituals/eco-espiral.png",
  "eletrocussao": "/rituals/eletrocussao.png",
  "enfeiticar": "/rituals/enfeiticar.png",
  "esconder-dos-olhos": "/rituals/esconder-dos-olhos.png",
  "espirais-da-perdicao": "/rituals/espirais-da-perdicao.png",
  "fisico-aprimorado": "/rituals/fisico-aprimorado.png",
  "forma-monstruosa": "/rituals/forma-monstruosa.png",
  "fortalecimento-sensorial": "/rituals/fortalecimento-sensorial.png",
  "hemofagia": "/rituals/hemofagia.png",
  "inexistir": "/rituals/inexistir.png",
  "involucro-de-carne": "/rituals/involucro-de-carne.png",
  "ligacao-telepatica-absorcao": "/rituals/ligacao-telepatica-absorcao.png",
  "ligacao-telepatica-emissao": "/rituals/ligacao-telepatica-emissao.png",
  "localizacao": "/rituals/localizacao.png",
  "luz": "/rituals/luz.png",
  "mergulho-mental": "/rituals/mergulho-mental.png",
  "miasma-entropico": "/rituals/miasma-entropico.png",
  "nuvem-de-cinzas": "/rituals/nuvem-de-cinzas.png",
  "odio-incontrolavel": "/rituals/odio-incontrolavel.png",
  "ouvir-os-surrurros": "/rituals/ouvir-os-surrurros.png",
  "paradoxo": "/rituals/paradoxo.png",
  "polarizacao-caotica": "/rituals/polarizacao-caotica.png",
  "possessao": "/rituals/possessao.png",
  "rejeitar-nevoa": "/rituals/rejeitar-nevoa.png",
  "salto-fantasma": "/rituals/salto-fantasma.png",
  "sopro-do-caos": "/rituals/sopro-do-caos.png",
  "tela-de-ruido": "/rituals/tela-de-ruido.png",
  "teletransporte": "/rituals/teletransporte.png",
  "terceiro-olho": "/rituals/terceiro-olho.png",
  "transfigurar-agua": "/rituals/transfigurar-agua.png",
  "transfusao-vital": "/rituals/transfusao-vital.png",
  "velocidade-mortal": "/rituals/velocidade-mortal.png",
  "vinculo-de-sangue-1": "/rituals/vinculo-de-sangue-1.png",
  "vinculo-de-sangue-2": "/rituals/vinculo-de-sangue-2.png",
  "vomitar-pestes": "/rituals/vomitar-pestes.png",
  "zerar-entropia": "/rituals/zerar-entropia.png"
};

// IDs oficiais de rituais cujos nomes diferem dos arquivos ilustrados.
RITUAL_IMAGE_MAP["amaldicoar-arma"] = "/rituals/amaldicoar-arma-com-sangue.png";
RITUAL_IMAGE_MAP["amaldicoar-arma-sangue"] = "/rituals/amaldicoar-arma-com-sangue.png";
RITUAL_IMAGE_MAP["amaldicoar-arma-conhecimento"] = "/rituals/amaldicoar-arma-com-sangue.png";
RITUAL_IMAGE_MAP["amaldicoar-arma-energia"] = "/rituals/amaldicoar-arma-com-sangue.png";
RITUAL_IMAGE_MAP["amaldicoar-arma-morte"] = "/rituals/amaldicoar-arma-com-morte.png";
RITUAL_IMAGE_MAP["aprimorar-mente"] = "/rituals/aprimoramento-mental.png";
RITUAL_IMAGE_MAP["aprimorar-fisico"] = "/rituals/fisico-aprimorado.png";
RITUAL_IMAGE_MAP["consumir-manancial"] = "/rituals/consumir-manacial.png";
RITUAL_IMAGE_MAP["controle-mental"] = "/rituals/controle-mental-emissao.png";
RITUAL_IMAGE_MAP["invadir-mente"] = "/rituals/ligacao-telepatica-emissao.png";
RITUAL_IMAGE_MAP["ligacao-telepatica"] = "/rituals/ligacao-telepatica-emissao.png";
RITUAL_IMAGE_MAP["ouvir-os-sussurros"] = "/rituals/ouvir-os-surrurros.png";
RITUAL_IMAGE_MAP["vinculo-de-sangue"] = "/rituals/vinculo-de-sangue-2.png";

// Prioriza artes oficiais > miniaturas vivas e corrige nomes corrompidos em arquivos de origem.
CREATURE_IMAGE_MAP["nidere"] = "/creatures/morte/nidere-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["lb-nidere"] = "/creatures/morte/nidere-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["anomiatico"] = "/creatures/energia/arte-do-anormiatico-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-bestial"] = "/creatures/sangue/bestial-em-desconjuracao.png";
CREATURE_IMAGE_MAP["bestial"] = "/creatures/sangue/bestial-em-desconjuracao.png";
CREATURE_IMAGE_MAP["mumia-xipofaga"] = "/creatures/morte/miniatura-m3fpaga-em-calamidade.png";
CREATURE_IMAGE_MAP["mumia"] = "/creatures/morte/miniatura-m-3fmia-em-calamidade.png";
CREATURE_IMAGE_MAP["tita-de-sangue"] = "/creatures/sangue/variacao-zumbi-de-sangue-colossal-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-colossal"] = "/creatures/sangue/variacao-zumbi-de-sangue-colossal-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-espinhento"] = "/creatures/sangue/miniatura-zumbi-de-sangue-com-espinhos.png";
CREATURE_IMAGE_MAP["zumbi-espinhento"] = "/creatures/sangue/miniatura-zumbi-de-sangue-com-espinhos.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-prisioneiro"] = "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-prisioneiro"] = "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-armadurado"] = "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-armadurado"] = "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-robusto"] = "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-robusto"] = "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-transformado"] = "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-transformado"] = "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-de-sangue-corrompido"] = "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png";
CREATURE_IMAGE_MAP["zumbi-corrompido"] = "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png";
CREATURE_IMAGE_MAP["existido-de-morte"] = "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["miniatura-existido"] = "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["cabecao"] = "/creatures/morte/miniatura-cabe3f-3fo.png";
CREATURE_IMAGE_MAP["pocao"] = "/creatures/sangue/miniatura-po3f-3fo.png";
CREATURE_IMAGE_MAP["carnical-preto"] = "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png";

// Relíquias da Calamidade (prioridade máxima + sinônimos oficiais)
CREATURE_IMAGE_MAP["o-diabo"] = "/creatures/sangue/miniatura-o-diabo-em-calamidade.png";
CREATURE_IMAGE_MAP["diabo"] = "/creatures/sangue/miniatura-o-diabo-em-calamidade.png";
CREATURE_IMAGE_MAP["trono-de-sangue"] = "/creatures/sangue/miniatura-o-diabo-em-calamidade.png";
CREATURE_IMAGE_MAP["trono"] = "/creatures/sangue/miniatura-o-diabo-em-calamidade.png";
CREATURE_IMAGE_MAP["reliquia-de-sangue"] = "/creatures/sangue/miniatura-o-diabo-em-calamidade.png";

CREATURE_IMAGE_MAP["o-deus-da-morte"] = "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["deus-da-morte"] = "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["parasita-de-dimensoes"] = "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png";
CREATURE_IMAGE_MAP["reliquia-de-morte"] = "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png";

CREATURE_IMAGE_MAP["a-magistrada"] = "/creatures/conhecimento/miniatura-a-magistrada-em-desconjuracao.png";
CREATURE_IMAGE_MAP["magistrada"] = "/creatures/conhecimento/miniatura-a-magistrada-em-desconjuracao.png";
CREATURE_IMAGE_MAP["mascara-do-desespero"] = "/creatures/conhecimento/miniatura-a-magistrada-em-desconjuracao.png";
CREATURE_IMAGE_MAP["a-magistrada-mascara-do-desespero"] = "/creatures/conhecimento/miniatura-a-magistrada-em-desconjuracao.png";
CREATURE_IMAGE_MAP["reliquia-de-conhecimento"] = "/creatures/conhecimento/miniatura-a-magistrada-em-desconjuracao.png";

CREATURE_IMAGE_MAP["o-anfitriao"] = "/creatures/energia/miniatura-o-anfitriao-em-calamidade.png";
CREATURE_IMAGE_MAP["anfitriao"] = "/creatures/energia/miniatura-o-anfitriao-em-calamidade.png";
CREATURE_IMAGE_MAP["o-anfitriao-reliquia-de-energia"] = "/creatures/energia/miniatura-o-anfitriao-em-calamidade.png";
CREATURE_IMAGE_MAP["chama-anarquica"] = "/creatures/energia/miniatura-o-anfitriao-em-calamidade.png";
CREATURE_IMAGE_MAP["reliquia-de-energia"] = "/creatures/energia/miniatura-o-anfitriao-em-calamidade.png";
CREATURE_IMAGE_MAP["amphitruo"] = "/creatures/energia/miniatura-amphitruo-em-calamidade.png";
CREATURE_IMAGE_MAP["aeneas"] = "/creatures/energia/miniatura-aeneas-em-calamidade.png";
CREATURE_IMAGE_MAP["liber"] = "/creatures/energia/miniatura-liber-em-calamidade.png";
CREATURE_IMAGE_MAP["plautus"] = "/creatures/energia/miniatura-plautus-em-calamidade.png";
CREATURE_IMAGE_MAP["silenus"] = "/creatures/energia/miniatura-silenus-em-calamidade.png";

export type GeneralSymbolName = "calamidade" | "conhecimento" | "energia" | "medo" | "morte" | "outro-lado" | "sangue" | "sigilos" | "transcendencia";
export type SymbolThemeVariant = "dark" | "light";

export const GENERAL_SYMBOL_MAP: Record<GeneralSymbolName, Record<SymbolThemeVariant, string>> = {
  "calamidade": { dark: "/symbols/geral/calamidade.png", light: "/symbols/geral/calamidade-preto.png" },
  "conhecimento": { dark: "/symbols/geral/conhecimento.png", light: "/symbols/geral/conhecimento-preto.png" },
  "energia": { dark: "/symbols/geral/energia.png", light: "/symbols/geral/energia-preto.png" },
  "medo": { dark: "/symbols/geral/medo.png", light: "/symbols/geral/medo-preto.png" },
  "morte": { dark: "/symbols/geral/morte.png", light: "/symbols/geral/morte-preto.png" },
  "outro-lado": { dark: "/symbols/geral/outro-lado.png", light: "/symbols/geral/outro-lado-preto.png" },
  "sangue": { dark: "/symbols/geral/sangue.png", light: "/symbols/geral/sangue-preto.png" },
  "sigilos": { dark: "/symbols/geral/sigilos.png", light: "/symbols/geral/sigilos-preto.png" },
  "transcendencia": { dark: "/symbols/geral/transcendencia.png", light: "/symbols/geral/transcendencia-preto.png" }
};

export function getGeneralSymbol(name: GeneralSymbolName, variant: SymbolThemeVariant = "dark"): string {
  return GENERAL_SYMBOL_MAP[name][variant];
}

export const RITUAL_LIGHT_IMAGE_MAP: Record<string, string> = {
  "/rituals/alterar-memoria.png": "/rituals/alterar-memoria-em-preto.png",
  "/rituals/amaldicoar-arma-com-morte.png": "/rituals/amaldicoar-arma-com-morte-em-preto.png",
  "/rituals/amaldicoar-arma-com-sangue.png": "/rituals/amaldicoar-arma-com-sangue-em-preto.png",
  "/rituals/amaldicoar-tecnologia.png": "/rituals/amaldicoar-tecnologia-em-preto.png",
  "/rituals/ancora-temporal.png": "/rituals/ancora-temporal-em-preto.png",
  "/rituals/aprimoramento-mental.png": "/rituals/aprimoramento-mental-em-preto.png",
  "/rituals/armadura-de-sangue.png": "/rituals/armadura-de-sangue-em-preto.png",
  "/rituals/chamas-do-caos.png": "/rituals/chamas-do-caos-em-preto.png",
  "/rituals/cicatrizacao.png": "/rituals/cicatrizacao-em-preto.png",
  "/rituals/cineraria.png": "/rituals/cineraria-em-preto.png",
  "/rituals/coincidencia-forcada.png": "/rituals/coincidencia-forcada-em-preto.png",
  "/rituals/compreensao-paranormal.png": "/rituals/compreensao-paranormal-em-preto.png",
  "/rituals/consumir-manacial.png": "/rituals/consumir-manacial-em-preto.png",
  "/rituals/contato-paranormal.png": "/rituals/contato-paranormal-em-preto.png",
  "/rituals/controle-mental-absorcao.png": "/rituals/controle-mental-absorcao-em-preto.png",
  "/rituals/controle-mental-absorcao-2.png": "/rituals/controle-mental-absorcao-em-preto-2.png",
  "/rituals/controle-mental-emissao.png": "/rituals/controle-mental-emissao-em-preto.png",
  "/rituals/controle-mental-emissao-2.png": "/rituals/controle-mental-emissao-em-preto-2.png",
  "/rituals/convocacao-instantanea.png": "/rituals/convocacao-instantanea-em-preto.png",
  "/rituals/corpo-adaptado.png": "/rituals/corpo-adaptado-em-preto.png",
  "/rituals/decadencia.png": "/rituals/decadencia-em-preto.png",
  "/rituals/definhar.png": "/rituals/definhar-em-preto.png",
  "/rituals/desacelerar-impacto.png": "/rituals/desacelerar-impacto-em-preto.png",
  "/rituals/descarnar.png": "/rituals/descarnar-em-preto.png",
  "/rituals/distorcao-temporal.png": "/rituals/distorcao-temporal-em-preto.png",
  "/rituals/distorcer-aparencia.png": "/rituals/distorcer-aparencia-em-preto.png",
  "/rituals/eco-espiral.png": "/rituals/eco-espiral-em-preto.png",
  "/rituals/eletrocussao.png": "/rituals/eletrocussao-em-preto.png",
  "/rituals/enfeiticar.png": "/rituals/enfeiticar-em-preto.png",
  "/rituals/esconder-dos-olhos.png": "/rituals/esconder-dos-olhos-em-preto.png",
  "/rituals/espirais-da-perdicao.png": "/rituals/espirais-da-perdicao-em-preto.png",
  "/rituals/fisico-aprimorado.png": "/rituals/fisico-aprimorado-em-preto.png",
  "/rituals/forma-monstruosa.png": "/rituals/forma-monstruosa-em-preto.png",
  "/rituals/fortalecimento-sensorial.png": "/rituals/fortalecimento-sensorial-em-preto.png",
  "/rituals/hemofagia.png": "/rituals/hemofagia-em-preto.png",
  "/rituals/inexistir.png": "/rituals/inexistir-em-preto.png",
  "/rituals/involucro-de-carne.png": "/rituals/involucro-de-carne-em-preto.png",
  "/rituals/ligacao-telepatica-absorcao.png": "/rituals/ligacao-telepatica-absorcao-em-preto.png",
  "/rituals/ligacao-telepatica-emissao.png": "/rituals/ligacao-telepatica-emissao-em-preto.png",
  "/rituals/localizacao.png": "/rituals/localizacao-em-preto.png",
  "/rituals/luz.png": "/rituals/luz-em-preto.png",
  "/rituals/mergulho-mental.png": "/rituals/mergulho-mental-em-preto.png",
  "/rituals/miasma-entropico.png": "/rituals/miasma-entropico-em-preto.png",
  "/rituals/nuvem-de-cinzas.png": "/rituals/nuvem-de-cinzas-em-preto.png",
  "/rituals/odio-incontrolavel.png": "/rituals/odio-incontrolavel-em-preto.png",
  "/rituals/ouvir-os-surrurros.png": "/rituals/ouvir-os-surrurros-em-preto.png",
  "/rituals/paradoxo.png": "/rituals/paradoxo-em-preto.png",
  "/rituals/polarizacao-caotica.png": "/rituals/polarizacao-caotica-em-preto.png",
  "/rituals/possessao.png": "/rituals/possessao-em-preto.png",
  "/rituals/rejeitar-nevoa.png": "/rituals/rejeitar-nevoa-em-preto.png",
  "/rituals/salto-fantasma.png": "/rituals/salto-fantasma-em-preto.png",
  "/rituals/sopro-do-caos.png": "/rituals/sopro-do-caos-em-preto.png",
  "/rituals/tela-de-ruido.png": "/rituals/tela-de-ruido-em-preto.png",
  "/rituals/teletransporte.png": "/rituals/teletransporte-em-preto.png",
  "/rituals/terceiro-olho.png": "/rituals/terceiro-olho-em-preto.png",
  "/rituals/transfigurar-agua.png": "/rituals/transfigurar-agua-em-preto.png",
  "/rituals/transfusao-vital.png": "/rituals/transfusao-vital-em-preto.png",
  "/rituals/velocidade-mortal.png": "/rituals/velocidade-mortal-em-preto.png",
  "/rituals/vinculo-de-sangue-1.png": "/rituals/vinculo-de-sangue-1-em-preto.png",
  "/rituals/vinculo-de-sangue-2.png": "/rituals/vinculo-de-sangue-2-em-preto.png",
  "/rituals/vomitar-pestes.png": "/rituals/vomitar-pestes-em-preto.png",
  "/rituals/zerar-entropia.png": "/rituals/zerar-entropia-em-preto.png"
};

const SUPPLEMENT_PREFIX_RE =
  /^(lb|auc|mol|gdc|gc1|sah|as\d*|rs|ext|vo|ac|var|ameaca|criatura|ritual)-/;

function isDeadCreatureAsset(url: string): boolean {
  return /(-morto|-morta|cad-3fver|sem-cabeca)/i.test(url);
}

function creatureArtPriority(url: string): number {
  if (isDeadCreatureAsset(url)) return -100;
  if (url.includes("livro-de-regras") || url.includes("/arte-")) return 2;
  if (!url.includes("/miniatura-")) return 1;
  return 0;
}

function normalizeAssetName(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function stripSupplementPrefixes(slug: string): string {
  let current = slug;
  for (let i = 0; i < 4; i++) {
    const next = current.replace(SUPPLEMENT_PREFIX_RE, "");
    if (next === current) break;
    current = next;
  }
  return current;
}

function keysFor(value: string): string[] {
  const key = normalizeAssetName(value);
  if (!key) return [];
  const stripped = stripSupplementPrefixes(key);
  const withoutArticles = stripped.replace(/(^|-)(o|a|os|as)-/g, "$1").replace(/^-|-$/g, "");
  const withoutLeadingArticle = stripped.replace(/^(o|a|os|as)-/, "");
  const baseName = stripped.split(/-(?:variante|forma|versao|superior)-/)[0];
  const withoutParenthetical = stripSupplementPrefixes(
    normalizeAssetName(value.replace(/\([^)]*\)/g, ""))
  );
  const beforeDashVariant = stripSupplementPrefixes(
    normalizeAssetName(value.split(/[—–]/)[0])
  );
  const beforeDashNoArticle = beforeDashVariant.replace(/^(o|a|os|as)-/, "");
  return [
    ...new Set([
      key,
      stripped,
      withoutLeadingArticle,
      withoutArticles,
      baseName,
      withoutParenthetical,
      withoutParenthetical.replace(/^(o|a|os|as)-/, ""),
      beforeDashVariant,
      beforeDashNoArticle,
    ]),
  ].filter(Boolean);
}

function findAsset(
  value: { id?: string; name?: string } | string | null | undefined,
  map: Record<string, string>,
  preferLivingArt = false
): string | null {
  if (!value) return null;
  const candidates =
    typeof value === "string" ? [value] : [value.id ?? "", value.name ?? ""];

  // 1. Cascata exata (id completo -> id sem prefixo -> nome normalizado -> variante-base)
  for (const candidate of candidates) {
    for (const key of keysFor(candidate)) {
      const hit = map[key];
      if (hit && (!preferLivingArt || !isDeadCreatureAsset(hit))) {
        return hit;
      }
    }
  }

  // 2. Fallback por tokens priorizando arte oficial > miniatura viva (nunca -morto/-morta)
  const rawName = typeof value === "string" ? value : value.name ?? "";
  const tokens = rawName
    .split(/[—–(]/)[0]
    .split(/[^\p{L}\p{N}]+/u)
    .map(normalizeAssetName)
    .filter(
      (word) =>
        word.length > 2 && !["dos", "das", "com", "uma", "uns"].includes(word)
    );

  if (tokens.length >= 1) {
    let best: { url: string; score: number; priority: number } | null = null;
    for (const [key, url] of Object.entries(map)) {
      if (preferLivingArt && isDeadCreatureAsset(url)) continue;
      const words = key
        .split("-")
        .filter(
          (word) =>
            word.length > 2 &&
            ![
              "miniatura",
              "arte",
              "livro",
              "regras",
              "brilhando",
              "transformada",
              "transformado",
              "morto",
              "morta",
            ].includes(word)
        );
      const shared = tokens.filter((word) => words.includes(word)).length;
      const score = shared / tokens.length;
      const qualifies =
        shared > 0 &&
        (tokens.length > 1 ? score >= 0.84 : tokens[0].length >= 5 && score === 1);
      if (qualifies) {
        const priority = preferLivingArt ? creatureArtPriority(url) : 0;
        if (
          !best ||
          score > best.score ||
          (score === best.score && priority > best.priority)
        ) {
          best = { url, score, priority };
        }
      }
    }
    if (best) return best.url;
  }

  return null;
}

export interface CreatureVariantOption {
  id: string;
  label: string;
  src: string;
}

export type CreatureTokenOption = CreatureVariantOption;

export const CREATURE_VARIANTS_MAP: Record<string, CreatureVariantOption[]> = {
  // Relíquias da Calamidade
  "o-diabo": [
    { id: "normal", label: "Miniatura Oficial", src: "/creatures/sangue/miniatura-o-diabo-em-calamidade.png" },
  ],
  "deus-da-morte": [
    { id: "livro", label: "Arte do Livro", src: "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png" },
    { id: "miniatura", label: "Miniatura (OSNF)", src: "/creatures/morte/miniatura-deus-da-morte-em-o-segredo-na-floresta.png" },
  ],
  magistrada: [
    { id: "normal", label: "Miniatura Oficial", src: "/creatures/conhecimento/miniatura-a-magistrada-em-desconjuracao.png" },
  ],
  anfitriao: [
    { id: "anfitriao", label: "O Anfitrião", src: "/creatures/energia/miniatura-o-anfitriao-em-calamidade.png" },
    { id: "amphitruo", label: "Amphitruo", src: "/creatures/energia/miniatura-amphitruo-em-calamidade.png" },
    { id: "aeneas", label: "Aeneas", src: "/creatures/energia/miniatura-aeneas-em-calamidade.png" },
    { id: "liber", label: "Liber", src: "/creatures/energia/miniatura-liber-em-calamidade.png" },
    { id: "plautus", label: "Plautus", src: "/creatures/energia/miniatura-plautus-em-calamidade.png" },
    { id: "silenus", label: "Silenus", src: "/creatures/energia/miniatura-silenus-em-calamidade.png" },
  ],

  // Conhecimento
  existido: [
    { id: "livro", label: "Arte Oficial", src: "/creatures/conhecimento/arte-do-existido-no-livro-de-regras.png" },
    { id: "flutuante", label: "Flutuante", src: "/creatures/conhecimento/miniatura-existido-flutuante-em-desconjura3fo.png" },
    { id: "flutuante-brilhando", label: "Flutuante (Brilhando)", src: "/creatures/conhecimento/miniatura-existido-flutuante-brilhando-em-desconjura3fo.png" },
    { id: "musculoso", label: "Musculoso", src: "/creatures/conhecimento/miniatura-existido-musculoso-masculino-em-desconjura3fo.png" },
    { id: "musculoso-brilhando", label: "Musculoso (Brilhando)", src: "/creatures/conhecimento/miniatura-existido-musculoso-masculino-brilhando-em-desconjura3fo.png" },
    { id: "obeso-feminino", label: "Obeso (Feminino)", src: "/creatures/conhecimento/miniatura-existido-obeso-feminino-em-desconjura3fo.png" },
    { id: "obeso-feminino-brilhando", label: "Obeso Fem. (Brilhando)", src: "/creatures/conhecimento/miniatura-existido-obeso-feminino-brilhando-em-desconjura3fo.png" },
    { id: "obeso-masculino", label: "Obeso (Masculino)", src: "/creatures/conhecimento/miniatura-existido-obeso-masculino-em-desconjura3fo.png" },
    { id: "obeso-masculino-brilhando", label: "Obeso Masc. (Brilhando)", src: "/creatures/conhecimento/miniatura-existido-obeso-masculino-brilhando-em-desconjura3fo.png" },
    { id: "masculino-morto", label: "Masculino (Morto)", src: "/creatures/conhecimento/miniatura-existido-masculino-morto-em-desconjura3fo.png" },
    { id: "musculoso-morto", label: "Musculoso (Morto)", src: "/creatures/conhecimento/miniatura-existido-musculoso-masculino-morto-em-desconjura3fo.png" },
    { id: "obeso-feminino-morto", label: "Obeso Fem. (Morta)", src: "/creatures/conhecimento/miniatura-existido-obeso-feminino-morto-em-desconjura3fo.png" },
    { id: "obeso-masculino-morto", label: "Obeso Masc. (Morto)", src: "/creatures/conhecimento/miniatura-existido-obeso-masculino-nu-morto-em-desconjura3fo.png" },
  ],
  "parasita-de-culpa": [
    { id: "livro", label: "Arte Oficial", src: "/creatures/conhecimento/arte-do-parasita-de-culpa-no-livro-de-regras.png" },
    { id: "miniatura", label: "Miniatura (OSNF)", src: "/creatures/conhecimento/miniatura-parasita-de-culpa-em-o-segredo-na-floresta.png" },
  ],

  // Energia
  "perturbado-de-energia": [
    { id: "vermelho", label: "Vermelho", src: "/creatures/energia/miniatura-perturbado-de-energia-avermelhado-em-desconjura3fo.png" },
    { id: "azul", label: "Azul", src: "/creatures/energia/miniatura-perturbado-de-energia-azul-em-desconjura3fo.png" },
    { id: "rosa", label: "Rosa", src: "/creatures/energia/miniatura-perturbado-de-energia-rosa-em-desconjura3fo.png" },
    { id: "roxo", label: "Roxo", src: "/creatures/energia/miniatura-perturbado-de-energia-roxo-em-desconjura3fo.png" },
    { id: "duas-cabecas", label: "Duas Cabeças", src: "/creatures/energia/miniatura-perturbado-de-energia-duas-cabecas.png" },
    { id: "tres", label: "Três", src: "/creatures/energia/miniatura-perturbado-de-energia-tr3fas-em-desconjura3fo.png" },
  ],
  sukkalgir: [
    { id: "normal", label: "Normal", src: "/creatures/energia/miniatura-sukkalgir-em-desconjura3fo.png" },
    { id: "transformada", label: "Transformada", src: "/creatures/energia/miniatura-sukkalgir-transformada-em-desconjura3fo.png" },
  ],
  viajante: [
    { id: "normal", label: "Miniatura", src: "/creatures/energia/miniatura-viajante-em-desconjura3fo.png" },
    { id: "silhueta", label: "Silhueta", src: "/creatures/energia/miniatura-viajante-silhueta-em-desconjura3fo.png" },
    { id: "morto", label: "Morto", src: "/creatures/energia/miniatura-viajante-morto-em-desconjura3fo.png" },
  ],

  // Morte
  aracnasita: [
    { id: "livro", label: "Arte Oficial", src: "/creatures/morte/arte-da-aracnasita-no-livro-de-regras.png" },
    { id: "miniatura", label: "Aranha Gigante", src: "/creatures/morte/miniatura-aranha-preta-gigante-em-o-segredo-na-floresta.png" },
  ],
  "carnical-preto-da-morte": [
    { id: "livro", label: "Arte Oficial", src: "/creatures/morte/arte-do-carnical-preto-da-morte-no-livro-de-regras.png" },
    { id: "miniatura", label: "Miniatura (OSNF)", src: "/creatures/morte/miniatura-carni-3fal-preto-em-o-segredo-na-floresta.png" },
  ],
  enraizado: [
    { id: "livro", label: "Arte Oficial", src: "/creatures/morte/arte-do-enraizado-no-livro-de-regras.png" },
    { id: "miniatura", label: "Miniatura (OSNF)", src: "/creatures/morte/miniatura-enraizado-em-o-segredo-na-floresta.png" },
    { id: "morto", label: "Morto", src: "/creatures/morte/miniatura-enraizado-morto-em-o-segredo-na-floresta.png" },
  ],
  escutado: [
    { id: "normal", label: "Normal", src: "/creatures/morte/miniatura-escutado-em-desconjura3fo.png" },
    { id: "sem-cabeca", label: "Sem Cabeça", src: "/creatures/morte/miniatura-escutado-sem-cabeca.png" },
    { id: "morto", label: "Morto", src: "/creatures/morte/miniatura-escutado-morto-em-desconjura3fo.png" },
  ],
  marionete: [
    { id: "normal", label: "Normal", src: "/creatures/morte/miniatura-da-marionete-em-calamidade.png" },
    { id: "morta", label: "Morta", src: "/creatures/morte/miniatura-da-marionete-morta-em-calamidade.png" },
  ],
  "mumia-xipofaga": [
    { id: "xipofaga", label: "Normal", src: "/creatures/morte/miniatura-m3fpaga-em-calamidade.png" },
    { id: "mumia", label: "Múmia", src: "/creatures/morte/miniatura-m-3fmia-em-calamidade.png" },
    { id: "amalgamada", label: "Amalgamada", src: "/creatures/morte/miniatura-m-3fmia-amalgamada-em-calamidade.png" },
    { id: "xipofaga-morta", label: "Xipófaga (Morta)", src: "/creatures/morte/miniatura-m3fpaga-morta-em-calamidade.png" },
    { id: "mumia-morta", label: "Múmia (Morta)", src: "/creatures/morte/miniatura-m-3fmia-morta-em-calamidade.png" },
    { id: "amalgamada-morta", label: "Amalgamada (Morta)", src: "/creatures/morte/miniatura-m-3fmia-amalgamada-morta-em-calamidade.png" },
  ],
  nidere: [
    { id: "livro", label: "Arte Oficial", src: "/creatures/morte/nidere-no-livro-de-regras.png" },
    { id: "miniatura", label: "Miniatura (OSNF)", src: "/creatures/morte/miniatura-nidere-em-o-segredo-na-floresta.png" },
  ],
  succ: [
    { id: "livro", label: "Arte Oficial", src: "/creatures/morte/arte-do-succ-no-livro-de-regras.png" },
    { id: "miniatura", label: "Miniatura (OSNF)", src: "/creatures/morte/miniatura-succ-em-o-segredo-na-floresta.png" },
  ],
  cabecao: [
    { id: "normal", label: "Miniatura", src: "/creatures/morte/miniatura-cabe3f-3fo.png" },
    { id: "token", label: "Token Cabeça", src: "/creatures/morte/miniatura-cabeca-token.png" },
  ],

  // Sangue
  carente: [
    { id: "normal", label: "Normal", src: "/creatures/sangue/miniatura-carente-em-calamidade.png" },
    { id: "crianca", label: "Criança", src: "/creatures/sangue/miniatura-carente-crian-3fa-em-calamidade.png" },
    { id: "morto", label: "Morto", src: "/creatures/sangue/miniatura-carente-morto-em-calamidade.png" },
  ],
  "dama-de-sangue": [
    { id: "oficial", label: "Arte Oficial", src: "/creatures/sangue/arte-da-dama-de-sangue-em-os-espinhos-da-aurora-escarlate.png" },
    { id: "miniatura", label: "Miniatura", src: "/creatures/sangue/miniatura-dama-de-sangue-em-espinhos-da-aurora-escarlate.png" },
  ],
  "enpap-x": [
    { id: "normal", label: "Normal", src: "/creatures/sangue/miniatura-enpap-x-em-desconjura3fo.png" },
    { id: "transformado", label: "Transformado", src: "/creatures/sangue/miniatura-enpap-x-transformado-em-desconjura3fo.png" },
    { id: "morto", label: "Morto", src: "/creatures/sangue/miniatura-enpap-x-morto-em-desconjura3fo.png" },
  ],
  minotauro: [
    { id: "normal", label: "Normal", src: "/creatures/sangue/miniatura-minotauro-em-calamidade.png" },
    { id: "morto", label: "Morto", src: "/creatures/sangue/miniatura-minotauro-morto-em-calamidade.png" },
  ],
  "tita-de-sangue": [
    { id: "livro", label: "Arte do Livro", src: "/creatures/sangue/variacao-zumbi-de-sangue-colossal-no-livro-de-regras.png" },
    { id: "patrizia", label: "Patrizia Leone", src: "/creatures/sangue/miniatura-patrizia-leone-transformada-em-zumbi-de-sangue-colossal.png" },
    { id: "morto", label: "Morto", src: "/creatures/sangue/miniatura-zumbi-colossal-morto-em-calamidade.png" },
  ],
  "zumbi-de-sangue-bestial": [
    { id: "oficial", label: "Arte Oficial", src: "/creatures/sangue/bestial-em-desconjuracao.png" },
    { id: "miniatura", label: "Miniatura Bestial", src: "/creatures/sangue/miniatura-bestial-em-desconjura3fo.png" },
    { id: "rana", label: "Rana Bestial", src: "/creatures/sangue/miniatura-rana-transforma-em-bestial-em-calamidade.png" },
  ],
  "zumbi-de-sangue": [
    { id: "classico", label: "Normal", src: "/creatures/sangue/miniatura-zumbi-de-sangue-em-desconjura3fo.png" },
    { id: "var2", label: "Variação 2", src: "/creatures/sangue/miniatura-zumbi-de-sangue-segunda-varia3fo-em-desconjura3fo.png" },
    { id: "var3", label: "Variação 3", src: "/creatures/sangue/miniatura-zumbi-de-sangue-terceira-varia3fo-em-desconjura3fo.png" },
    { id: "armadurado", label: "Armadurado", src: "/creatures/sangue/miniatura-zumbi-de-sangue-com-armadura-em-calamidade.png" },
    { id: "armadurado-v2", label: "Prisioneiro / Armadurado V2", src: "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png" },
    { id: "espinhos", label: "Com Espinhos", src: "/creatures/sangue/miniatura-zumbi-de-sangue-com-espinhos.png" },
    { id: "dentado", label: "Dentado", src: "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png" },
    { id: "parcial", label: "Parcial", src: "/creatures/sangue/miniatura-zumbi-de-sangue-parcial-em-calamidade.png" },
    { id: "semi-2", label: "Semi-Transformado 1", src: "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png" },
    { id: "semi-3", label: "Semi-Transformado 2", src: "/creatures/sangue/miniatura-zumbi-semi-transformado-3-em-calamidade.png" },
    { id: "elza", label: "Elza", src: "/creatures/sangue/miniatura-elza-zumbi-de-sangue-em-calamidade.png" },
    { id: "morto", label: "Morto", src: "/creatures/sangue/miniatura-zumbi-de-sangue-desconhecido-morto-em-calamidade.png" },
    { id: "armadurado-morto", label: "Armadurado (Morto)", src: "/creatures/sangue/miniatura-zumbi-de-sangue-armadurado-morto-em-calamidade.png" },
    { id: "dentado-morto", label: "Dentado (Morto)", src: "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png" },
    { id: "espinhento-morto", label: "Espinhento (Morto)", src: "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png" },
    { id: "semi-morto", label: "Semi-Transformado (Morto)", src: "/creatures/sangue/miniatura-zumbi-semi-transformado-3-morto-em-calamidade.png" },
    { id: "cadaver-elza", label: "Cadáver Elza", src: "/creatures/sangue/miniatura-cad-3fver-da-elza-zumbi-de-sangue.png" },
  ],
};

// Sinônimos de chaves no mapa de variações
const VARIANT_KEY_ALIASES: Record<string, string> = {
  diabo: "o-diabo",
  "trono-de-sangue": "o-diabo",
  trono: "o-diabo",
  "reliquia-de-sangue": "o-diabo",
  "o-deus-da-morte": "deus-da-morte",
  "parasita-de-dimensoes": "deus-da-morte",
  "reliquia-de-morte": "deus-da-morte",
  "a-magistrada": "magistrada",
  "mascara-do-desespero": "magistrada",
  "a-magistrada-mascara-do-desespero": "magistrada",
  "reliquia-de-conhecimento": "magistrada",
  "o-anfitriao": "anfitriao",
  "o-anfitriao-reliquia-de-energia": "anfitriao",
  "chama-anarquica": "anfitriao",
  "reliquia-de-energia": "anfitriao",
  amphitruo: "anfitriao",
  aeneas: "anfitriao",
  liber: "anfitriao",
  plautus: "anfitriao",
  silenus: "anfitriao",
  "carnical-preto": "carnical-preto-da-morte",
  bestial: "zumbi-de-sangue-bestial",
  "zumbi-de-sangue-colossal": "tita-de-sangue",
};

function labelForCreatureAsset(src: string): string {
  if (src.includes("livro-de-regras")) return "Arte do Livro";
  if (src.includes("/arte-") || !src.includes("/miniatura-")) return "Arte Oficial";
  if (/(-morto|-morta)/i.test(src)) return "Morto";
  if (/transformad/i.test(src)) return "Transformado";
  return "Miniatura";
}

export function getCreatureVariants(
  creature: { id?: string; name?: string } | string | null | undefined
): CreatureVariantOption[] {
  const primary = getCreatureImage(creature);
  if (!primary) return [];

  const candidates =
    typeof creature === "string"
      ? [creature]
      : [creature?.id ?? "", creature?.name ?? ""];

  let extra: CreatureVariantOption[] = [];
  for (const candidate of candidates) {
    for (const key of keysFor(candidate)) {
      const canonical = VARIANT_KEY_ALIASES[key] ?? key;
      if (CREATURE_VARIANTS_MAP[canonical]) {
        extra = CREATURE_VARIANTS_MAP[canonical];
        break;
      }
    }
    if (extra.length > 0) break;
  }

  // Fallback para variantes de Zumbi de Sangue (ex.: Prisioneiro, Espinhento, Robusto)
  if (extra.length === 0) {
    const joined = candidates.map(normalizeAssetName).join(" ");
    if (joined.includes("bestial")) {
      extra = CREATURE_VARIANTS_MAP["zumbi-de-sangue-bestial"];
    } else if (joined.includes("zumbi")) {
      extra = CREATURE_VARIANTS_MAP["zumbi-de-sangue"];
    }
  }

  const seen = new Set<string>();
  const primaryMatch = extra.find((item) => item.src === primary);
  const result: CreatureVariantOption[] = [
    {
      id: primaryMatch?.id ?? "principal",
      label: primaryMatch?.label ?? labelForCreatureAsset(primary),
      src: primary,
    },
  ];
  seen.add(primary);

  for (const item of extra) {
    if (!seen.has(item.src)) {
      seen.add(item.src);
      result.push(item);
    }
  }

  return result;
}

export const getCreatureTokens = getCreatureVariants;

export function getCreatureImage(
  creature: { id?: string; name?: string } | string | null | undefined
): string | null {
  return findAsset(creature, CREATURE_IMAGE_MAP, true);
}

export function getRitualImage(
  ritual: { id?: string; name?: string; element?: string } | string | null | undefined,
  variant: SymbolThemeVariant = "dark"
): string | null {
  if (!ritual) return null;
  let image: string | null = null;

  // Caso especial: Amaldiçoar Arma com elemento específico (ex.: Morte vs Sangue)
  if (typeof ritual !== "string" && ritual.element && ritual.name) {
    const element = normalizeAssetName(ritual.element);
    const name = normalizeAssetName(ritual.name);
    if (name === "amaldicoar-arma" && element && element !== "variavel") {
      image =
        RITUAL_IMAGE_MAP[`${name}-com-${element}`] ??
        RITUAL_IMAGE_MAP[`${name}-${element}`] ??
        null;
    }
  }

  if (!image) {
    image = findAsset(ritual, RITUAL_IMAGE_MAP, false);
  }

  if (!image && typeof ritual !== "string" && ritual.element && ritual.name) {
    const element = normalizeAssetName(ritual.element);
    const name = normalizeAssetName(ritual.name);
    image =
      RITUAL_IMAGE_MAP[`${name}-com-${element}`] ??
      RITUAL_IMAGE_MAP[`${name}-${element}`] ??
      null;
  }

  if (!image) return null;
  return variant === "light" ? RITUAL_LIGHT_IMAGE_MAP[image] ?? image : image;
}
