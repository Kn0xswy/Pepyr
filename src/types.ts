export type ChatType = 'personal' | 'group' | 'channel' | 'bot';

export interface Reaction {
  emoji: string;
  count: number;
  userReacted: boolean;
}

export interface Attachment {
  type: 'image' | 'audio' | 'file';
  url: string;
  name: string;
  size?: string;
  duration?: number; // for audio
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'other' | 'system' | string; // 'user' is the logged-in client; other is the chat partner/bot
  senderName: string;
  timestamp: string; // ISO or local time representation
  status: 'sent' | 'delivered' | 'read';
  reactions?: Reaction[];
  attachment?: Attachment;
  isSticker?: boolean;
}

export interface Chat {
  id: string;
  name: string;
  avatarColor: string; // Tailwind bg color class
  avatarText: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  type: ChatType;
  description: string;
  isOnline?: boolean;
  typingState?: string; // e.g. "печать..." or undefined
  pinned?: boolean;
  username?: string; // Telegram public handle starting with @
  messages: Message[];
}

export interface Wallpaper {
  id: string;
  name: string;
  css: string;
  pattern?: boolean;
  isDark: boolean;
}

export interface UserProfile {
  id: string; // unique ID like PPR-4821
  name: string;
  username: string;
  bio: string;
  avatarColor: string;
  soundEnabled: boolean;
  wallpaperId: string;
  role: 'Creator' | 'Administrator' | 'Premium User' | 'User';
}
