'use client';
import { useState, useRef } from 'react';
import { X, Camera, Save, User, Mail, Phone, Globe, MapPin } from 'lucide-react';
import { UserProfile } from '@/lib/profile';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
  currentProfile: UserProfile;
}

export default function EditProfileModal({ isOpen, onClose, onSave, currentProfile }: Props) {
  const [name, setName] = useState(currentProfile.name);
  const [image, setImage] = useState<string | null>(currentProfile.imageUrl);
  const [email, setEmail] = useState(currentProfile.email);
  const [phone, setPhone] = useState(currentProfile.phone);
  const [website, setWebsite] = useState(currentProfile.website);
  const [location, setLocation] = useState(currentProfile.location);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran foto terlalu besar (Maks. 2MB)");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      imageUrl: image,
      email: email.trim(),
      phone: phone.trim(),
      website: website.trim(),
      location: location.trim()
    });
    onClose();
  };

  const handleRemovePhoto = () => {
    setImage(null);
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background animate-in slide-in-from-bottom-10 duration-200">
      <div className="px-6 py-6 flex justify-between items-center border-b border-border/50">
        <h2 className="text-lg font-semibold text-white">Edit Profil</h2>
        <button onClick={onClose} className="p-2 bg-card rounded-full text-zinc-400 hover:text-white border border-border">
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 px-6 flex flex-col overflow-y-auto py-6">
        
        {/* Upload Foto */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-24 h-24 rounded-full bg-card border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-white/5 transition-all overflow-hidden relative group"
            >
              {image ? (
                <>
                  <img src={image} alt="Preview" className="w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Camera size={20} className="text-white mb-1 drop-shadow-md" />
                  </div>
                </>
              ) : (
                <>
                  <User size={28} className="text-zinc-600 mb-2 group-hover:text-primary transition-colors" />
                  <span className="text-[8px] text-zinc-600 font-medium group-hover:text-zinc-400 transition-colors">Pilih Foto</span>
                </>
              )}
            </div>
            
            {image && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="absolute bottom-0 right-0 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors"
              >
                <X size={12} />
              </button>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/png, image/jpeg, image/jpg" 
              className="hidden" 
            />
          </div>
        </div>

        {/* Input Fields */}
        <div className="space-y-4 mb-auto">
            {/* Nama */}
            <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 block px-1 flex items-center gap-2">
                <User size={12} /> Nama Lengkap
              </label>
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-card text-white rounded-xl p-4 outline-none text-sm border border-border placeholder-zinc-700 focus:border-primary/50 transition-all font-medium"
                placeholder="Masukkan nama Anda"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 block px-1 flex items-center gap-2">
                <Mail size={12} /> Email
              </label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-card text-white rounded-xl p-4 outline-none text-sm border border-border placeholder-zinc-700 focus:border-primary/50 transition-all font-medium"
                placeholder="email@example.com"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 block px-1 flex items-center gap-2">
                <Phone size={12} /> Nomor Telepon
              </label>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-card text-white rounded-xl p-4 outline-none text-sm border border-border placeholder-zinc-700 focus:border-primary/50 transition-all font-medium"
                placeholder="+62 812 3456 7890"
              />
            </div>

            {/* Website */}
            <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 block px-1 flex items-center gap-2">
                <Globe size={12} /> Website
              </label>
              <input 
                type="url" 
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full bg-card text-white rounded-xl p-4 outline-none text-sm border border-border placeholder-zinc-700 focus:border-primary/50 transition-all font-medium"
                placeholder="yourwebsite.com"
              />
            </div>

            {/* Location */}
            <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 block px-1 flex items-center gap-2">
                <MapPin size={12} /> Lokasi
              </label>
              <input 
                type="text" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-card text-white rounded-xl p-4 outline-none text-sm border border-border placeholder-zinc-700 focus:border-primary/50 transition-all font-medium"
                placeholder="Indonesia"
              />
            </div>
        </div>

        <div className="pb-8 pt-4">
          <button type="submit" className="w-full bg-primary text-black font-semibold py-4 rounded-xl hover:bg-[#cbe63d] active:scale-[0.98] transition-all shadow-lg shadow-primary/10 flex items-center justify-center gap-2">
            <Save size={20} /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}

