import { create } from "zustand";

interface UserDetailState {
  userName: string;
  userEmail: string;
  profileImage: string;
  setUsername: (name: string) => void;
  setUseremail: (email: string) => void;
  setProfileImage: (image: string) => void;
}

export const userdetailStore = create<UserDetailState>((set)=>({
   userName:"",
   userEmail:"",
    profileImage: "",
    
   setUsername:(name)=>set({userName:name}),
   setUseremail:(email)=>set({userEmail:email}),
   setProfileImage: (image) => set({ profileImage: image }),
}))