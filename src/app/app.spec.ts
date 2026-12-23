import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { DashboardResponse } from './services/dashboard.service';

const API_URL = 'https://demo-java-bff.onrender.com/api/dashboard';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the app and show loading state while waiting for Render', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance).toBeTruthy();
    expect(compiled.textContent).toContain('Despertando servidor en Render...');

    httpMock.expectOne(API_URL).flush({
      perfil: { nombre: 'Ana Pérez', ciudad: 'Bogotá' },
      ultimosTitulos: [],
      totalRegistros: 0,
    });
  });

  it('should render dashboard data returned by the API', () => {
    const mockResponse: DashboardResponse = {
      perfil: { nombre: 'Ana Pérez', ciudad: 'Bogotá' },
      ultimosTitulos: [
        { id: 10, titulo: 'Primer registro' },
        { id: 11, titulo: 'Segundo registro' },
      ],
      totalRegistros: 42,
    };

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne(API_URL).flush(mockResponse);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Ana Pérez');
    expect(compiled.textContent).toContain('Bogotá');
    expect(compiled.textContent).toContain('42');
    expect(compiled.textContent).toContain('#10');
    expect(compiled.textContent).toContain('Primer registro');
    expect(compiled.textContent).toContain('Segundo registro');
  });

  it('should show error state and allow retrying', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock
      .expectOne(API_URL)
      .flush('Error', { status: 503, statusText: 'Service Unavailable' });
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No se pudieron cargar los datos');
    expect(compiled.textContent).toContain('HTTP 503');

    const retryButton = compiled.querySelector('.btn-primary') as HTMLButtonElement;
    retryButton.click();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Despertando servidor en Render...');

    httpMock.expectOne(API_URL).flush({
      perfil: { nombre: 'Luis Gómez', ciudad: 'Medellín' },
      ultimosTitulos: [{ id: 1, titulo: 'Recuperado' }],
      totalRegistros: 5,
    });
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Luis Gómez');
    expect(compiled.textContent).toContain('Recuperado');
  });
});
