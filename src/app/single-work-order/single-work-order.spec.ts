import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SingleWorkOrder } from './single-work-order';

describe('SingleWorkOrder', () => {
  let component: SingleWorkOrder;
  let fixture: ComponentFixture<SingleWorkOrder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SingleWorkOrder],
    }).compileComponents();

    fixture = TestBed.createComponent(SingleWorkOrder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
