'use client';

import React, { createContext, useContext, useMemo, type ReactNode } from 'react';

export interface DashboardTabContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const DashboardTabContext = createContext<DashboardTabContextType>({
  activeTab: 'overview',
  setActiveTab: () => {},
});

export interface DashboardTabProviderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  children: ReactNode;
}

export function DashboardTabProvider({
  activeTab,
  setActiveTab,
  children,
}: DashboardTabProviderProps) {
  const value = useMemo(
    () => ({ activeTab, setActiveTab }),
    [activeTab, setActiveTab],
  );

  return (
    <DashboardTabContext.Provider value={value}>
      {children}
    </DashboardTabContext.Provider>
  );
}

export function useDashboardTab(): DashboardTabContextType {
  return useContext(DashboardTabContext);
}
