import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { Memo } from '~/types/memos'
import { MemoForm } from './memo-form'
import { useMemoSettingsAtom } from '~/lib/global-state'
import type { DialogState } from '~/lib/hooks'

export interface MemoFormDialogProps extends DialogState {
  memo: Memo | undefined
  returnUrl: string
}

export function MemoFormDialog({
  memo,
  returnUrl,
  isOpen,
  onOpenChange,
  onOpenChangeComplete,
}: MemoFormDialogProps) {
  const { t } = useTranslation()
  const memoSettings = useMemoSettingsAtom()
  const autoSave = memoSettings?.autoSave ?? false

  const title = memo
    ? t('memo.message.memo_editing')
    : t('memo.message.memo_creation')
  const desc = t('memo.message.set_memo_info')

  return (
    <Dialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{desc}</DialogDescription>
        </DialogHeader>
        <MemoForm
          memo={memo}
          isAutoSave={autoSave}
          returnUrl={returnUrl}
          editorClassName="h-[calc(100svh_-_360px)]"
        />
      </DialogContent>
    </Dialog>
  )
}
