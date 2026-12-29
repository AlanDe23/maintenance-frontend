import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReporteSemanal } from './reporte-semanal';

describe('ReporteSemanal', () => {
  let component: ReporteSemanal;
  let fixture: ComponentFixture<ReporteSemanal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReporteSemanal],
    }).compileComponents();

    fixture = TestBed.createComponent(ReporteSemanal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
