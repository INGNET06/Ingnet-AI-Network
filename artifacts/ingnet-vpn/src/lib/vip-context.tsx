import { createContext, useContext, useEffect, useState } from "react";

interface VipContextType {
  deviceId: string;
  isUnlocked: boolean;
  setUnlocked: (val: boolean) => void;
}

const VipContext = createContext<VipContextType>({
  deviceId: "",
  isUnlocked: false,
  setUnlocked: () => null,
});

export function VipProvider({ children }: { children: React.ReactNode }) {
  const [deviceId, setDeviceId] = useState<string>("");
  const [isUnlocked, setUnlocked] = useState(false);

  useEffect(() => {
    let id = localStorage.getItem("device_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("device_id", id);
    }
    setDeviceId(id);
    setUnlocked(localStorage.getItem("vip_unlocked") === "true");
  }, []);

  const handleSetUnlocked = (val: boolean) => {
    setUnlocked(val);
    localStorage.setItem("vip_unlocked", val.toString());
  };

  return (
    <VipContext.Provider value={{ deviceId, isUnlocked, setUnlocked: handleSetUnlocked }}>
      {children}
    </VipContext.Provider>
  );
}

export const useVip = () => useContext(VipContext);
