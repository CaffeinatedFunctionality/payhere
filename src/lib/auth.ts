import { auth } from '@/lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';

export const signInWithEmailPassword = async (email: string, password: string) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

export const createUserWithEmailPassword = async (email: string, password: string) => {
  return await createUserWithEmailAndPassword(auth, email, password);
};

export const sendPasswordReset = async (email: string) => {
  return await sendPasswordResetEmail(auth, email);
};

export const updateUserProfile = async (displayName: string, photoURL: string) => {
  const user = auth.currentUser;
  if (user) {
    return await updateProfile(user, { displayName, photoURL });
  }
  throw new Error('No user logged in');
};

export const signOut = async () => {
  return await auth.signOut();
};
