import { motion, AnimatePresence } from "motion/react";
import { X, Volume2, VolumeX, Shield, Edit2, User, FileText, Palette, Check } from "lucide-react";
import { WALLPAPERS } from "../utils/constants";
import { UserProfile } from "../types";
import { playPopSound } from "../utils/audio";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onChangeProfile: (profile: UserProfile) => void;
}

export default function SettingsModal({ isOpen, onClose, profile, onChangeProfile }: SettingsModalProps) {
  const avatarColors = [
    "bg-red-500", "bg-orange-500", "bg-amber-500", "bg-emerald-500",
    "bg-teal-500", "bg-blue-500", "bg-indigo-500", "bg-pink-500"
  ];

  const handleColorSelect = (color: string) => {
    onChangeProfile({ ...profile, avatarColor: color });
    playPopSound(profile.soundEnabled);
  };

  const handleWallpaperSelect = (id: string) => {
    onChangeProfile({ ...profile, wallpaperId: id });
    playPopSound(profile.soundEnabled);
  };

  const handleToggleSound = () => {
    onChangeProfile({ ...profile, soundEnabled: !profile.soundEnabled });
    // play immediate sound if enabled
    if (!profile.soundEnabled) {
      setTimeout(() => playPopSound(true), 50);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="settings-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 shadow-2xl flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <h2 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
                <Palette className="w-5 h-5 text-sky-400" />
                Настройки профиля
              </h2>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Profile Preview */}
              <div className="flex flex-col items-center justify-center gap-3">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg ${profile.avatarColor}`}>
                  {profile.name ? profile.name.slice(0, 2).toUpperCase() : "ME"}
                </div>
                
                {/* Select Avatar Color */}
                <div className="flex flex-wrap gap-2 justify-center mt-1">
                  {avatarColors.map((col) => (
                    <button
                      key={col}
                      onClick={() => handleColorSelect(col)}
                      className={`w-6 h-6 rounded-full border-2 ${col} ${profile.avatarColor === col ? 'border-white scale-110 shadow-md' : 'border-slate-800 hover:scale-105'} transition-all`}
                    />
                  ))}
                </div>
              </div>

              {/* Form Inputs */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-500" /> Имя
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => onChangeProfile({ ...profile, name: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 px-3 py-2 text-sm text-white focus:outline-none transition-all placeholder:text-slate-600"
                    placeholder="Назовите себя..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-slate-500" /> Имя пользователя (Никнейм)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-slate-500 text-sm">@</span>
                    <input
                      type="text"
                      value={profile.username}
                      onChange={(e) => {
                        const val = e.target.value.toLowerCase().replace(/[^a-zA-Z0-9_]/g, '');
                        // Prevent spoofing the kn0xswy handle
                        if (val === 'kn0xswy' && profile.username !== 'kn0xswy') {
                          return;
                        }
                        onChangeProfile({ ...profile, username: val });
                      }}
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 pl-7 pr-3 py-2 text-sm text-white focus:outline-none transition-all placeholder:text-slate-600"
                      placeholder="username"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-slate-500" /> О себе (Био)
                  </label>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => onChangeProfile({ ...profile, bio: e.target.value })}
                    rows={2}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 px-3 py-2 text-sm text-white focus:outline-none transition-all placeholder:text-slate-600"
                    placeholder="Пара слов о себе..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Уникальный ID
                    </label>
                    <div className="text-sm font-mono text-cyan-400 bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg select-all">
                      {profile.id || "PPR-UNKNOWN"}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Статус (Роль)
                    </label>
                    {profile.username === "kn0xswy" ? (
                      <select
                        value={profile.role}
                        onChange={(e) => onChangeProfile({ ...profile, role: e.target.value as any })}
                        className="w-full text-xs font-semibold text-rose-400 bg-slate-900 border border-slate-800 focus:border-sky-500 px-2.5 py-1.5 rounded-lg focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Creator" className="text-rose-400 bg-slate-900 font-bold">👑 Создатель</option>
                        <option value="Administrator" className="text-amber-400 bg-slate-900">🛠️ Администратор</option>
                        <option value="Premium User" className="text-violet-400 bg-slate-900">⭐ Premium Клиент</option>
                        <option value="User" className="text-slate-300 bg-slate-900">👥 Пользователь</option>
                      </select>
                    ) : (
                      <select
                        value={profile.role === "Creator" || profile.role === "Administrator" ? "User" : profile.role}
                        onChange={(e) => onChangeProfile({ ...profile, role: e.target.value as any })}
                        className="w-full text-xs font-semibold text-violet-400 bg-slate-900 border border-slate-800 focus:border-sky-500 px-2.5 py-1.5 rounded-lg focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Premium User" className="text-violet-400 bg-slate-900">⭐ Premium Клиент</option>
                        <option value="User" className="text-slate-300 bg-slate-900">👥 Пользователь</option>
                      </select>
                    )}
                  </div>
                </div>
              </div>

              {/* Sound Settings */}
              <div className="border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/50 border border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-sky-400">
                      {profile.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-rose-400" />}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">Звуковые уведомления</div>
                      <div className="text-xs text-slate-400">Воспроизводить звуки сообщений</div>
                    </div>
                  </div>
                  <button
                    onClick={handleToggleSound}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${profile.soundEnabled ? 'bg-sky-500' : 'bg-slate-800'}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${profile.soundEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                    />
                  </button>
                </div>
              </div>

              {/* Theme / Wallpaper Selection */}
              <div className="border-t border-slate-800 pt-4">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-slate-500" /> Обои чата
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {WALLPAPERS.map((wall) => (
                    <button
                      key={wall.id}
                      onClick={() => handleWallpaperSelect(wall.id)}
                      style={{ background: wall.css.substring(12) || wall.css }}
                      className={`h-16 rounded-xl border-2 relative overflow-hidden flex flex-col justify-end p-2 transition-all hover:brightness-110 active:scale-95 ${profile.wallpaperId === wall.id ? 'border-sky-500 ring-2 ring-sky-500/20' : 'border-slate-800'}`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-0" />
                      <span className="text-[11px] font-medium text-white z-10 drop-shadow">
                        {wall.name}
                      </span>
                      {profile.wallpaperId === wall.id && (
                        <div className="absolute top-2 right-2 bg-sky-500 text-white rounded-full p-0.5 z-10">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-800 px-6 py-4 bg-slate-950 flex justify-end">
              <button
                onClick={onClose}
                className="rounded-lg bg-sky-600 hover:bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition-colors"
              >
                Готово
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
