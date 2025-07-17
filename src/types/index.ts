// src/types/index.ts
export type Sender = 'user' | 'wizard';
export interface Message {
    sender: Sender;
    text: string;
}