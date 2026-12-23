import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Perfil {
  nombre: string;
  ciudad: string;
}

export interface TituloItem {
  id: number;
  titulo: string;
}

export interface DashboardResponse {
  perfil: Perfil;
  ultimosTitulos: TituloItem[];
  totalRegistros: number;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://demo-java-bff.onrender.com/api/dashboard';

  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(this.apiUrl);
  }
}
