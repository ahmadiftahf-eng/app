import Image from 'next/image';
import { Bell } from 'lucide-react';
import { UserProfile } from '@/lib/profile';

interface Props {
  profile: UserProfile;
}

export default function Header({ profile }: Props) {
  // Default image if no profile image
  const defaultImage = '/ae37854e0fddd035f48e05e5a0b63a37.jpg';
  const displayImage = profile.imageUrl || defaultImage;

  return (
    <div className="flex justify-between items-center px-6 pt-8 pb-2 bg-background shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/30 relative shadow-glow">
          <Image 
            src={displayImage}
            alt="Profile" 
            fill
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-primary text-[10px] font-bold tracking-widest uppercase">Welcome Back</p>
          <h1 className="text-xl font-bold text-white tracking-tight">{profile.name}</h1>
        </div>
      </div>
      
      <button className="w-11 h-11 flex items-center justify-center rounded-full border border-border text-white hover:bg-primary/10 hover:border-primary/50 transition-all group">
        <Bell size={18} className="text-zinc-300 group-hover:text-primary transition-colors" />
      </button>
    </div>
  );
}

