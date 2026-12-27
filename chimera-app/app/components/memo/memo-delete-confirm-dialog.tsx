import * as React from 'react'
import { useFetcher } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  AlertDialogCancel,
  AlertDialogAction,
} from '~/components/ui/alert-dialog'
import { MEMO_URL } from '~/constants'
import { ConfirmDialog } from '~/components/lib/confirm-dialog'
import { Memo } from '~/types/memos'
import type { DialogState } from '~/lib/hooks'

export interface MemoDeleteConfirmDialogProps extends Partial<DialogState> {
  memo: Memo | undefined
  returnUrl: string
  children?: React.ReactNode
}

export function MemoDeleteConfirmDialog({
  memo,
  returnUrl,
  isOpen,
  onOpenChange,
  children,
}: MemoDeleteConfirmDialogProps) {
  const { t } = useTranslation()
  const fetcher = useFetcher()

  if (!memo) return null

  const desc = `「${memo.title || t('memo.message.un_titled')}」${t('common.message.confirm_deletion')}`
  const action = `${MEMO_URL}/${memo.id}/delete`

  return (
    <ConfirmDialog
      title={t('memo.message.memo_deletion')}
      description={desc}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      trigger={children}
    >
      <AlertDialogCancel>{t('common.message.cancel')}</AlertDialogCancel>
      {/* レスポンシブ対応のためにFormでButtonを囲まない */}
      <AlertDialogAction
        variant="destructive"
        disabled={fetcher.state !== 'idle'}
        onClick={async () => {
          await fetcher.submit({ returnUrl }, { method: 'delete', action })
          onOpenChange?.(false)
        }}
      >
        {t('common.message.delete')}
      </AlertDialogAction>
    </ConfirmDialog>
  )
}
