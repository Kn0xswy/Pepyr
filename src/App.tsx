import React, { useState, useRef, useEffect, ChangeEvent, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Send,
  Paperclip,
  Smile,
  Settings,
  Pin,
  Trash2,
  Mic,
  MicOff,
  Check,
  CheckCheck,
  User,
  MessageSquare,
  Flame,
  ThumbsUp,
  Heart,
  Volume2,
  VolumeX,
  FileText,
  Image as ImageIcon,
  Play,
  Pause,
  Plus,
  ArrowLeft,
  Sparkles,
  Info,
  X,
  Languages,
  Laugh,
  Terminal,
  Grid,
  Download
} from "lucide-react";

import { Chat, Message, UserProfile, Reaction, Attachment } from "./types";
import { INITIAL_CHATS, TELEGRAM_STICKERS, WALLPAPERS } from "./utils/constants";
import {
  playSentSound,
  playRecvSound,
  playReactionSound,
  playPopSound
} from "./utils/audio";
import SettingsModal from "./components/SettingsModal";

// Global candidate friends directory for live search and adding capabilities
const GLOBAL_PEPYR_CANDIDATES = [
  { 
    id: "ppr-durov", 
    name: "Павел Дуров 👑", 
    username: "@durov", 
    avatarColor: "bg-slate-950", 
    bio: "Основатель Telegram и инвестор Pepyr. Свобода слова прежде всего.", 
    avatarText: "ПД", 
    type: "personal" as const,
    responseText: "Привет! Спасибо за доверие, дизайн Bento-сетки у Pepyr просто потрясающий. Веб-интерфейсы будущего создаются именно так! 🚀✨" 
  },
  { 
    id: "ppr-elon", 
    name: "Илон Маск 🚀", 
    username: "@elonmusk", 
    avatarColor: "bg-zinc-800", 
    bio: "Tesla, SpaceX, Neuralink, X. Интересуюсь вашим дизайном Pepyr.", 
    avatarText: "ИМ", 
    type: "personal" as const,
    responseText: "Whoa! This Pepyr messenger feel is incredibly smooth! The bento grid style is highly futuristic. Let's integrate it with Starlink network. 🛸" 
  },
  { 
    id: "ppr-masha", 
    name: "Маша (Дизайнер)", 
    username: "@masha_ui", 
    avatarColor: "bg-rose-500", 
    bio: "UI/UX Специалист. Рисую дизайн-карты и логотипы.", 
    avatarText: "МД", 
    type: "personal" as const,
    responseText: "Приветик! Боже, у вас в мессенджере такие крутые звуковые уведомления! Рисую новый набор круглых стикеров для Pepyr 🎨" 
  },
  { 
    id: "ppr-denis", 
    name: "Денис Бэкэнд", 
    username: "@denis_server", 
    avatarColor: "bg-teal-600", 
    bio: "Node.js & Express кодер. Могу подогнать пару быстрых API.", 
    avatarText: "ДБ", 
    type: "personal" as const,
    responseText: "Алоха! Твой Node-сервер на Pepyr летает! Как насчет прикрутить к нему базы данных для вечного хранения историй?" 
  }
];

export default function App() {
  // Application authentication states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("PEPYR_CURRENT_SESSION") === "true";
  });
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [formName, setFormName] = useState<string>("");
  const [formUsername, setFormUsername] = useState<string>("");
  const [formPassword, setFormPassword] = useState<string>("");
  const [formRole, setFormRole] = useState<'Administrator' | 'Premium User' | 'User'>('Administrator'); // Defaults to Admin as requested!
  const [formAvatarColor, setFormAvatarColor] = useState<string>("bg-indigo-600");
  const [authError, setAuthError] = useState<string>("");

  // Application chat states
  const [chats, setChats] = useState<Chat[]>(() => {
    const saved = localStorage.getItem("PEPYR_CHATS_SAVE");
    const loaded = saved ? JSON.parse(saved) : INITIAL_CHATS;
    return loaded.filter((c: any) => c.id === "bot-gemini" || c.id === "bot-translator");
  });

  // Keep state saved
  useEffect(() => {
    localStorage.setItem("PEPYR_CHATS_SAVE", JSON.stringify(chats));
  }, [chats]);

  const [activeChatId, setActiveChatId] = useState<string>("bot-gemini");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [friendSearchQuery, setFriendSearchQuery] = useState<string>("");
  const [activeFolder, setActiveFolder] = useState<string>("all"); // all, personal, group, channel, bot
  const [inputText, setInputText] = useState<string>("");

  // UI state
  const [isMobileListOpen, setIsMobileListOpen] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isStickersOpen, setIsStickersOpen] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [playbackAudioId, setPlaybackAudioId] = useState<string | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState<number>(0);
  const [showReactionMenuId, setShowReactionMenuId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // User Profile
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("PEPYR_ACTIVE_USER_PROFILE");
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      id: "PPR-7790-AD",
      name: "Пользователь Pepyr",
      username: "user_pepyr",
      bio: "Пользователь новой эры мессенджера Pepyr ⚡",
      avatarColor: "bg-indigo-600",
      soundEnabled: true,
      wallpaperId: "classic",
      role: "Administrator"
    };
  });

  // Safe local saving of user configuration
  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem("PEPYR_ACTIVE_USER_PROFILE", JSON.stringify(profile));
    }
  }, [profile, isAuthenticated]);

  // Auth Submit Handlers
  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!formName.trim() || !formUsername.trim() || !formPassword.trim()) {
      setAuthError("Пожалуйста, заполните все поля.");
      return;
    }

    const cleanUsername = formUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (cleanUsername.length < 3) {
      setAuthError("Никнейм должен содержать минимум 3 латинских символа/цифры.");
      return;
    }

    // Load custom database accounts list
    const accountsRaw = localStorage.getItem("PEPYR_REGISTERED_ACCOUNTS");
    const accounts = accountsRaw ? JSON.parse(accountsRaw) : [];

    // Check if account already exists
    if (accounts.some((acc: any) => acc.username === cleanUsername)) {
      setAuthError(`Никнейм @${cleanUsername} уже занят. Попробуйте другой!`);
      return;
    }

    // Generate unique ID in the messenger PPR-XXXXX-Role code
    const isKn0xswy = cleanUsername === "kn0xswy";
    let finalRole: 'Creator' | 'Administrator' | 'Premium User' | 'User' = "User";

    if (isKn0xswy) {
      finalRole = "Creator";
    } else {
      // Normal accounts cannot register as Creator or Administrator. 
      // Force to Premium User or normal User based on what they filled.
      finalRole = formRole === "Administrator" ? "User" : formRole;
    }

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const roleSuffix = finalRole === "Creator" ? "CR" : finalRole === "Administrator" ? "AD" : finalRole === "Premium User" ? "PR" : "US";
    const uniqueId = `PPR-${randomNum}-${roleSuffix}`;

    let bioText = `Я Участник в сети Pepyr Messenger ⚡`;
    if (finalRole === "Creator") {
      bioText = `👑 Создатель и разработчик Pepyr ⚡`;
    } else if (finalRole === "Administrator") {
      bioText = `🛠️ Администратор сети Pepyr ⚡`;
    } else if (finalRole === "Premium User") {
      bioText = `⭐ Премиум участник Pepyr ⚡`;
    }

    const newProfile: UserProfile = {
      id: uniqueId,
      name: formName.trim(),
      username: cleanUsername,
      bio: bioText,
      avatarColor: formAvatarColor,
      soundEnabled: true,
      wallpaperId: "classic",
      role: finalRole
    };

    const newAccountRecord = {
      ...newProfile,
      password: formPassword
    };

    // Save account to database
    accounts.push(newAccountRecord);
    localStorage.setItem("PEPYR_REGISTERED_ACCOUNTS", JSON.stringify(accounts));

    // Authenticate immediately
    setProfile(newProfile);
    localStorage.setItem("PEPYR_CURRENT_SESSION", "true");
    localStorage.setItem("PEPYR_ACTIVE_USER_PROFILE", JSON.stringify(newProfile));
    setIsAuthenticated(true);
    playRecvSound(true); // Sign in chime sound
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!formUsername.trim() || !formPassword.trim()) {
      setAuthError("Заполните никнейм и пароль.");
      return;
    }

    const cleanUsername = formUsername.trim().toLowerCase();
    const accountsRaw = localStorage.getItem("PEPYR_REGISTERED_ACCOUNTS");
    const accounts = accountsRaw ? JSON.parse(accountsRaw) : [];

    const matchedAccount = accounts.find(
      (acc: any) => acc.username === cleanUsername && acc.password === formPassword
    );

    if (!matchedAccount) {
      setAuthError("Неверный никнейм или пароль. Пожалуйста, проверьте.");
      return;
    }

    // Load active profile and session settings
    const loadedProfile: UserProfile = {
      id: matchedAccount.id,
      name: matchedAccount.name,
      username: matchedAccount.username,
      bio: matchedAccount.bio,
      avatarColor: matchedAccount.avatarColor,
      soundEnabled: matchedAccount.soundEnabled || true,
      wallpaperId: matchedAccount.wallpaperId || "classic",
      role: matchedAccount.role || "User"
    };

    setProfile(loadedProfile);
    localStorage.setItem("PEPYR_CURRENT_SESSION", "true");
    localStorage.setItem("PEPYR_ACTIVE_USER_PROFILE", JSON.stringify(loadedProfile));
    setIsAuthenticated(true);
    playRecvSound(loadedProfile.soundEnabled); // Play start sound
  };

  const handleLogout = () => {
    localStorage.removeItem("PEPYR_CURRENT_SESSION");
    localStorage.removeItem("PEPYR_ACTIVE_USER_PROFILE");
    setIsAuthenticated(false);
    playPopSound(profile.soundEnabled);
  };

  // Add friend workflow
  const handleAddFriend = (candidate: typeof GLOBAL_PEPYR_CANDIDATES[0]) => {
    // Check if chat already exists
    if (chats.some((c) => c.id === candidate.id)) {
      alert("Этот контакт уже добавлен в ваши чаты!");
      return;
    }

    const newChat: Chat = {
      id: candidate.id,
      name: candidate.name,
      avatarColor: candidate.avatarColor,
      avatarText: candidate.avatarText,
      unreadCount: 0,
      type: candidate.type,
      description: candidate.bio,
      isOnline: true,
      username: candidate.username,
      messages: [
        {
          id: `init_friend_${Date.now()}`,
          text: `Привет! Я присоединился к тебе в Pepyr Messenger. Давай общаться!`,
          sender: candidate.id,
          senderName: candidate.name,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: "read"
        }
      ],
      lastMessage: "Привет! Я присоединился к тебе в Pepyr...",
      lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(candidate.id);
    playRecvSound(profile.soundEnabled);
  };

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active chat calculation
  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, activeChat?.typingState]);

  // Audio recording timer simulation
  useEffect(() => {
    if (isRecording) {
      recIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (recIntervalRef.current) clearInterval(recIntervalRef.current);
      setRecordingSeconds(0);
    }
    return () => {
      if (recIntervalRef.current) clearInterval(recIntervalRef.current);
    };
  }, [isRecording]);

  // Simulated typing state & response generator
  const simulateRecipientReply = async (chatId: string, userText: string) => {
    const currentChat = chats.find((c) => c.id === chatId);
    if (!currentChat) return;

    // Set typing State
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, typingState: "печать..." } : c
      )
    );

    try {
      if (currentChat.type === "bot" || chatId === "channel-tech") {
        // Collect chat history (last 8 messages)
        const historyForAI = currentChat.messages.slice(-8).map((m) => ({
          sender: m.sender,
          text: m.text
        }));

        // Send to backend Gemini service
        const response = await fetch("/api/bot/reply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            botId: chatId,
            history: historyForAI,
            userPrompt: userText
          })
        });

        const data = await response.json();

        if (response.ok && data.reply) {
          addBotMessage(chatId, data.reply);
        } else {
          // Fallback if API keys misconfigured / error
          const errMsg = data.error || "Не удалось получить ответ.";
          addBotMessage(
            chatId,
            `⚠️ Бот столкнулся с затруднением:\n${errMsg}\n\n*Убедитесь, что вы настроили GEMINI_API_KEY в меню Secrets.*`
          );
        }
      } else {
        // Personal and group simulated chat answers
        setTimeout(() => {
          let replyText = "";
          if (chatId === "personal-daria") {
            replyText = "Конечно! Давай встретимся в 18:30 в нашей уютной кофейне около сквера. Поболтаем обо всех новостях ☕✨";
          } else if (chatId === "personal-andrey") {
            replyText = "Я глянул пулреквест. Там всё гладко, молодец! Слияние прошло успешно, теперь интерфейсы мессенджера летают.";
          } else if (chatId === "group-work") {
            replyText = "Дарья: Отличная идея! Давайте еще в bento-сетка добавим динамические превью медиафайлов.";
          } else {
            replyText = "Я получил сообщение, спасибо! Проверю чуть позже.";
          }
          addBotMessage(chatId, replyText);
        }, 1500);
      }
    } catch (err: any) {
      console.error(err);
      addBotMessage(chatId, "Ошибка связи с сервером при генерации автоответа.");
    }
  };

  const addBotMessage = (chatId: string, text: string) => {
    const newMsg: Message = {
      id: `bot_msg_${Date.now()}`,
      text: text,
      sender: chatId,
      senderName: chats.find((c) => c.id === chatId)?.name || "Собеседник",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "delivered"
    };

    setChats((prev) =>
      prev.map((c) => {
        if (c.id === chatId) {
          const updatedMsgs = [...c.messages, newMsg];
          return {
            ...c,
            messages: updatedMsgs,
            lastMessage: text.slice(0, 45) + (text.length > 45 ? "..." : ""),
            lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            unreadCount: activeChatId === chatId ? 0 : c.unreadCount + 1,
            typingState: undefined
          };
        }
        return c;
      })
    );

    // Play receive notification sound
    if (activeChatId === chatId) {
      playRecvSound(profile.soundEnabled);
    }
  };

  // Sending message handler
  const handleSendMessage = (text = inputText, customAttachment?: Attachment) => {
    const msgTrimmed = text.trim();
    if (!msgTrimmed && !customAttachment) return;

    const newMessageId = `msg_${Date.now()}`;
    const newMsg: Message = {
      id: newMessageId,
      text: msgTrimmed,
      sender: "user",
      senderName: profile.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "sent",
      attachment: customAttachment
    };

    // Update active chat with user's message
    setChats((prev) =>
      prev.map((c) => {
        if (c.id === activeChat.id) {
          const updatedMsgs = [...c.messages, newMsg];
          return {
            ...c,
            messages: updatedMsgs,
            lastMessage: customAttachment 
              ? `📎 ${customAttachment.name}` 
              : msgTrimmed.slice(0, 45) + (msgTrimmed.length > 45 ? "..." : ""),
            lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        }
        return c;
      })
    );

    // Play feedback send sound
    playSentSound(profile.soundEnabled);

    // Clear input
    setInputText("");
    setIsStickersOpen(false);

    // Auto replies for helper bots & channels
    simulateRecipientReply(activeChat.id, msgTrimmed || "Отправлен медиафайл");
  };

  // Sticker Selector handler
  const handleSendSticker = (stickerArt: string, stickerChar: string, name: string) => {
    const newMsg: Message = {
      id: `sticker_${Date.now()}`,
      text: stickerArt,
      sender: "user",
      senderName: profile.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "sent",
      isSticker: true
    };

    setChats((prev) =>
      prev.map((c) => {
        if (c.id === activeChat.id) {
          return {
            ...c,
            messages: [...c.messages, newMsg],
            lastMessage: `🎨 Стикер ${stickerChar} (${name})`,
            lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        }
        return c;
      })
    );

    playSentSound(profile.soundEnabled);
    setIsStickersOpen(false);

    // Auto replies
    simulateRecipientReply(activeChat.id, `Красивый стикер ${stickerChar}!`);
  };

  // Voice note generation helper
  const handleSendVoiceNote = () => {
    if (!isRecording) {
      // Start recording simulation
      setIsRecording(true);
      playPopSound(profile.soundEnabled);
    } else {
      // Finish recording simulation
      setIsRecording(false);
      const randomId = Math.floor(Math.random() * 100000);
      const generatedVoiceUrl = `voice_${randomId}`;
      const voiceAttachment: Attachment = {
        type: "audio",
        url: generatedVoiceUrl,
        name: `Голосовое сообщение (${recordingSeconds} сек)`,
        duration: recordingSeconds
      };

      handleSendMessage("", voiceAttachment);
    }
  };

  // File choice trigger
  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImg = file.type.startsWith("image/");
    const reader = new FileReader();
    reader.onload = () => {
      const resultString = reader.result as string;
      const fileAttachment: Attachment = {
        type: isImg ? "image" : "file",
        url: isImg ? resultString : "#",
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`
      };

      handleSendMessage("", fileAttachment);
    };
    reader.readAsDataURL(file);
  };

  // Quick Emoji reaction handler
  const handleReactToMessage = (messageId: string, emoji: string) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id === activeChat.id) {
          return {
            ...c,
            messages: c.messages.map((m) => {
              if (m.id === messageId) {
                const reactions = m.reactions ? [...m.reactions] : [];
                const existReact = reactions.find((r) => r.emoji === emoji);

                if (existReact) {
                  if (existReact.userReacted) {
                    existReact.count = Math.max(0, existReact.count - 1);
                    existReact.userReacted = false;
                  } else {
                    existReact.count += 1;
                    existReact.userReacted = true;
                  }
                } else {
                  reactions.push({ emoji, count: 1, userReacted: true });
                }

                return {
                  ...m,
                  reactions: reactions.filter((r) => r.count > 0)
                };
              }
              return m;
            })
          };
        }
        return c;
      })
    );

    // Play micro chime sound
    playReactionSound(profile.soundEnabled);
    setShowReactionMenuId(null);
  };

  // Pin / Unpin option
  const handlePinMessage = (msg: Message) => {
    // Unpin if already pinned, else pin
    setChats((prev) =>
      prev.map((c) => {
        if (c.id === activeChat.id) {
          const isMsgPinned = c.messages.find((m) => m.id === msg.id)?.reactions?.some(r => r.emoji === "📌");
          return {
            ...c,
            // Custom payload mapping to flag pinned
            messages: c.messages.map((m) => {
              if (m.id === msg.id) {
                const currentReacts = m.reactions || [];
                const hasPin = currentReacts.some((r) => r.emoji === "📌");
                return {
                  ...m,
                  reactions: hasPin 
                    ? currentReacts.filter((r) => r.emoji !== "📌")
                    : [...currentReacts, { emoji: "📌", count: 1, userReacted: true }]
                };
              }
              // Unpin other reactions if we only support single active pin, or let multiple. Let's allow multiple!
              return m;
            })
          };
        }
        return c;
      })
    );
    playPopSound(profile.soundEnabled);
  };

  // Find currently pinned message
  const pinnedMessage = activeChat?.messages.find((m) =>
    m.reactions?.some((r) => r.emoji === "📌")
  );

  // Jump to pinned message reference scroll
  const handleJumpToPin = () => {
    if (!pinnedMessage) return;
    const element = document.getElementById(`msg-${pinnedMessage.id}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.classList.add("ring-2", "ring-sky-400", "transition-all");
      setTimeout(() => {
        element.classList.remove("ring-2", "ring-sky-400");
      }, 1500);
    }
  };

  // Delete message
  const handleDeleteMessage = (msgId: string) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id === activeChat.id) {
          const filtered = c.messages.filter((m) => m.id !== msgId);
          return {
            ...c,
            messages: filtered,
            lastMessage: filtered.length > 0 ? filtered[filtered.length - 1].text : "Сообщений нет",
            lastMessageTime: filtered.length > 0 ? filtered[filtered.length - 1].timestamp : ""
          };
        }
        return c;
      })
    );
    playPopSound(profile.soundEnabled);
  };

  // Export Chat history as text report file
  const handleExportChat = () => {
    const header = `=== EXPORTED HISTORY: ${activeChat.name} ===\nExport Time: ${new Date().toLocaleString()}\n\n`;
    const body = activeChat.messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.senderName}: ${
            m.isSticker ? "[Стикер]\n" + m.text : m.text
          } ${m.attachment ? `[Вложение: ${m.attachment.name}]` : ""}`
      )
      .join("\n\n");

    const fullBlob = new Blob([header + body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(fullBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `chat_${activeChat.id}_export.txt`;
    link.click();
    URL.revokeObjectURL(url);
    playPopSound(profile.soundEnabled);
  };

  // Play synthetic voice note
  const playVoiceNote = (msgId: string, duration = 3) => {
    if (playbackAudioId === msgId) {
      // Pause
      setPlaybackAudioId(null);
      setPlaybackProgress(0);
    } else {
      // Play
      setPlaybackAudioId(msgId);
      setPlaybackProgress(0);
      playPopSound(profile.soundEnabled);

      let currentVal = 0;
      const interval = setInterval(() => {
        currentVal += 10 / duration;
        if (currentVal >= 100) {
          setPlaybackProgress(100);
          setPlaybackAudioId(null);
          clearInterval(interval);
        } else {
          setPlaybackProgress(currentVal);
        }
      }, 100);
    }
  };

  // Active chats calculation depending on criteria and text inputs
  const filteredChats = chats.filter((c) => {
    // 1. Folder condition
    if (activeFolder === "personal" && c.type !== "personal") return false;
    if (activeFolder === "group" && c.type !== "group") return false;
    if (activeFolder === "channel" && c.type !== "channel") return false;
    if (activeFolder === "bot" && c.type !== "bot") return false;

    // 2. Search condition
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const matchName = c.name.toLowerCase().includes(q);
      const matchMessage = c.messages.some((m) => m.text.toLowerCase().includes(q));
      return matchName || matchMessage;
    }
    return true;
  });

  // Collect shared media in the current chat
  const sharedMediaInChat = activeChat.messages
    .filter((m) => m.attachment?.type === "image")
    .map((m) => m.attachment!.url);

  // Fallback if no images found, show high-fidelity placeholders
  const displayMedia = sharedMediaInChat.length > 0 
    ? sharedMediaInChat 
    : [
        "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80",
        "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=400&q=80",
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"
      ];

  const currentWallpaper = WALLPAPERS.find((w) => w.id === profile.wallpaperId) || WALLPAPERS[0];

  if (!isAuthenticated) {
    const avatarSelections = [
      { color: "bg-indigo-600", label: "Лаванда" },
      { color: "bg-slate-750", label: "Космос" },
      { color: "bg-rose-500", label: "Роза" },
      { color: "bg-emerald-600", label: "Изумруд" },
      { color: "bg-sky-500", label: "Синий" },
      { color: "bg-amber-500", label: "Янтарь" }
    ];

    return (
      <div className="w-full h-screen bg-[#070B13] text-slate-200 font-sans flex items-center justify-center p-4 relative overflow-hidden select-text">
        {/* Abstract futuristic background blur nodes and space dust */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b0a_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, type: "spring", stiffness: 120, damping: 20 }}
          className="w-full max-w-sm bg-slate-900/60 border border-slate-850 backdrop-blur-2xl rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 text-center"
        >
          {/* Logo badge */}
          <div className="flex flex-col items-center gap-1.5 mb-6">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-600 flex items-center justify-center text-slate-900 shadow-xl shadow-sky-500/15 text-2xl font-extrabold animate-pulse">
                P
              </div>
              <span className="absolute -top-1 -right-1 bg-amber-500 text-[8px] font-bold px-1.5 py-0.2 rounded-full border border-slate-900 text-slate-900">ADMIN</span>
            </div>
            
            <h1 className="text-2xl font-black tracking-tight text-white mt-2">
              Pepyr Messenger
            </h1>
            <p className="text-[10px] text-slate-400 max-w-[250px] mx-auto leading-tight">
              Инновационный мессенджер с поддержкой Gemini AI, сессиями модерации и Bento-сеткой
            </p>
          </div>

          {/* Quick tab switchers */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 mb-5">
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthError(""); playPopSound(true); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                authMode === 'register' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Регистрация
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(""); playPopSound(true); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                authMode === 'login' ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Войти
            </button>
          </div>

          {/* Error Banner */}
          {authError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs py-2 px-3 rounded-xl text-left mb-4 flex items-start gap-1.5 leading-snug"
            >
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400 animate-bounce" />
              <span>{authError}</span>
            </motion.div>
          )}

          {/* Core interactive user credential inputs */}
          <form onSubmit={authMode === 'register' ? handleRegisterSubmit : handleLoginSubmit} className="space-y-3 text-left">
            {authMode === 'register' && (
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                  Имя и Фамилия
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ваше имя (например, Никита Кодер)"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 transition-all placeholder:text-slate-600"
                />
              </div>
            )}

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                Имя пользователя (Никнейм)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs text-slate-500 font-mono">@</span>
                <input
                  type="text"
                  required
                  placeholder="pepyr_developer"
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-7 pr-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 transition-all placeholder:text-slate-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1 font-sans">
                Пароль безопасности
              </label>
              <input
                type="password"
                required
                placeholder="Минимум 4 знака..."
                value={formPassword}
                onChange={(e) => setFormPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 transition-all placeholder:text-slate-600 font-mono"
              />
            </div>

            {authMode === 'register' && (
              <>
                {formUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, "") === "kn0xswy" ? (
                  <div className="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-3 text-rose-400 text-xs font-semibold text-left space-y-1 leading-relaxed">
                    <div className="flex items-center gap-1.5 font-bold text-rose-300">
                      <Sparkles className="w-4 h-4 text-rose-400 animate-pulse" />
                      <span>Идентификация Владельца</span>
                    </div>
                    <p className="text-[11px] text-rose-100/70">
                      Обнаружен аккаунт разработчика. Вам автоматически зарезервирован высший уровень привилегий: <strong className="text-rose-300 font-extrabold uppercase">👑 Создатель (Creator)</strong>.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-2.5 text-slate-400 text-[10px] leading-relaxed text-left">
                      🛡️ Роль <strong>Администратора / Создателя</strong> зарезервирована для разработчика проекта и выдается только проверенному аккаунту <span className="text-sky-400 font-semibold font-mono">@kn0xswy</span>.
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                          Выбор статуса аккаунта
                        </label>
                        <select
                          value={formRole === "Administrator" ? "User" : formRole}
                          onChange={(e) => setFormRole(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer font-semibold"
                        >
                          <option value="Premium User" className="text-violet-400 bg-slate-950">⭐ Premium Участник</option>
                          <option value="User" className="text-slate-300 bg-slate-950">👥 Пользователь</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                    Аватар
                  </label>
                  <div className="flex gap-2 mt-1">
                    {avatarSelections.map((sel) => (
                      <button
                        key={sel.color}
                        type="button"
                        onClick={() => { setFormAvatarColor(sel.color); playPopSound(true); }}
                        className={`w-6.5 h-6.5 rounded-lg ${sel.color} ${
                          formAvatarColor === sel.color ? "ring-2 ring-sky-400 scale-105" : "opacity-50 hover:opacity-100"
                        } transition-all`}
                        title={sel.label}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:brightness-110 text-slate-950 font-black text-xs py-2.5 rounded-xl transition-all shadow-lg shadow-sky-500/10 active:scale-95 mt-4 flex items-center justify-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 fill-slate-955 mr-1" />
              <span>{authMode === 'register' ? 'Создать аккаунт в Pepyr' : 'Войти в личный кабинет'}</span>
            </button>
          </form>

          <p className="text-[9px] text-slate-500 mt-4 leading-relaxed">
            * Pepyr Messenger использует локальный крипто-адрес UUID для защиты вашей учетной записи. Все данные хранятся на вашем устройстве.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-[#0F172A] text-slate-200 font-sans flex overflow-hidden p-3 md:p-4 gap-3 md:gap-4 select-none">
      
      {/* Hidden File input for attachment upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,video/*,application/*"
      />

      {/* LEFT SIDEBAR: Bento-Styled Chats folder list */}
      <aside
        id="side-bar"
        className={`${
          isMobileListOpen ? "flex" : "hidden"
        } md:flex w-full md:w-80 h-full flex-col gap-3 bg-[#1E293B]/40 border border-slate-700/40 rounded-3xl p-4 flex-shrink-0 transition-transform duration-300`}
      >
        {/* Title, Search & Folder Settings */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-sky-500 flex items-center justify-center text-white shadow-lg shadow-sky-500/20 animate-pulse">
              <Grid className="w-4 h-4" />
            </div>
            <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-450 to-indigo-400">
              Pepyr Grid
            </h1>
          </div>
          <button
            onClick={() => {
              setIsSettingsOpen(true);
              playPopSound(profile.soundEnabled);
            }}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center border border-slate-700/50 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Настройки мессенджера"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Search inputs */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Поиск по чатам и ботам..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0F172A]/80 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-sky-500/50 placeholder-slate-500 text-white transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-2 text-slate-400 hover:text-white text-xs"
            >
              Сброс
            </button>
          )}
        </div>

        {/* Telegram-like Custom folders navigator */}
        <div className="flex overflow-x-auto gap-1 py-1 no-scrollbar border-b border-slate-800/60 pb-2">
          {[
            { id: "all", label: "Все" },
            { id: "personal", label: "Личные" },
            { id: "group", label: "Группы" },
            { id: "channel", label: "Каналы" },
            { id: "bot", label: "Боты 🤖" }
          ].map((fol) => (
            <button
              key={fol.id}
              onClick={() => {
                setActiveFolder(fol.id);
                playPopSound(profile.soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                activeFolder === fol.id
                  ? "bg-sky-500/10 border border-sky-500/30 text-sky-400 font-semibold"
                  : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
              }`}
            >
              {fol.label}
            </button>
          ))}
        </div>

        {/* Chats Queue */}
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {filteredChats.length > 0 ? (
            filteredChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => {
                  setActiveChatId(chat.id);
                  setIsMobileListOpen(false);
                  playPopSound(profile.soundEnabled);
                  // Resets unread state
                  setChats((prev) =>
                    prev.map((c) => (c.id === chat.id ? { ...c, unreadCount: 0 } : c))
                  );
                }}
                className={`group p-2.5 rounded-2xl flex items-center gap-3 cursor-pointer border transition-all ${
                  activeChat.id === chat.id
                    ? "bg-sky-500/10 border-sky-500/30 shadow-md shadow-sky-500/5"
                    : "border-transparent hover:bg-slate-800/30 hover:border-slate-800"
                }`}
              >
                {/* Custom Avatar Gradient block with status blink */}
                <div className="relative">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-md ${chat.avatarColor}`}
                  >
                    {chat.avatarText}
                  </div>
                  {chat.isOnline && (
                    <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
                  )}
                </div>

                {/* Sender Title and excerpt */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="font-semibold text-xs text-slate-100 truncate group-hover:text-sky-400 transition-colors">
                      {chat.name}
                    </span>
                    <span className="text-[10px] text-slate-500 whitespace-nowrap">
                      {chat.lastMessageTime || "12:00"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-[11px] text-slate-400 truncate max-w-[150px]">
                      {chat.typingState ? (
                        <span className="text-sky-400 font-medium italic animate-pulse">печать...</span>
                      ) : (
                        chat.lastMessage || "Нет сообщений"
                      )}
                    </p>
                    {chat.unreadCount > 0 && (
                      <span className="bg-sky-500 text-slate-900 text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Чат не найден</p>
            </div>
          )}
        </div>

        {/* User Account Bar at bottom containing settings quick entry */}
        <div
          onClick={() => setIsSettingsOpen(true)}
          className="mt-auto flex items-center gap-3 p-2 bg-slate-800/20 hover:bg-slate-800/40 border border-slate-700/20 rounded-2xl cursor-pointer transition-all"
        >
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-md ${profile.avatarColor}`}>
            {profile.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs font-semibold text-slate-200 truncate">{profile.name}</p>
            <p className="text-[10px] text-sky-400 truncate">@{profile.username}</p>
          </div>
          <button className="text-slate-500 group-hover:text-slate-300">
            <Settings className="w-4 h-4 cursor-pointer" />
          </button>
        </div>
      </aside>

      {/* MAIN CHAT AREA (Bento central layout block) */}
      <main
        id="main-chat"
        className={`${
          isMobileListOpen ? "hidden" : "flex"
        } md:flex flex-1 flex-col h-full bg-[#1E293B]/40 border border-slate-700/40 rounded-3xl overflow-hidden relative shadow-2xl`}
      >
        {/* Dynamic header panel */}
        <header className="p-4 border-b border-slate-700/50 flex items-center justify-between bg-slate-900/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            {/* Mobile Back button */}
            <button
              onClick={() => setIsMobileListOpen(true)}
              className="md:hidden p-1.5 rounded-lg bg-slate-800 text-slate-400 mr-1"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-xl ${activeChat.avatarColor}`}>
              {activeChat.avatarText}
            </div>
            <div>
              <h2 className="font-bold text-xs md:text-sm text-white flex items-center gap-1.5">
                {activeChat.name}
                {activeChat.id.startsWith("bot-") && (
                  <span className="text-[9px] bg-sky-500/20 border border-sky-500/30 px-1 py-0.2 rounded text-sky-400 uppercase font-semibold">BOT</span>
                )}
              </h2>
              <p className="text-[10px] text-slate-400 truncate max-w-[200px] md:max-w-xs">
                {activeChat.isOnline ? (
                  <span className="text-emerald-400">в сети</span>
                ) : (
                  activeChat.username || "офлайн"
                )}
              </p>
            </div>
          </div>

          <div className="flex gap-2 text-slate-400">
            {/* Quick Export capability */}
            <button
              onClick={handleExportChat}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white transition-all"
              title="Экспорт истории"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                alert(`Описание: ${activeChat.description}`);
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white transition-all"
              title="Информация"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Pin message Banner widget (If any exists) */}
        {pinnedMessage && (
          <div
            onClick={handleJumpToPin}
            className="flex items-center justify-between bg-sky-950/80 border-b border-sky-900/40 px-4 py-2 cursor-pointer hover:bg-sky-900/30 transition-all z-10"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Pin className="w-3.5 h-3.5 text-sky-400 transform rotate-45 shrink-0" />
              <div className="text-left">
                <p className="text-[9px] font-bold text-sky-400 uppercase">Закрепленное сообщение</p>
                <p className="text-[11px] text-slate-300 truncate max-w-sm md:max-w-md">
                  {pinnedMessage.isSticker ? "🎨 [Стикер]" : pinnedMessage.text}
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePinMessage(pinnedMessage);
              }}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* SCROLLABLE CHAT MESSAGES BODY */}
        <div
          className="flex-1 p-4 md:p-6 space-y-4 overflow-y-auto relative transition-all"
          style={{ background: currentWallpaper.css.substring(12) || currentWallpaper.css }}
        >
          {/* Subtle watermark */}
          <div className="absolute top-2 right-4 text-[10px] text-white/5 font-mono select-none pointer-events-none">
            PEPYR PROTOCOL • UTC TIME 2026
          </div>

          {activeChat.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-black/10 backdrop-blur-sm rounded-3xl border border-slate-800/30 max-w-sm mx-auto my-12">
              <Languages className="w-10 h-10 text-sky-400 mb-3" />
              <h3 className="font-semibold text-slate-200">Поболтаем?</h3>
              <p className="text-xs text-slate-400 mt-1">Отправьте сообщение, чтобы начать диалог. Напишите любой боту.</p>
            </div>
          ) : (
            activeChat.messages.map((msg) => {
              const isMe = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  id={`msg-${msg.id}`}
                  className={`flex gap-3 max-w-[85%] md:max-w-[70%] group relative ${
                    isMe ? "self-end ml-auto flex-row-reverse" : "self-start Mr-auto"
                  }`}
                >
                  {/* Sender initials block */}
                  {!isMe && (
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shadow shrink-0 self-end ${activeChat.avatarColor}`}>
                      {msg.senderName.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  {/* Message bubble */}
                  <div className="flex flex-col relative">
                    {/* Header name in groups */}
                    {!isMe && activeChat.type === "group" && (
                      <span className="text-[10px] font-semibold text-sky-400 px-1.5 mb-0.5 text-left">
                        {msg.senderName}
                      </span>
                    )}

                    {/* Content styling block */}
                    <div
                      className={`relative p-3.5 rounded-2xl leading-relaxed text-xs md:text-sm text-left ${
                        msg.isSticker
                          ? "bg-transparent border-none text-sky-300 font-mono text-xs whitespace-pre select-all"
                          : isMe
                          ? "bg-gradient-to-br from-sky-600 to-indigo-700 text-white rounded-br-none shadow-lg shadow-sky-500/10 border border-sky-500/20"
                          : "bg-slate-900/90 text-slate-200 rounded-bl-none border border-slate-800/80 backdrop-blur-sm"
                      }`}
                    >
                      {/* Normal text with basic link recognition */}
                      {!msg.isSticker && (
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      )}

                      {/* Display Sticker custom rendering */}
                      {msg.isSticker && (
                        <div className="bg-slate-950/80 p-3 rounded-xl border border-sky-500/20 font-bold leading-none select-text">
                          <pre className="text-sky-400 text-xs text-center">{msg.text}</pre>
                        </div>
                      )}

                      {/* Attachment previews */}
                      {msg.attachment && (
                        <div className="mt-2 pt-2 border-t border-white/10 space-y-1">
                          {msg.attachment.type === "image" ? (
                            <img
                              src={msg.attachment.url}
                              alt={msg.attachment.name}
                              onClick={() => setLightboxImage(msg.attachment?.url || null)}
                              className="rounded-lg max-h-48 object-cover cursor-zoom-in hover:brightness-110 transition-all border border-slate-700/50"
                            />
                          ) : msg.attachment.type === "audio" ? (
                            <div className="bg-black/20 p-2.5 rounded-xl flex items-center gap-2.5">
                              <button
                                onClick={() => playVoiceNote(msg.id, msg.attachment?.duration)}
                                className="w-8 h-8 rounded-full bg-sky-500 hover:bg-sky-400 flex items-center justify-center text-slate-950 transition-colors shrink-0"
                              >
                                {playbackAudioId === msg.id ? (
                                  <Pause className="w-4 h-4 text-slate-900 fill-slate-900" />
                                ) : (
                                  <Play className="w-4 h-4 text-slate-900 fill-slate-900 ml-0.5" />
                                )}
                              </button>
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold text-white">Голосовое сообщение</div>
                                <div className="text-[9px] text-slate-300">
                                  {playbackAudioId === msg.id 
                                    ? `Воспроизведение: ${Math.round(playbackProgress)}%`
                                    : `${msg.attachment.duration || 3} сек`}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 bg-slate-950/40 p-2 rounded-xl text-left border border-slate-800/60">
                              <FileText className="w-5 h-5 text-sky-400 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-100 truncate">{msg.attachment.name}</p>
                                <p className="text-[9px] text-slate-400">{msg.attachment.size || "Размер неизвестен"}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Message Footer metadata details */}
                      <div className="flex items-center justify-end gap-1.5 mt-1.5 text-[9px] text-slate-400">
                        <span>{msg.timestamp}</span>
                        {isMe && (
                          <span>
                            {msg.status === "read" ? (
                              <CheckCheck className="w-3 h-3 text-sky-400" />
                            ) : (
                              <Check className="w-3 h-3 text-slate-400" />
                            )}
                          </span>
                        )}
                        {msg.reactions?.some(r => r.emoji === "📌") && (
                          <Pin className="w-2.5 h-2.5 text-sky-400 transform rotate-45" />
                        )}
                      </div>
                    </div>

                    {/* Reaction badges pill row */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1 justify-start">
                        {msg.reactions.map((react) => (
                          <button
                            key={react.emoji}
                            onClick={() => handleReactToMessage(msg.id, react.emoji)}
                            className={`px-1.5 py-0.5 rounded-full text-[10px] flex items-center gap-1 transition-all ${
                              react.userReacted
                                ? "bg-sky-500/20 border border-sky-400/40 text-white"
                                : "bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800"
                            }`}
                          >
                            <span>{react.emoji}</span>
                            <span>{react.count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bubble Options popup on hover / click */}
                  <div
                    className={`absolute top-0 opacity-0 group-hover:opacity-100 flex gap-1 z-10 transition-opacity ${
                      isMe ? "-left-14" : "-right-14"
                    }`}
                  >
                    <button
                      onClick={() => {
                        setShowReactionMenuId(showReactionMenuId === msg.id ? null : msg.id);
                        playPopSound(profile.soundEnabled);
                      }}
                      className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                      title="Реакция"
                    >
                      <Smile className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handlePinMessage(msg)}
                      className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                      title="Закрепить"
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="p-1 rounded-lg bg-slate-800 hover:bg-rose-900 text-slate-400 hover:text-rose-400"
                      title="Удалить"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Pop Reaction choice absolute container overlay */}
                  {showReactionMenuId === msg.id && (
                    <div
                      className={`absolute bottom-full mb-1 bg-slate-950 border border-slate-800 p-1.5 rounded-xl flex gap-1.5 z-20 shadow-2xl filter drop-shadow-xl ${
                        isMe ? "right-0" : "left-0"
                      }`}
                    >
                      {["👍", "🔥", "❤️", "💡", "😂", "👏", "🎯"].map((emo) => (
                        <button
                          key={emo}
                          onClick={() => handleReactToMessage(msg.id, emo)}
                          className="hover:scale-125 transition-transform text-sm p-1"
                        >
                          {emo}
                        </button>
                      ))}
                      <button
                        onClick={() => setShowReactionMenuId(null)}
                        className="text-slate-500 hover:text-white text-xs p-1"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing State indicator */}
        {activeChat.typingState && (
          <div className="flex items-center gap-1.5 px-6 py-2 bg-slate-900/40 text-[11px] text-slate-400 text-left border-t border-slate-800/40">
            <span className="relative flex h-1.5 w-1.5 mr-1 text-sky-400 font-semibold uppercase">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-500"></span>
            </span>
            <span>{activeChat.name} печатает сообщение с помощью ИИ интеллекта...</span>
          </div>
        )}

        {/* INTERACTIVE TEXT / MEDIA INPUT BAR CONTAINER */}
        <footer className="p-3 md:p-4 bg-slate-900/60 border-t border-slate-700/30">
          <div className="flex items-center gap-2 max-w-4xl mx-auto">
            {/* Left Options Button (Upload pictures/files) */}
            <button
              onClick={handleFileUploadClick}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Прикрепить файл или фото"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            {/* Main Interactive Form Input box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex-1 bg-slate-950/80 border border-slate-800 focus-within:border-sky-500/50 rounded-2xl p-1.5 flex items-center gap-2 transition-all"
            >
              {/* Emoji/Sticker drawer trigger toggler */}
              <button
                type="button"
                onClick={() => {
                  setIsStickersOpen(!isStickersOpen);
                  playPopSound(profile.soundEnabled);
                }}
                className={`p-1.5 rounded-xl transition-colors ${
                  isStickersOpen ? "text-sky-400 bg-sky-500/10" : "text-slate-400 hover:text-white"
                }`}
                title="Стикеры и Арт"
              >
                <Smile className="w-5 h-5 cursor-pointer" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  activeChat.id === "channel-tech"
                    ? "Напишите тему для статьи редактору..."
                    : activeChat.id === "bot-gemini"
                    ? "Спросите что-нибудь у Gemini..."
                    : "Написать сообщение..."
                }
                className="flex-1 bg-transparent border-none outline-none text-xs md:text-sm px-2 text-white placeholder-slate-500 py-1"
              />

              {/* Dynamic submit action button or Audio simulation button */}
              {inputText.trim() ? (
                <button
                  type="submit"
                  className="bg-sky-500 hover:bg-sky-400 p-2 rounded-xl text-slate-950 shadow-lg shadow-sky-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4 stroke-[2.5]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSendVoiceNote}
                  className={`p-2 rounded-xl transition-all cursor-pointer ${
                    isRecording
                      ? "bg-rose-500 text-white animate-pulse"
                      : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                  }`}
                  title={isRecording ? "Остановить и отправить" : "Записать голосовое"}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
            </form>
          </div>

          {/* SIMULATOR STICKERS DRAWER POPUP PANEL */}
          <AnimatePresence>
            {isStickersOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="max-w-4xl mx-auto mt-2 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left"
              >
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Фирменные стикеры Pepyr
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {TELEGRAM_STICKERS.map((st) => (
                    <button
                      key={st.id}
                      onClick={() => handleSendSticker(st.art, st.char, st.name)}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-500/40 hover:bg-slate-800/40 transition-all flex flex-col items-center gap-1 hover:scale-105 active:scale-95 group/stick cursor-pointer"
                    >
                      <span className="text-xl group-hover/stick:animate-bounce">{st.char}</span>
                      <span className="text-[10px] text-slate-400 truncate w-full text-center">
                        {st.name}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SIMULATED AUDIO RECORDING ACTIVE STATE NOTIFIER */}
          {isRecording && (
            <div className="max-w-4xl mx-auto mt-2 bg-rose-500/10 border border-rose-550/20 rounded-2xl p-3 flex items-center justify-between text-left animate-pulse">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block animate-ping" />
                <span className="text-xs font-semibold text-rose-300">
                  Ведется запись голосового сообщения...
                </span>
              </div>
              <span className="text-xs font-bold text-rose-400 pl-3">
                {recordingSeconds} сек.
              </span>
            </div>
          )}
        </footer>
      </main>

      {/* RIGHT SIDEBAR: Rich Bento Modules Grid */}
      <aside
        id="right-grid"
        className="hidden lg:grid w-80 h-full grid-rows-12 gap-4 flex-shrink-0"
      >
        {/* Bento Cell 1: Compact active contact card info */}
        <div className="row-span-4 bg-[#1E293B]/40 border border-slate-700/40 rounded-3xl p-5 flex flex-col items-center justify-center gap-2 text-center overflow-hidden">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-white shadow-xl ${activeChat.avatarColor}`}>
            {activeChat.avatarText}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-white truncate">{activeChat.name}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">{activeChat.username || ""}</p>
          </div>
          <p className="text-[11px] text-slate-400 line-clamp-2 px-2 mt-1 leading-relaxed">
            {activeChat.description}
          </p>
          <div className="flex gap-2.5 mt-1.5">
            <span className="px-2.5 py-0.5 bg-sky-500/10 border border-sky-500/20 rounded-full text-[9px] font-semibold text-sky-400 capitalize">
              {activeChat.type}
            </span>
            <span className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded-full text-[9px] text-slate-400 animate-pulse">
              Pepyr Bot
            </span>
          </div>
        </div>

        {/* Bento Cell 2: Global Pepyr Friend finder */}
        <div className="row-span-5 bg-[#1E293B]/40 border border-slate-700/40 rounded-3xl p-4 flex flex-col justify-between overflow-hidden relative">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h4 className="text-[10px] font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <Search className="w-3 h-3 text-sky-400" /> Поиск друзей Pepyr
              </h4>
              <span className="text-[9px] bg-sky-500/10 px-1.5 py-0.5 rounded text-sky-400 font-bold uppercase">Глобально</span>
            </div>
            
            <p className="text-[10px] text-slate-400 leading-tight mb-2.5">
              Ищите по именам или юзернейму и кликните ➕ для автодобавления в ваши чаты.
            </p>

            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Поиск по никнейму или имени..."
                value={friendSearchQuery}
                onChange={(e) => setFriendSearchQuery(e.target.value)}
                className="w-full bg-slate-950/95 border border-slate-800 rounded-xl py-1.5 pl-8 pr-3 text-[11px] focus:outline-none focus:border-sky-500/50 text-white placeholder-slate-500 transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 my-1 max-h-[160px] no-scrollbar">
            {GLOBAL_PEPYR_CANDIDATES.filter((cand) => {
              const q = friendSearchQuery.trim().toLowerCase();
              if (!q) return true;
              return cand.name.toLowerCase().includes(q) || cand.username.toLowerCase().includes(q);
            }).map((cand) => {
              const alreadyHas = chats.some((c) => c.id === cand.id);
              return (
                <div key={cand.id} className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/65 flex items-center justify-between gap-2 hover:bg-slate-800/40 transition-all">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-7 h-7 rounded-lg ${cand.avatarColor} text-white flex items-center justify-center font-bold text-xs shrink-0`}>
                      {cand.avatarText}
                    </div>
                    <div className="text-left min-w-0">
                      <p className="text-[11px] font-semibold text-slate-100 truncate">{cand.name}</p>
                      <p className="text-[9px] text-slate-400 truncate">{cand.username}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddFriend(cand)}
                    disabled={alreadyHas}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                      alreadyHas 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" 
                        : "bg-sky-500 text-slate-950 hover:bg-sky-400 active:scale-90"
                    }`}
                    title={alreadyHas ? "Уже добавлен" : "Добавить друга"}
                  >
                    {alreadyHas ? <Check className="w-3 border-none h-3 text-emerald-400" /> : <Plus className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-800/60 pt-2 text-[9px] text-slate-500 text-left leading-relaxed">
            * Уникальный протокол поиска Pepyr автоматически подключает друзей через защищенный пиринг.
          </div>
        </div>

        {/* Bento Cell 3: Pepyr Admin Terminal / Session Center */}
        <div className="row-span-3 bg-gradient-to-br from-slate-900 to-indigo-950 border border-indigo-500/20 rounded-3xl p-4 flex flex-col justify-between text-left shadow-lg shadow-sky-500/5 overflow-hidden">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Сессия: {profile.role}</p>
            </div>
            
            <button
              onClick={handleLogout}
              className="text-[9px] bg-rose-500/15 hover:bg-rose-500/25 active:scale-95 transition-all text-rose-400 px-2.5 py-1 rounded-lg border border-rose-500/20 font-bold cursor-pointer"
              title="Выйти из аккаунта"
            >
              Выйти
            </button>
          </div>

          <div className="space-y-1.5 my-1">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">Пользователь:</span>
              <span className="font-mono text-white">@{profile.username}</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">Уникальный ID:</span>
              <span className="font-mono text-cyan-400 font-semibold">{profile.id}</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">Уровень доступа:</span>
              <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                profile.role === "Creator"
                  ? "bg-rose-500/25 border border-rose-500/45 text-rose-300"
                  : profile.role === "Administrator" 
                  ? "bg-amber-500/20 border border-amber-500/30 text-amber-400" 
                  : profile.role === "Premium User"
                  ? "bg-violet-500/20 border border-violet-500/30 text-violet-400"
                  : "bg-slate-800 text-slate-400"
              }`}>
                {profile.role === "Creator" ? "Создатель" : profile.role === "Administrator" ? "Администратор" : profile.role === "Premium User" ? "Premium" : "User"}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-800/85 pt-1.5 flex items-center justify-between">
            <span className="text-[9px] text-slate-500 font-mono">PEP_SYS_v2.4p</span>
            <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-1">
              👑 {profile.role === "Creator" ? "CREATOR: MASTER" : profile.role === "Administrator" ? "ADMIN: ACTIVE" : "STAFF: ON"}
            </span>
          </div>
        </div>
      </aside>

      {/* FULL-SIZE DESIGN WALLPAPER SETTINGS MODAL */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        profile={profile}
        onChangeProfile={(p) => setProfile(p)}
      />

      {/* IMAGE LIGHTBOX FULLSCREEN PREVIEW GALLERY */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 bg-slate-800 text-white rounded-full p-2 hover:bg-slate-700 transition"
          >
            ✕
          </button>
          <img
            src={lightboxImage}
            alt="Fullscreen preview"
            className="max-w-full max-h-[85vh] rounded-xl object-contain border border-slate-800"
          />
        </div>
      )}
    </div>
  );
}
