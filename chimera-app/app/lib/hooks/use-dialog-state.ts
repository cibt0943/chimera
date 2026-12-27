import * as React from 'react'
import { useNavigate } from 'react-router'

export interface DialogState {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
}

export function useDialogState(initialOpen = false): DialogState {
  const [isOpen, setIsOpen] = React.useState(initialOpen)

  return {
    isOpen,
    onOpenChange: setIsOpen,
  }
}

export function useRouteDialog(returnUrl: string) {
  const navigate = useNavigate()
  const dialog = useDialogState(true)

  return {
    ...dialog,
    onOpenChangeComplete(open: boolean) {
      if (!open) navigate(returnUrl)
    },
  }
}
