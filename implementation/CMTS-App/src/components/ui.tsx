import { useEffect, useId, useRef } from 'react'
import type { ButtonHTMLAttributes, FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowUpRight, FolderOpen, LoaderCircle, ShieldAlert, X } from 'lucide-react'

export function Button({ children, className = '', variant = 'secondary', type = 'button', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  return <button type={type} className={`button button-${variant} ${className}`} {...props}>{children}</button>
}

export function ActionLink({ to, children, primary = false }: { to: string; children: ReactNode; primary?: boolean }) {
  return <Link className={`button button-${primary ? 'primary' : 'secondary'}`} to={to}>{children}</Link>
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="text-link" to={to}>{children}<ArrowUpRight size={14} aria-hidden="true" /></Link>
}

export function PageHeading({ title, description, children, back }: {
  title: string; description?: string; children?: ReactNode; back?: { to: string; label: string }
}) {
  return <>
    {back && <Link className="back-link" to={back.to}><ArrowLeft size={15} /> {back.label}</Link>}
    <div className="page-heading">
      <div><h1 dir="auto">{title}</h1>{description && <p>{description}</p>}</div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  </>
}

export function Panel({ title, subtitle, action, children, className = '' }: {
  title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string
}) {
  return <section className={`panel ${className}`}>
    {title && <header className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</header>}
    {children}
  </section>
}

export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone ?? String(children).toLowerCase().replaceAll(' ', '-')}`}><span className="badge-dot" />{children}</span>
}

export function Avatar({ name, small = false }: { name: string; small?: boolean }) {
  return <span aria-hidden="true" className={`avatar ${small ? 'avatar-small' : ''}`}>
    {name.split(/\s+/).slice(0, 2).map((item) => item[0]).join('').toUpperCase()}
  </span>
}

export function Progress({ value }: { value: number }) {
  const rounded = Math.round(value)
  const label = new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(value)
  return <span className="progress">
    <span role="progressbar" aria-label="Task progress" aria-valuenow={rounded} aria-valuemin={0} aria-valuemax={100} className="progress-track">
      <i style={{ width: `${value}%` }} />
    </span>
    <span>{label}%</span>
  </span>
}

export function Empty({ title = 'No records found', children }: { title?: string; children?: ReactNode }) {
  return <div className="empty"><FolderOpen size={24} aria-hidden="true" /><strong>{title}</strong>{children && <p>{children}</p>}</div>
}

export function Denied({ missing = false }: { missing?: boolean }) {
  return <div className="denied panel"><ShieldAlert size={30} aria-hidden="true" />
    <h1>{missing ? 'Page unavailable' : 'Access restricted'}</h1>
    <p>{missing ? 'Check the link or return to the workspace.' : 'Your demo role does not have access to this page or record.'}</p>
    <ActionLink to="/" primary>Back to overview</ActionLink>
  </div>
}

export function ErrorNotice({ message }: { message: string }) {
  return message ? <p className="notice notice-error" role="alert"><AlertCircle size={17} aria-hidden="true" />{message}</p> : null
}

export function Busy({ children = 'Loading workspace…' }: { children?: ReactNode }) {
  return <p className="busy" role="status"><LoaderCircle className="spin" size={18} aria-hidden="true" /> {children}</p>
}

export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <label className={`field ${className}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}

export function Table({ columns, children, label }: { columns: string[]; children: ReactNode; label: string }) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label={label}><table>
    <thead><tr>{columns.map((item) => <th key={item} scope="col">{item}</th>)}</tr></thead><tbody>{children}</tbody>
  </table></div>
}

export function Modal({ title, onClose, children, wide = false, busy = false }: {
  title: string; onClose: () => void; children: ReactNode; wide?: boolean; busy?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const node = ref.current
    node?.showModal()
    return () => { if (node?.open) node.close() }
  }, [])
  return <dialog ref={ref} aria-labelledby={titleId} className={wide ? 'modal modal-wide' : 'modal'} onCancel={(event) => {
    event.preventDefault()
    if (!busy) onClose()
  }}>
    <div className="modal-header"><h2 id={titleId}>{title}</h2><Button variant="ghost" aria-label="Close dialog" disabled={busy} onClick={onClose}><X size={20} /></Button></div>
    <div className="modal-body">{children}</div>
  </dialog>
}

export function FormFooter({ pending, onClose, label }: { pending: boolean; onClose?: () => void; label: string }) {
  return <div className="form-footer">
    {onClose && <Button onClick={onClose} disabled={pending}>Cancel</Button>}
    <Button variant="primary" type="submit" disabled={pending}>{pending && <LoaderCircle size={16} className="spin" />}{pending ? 'Working…' : label}</Button>
  </div>
}

export function values(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  return new FormData(event.currentTarget)
}

export function value(form: FormData, key: string) {
  return String(form.get(key) ?? '').trim()
}
