import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Hotel, PageResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class HotelService {
  private url = `${environment.apiUrl}/hoteles`;

  constructor(private http: HttpClient) {}

  getAll(filters: any = {}, page = 0, size = 20): Observable<PageResponse<Hotel>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (filters.nombre) params = params.set('nombre', filters.nombre);
    if (filters.ciudad) params = params.set('ciudad', filters.ciudad);
    if (filters.pais) params = params.set('pais', filters.pais);
    if (filters.activo !== undefined && filters.activo !== null)
      params = params.set('activo', filters.activo);
    return this.http.get<PageResponse<Hotel>>(this.url, { params });
  }

  getById(id: number): Observable<Hotel> {
    return this.http.get<Hotel>(`${this.url}/${id}`);
  }

  create(hotel: Partial<Hotel>): Observable<Hotel> {
    return this.http.post<Hotel>(this.url, hotel);
  }

  update(id: number, hotel: Partial<Hotel>): Observable<Hotel> {
    return this.http.put<Hotel>(`${this.url}/${id}`, hotel);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}