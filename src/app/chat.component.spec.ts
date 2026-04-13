import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChatComponent } from './chat.component';
import { ChatService } from './core/services/chat.service';
import { signal } from '@angular/core';

describe('ChatComponent', () => {
  let component: ChatComponent;
  let fixture: ComponentFixture<ChatComponent>;
  let mockChatService: any;

  beforeEach(async () => {
    mockChatService = {
      sendMessage: vi.fn().mockResolvedValue('Respuesta simulada del bot')
    };

    await TestBed.configureTestingModule({
      imports: [ChatComponent],
      providers: [
        { provide: ChatService, useValue: mockChatService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with a welcome message', () => {
    const messages = component.messages();
    expect(messages.length).toBe(1);
    expect(messages[0].role).toBe('bot');
    expect(messages[0].text).toContain('¡Hola! Soy tu asistente virtual.');
  });

  it('should add user message and call chat service when sending a message', async () => {
    component.inputText.set('Hola bot');
    await component.sendMessage();

    const messages = component.messages();
    expect(messages.length).toBe(3); // Welcome + User + Bot
    expect(messages[1].role).toBe('user');
    expect(messages[1].text).toBe('Hola bot');
    
    expect(mockChatService.sendMessage).toHaveBeenCalledWith('Hola bot', expect.any(Array));
    
    expect(messages[2].role).toBe('bot');
    expect(messages[2].text).toBe('Respuesta simulada del bot');
  });

  it('should not send empty messages', async () => {
    component.inputText.set('   ');
    await component.sendMessage();

    expect(component.messages().length).toBe(1);
    expect(mockChatService.sendMessage).not.toHaveBeenCalled();
  });
});
