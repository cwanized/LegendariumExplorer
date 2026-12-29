import { createContext } from 'react'
import type { ThemeScope } from './state'

export const Preview4ThemeScope = createContext<ThemeScope | null>(null)
export const Preview4PortalContainer = createContext<HTMLElement | null>(null)
