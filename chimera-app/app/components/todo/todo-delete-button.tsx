import { useTranslation } from 'react-i18next'
import { LuTrash2 } from 'react-icons/lu'
import { Button } from '~/components/ui/button-base'
import { DeleteTodo } from '~/types/view-todos'
import { useDialogState } from '~/lib/hooks'
import { TodoDeleteConfirmDialog } from './todo-delete-confirm-dialog'

export interface TodoDeleteButtonProps {
  returnUrl: string
  todo?: DeleteTodo
}

export function TodoDeleteButton({ todo, returnUrl }: TodoDeleteButtonProps) {
  const { t } = useTranslation()
  const dialog = useDialogState()

  if (!todo) return null

  return (
    <TodoDeleteConfirmDialog todo={todo} returnUrl={returnUrl} {...dialog}>
      <Button type="button" variant="destructive">
        <LuTrash2 />
        {t('common.message.delete')}
      </Button>
    </TodoDeleteConfirmDialog>
  )
}
