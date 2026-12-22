'use client';
// Internal: lets DashboardTopbar's menu key open DashboardShell's navigation drawer. Not exported from the package index.
import { createContext } from 'react';
export const ShellNav = createContext<{ openNav?: () => void }>({});
