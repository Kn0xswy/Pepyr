import { Chat, Wallpaper } from "../types";

export const WALLPAPERS: Wallpaper[] = [
  {
    id: "classic",
    name: "Telegram Classic",
    css: "background: linear-gradient(135deg, #eef2f7 0%, #dfe7f0 100%)",
    pattern: true,
    isDark: false
  },
  {
    id: "dark-cosmic",
    name: "Dark Cosmic",
    css: "background: linear-gradient(180deg, #101926 0%, #080d14 100%)",
    isDark: true
  },
  {
    id: "oasis",
    name: "Warm Oasis",
    css: "background: linear-gradient(135deg, #f7ebd9 0%, #ecdabb 100%)",
    pattern: true,
    isDark: false
  },
  {
    id: "cyberpunk",
    name: "Cyber Gradient",
    css: "background: linear-gradient(135deg, #1c0c22 0%, #0d0614 100%)",
    isDark: true
  },
  {
    id: "solid-grey",
    name: "Chic Slate",
    css: "background: #1e293b",
    isDark: true
  }
];

export const TELEGRAM_STICKERS = [
  { id: "st1", char: "🐱", name: "Happy Cat", art: "  /\\_/\\\n ( ^.^ )\n  > ^ <" },
  { id: "st2", char: "☕", name: "Coding Coffee", art: "  ( ( (\n  ) ) )\n |.....|\n \\___/ " },
  { id: "st3", char: "🔥", name: "Super Fire", art: "   /\\\n  /  \\\n / /\\ \\\n/ ____\\" },
  { id: "st4", char: "💡", name: "Smart Idea", art: "  .---.\n /     \\\n \\  |  /\n   ||\n   \"\"" },
  { id: "st5", char: "🤖", name: "Cool Robot", art: " [ o_o ]\n/|  *  |\\\n /     \\" },
  { id: "st6", char: "🎯", name: "Bullseye", art: "   ((O))\n    / \\\n   /   \\" }
];

export const INITIAL_CHATS: Chat[] = [
  {
    id: "bot-gemini",
    name: "Gemini AI Bot",
    avatarColor: "bg-gradient-to-tr from-cyan-500 to-blue-600",
    avatarText: "G",
    unreadCount: 1,
    type: "bot",
    description: "Персональный ассистент на базе модели Gemini 3.5. Задайте любой вопрос или напишите /help.",
    isOnline: true,
    username: "@GeminiOfficialBot",
    messages: [
      {
        id: "m0_g",
        text: "Привет! Я твой официальный Gemini AI бот. 🤖✨\nОтправь мне любой вопрос, и я отвечу тебе со всей силой искусственного интеллекта. Я также могу подытоживать текст или писать код!",
        sender: "bot-gemini",
        senderName: "Gemini AI Bot",
        timestamp: new Date(Date.now() - 3600000 * 3).toISOString(), // 3 hours ago
        status: "read"
      }
    ]
  },
  {
    id: "bot-translator",
    name: "Polyglot Translator",
    avatarColor: "bg-gradient-to-tr from-emerald-500 to-teal-600",
    avatarText: "T",
    unreadCount: 0,
    type: "bot",
    description: "Переводчик. Автоматически переводит русский на английский и английский на русский.",
    isOnline: true,
    username: "@TranslatePulseBot",
    messages: [
      {
        id: "m0_t",
        text: "Hello! I am Polyglot Translator Bot. 📝🌍\nОтправь мне любой текст на русском, и я переведу его на английский. Send me any English text, and I'll translate it to Russian!",
        sender: "bot-translator",
        senderName: "Polyglot Translator",
        timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
        status: "read"
      }
    ]
  }
];
