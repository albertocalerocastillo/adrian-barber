/** Rutas de la web. */
export enum RouteEnum {
  Home = '/',
  Booking = '/reserva',
  Admin = '/admin',
  Panel = '/panel',
  LegalNotice = '/aviso-legal',
  Privacy = '/privacidad',
  Cookies = '/cookies',
  // Un corte de la galería, abierto en grande (lo que se comparte).
  Corte = '/corte/:id',
  // Página de un estilo (para Google).
  Estilo = '/cortes/:slug',
  NotFound = '*',
}
