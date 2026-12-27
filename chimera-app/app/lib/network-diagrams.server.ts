import { isNetworkDiagramsEnabled } from './network-diagrams'

export function requireNetworkDiagrams() {
  if (!isNetworkDiagramsEnabled()) {
    throw new Response('Not Found', { status: 404 })
  }
}
