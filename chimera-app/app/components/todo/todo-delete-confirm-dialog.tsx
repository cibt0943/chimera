import * as React from 'react'
import { useFetcher } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  AlertDialogCancel,
  AlertDialogAction,
} from '~/components/ui/alert-dialog'
import { TODO_URL } from '~/constants'
import { ConfirmDialog } from '~/components/lib/confirm-dialog'
import { TodoType } from '~/types/todos'
import { DeleteTodo } from '~/types/view-todos'
import type { DialogState } from '~/lib/hooks'

export interface TodoDeleteConfirmDialogProps extends Partial<DialogState> {
  returnUrl: string
  todo?: DeleteTodo
  children?: React.ReactNode
}

export function TodoDeleteConfirmDialog({
  todo,
  returnUrl,
  isOpen,
  onOpenChange,
  children,
}: TodoDeleteConfirmDialogProps) {
  const { t } = useTranslation()
  const fetcher = useFetcher()

  if (!todo) return null

  const desc = `「${todo.title}」${t('common.message.confirm_deletion')}`
  const action = `${TODO_URL}/${todo.todoId}/delete`

  const title =
    todo.type === TodoType.BAR
      ? t('todoBar.message.todo_bar_deletion')
      : t('task.message.task_deletion')

  return (
    <ConfirmDialog
      title={title}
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
        }}
      >
        {t('common.message.delete')}
      </AlertDialogAction>
    </ConfirmDialog>
  )
}
