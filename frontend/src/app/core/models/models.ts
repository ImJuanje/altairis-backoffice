export interface Hotel {
  id: number;
  nombre: string;
  pais: string;
  ciudad: string;
  categoria: number;
  direccion: string;
  activo: boolean;
}

export interface TipoHabitacion {
  id: number;
  hotel: Hotel;
  nombre: string;
  descripcion: string;
  capacidad: number;
  precioPorNoche: number;
}

export interface Disponibilidad {
  id: number;
  tipoHabitacion: TipoHabitacion;
  fecha: string;
  totalHabitaciones: number;
  habitacionesDisponibles: number;
}

export type EstadoReserva = 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';

export interface Reserva {
  id: number;
  hotel: Hotel;
  tipoHabitacion: TipoHabitacion;
  nombreCliente: string;
  email: string;
  fechaEntrada: string;
  fechaSalida: string;
  estado: EstadoReserva;
  precioTotal: number;
  fechaCreacion: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface DashboardStats {
  checkInsHoy: number;
  checkOutsHoy: number;
  reservasPendientes: number;
  reservasConfirmadas: number;
  totalReservas: number;
}