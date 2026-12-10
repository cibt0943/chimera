// app/routes/network-diagrams/network-diagram.create.tsx
import { redirect } from 'react-router'
import { parseWithZod } from '@conform-to/zod/v4'
import { useRouteDialog } from '~/lib/hooks'
import { isAuthenticated } from '~/lib/auth/auth-middleware'
import { addNetworkDiagram } from '~/models/network-diagram.server'
import { NetworkDiagramFormDialog } from '~/components/network-diagrams/network-diagram-form-dialog'
import { NetworkDiagramSchema } from '~/types/network-diagrams'
import type { Route } from './+types/network-diagram.create'

export async function action({ request }: Route.ActionArgs) {
  const loginInfo = await isAuthenticated(request)
  const formData = await request.formData()

  const submission = parseWithZod(formData, { schema: NetworkDiagramSchema })
  if (submission.status !== 'success') {
    throw new Response('Invalid submission data.', { status: 400 })
  }

  const diagram = await addNetworkDiagram({
    account_id: loginInfo.account.id,
    title: submission.value.title,
  })
  return redirect(`/network-diagrams/${diagram.id}`)
}

export default function NetworkDiagramCreate() {
  const dialog = useRouteDialog('/network-diagrams')

  return (
    <NetworkDiagramFormDialog
      networkDiagram={undefined}
      action="/network-diagrams/create"
      {...dialog}
    />
  )
}
