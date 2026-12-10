import { redirect } from 'react-router'
import { parseWithZod } from '@conform-to/zod/v4'
import { TODO_URL } from '~/constants'
import { useRouteDialog } from '~/lib/hooks'
import { isAuthenticated } from '~/lib/auth/auth-middleware'
import { addTask } from '~/models/task.server'
import { TaskFormDialog } from '~/components/todo/task-form-dialog'
import type { Route } from './+types/index'
import { TaskSchema } from '~/types/tasks'

export function meta() {
  return [{ title: 'Task Add | IMA' }]
}

export async function action({ request }: Route.ActionArgs) {
  const loginInfo = await isAuthenticated(request)
  const formData = await request.formData()
  const returnUrl = formData.get('returnUrl')?.toString() ?? TODO_URL

  const submission = parseWithZod(formData, { schema: TaskSchema })
  // クライアントバリデーションを行なってるのでここでsubmissionが成功しなかった場合はエラーを返す
  if (submission.status !== 'success') {
    throw new Response(JSON.stringify(submission.error), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { status, title, memo, dueDate, dueDateAllDay } = submission.value

  await addTask({
    account_id: loginInfo.account.id,
    status,
    title,
    memo: memo ?? '',
    due_date: dueDate?.toISOString() ?? null,
    due_date_all_day: !!dueDateAllDay,
  })

  return redirect(returnUrl)
}

export async function loader({ request }: Route.LoaderArgs) {
  await isAuthenticated(request)
  return {}
}

export default function TaskCreate() {
  const returnUrl = TODO_URL
  const dialog = useRouteDialog(returnUrl)

  return <TaskFormDialog task={undefined} returnUrl={returnUrl} {...dialog} />
}
