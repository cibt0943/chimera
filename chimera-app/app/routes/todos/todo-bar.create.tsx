import { redirect } from 'react-router'
import { parseWithZod } from '@conform-to/zod/v4'
import { TODO_URL } from '~/constants'
import { useRouteDialog } from '~/lib/hooks'
import { isAuthenticated } from '~/lib/auth/auth-middleware'
import { addTodoBar } from '~/models/todobar.server'
import { TodoBarFormDialog } from '~/components/todo/todo-bar-form-dialog'
import type { Route } from './+types/index'
import { TodoBarSchema } from '~/types/todo-bars'

export function meta() {
  return [{ title: 'Todo Bar Add | IMA' }]
}

export async function action({ request }: Route.ActionArgs) {
  const loginInfo = await isAuthenticated(request)
  const formData = await request.formData()
  const returnUrl = formData.get('returnUrl')?.toString() ?? TODO_URL

  const submission = parseWithZod(formData, { schema: TodoBarSchema })
  // クライアントバリデーションを行なってるのでここでsubmissionが成功しなかった場合はエラーを返す
  if (submission.status !== 'success') {
    throw new Response(JSON.stringify(submission.error), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { title, bgColor, textColor } = submission.value

  await addTodoBar({
    account_id: loginInfo.account.id,
    title,
    bg_color: bgColor ?? '',
    text_color: textColor ?? '',
  })

  return redirect(returnUrl)
}

export async function loader({ request }: Route.LoaderArgs) {
  await isAuthenticated(request)
  return {}
}

export default function TodoBarCreate() {
  const returnUrl = TODO_URL
  const dialog = useRouteDialog(returnUrl)

  return (
    <TodoBarFormDialog todoBar={undefined} returnUrl={returnUrl} {...dialog} />
  )
}
