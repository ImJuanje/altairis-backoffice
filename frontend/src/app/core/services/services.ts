import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TipoHabitacion, Disponibilidad, Reserva, PageResponse, DashboardStats } from '../models/models';

@Injectable({ providedIn: 'root' })
export class TipoHabitacionService {
  private url = `${environment.apiUrl}/tipos-habitacion`;
  constructor(private http: HttpClient) {}

  getByHotel(hotelId: number): Observable<TipoHabitacion[]> {
    return this.http.get<TipoHabitacion[]>(this.url, { params: { hotelId } });
  }

  create(dto: any): Observable<TipoHabitacion> {
    return this.http.post<TipoHabitacion>(this.url, dto);
  }

  update(id: number, dto: any): Observable<TipoHabitacion> {
    return this.http.put<TipoHabitacion>(`${this.url}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class DisponibilidadService {
  private url = `${environment.apiUrl}/disponibilidad`;
  constructor(private http: HttpClient) {}

  getByHotelAndFechas(hotelId: number, desde: string, hasta: string): Observable<Disponibilidad[]> {
    const params = new HttpParams()
      .set('hotelId', hotelId)
      .set('desde', desde)
      .set('hasta', hasta);
    return this.http.get<Disponibilidad[]>(this.url, { params });
  }

  save(dto: any): Observable<Disponibilidad> {
    return this.http.post<Disponibilidad>(this.url, dto);
  }

  update(id: number, dto: any): Observable<Disponibilidad> {
    return this.http.put<Disponibilidad>(`${this.url}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class ReservaService {
  private url = `${environment.apiUrl}/reservas`;
  constructor(private http: HttpClient) {}

  getAll(filters: any = {}, page = 0, size = 20): Observable<PageResponse<Reserva>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (filters.hotelId) params = params.set('hotelId', filters.hotelId);
    if (filters.estado) params = params.set('estado', filters.estado);
    if (filters.desde) params = params.set('desde', filters.desde);
    if (filters.hasta) params = params.set('hasta', filters.hasta);
    return this.http.get<PageResponse<Reserva>>(this.url, { params });
  }

  create(dto: any): Observable<Reserva> {
    return this.http.post<Reserva>(this.url, dto);
  }

  updateEstado(id: number, estado: string): Observable<Reserva> {
    return this.http.patch<Reserva>(`${this.url}/${id}/estado`, { estado });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  getDashboard(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.url}/dashboard`);
  }
}