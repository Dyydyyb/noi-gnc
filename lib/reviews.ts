export interface Review {
  id: string;
  author: string;
  vehicle?: string;
  rating: number;
  comment: string;
  date?: string;
}

// Arranca vacío a propósito: NO inventar reseñas.
// Cuando haya opiniones reales de clientes, agregarlas acá y la sección se mostrará automáticamente.
export const reviews: Review[] = [];
