import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/components/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'hoteles',
    loadComponent: () =>
      import('./features/hotels/components/hotel-list.component').then(m => m.HotelListComponent)
  },
  {
    path: 'hoteles/:id/habitaciones',
    loadComponent: () =>
      import('./features/rooms/components/room-list.component').then(m => m.RoomListComponent)
  },
  {
    path: 'disponibilidad',
    loadComponent: () =>
      import('./features/availability/components/availability.component').then(m => m.AvailabilityComponent)
  },
  {
    path: 'reservas',
    loadComponent: () =>
      import('./features/reservations/components/reservation-list.component').then(m => m.ReservationListComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];