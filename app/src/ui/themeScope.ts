import { createContext } from 'react'
import type { ThemeScope } from './workspaceTypes'

export const UiThemeScope = createContext<ThemeScope | null>(null)
export const UiPortalContainer = createContext<HTMLElement | null>(null)
