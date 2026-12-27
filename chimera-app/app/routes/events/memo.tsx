import { useLocation } from 'react-router'
import { EVENT_URL } from '~/constants'
import { useRouteDialog } from '~/lib/hooks'
import { isAuthenticated } from '~/lib/auth/auth-middleware'
import { getMemo } from '~/models/memo.server'
import { MemoFormDialog } from '~/components/memo/memo-form-dialog'
import type { Route } from './+types/memo'

export function meta({ params }: Route.MetaArgs) {
  return [{ title: `Memo ${params.memoId} Edit | IMA` }]
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const loginInfo = await isAuthenticated(request)

  const memo = await getMemo(loginInfo.account.id, params.memoId || '')
  if (memo.accountId !== loginInfo.account.id) {
    throw new Response('Forbidden', { status: 403 })
  }

  return { memo }
}

export default function Memo({ loaderData }: Route.ComponentProps) {
  const { memo } = loaderData
  const location = useLocation()
  const returnUrl = `${EVENT_URL}${location.search}`
  const dialog = useRouteDialog(returnUrl)

  return <MemoFormDialog memo={memo} returnUrl={returnUrl} {...dialog} />
}
