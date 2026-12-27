import { useLocation } from 'react-router'
import { EVENT_URL } from '~/constants'
import { useRouteDialog } from '~/lib/hooks'
import { isAuthenticated } from '~/lib/auth/auth-middleware'
import { getTask } from '~/models/task.server'
import { TaskFormDialog } from '~/components/todo/task-form-dialog'
import type { Route } from './+types/task'

export function meta({ params }: Route.MetaArgs) {
  return [{ title: `Task ${params.taskId} Edit | IMA` }]
}

async function requireAuthorizedTask(request: Request, taskId: string) {
  const loginInfo = await isAuthenticated(request)
  const task = await getTask(loginInfo.account.id, taskId)
  if (task.accountId !== loginInfo.account.id) {
    throw new Response('Forbidden', { status: 403 })
  }

  return { task }
}

export async function loader({ params, request }: Route.LoaderArgs) {
  return await requireAuthorizedTask(request, params.taskId)
}

export default function Task({ loaderData }: Route.ComponentProps) {
  const { task } = loaderData
  const location = useLocation()
  const returnUrl = `${EVENT_URL}${location.search}`
  const dialog = useRouteDialog(returnUrl)

  return <TaskFormDialog task={task} returnUrl={returnUrl} {...dialog} />
}
