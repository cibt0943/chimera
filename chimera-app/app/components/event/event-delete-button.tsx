import { useTranslation } from 'react-i18next'
import { LuTrash2 } from 'react-icons/lu'
import { Button } from '~/components/ui/button-base'
import { Event } from '~/types/events'
import { EventDeleteConfirmDialog } from './event-delete-confirm-dialog'

export interface EventDeleteButtonProps {
  event: Event | undefined
  returnUrl: string
  onDeleteSuccess?: () => void
}

export function EventDeleteButton({
  event,
  returnUrl,
  onDeleteSuccess,
}: EventDeleteButtonProps) {
  const { t } = useTranslation()

  if (!event) return null

  return (
    <EventDeleteConfirmDialog
      event={event}
      returnUrl={returnUrl}
      onDeleteSuccess={onDeleteSuccess}
    >
      <Button type="button" variant="destructive">
        <LuTrash2 />
        {t('common.message.delete')}
      </Button>
    </EventDeleteConfirmDialog>
  )
}
