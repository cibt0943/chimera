import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { Event } from '~/types/events'
import { EventForm } from './event-form'
import type { DialogState } from '~/lib/hooks'

export interface EventFormDialogProps extends DialogState {
  event: Event | undefined
  returnUrl: string
  onSubmitSuccess?: () => void
}

export function EventFormDialog({
  event,
  returnUrl,
  isOpen,
  onOpenChange,
  onOpenChangeComplete,
  onSubmitSuccess,
}: EventFormDialogProps) {
  const { t } = useTranslation()

  // 新規作成時であってもeventに初期値を埋めて送られてくるため、idがあるかどうかで判定
  const title = event?.id
    ? t('event.message.event_editing')
    : t('event.message.event_creation')
  const desc = t('event.message.set_event_info')

  return (
    <Dialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{desc}</DialogDescription>
        </DialogHeader>
        <EventForm
          event={event}
          returnUrl={returnUrl}
          onSubmitSuccess={onSubmitSuccess}
        />
      </DialogContent>
    </Dialog>
  )
}
