import * as React from 'react'
import { useFetcher } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  AlertDialogCancel,
  AlertDialogAction,
} from '~/components/ui/alert-dialog'
import { ConfirmDialog } from '~/components/lib/confirm-dialog'
import { NetworkDiagram } from '~/types/network-diagrams'
import type { DialogState } from '~/lib/hooks'

export interface NetworkDiagramDeleteConfirmDialogProps extends Partial<DialogState> {
  networkDiagram?: NetworkDiagram
  children?: React.ReactNode
}

export function NetworkDiagramDeleteConfirmDialog({
  networkDiagram,
  isOpen,
  onOpenChange,
  onOpenChangeComplete,
  children,
}: NetworkDiagramDeleteConfirmDialogProps) {
  const { t } = useTranslation()
  const fetcher = useFetcher<{ deletedDiagramId: string }>()

  if (!networkDiagram) return null

  const title = t('network_diagram.message.network_diagram_deletion')
  const desc = `「${
    networkDiagram.title || t('network_diagram.message.untitled')
  }」${t('common.message.confirm_deletion')}`
  const action = `/network-diagrams/${networkDiagram.id}/delete`

  return (
    <ConfirmDialog
      title={title}
      description={desc}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      trigger={children}
    >
      <AlertDialogCancel>{t('common.message.cancel')}</AlertDialogCancel>
      <AlertDialogAction
        variant="destructive"
        disabled={fetcher.state !== 'idle'}
        onClick={async () => {
          await fetcher.submit(null, { method: 'delete', action })
          onOpenChange?.(false)
        }}
      >
        {t('common.message.delete')}
      </AlertDialogAction>
    </ConfirmDialog>
  )
}
