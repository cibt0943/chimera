import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog'
import type { DialogState } from '~/lib/hooks'

interface ConfirmDialogProps extends Partial<DialogState> {
  title: React.ReactNode | string
  description: React.ReactNode | string
  trigger?: React.ReactNode
  children?: React.ReactNode
}

export function ConfirmDialog({
  title,
  description,
  isOpen,
  onOpenChange,
  onOpenChangeComplete,
  trigger,
  children,
}: ConfirmDialogProps) {
  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      {trigger && <AlertDialogTrigger render={trigger as React.ReactElement} />}
      <AlertDialogContent className="w-max! max-w-[calc(100vw-2rem)]! sm:max-w-[calc(100vw-2rem)]!">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="wrap-break-word">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>{children}</AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
