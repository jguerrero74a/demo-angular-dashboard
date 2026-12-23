import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardResponse, DashboardService } from './services/dashboard.service';

@Component({
  imports: [],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dashboard = signal<DashboardResponse | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly iniciales = computed(() => {
    const nombre = this.dashboard()?.perfil?.nombre?.trim();
    if (!nombre) {
      return '??';
    }
    return nombre
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte.charAt(0).toUpperCase())
      .join('');
  });

  ngOnInit(): void {
    this.cargarDashboard();
  }

  protected cargarDashboard(): void {
    this.loading.set(true);
    this.error.set(null);

    this.dashboardService
      .getDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.dashboard.set(data);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(this.obtenerMensajeError(err));
          this.loading.set(false);
        },
      });
  }

  private obtenerMensajeError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'No se pudo conectar con la API en Render. Verifica tu conexión o si el servidor tardó demasiado en responder.';
    }
    return `Error al consultar el dashboard (HTTP ${err.status}). Intenta nuevamente en unos segundos.`;
  }
}
