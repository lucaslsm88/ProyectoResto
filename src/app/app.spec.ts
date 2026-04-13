import {TestBed} from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {App} from './app';
import { AuthService } from './core/services/auth.service';
import { signal } from '@angular/core';

describe('App', () => {
  let mockAuthService: any;

  beforeEach(async () => {
    mockAuthService = {
      isAuthReady: signal(true),
      currentUser: signal(null)
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: AuthService, useValue: mockAuthService }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should default to client view mode', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.viewMode()).toBe('client');
  });
});
