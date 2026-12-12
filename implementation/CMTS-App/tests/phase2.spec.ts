import { chromium, expect, test } from '@playwright/test'
import type { BrowserContext, Page } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import { dateKey, formatDay, shiftDay } from '../src/domain/rules'

const loginPassword = 'Phase2-Fictional-2027!'
const fixture = fileURLToPath(new URL('./fixtures/development-meeting.txt', import.meta.url))
const arabicFixture = fileURLToPath(new URL('./fixtures/development-followup-ar.txt', import.meta.url))

async function newUser(page: Page, name: string, email: string, role: string, alias?: string) {
  await page.getByRole('button', { name: 'New user' }).click()
  const dialog = page.getByRole('dialog', { name: 'Create user account' })
  await dialog.getByLabel('Full name').fill(name)
  await dialog.getByLabel('Email address').fill(email)
  await dialog.getByLabel('Position').fill(role)
  await dialog.getByLabel('Application role').selectOption({ label: role })
  await dialog.getByLabel('Initial password').fill(loginPassword)
  if (alias) await dialog.getByLabel('Transcript aliases').fill(alias)
  await dialog.getByRole('button', { name: 'Save account' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('cell', { name: new RegExp(`^${name} `) })).toBeVisible()
}

test('new company uploads a real transcript, distributes tasks, tracks work and persists through browser restart', async ({ baseURL }, testInfo) => {
  const profile = testInfo.outputPath('browser-profile')
  const open = () => chromium.launchPersistentContext(profile, {
    channel: 'msedge', baseURL, viewport: { width: 1440, height: 960 }, timezoneId: 'Africa/Cairo',
  })
  let context: BrowserContext | undefined
  const apiRequests: string[] = []
  const externalRequests: string[] = []
  const errors: string[] = []
  const demo = process.env.CMTS_E2E_MODE !== 'local'
  async function pageInProfile() {
    context = await open()
    context.on('request', (request) => {
      const url = new URL(request.url())
      if (url.pathname.startsWith('/api')) apiRequests.push(url.pathname)
      if (url.protocol.startsWith('http') && url.origin !== baseURL) externalRequests.push(url.origin)
    })
    const page = context.pages()[0]
    page.on('pageerror', (error) => errors.push(error.message))
    return page
  }

  try {
    let page = await pageInProfile()
    await page.goto('/organization')
    await expect(page.getByRole('heading', { name: 'Sign in to CMTS' })).toBeVisible()
    await page.getByRole('button', { name: 'Register a new company' }).click()
    await expect(page.getByRole('heading', { name: 'Create a company workspace' })).toBeVisible()
    await page.getByLabel('Full name').fill('Mariam Youssef')
    await page.getByLabel('Company name').fill('East Ramp Works')
    await page.getByLabel('Email address').fill('mariam@east-ramp.example')
    await page.getByLabel('Password', { exact: true }).fill(loginPassword)
    await page.getByRole('button', { name: 'Create workspace' }).click()
    await expect(page.getByRole('status')).toContainText('Your company workspace is ready')
    await page.getByLabel('Password', { exact: true }).fill(loginPassword)
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'East Ramp Works' })).toBeVisible()
    await expect(page.getByText('No projects in this company')).toBeVisible()
    await expect(page.getByText('Harbor Point Residences')).toHaveCount(0)

    await page.getByRole('link', { name: 'Create a Project Manager' }).click()
    const setup = page.getByRole('dialog', { name: 'Create user account' })
    await expect(setup.getByLabel('Application role')).toHaveValue('manager')
    await setup.getByRole('button', { name: 'Cancel' }).click()
    await newUser(page, 'Yara Kamal', 'yara@east-ramp.example', 'Project Manager')
    await newUser(page, 'Nour Adel', 'nour@east-ramp.example', 'Department Head', 'نور عادل')
    await page.goto('/organization')
    await page.getByRole('button', { name: 'Add department' }).click()
    const department = page.getByRole('dialog')
    await department.getByLabel('Department name').fill('Site Engineering')
    await department.getByLabel('Short code').fill('SE')
    await department.getByLabel('Description').fill('Site inspection and structural coordination.')
    await department.getByRole('button', { name: 'Save department' }).click()
    await expect(department).toBeHidden()

    await page.getByRole('button', { name: 'New project' }).click()
    const project = page.getByRole('dialog', { name: 'Create project' })
    await project.getByLabel('Project name').fill('East Ramp Upgrade')
    await project.getByLabel('Project code').fill('ERU-27')
    await project.getByLabel('Location').fill('East Ramp')
    await project.getByLabel('Project manager').selectOption({ label: 'Yara Kamal' })
    await project.getByLabel('Project description').fill('Strengthen the ramp and document splice inspections.')
    await project.getByRole('checkbox', { name: 'Site Engineering' }).check()
    await project.getByLabel('Assign user to Site Engineering').selectOption({ label: 'Nour Adel' })
    await project.getByRole('button', { name: 'Create project' }).click()
    const departmentLink = page.getByRole('link', { name: 'Open workspace' })
    await expect(departmentLink).toBeVisible()
    const departmentRoute = (await departmentLink.getAttribute('href'))!

    await page.goto('/meetings?new=1')
    const meeting = page.getByRole('dialog', { name: 'New meeting' })
    await meeting.getByLabel('Meeting title').fill('East ramp site coordination')
    await meeting.getByLabel('Upload transcript file').setInputFiles(fixture)
    await meeting.getByRole('button', { name: 'Preview text' }).click()
    await expect(meeting.getByLabel('Transcript preview')).toContainText('rebar splice at the east ramp')
    await meeting.getByRole('button', { name: 'Save meeting and continue' }).click()
    await page.getByRole('button', { name: 'Run task extraction' }).click()
    await expect(page.getByRole('heading', { name: 'Review task proposals' })).toBeVisible()
    await expect(page.locator('blockquote')).toHaveText('Nour Adel must inspect the rebar splice at the east ramp by tomorrow, urgent.')
    await expect(page.getByText('Nour Adel', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Edit proposal 1' }).click()
    const proposal = page.getByRole('dialog', { name: 'Edit proposal' })
    await expect(proposal.getByLabel('Priority')).toHaveValue('High')
    await expect(proposal.getByLabel('Deadline')).toHaveValue(shiftDay(dateKey(), 1))
    const reviewedDeadline = shiftDay(dateKey(), 4)
    await proposal.getByLabel('Deadline').fill(reviewedDeadline)
    await proposal.getByLabel('Task wording').fill('Inspect the east ramp splice')
    await proposal.getByRole('button', { name: 'Save proposal' }).click()
    await expect(proposal).toBeHidden()
    await page.getByRole('button', { name: 'Confirm and save' }).click()
    await page.getByRole('button', { name: 'Confirm tasks' }).click()
    await expect(page.getByRole('heading', { name: 'East ramp site coordination' })).toBeVisible()

    await page.goto(departmentRoute)
    const task = page.getByRole('link', { name: 'Inspect the east ramp splice', exact: true })
    await task.click()
    const taskRoute = new URL(page.url()).pathname
    await expect(page.getByText('Edited in review', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Update progress' }).click()
    await page.getByLabel('Completion percentage').fill('55')
    await page.getByRole('button', { name: 'Save progress' }).click()
    await expect(page.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '55')

    await page.goto('/reports')
    await page.getByRole('button', { name: 'Generate report' }).click()
    await page.getByLabel('Report frequency').selectOption('Daily')
    const draftStart = Date.now()
    await page.getByRole('button', { name: 'Generate draft' }).click()
    await expect(page.getByRole('heading', { name: 'Daily site report · Site Engineering' })).toBeVisible()
    expect(Date.now() - draftStart).toBeLessThan(30_000)
    const reportRoute = new URL(page.url()).pathname
    await expect(page.locator('.metric-card').filter({ hasText: 'Tasks in period' }).locator('strong')).toHaveText('1')
    await page.goto('/')
    const tasks = page.locator('.metric-card').filter({ hasText: 'Total tasks' })
    await expect(tasks.locator('strong')).toHaveText('1')
    await expect(tasks).toContainText('55% average progress')
    await page.reload()
    await expect(tasks).toContainText('55% average progress')
    await page.screenshot({ path: testInfo.outputPath('workspace-overview.png') })

    await page.goto('/meetings?new=1')
    await meeting.getByLabel('Meeting title').fill('Arabic development follow-up')
    await meeting.getByLabel('Upload transcript file').setInputFiles(arabicFixture)
    await expect(meeting.getByLabel('Transcript text')).toHaveAttribute('dir', 'rtl')
    await meeting.getByRole('button', { name: 'Save meeting and continue' }).click()
    await page.getByRole('button', { name: 'Run task extraction' }).click()
    await expect(page.locator('blockquote[dir=rtl]')).toHaveText('هتراجع نور عادل حصر الحديد عند المدخل بكرة، عاجل.')
    await expect(page.getByText('Nour Adel', { exact: true })).toBeVisible()

    await context!.close()
    page = await pageInProfile()
    await page.goto(taskRoute)
    await expect(page.getByText(formatDay(reviewedDeadline, true), { exact: true })).toBeVisible()
    await expect(page.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '55')
    await page.goto(reportRoute)
    await expect(page.getByRole('heading', { name: 'Daily site report · Site Engineering' })).toBeVisible()

    for (const width of [1440, 820, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 })
      for (const [route, title] of [
        ['/', 'Project overview'], ['/organization', 'Organization'], ['/access', 'Users & access'],
        ['/meetings', 'Meetings'], ['/review', 'Task review'], ['/tasks', 'Tasks'], [departmentRoute, 'Site Engineering'],
        ['/materials', 'Materials'], ['/workers', 'Workers'], ['/budget', 'Construction budget'], ['/reports', 'Reports'], ['/profile', 'Profile'],
      ]) {
        await page.goto(route)
        await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${route} at ${width}px`).toBeLessThanOrEqual(width)
      }
    }

    if (demo) {
      await page.goto('/profile')
      await page.getByRole('button', { name: 'Reset Demo Data' }).click()
      await page.getByRole('dialog', { name: 'Reset Demo Data?' }).getByRole('button', { name: 'Cancel' }).click()
      await expect(page.getByText('mariam@east-ramp.example')).toBeVisible()
      await page.getByRole('button', { name: 'Reset Demo Data' }).click()
      await page.getByRole('dialog').getByRole('button', { name: 'Reset Demo Data' }).click()
      await expect(page.getByRole('heading', { name: 'Sign in to CMTS' })).toBeVisible()
      await page.getByLabel('Email address').fill('mariam@east-ramp.example')
      await page.getByLabel('Password', { exact: true }).fill(loginPassword)
      await page.getByRole('button', { name: 'Sign in', exact: true }).click()
      await expect(page.getByRole('alert')).toContainText('incorrect')
      expect(apiRequests).toEqual([])
    } else {
      expect(apiRequests).toContain('/api/workspace')
      await expect(page.getByText('Demo Mode', { exact: true })).toHaveCount(0)
    }
    expect(externalRequests).toEqual([])
    expect(errors).toEqual([])
  } finally { await context?.close() }
})
