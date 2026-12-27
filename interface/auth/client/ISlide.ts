export interface ISlide {
  id: string;
  // Texto alternativo da foto.
  alt: string;
  // Caminho da foto em /public. A foto cobre todo o hero.
  imagem: string;
  titulo: string;
  // Título curto para telas de até 767px. Sem ele, vale o titulo.
  tituloMobile?: string;
  descricao: string;
}
