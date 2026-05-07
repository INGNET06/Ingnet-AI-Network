import { createContext, useContext, useState, ReactNode } from "react";

export interface VipUser {
  id: number;
  nickname: string;
  code: string;
  telegram?: string | null;
  expiresAt?: string | null;
  deviceId?: string | null;
  isDeviceBound?: boolean | null;
  referralCode?: string | null;
  loginCount?: number | null;
  keyCount?: number | null;
  lastLoginAt?: string | null;
  createdAt?: string | null;
}

interface VipCtx {
  vipUser: VipUser | null;
  setVipUser: (u: VipUser | null) => void;
  isVip: boolean;
}

const VipContext = createContext<VipCtx>({ vipUser: null, setVipUser: () => {}, isVip: false });

export function VipProvider({ children }: { children: ReactNode }) {
  const [vipUser, setVipUser] = useState<VipUser | null>(null);
  return <VipContext.Provider value={{ vipUser, setVipUser, isVip: !!vipUser }}>{children}</VipContext.Provider>;
}

export function useVip() { return useContext(VipContext); }
