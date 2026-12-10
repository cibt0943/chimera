import * as React from 'react'
import { useFetcher } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  AlertDialogCancel,
  AlertDialogAction,
} from '~/components/ui/alert-dialog'
import { EVENT_URL } from '~/constants'
import { ConfirmDialog } from '~/components/lib/confirm-dialog'
import { Event } from '~/types/events'
import type { DialogState } from '~/lib/hooks'

export interface EventDeleteConfirmDialogProps extends Partial<DialogState> {
  event: Event | undefined
  returnUrl: string
  onDeleteSuccess?: () => void
  children?: React.ReactNode
}

export function EventDeleteConfirmDialog({
  event,
  returnUrl,
  isOpen,
  onOpenChange,
  onDeleteSuccess,
  children,
}: EventDeleteConfirmDialogProps) {
  const { t } = useTranslation()
  const fetcher = useFetcher()

  if (!event) return null

  const desc = `「${event.title}」${t('common.message.confirm_deletion')}`
  const action = `${EVENT_URL}/${event.id}/delete`

  return (
    <ConfirmDialog
      title={t('event.message.event_deletion')}
      description={desc}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      trigger={children}
    >
      <AlertDialogCancel>{t('common.message.cancel')}</AlertDialogCancel>
      <AlertDialogAction
        variant="destructive"
        disabled={fetcher.state !== 'idle'}
        onClick={async () => {
          await fetcher.submit({ returnUrl }, { method: 'delete', action })
          onOpenChange?.(false)
          onDeleteSuccess?.()
        }}
      >
        {t('common.message.delete')}
      </AlertDialogAction>
    </ConfirmDialog>
  )
}
