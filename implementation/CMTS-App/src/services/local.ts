import type { AppServices } from './contracts'
import { ServiceError } from './storage'

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method, credentials: 'same-origin',
      headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json', 'X-CMTS-Request': '1' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ServiceError('Could not connect to the local CMTS server. Check that it is running.', 503)
  }
  const payload = await response.json().catch(() => null)
  if (!response.ok || !payload) {
    throw new ServiceError(payload?.error ?? 'The local CMTS server could not complete the request.', response.status)
  }
  return payload.data as T
}

const key = encodeURIComponent
export function createLocalServices(): AppServices {
  return {
    auth: {
      listAccounts: async () => [],
      register: (input) => request('/register', 'POST', input),
      signIn: (input) => request('/session', 'POST', input),
      signOut: () => request('/session', 'DELETE'),
      session: () => request('/session'),
    },
    cmts: {
      workspace: () => request('/workspace'),
      saveProject: (_, input) => request('/projects', 'PUT', input),
      saveDepartment: (_, input) => request('/departments', 'PUT', input),
      saveUser: (_, input) => request('/users', 'PUT', input),
      saveMeeting: (_, input) => request('/meetings', 'POST', input),
      extract: (_, meetingId) => request(`/meetings/${key(meetingId)}/proposals`, 'POST'),
      saveProposal: (_, meetingId, input, proposalId) => request(`/meetings/${key(meetingId)}/proposals`, 'PUT', { ...input, proposalId }),
      removeProposal: (_, proposalId) => request(`/proposals/${key(proposalId)}`, 'DELETE'),
      confirmProposals: (_, meetingId) => request(`/meetings/${key(meetingId)}/confirmation`, 'POST'),
      createTask: (_, input) => request('/tasks', 'POST', input),
      updateTask: (_, taskId, input) => request(`/tasks/${key(taskId)}`, 'PATCH', input),
      saveMaterial: (_, input) => request('/materials', 'PUT', input),
      saveMaterialTransaction: (_, materialId, input) => request(`/materials/${key(materialId)}/transactions`, 'PUT', input),
      saveWorker: (_, input) => request('/workers', 'PUT', input),
      saveAssignment: (_, input) => request('/assignments', 'PUT', input),
      saveBudget: (_, input) => request('/budget', 'PUT', input),
      generateReport: (_, input) => request('/reports', 'POST', input),
      editReport: (_, reportId, content) => request(`/reports/${key(reportId)}`, 'PATCH', { content }),
      transitionReport: (_, reportId, action, comment) => request(`/reports/${key(reportId)}/transitions`, 'POST', { action, comment }),
    },
  }
}
