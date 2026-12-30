import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { IconButton } from '../ui/controls'
import { UiPortalContainer, UiThemeScope } from '../ui/themeScope'
import type { ThemeScope } from '../ui/workspaceTypes'

type Preview4DialogProps = {
  open: boolean
  title: string
  description: string
  scope?: ThemeScope
  onClose: () => void
  children: ReactNode
}

export function Preview4Dialog({ open, title, description, scope = 'page', onClose, children }: Preview4DialogProps) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!dialog) return
    if (!open) {
      if (dialog.open) dialog.close()
      return
    }

    const trigger = document.activeElement
    if (!dialog.open) dialog.showModal()
    return () => {
      dialog.close()
      if ((trigger instanceof HTMLElement || trigger instanceof SVGElement) && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [dialog, open])

  return (
    <UiThemeScope.Provider value={scope}>
      <dialog
        ref={setDialog}
        className="preview4-dialog workspace-portal"
        data-ui-scope={scope}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          event.preventDefault()
          onClose()
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return
          const bounds = event.currentTarget.getBoundingClientRect()
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
        }}
      >
        <UiPortalContainer.Provider value={dialog}>
        <div className="preview4-dialog-header">
          <div>
            <p className="preview4-eyebrow">{scope === 'tree' ? 'Tree workspace' : 'Legendarium Explorer'}</p>
            <h2 id={titleId}>{title}</h2>
            <p id={descriptionId}>{description}</p>
          </div>
          <IconButton icon="close" label={`Close ${title.toLowerCase()}`} onClick={onClose} />
        </div>
        <div className="preview4-dialog-body">{children}</div>
        </UiPortalContainer.Provider>
      </dialog>
    </UiThemeScope.Provider>
  )
}
