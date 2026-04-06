'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { updateProfile, updateEmail, updatePassword } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar as UIAvatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, Save, User, Mail, Lock, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const createAvatarSVG = (emoji: string, color: string) => 
  `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><text x="50" y="65" font-size="50" text-anchor="middle">${emoji}</text></svg>`;

const AVATARS = [
  { id: 'tree', name: 'Tree', url: createAvatarSVG('🌳', '%23a7f3d0') },
  { id: 'leaf', name: 'Leaf', url: createAvatarSVG('🌿', '%23d9f99d') },
  { id: 'earth', name: 'Earth', url: createAvatarSVG('🌍', '%23bae6fd') },
  { id: 'drop', name: 'Drop', url: createAvatarSVG('💧', '%23bfdbfe') },
  { id: 'forest', name: 'Forest', url: createAvatarSVG('🌲', '%2386efac') },
  { id: 'sun', name: 'Sun', url: createAvatarSVG('☀️', '%23fef08a') },
  { id: 'wind', name: 'Wind', url: createAvatarSVG('💨', '%23e0f2fe') },
  { id: 'recycle', name: 'Recycle', url: createAvatarSVG('♻️', '%23bbf7d0') },
];

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    } else if (user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
      setPhotoURL(user.photoURL || '');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setErrorMsg('');
    try {
      // 1. Update Firebase Auth Profile
      await updateProfile(user, {
        displayName: displayName || user.displayName,
        photoURL: photoURL || user.photoURL,
      });

      // 2. Update Firestore User Document
      await setDocumentNonBlocking(doc(firestore, 'users', user.uid), {
        username: displayName || user.displayName,
        photoURL: photoURL || user.photoURL,
      }, { merge: true });

      // 3. Update Email if changed (Requires recent login usually)
      if (email && email !== user.email) {
        await updateEmail(user, email);
      }

      // 4. Update Password if provided (Requires recent login usually)
      if (newPassword) {
        await updatePassword(user, newPassword);
        setNewPassword('');
      }

      toast({
        title: 'Profile Updated',
        description: 'Your changes have been saved successfully.',
      });
      
      // Force reload to reflect changes in Firebase state fully if we want
      // window.location.reload(); 
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred while saving.');
      if (err.code === 'auth/requires-recent-login') {
        setErrorMsg('To update email or password, please log out and log back in to verify your identity.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    await auth.signOut();
    router.push('/');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-4xl font-bold mb-8">Your Profile</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card / Preview */}
        <div className="md:col-span-1">
           <Card className="border-t-4 border-t-primary shadow-xl sticky top-24">
             <CardHeader className="text-center pb-2">
                <UIAvatar className="h-32 w-32 mx-auto mb-4 border-4 border-background shadow-md">
                  <AvatarImage src={photoURL || user.photoURL || ''} alt="Profile" className="object-cover" />
                  <AvatarFallback className="bg-primary/20 text-primary text-4xl font-bold">
                    {displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </UIAvatar>
                <CardTitle className="text-2xl">{displayName || 'Eco Warrior'}</CardTitle>
                <CardDescription className="text-md">{email || user.email}</CardDescription>
             </CardHeader>
             <CardContent className="pt-6 border-t mt-4">
                <Button 
                  variant="destructive" 
                  className="w-full flex justify-center items-center gap-2"
                  onClick={handleSignOut}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                  Sign Out
                </Button>
             </CardContent>
           </Card>
        </div>

        {/* Edit Form */}
        <div className="md:col-span-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2"><User className="h-5 w-5 text-primary" /> Edit Details</CardTitle>
              <CardDescription>Update your personal information and security settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <p className="text-sm font-medium">{errorMsg}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="displayName" className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /> Display Name</Label>
                <Input 
                  id="displayName" 
                  placeholder="Eco Warrior" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)} 
                  className="max-w-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="hello@example.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="max-w-md"
                />
              </div>

              <div className="space-y-4 pt-4 border-t border-border">
                <Label className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-muted-foreground" /> Choose Avatar</Label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                   {AVATARS.map((avatar) => (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => setPhotoURL(avatar.url)}
                        title={avatar.name}
                        className={`h-14 w-14 rounded-full overflow-hidden border-2 transition-all hover:scale-105 ${photoURL === avatar.url ? 'border-primary ring-4 ring-primary/20 shadow-md scale-110' : 'border-transparent opacity-80 hover:opacity-100'}`}
                      >
                         <img src={avatar.url} alt={avatar.name} className="h-full w-full object-cover" />
                      </button>
                   ))}
                </div>
              </div>

              <div className="pt-6 border-t border-border mt-6 space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2"><Lock className="h-4 w-4 text-muted-foreground" /> New Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="Leave blank to keep current" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  className="max-w-md"
                />
              </div>

              <div className="pt-4">
                <Button 
                  onClick={handleSaveProfile} 
                  disabled={isSaving}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Changes
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
