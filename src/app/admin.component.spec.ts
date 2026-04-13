import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AdminComponent } from './admin.component';
import { AuthService } from './core/services/auth.service';
import { FirestoreService } from './core/services/firestore.service';
import { signal } from '@angular/core';

describe('AdminComponent', () => {
  let component: AdminComponent;
  let fixture: ComponentFixture<AdminComponent>;
  let mockAuthService: any;
  let mockFirestoreService: any;

  beforeEach(async () => {
    mockAuthService = {
      currentUser: signal({ name: 'Admin', email: 'admin@test.com', uid: '123', role: 'admin' }),
      logout: vi.fn()
    };

    mockFirestoreService = {
      settings: signal({ name: 'Test Resto' }),
      dailyInfoList: signal([]),
      usersList: signal([]),
      listenToUsers: vi.fn(),
      updateSettings: vi.fn().mockResolvedValue(undefined),
      addDailyInfo: vi.fn().mockResolvedValue(undefined),
      toggleDailyInfo: vi.fn().mockResolvedValue(undefined),
      deleteDailyInfo: vi.fn().mockResolvedValue(undefined),
      deleteUser: vi.fn().mockResolvedValue(undefined)
    };

    await TestBed.configureTestingModule({
      imports: [AdminComponent],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: FirestoreService, useValue: mockFirestoreService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load settings on init', () => {
    expect(component.settingsForm.name).toBe('Test Resto');
    expect(mockFirestoreService.listenToUsers).toHaveBeenCalled();
  });

  it('should save settings', async () => {
    component.settingsForm.name = 'New Name';
    await component.saveSettings();
    expect(mockFirestoreService.updateSettings).toHaveBeenCalledWith({ name: 'New Name' });
  });

  it('should add daily info', async () => {
    component.newInfoText = 'Test info';
    await component.addInfo();
    expect(mockFirestoreService.addDailyInfo).toHaveBeenCalledWith('Test info');
    expect(component.newInfoText).toBe('');
  });

  it('should logout', () => {
    component.logout();
    expect(mockAuthService.logout).toHaveBeenCalled();
  });
});
