import { resolveCmsHref } from '@/content/cms'
import { useEffect, useRef, useState } from 'react'
import type { SelectCopy } from './editable-select'
import { createPortal } from 'react-dom'
import { Eye, Monitor, Pencil, SlidersHorizontal, Smartphone } from 'lucide-react'
import Site from '../site'
import { adminPageForPath } from '@/content/admin-pages'
import { readTarget, writeTarget, type VisualTarget } from '@/content/visual-target'
import { entryBases, routedCollections } from '@/content/cms'
import type { CmsSnapshot, Collection } from '@/content/cms'
import { collections } from '@/content/cms'
import { isSiteListKey, type SiteListKey } from '@/content/site-lists'
import { VisualListEditor } from './visual-list-editor'
import { Field, ImageField } from './admin-fields'
import type { MediaEditor } from './admin-fields'
import { VisualEditing } from '@/content/visual-editing'

type Target = VisualTarget
export default function VisualEditor({ snapshot, update, media, path, onPath, onAdvanced, onMenu, onCollection, disabled }: {
  disabled: boolean; snapshot: CmsSnapshot; update: (next: CmsSnapshot) => void; media: MediaEditor; path: string; onPath: (path: string) => void; onAdvanced: () => void; onMenu: () => void
  onCollection: (collection: Collection, entryId?: string) => void
}) {
  const panel = useRef<HTMLElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [doc, setDoc] = useState<Document | null>(null)
  const [browse, setBrowse] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [selectCopy, setSelectCopy] = useState<SelectCopy | null>(null)
  const [listPanel, setListPanel] = useState<{ key: SiteListKey; adding: boolean } | null>(null)
  const [target, setTarget] = useState<Target | null>(null)
  const [navigationError, setNavigationError] = useState('')
  const [linkTarget, setLinkTarget] = useState<Extract<Target, { kind: 'copy' }> | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const url = new URL(path, window.location.origin)
  const pathname = url.pathname
  const page = adminPageForPath(snapshot, pathname)
  const collection = routedCollections.find(key => pathname.startsWith(entryBases[key]))
  const entry = collection && snapshot.collections[collection].find(item => entryBases[collection] + item.slug === pathname)

  useEffect(() => { setTarget(null); setLinkTarget(null); setSelectCopy(null); setListPanel(null); setNavigationError('') }, [path])
  useEffect(() => {
    if (!doc) return
    function syncStyles() {
      doc!.head.querySelectorAll('[data-editor-style]').forEach(node => node.remove())
      document.head.querySelectorAll('style,link[rel=stylesheet]').forEach(node => { const clone = node.cloneNode(true) as HTMLElement; clone.dataset.editorStyle = ''; doc!.head.append(clone) })
    }
    syncStyles()
    const observer = new MutationObserver(syncStyles)
    observer.observe(document.head, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [doc])
  useEffect(() => {
    if (!doc || browse) return
    const decorated = new Map<HTMLElement, [string | null, string | null]>()
    const decorate = () => {
      for (const node of decorated.keys()) if (!node.isConnected) decorated.delete(node)
      doc.querySelectorAll<HTMLElement>('[data-edit-copy],[data-photo-slot],[data-edit-field],[data-edit-link]').forEach(node => {
        if (decorated.has(node)) return
        decorated.set(node, [node.getAttribute('tabindex'), node.getAttribute('title')])
        node.tabIndex = 0
        node.title = 'Pilih untuk menyunting bagian ini'
      })
    }
    decorate()
    const observer = new MutationObserver(decorate)
    observer.observe(doc.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      for (const [node, [tabIndex, title]] of decorated) {
        if (tabIndex === null) node.removeAttribute('tabindex')
        else node.setAttribute('tabindex', tabIndex)
        if (title === null) node.removeAttribute('title')
        else node.setAttribute('title', title)
      }
    }
  }, [doc, browse])
  function close() { setTarget(null); setLinkTarget(null); setSelectCopy(null); setListPanel(null); returnFocus.current?.focus() }
  function open(next: Target, element?: HTMLElement) { setSelectCopy(null); setListPanel(null); returnFocus.current = element?.closest<HTMLElement>('[tabindex],button,a,input') ?? element ?? null; setTarget(next) }
  function navigate(href: string) {
    setNavigationError('')
    let destination: URL
    try { destination = new URL(href, url) } catch { setNavigationError('Alamat tautan tidak valid.'); return }
    if (destination.origin === url.origin && !destination.pathname.startsWith('/admin')) {
      const next = resolveCmsHref(snapshot, href.startsWith('#') ? href : destination.pathname + destination.search + destination.hash, path)
      if (next) {
        if (next !== path) onPath(next)
        else if (destination.hash) doc?.getElementById(destination.hash.slice(1))?.scrollIntoView()
        return
      }
    } else if (['http:', 'https:', 'mailto:', 'tel:'].includes(destination.protocol) && destination.origin !== url.origin) {
      window.open(destination.href, '_blank', 'noopener,noreferrer')
      return
    }
    setNavigationError('Halaman ini belum tersedia di pratinjau: ' + destination.pathname)
  }
  useEffect(() => {
    if (!doc) return
    if (!url.hash) {
      doc.documentElement.scrollTop = 0
      return
    }
    const scroll = () => {
      const section = doc.getElementById(url.hash.slice(1))
      section?.scrollIntoView()
      return Boolean(section)
    }
    if (scroll()) return
    const observer = new MutationObserver(() => { if (scroll()) observer.disconnect() })
    observer.observe(doc.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [doc, path])

  const value = target ? readTarget(snapshot, target) : null
  const photo = target?.kind === 'block' && typeof value === 'object' && value !== null || target?.kind === 'photo' || target?.kind === 'entry' && ['image', 'bookCover'].includes(target.field)
  useEffect(() => { if (target) panel.current?.querySelector<HTMLTextAreaElement>('textarea')?.focus() }, [target])
  return <section className='admin-visual'>
    <div className='admin-actions admin-visual-toolbar'>
      <strong>{page?.label ?? entry?.title ?? path}</strong>
      <button type='button' className='admin-icon-button' aria-label='Sunting' title='Sunting' aria-pressed={!browse} onClick={() => setBrowse(false)}><Pencil size={18} aria-hidden /></button>
      <button type='button' className='admin-icon-button' aria-label='Jelajah' title='Jelajah' aria-pressed={browse} onClick={() => { setBrowse(true); close() }}><Eye size={18} aria-hidden /></button>
      <button type='button' className='admin-icon-button' aria-label={mobile ? 'Tampilan desktop' : 'Tampilan ponsel'} title={mobile ? 'Tampilan desktop' : 'Tampilan ponsel'}
        onClick={() => setMobile(!mobile)}>{mobile ? <Monitor size={18} aria-hidden /> : <Smartphone size={18} aria-hidden />}</button>
      <button type='button' className='admin-icon-button' aria-label='Pengaturan lanjutan' title='Pengaturan lanjutan' onClick={onAdvanced}><SlidersHorizontal size={18} aria-hidden /></button>
    </div>
    {navigationError && <p className='admin-notice' role='status'>{navigationError}</p>}
    {media.error && <div className='admin-actions admin-visual-media-error'>
      <p role='status'>{media.error}</p><button type='button' onClick={media.retry}>Muat ulang foto pratinjau</button>
    </div>}
    <div className='admin-visual-layout'>
      <div className='admin-visual-canvas' data-mobile={mobile}>
        <iframe ref={frame} title='Halaman untuk disunting' srcDoc='<!doctype html><html lang="id"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="visual-root"></div></body></html>' onLoad={() => setDoc(frame.current?.contentDocument ?? null)} />
        {doc && createPortal(<VisualEditing.Provider value={!browse}><div inert={disabled} className={browse ? '' : 'visual-editing'} onKeyDownCapture={event => { if (!browse && event.key === 'Enter' && (event.target as HTMLElement).matches('[data-edit-copy],[data-photo-slot],[data-edit-field],[data-edit-link]')) { event.preventDefault(); (event.target as HTMLElement).click() } }}
          onSubmitCapture={event => { if (!browse || !(event.target as HTMLElement).matches('[data-preview-local],form[method=dialog]')) { event.preventDefault(); event.stopPropagation() } }}
          onClickCapture={event => {
            const element = event.target as HTMLElement
            const link = element.closest('a[href]') as HTMLAnchorElement | null
            if (browse) {
              if (link) { event.preventDefault(); event.stopPropagation(); navigate(link.getAttribute('href') ?? '') }
              return
            }
            event.preventDefault(); event.stopPropagation()
            if (element.closest('[data-edit-menu]')) { onMenu(); return }
            const collectionButton = element.closest<HTMLElement>('[data-manage-collection]')
            const managed = collectionButton?.dataset.manageCollection
            if (managed && Object.hasOwn(collections, managed)) { onCollection(managed as Collection, collectionButton?.dataset.manageEntry); return }
            const listButton = element.closest<HTMLElement>('[data-add-list],[data-manage-list]')
            const listKey = listButton?.dataset.addList ?? listButton?.dataset.manageList
            if (listButton && listKey && isSiteListKey(listKey)) {
              returnFocus.current = listButton
              setTarget(null); setLinkTarget(null); setSelectCopy(null)
              setListPanel({ key: listKey, adding: Boolean(listButton.dataset.addList) })
              return
            }
            const optionsButton = element.closest<HTMLElement>('[data-edit-options]')
            const options = optionsButton?.getAttribute('data-edit-options')
            if (options) {
              returnFocus.current = optionsButton
              setTarget(null)
              setLinkTarget(null)
              setListPanel(null)
              setSelectCopy(JSON.parse(options))
              return
            }
            const direct = element.closest('[data-edit-copy],[data-photo-slot],[data-edit-field],[data-edit-link]')
            const text = element.closest('h1,h2,h3,h4,h5,h6,p,button,label,summary')?.querySelectorAll('[data-edit-copy]')
            const node = direct ?? (text?.length === 1 ? text[0] : undefined)
            if (!node) return
            const editLink = element.closest('[data-edit-link]')?.getAttribute('data-edit-link')
            const [linkGroup, linkInitial] = editLink ? JSON.parse(editLink) : []
            const nextLink = editLink ? { kind: 'copy' as const, group: linkGroup, initial: linkInitial } : null
            setLinkTarget(nextLink)
            const copy = node.getAttribute('data-edit-copy')
            const slot = node.getAttribute('data-photo-slot')
            const field = node.getAttribute('data-edit-field')
            if (copy) { const [group, initial] = JSON.parse(copy); open({ kind: 'copy', group, initial }, node as HTMLElement) }
            else if (slot) open({ kind: 'photo', slot }, node as HTMLElement)
            else if (field) open(JSON.parse(field), node as HTMLElement)
            else if (nextLink) open(nextLink, node as HTMLElement)

          }}><Site key={pathname + url.search} snapshot={snapshot} images={media.images} pathname={pathname} search={url.search} preview /></div></VisualEditing.Provider>, doc.getElementById('visual-root')!)}
      </div>
      {(target || selectCopy || listPanel) && <aside ref={panel} className='admin-visual-panel' aria-label='Penyunting bagian' onKeyDown={event => { if (event.key === 'Escape') close() }}>
        {!listPanel && <button type='button' autoFocus onClick={close}>← Kembali ke halaman</button>}
        {listPanel && <VisualListEditor key={listPanel.key + ':' + listPanel.adding} list={listPanel.key} adding={listPanel.adding} snapshot={snapshot} update={update} media={media} onClose={close} />}
        {selectCopy && <>
          <h2>Pilihan · {String(readTarget(snapshot, { kind: 'copy', group: selectCopy.group, initial: selectCopy.label }))}</h2>
          {selectCopy.sections.map(section => <fieldset className='admin-option-section' key={section.label ?? ''}>
            {section.label && <legend>{section.label}</legend>}
            {section.options.map(initial => {
              const option = { kind: 'copy' as const, group: selectCopy.group, initial }
              return <Field key={initial} label={initial} value={snapshot.copy[option.group]?.[initial] ?? initial}
                onChange={label => update(writeTarget(snapshot, option, label))} />
            })}
          </fieldset>)}
        </>}
        {target && <>
          <h2>{photo ? 'Edit gambar' : target.kind === 'copy' && /^[/#]/.test(target.initial) ? 'Edit tautan' : 'Edit teks'}</h2>
          {photo ? <ImageField compact label='Gambar terpilih' value={typeof value === 'string' ? null : value} media={media} onChange={image => { update(writeTarget(snapshot, target, image)); if (target.kind === 'block' && !image) close() }} />
            : <Field label={target.kind === 'copy' && /^[/#]/.test(target.initial) ? 'Alamat tautan' : 'Teks terpilih'} value={typeof value === 'string' ? value : ''} multiline={target.kind !== 'copy' || !/^[/#]/.test(target.initial)} onChange={text => update(writeTarget(snapshot, target, text))} />}
          {linkTarget && !(target.kind === 'copy' && target.group === linkTarget.group && target.initial === linkTarget.initial) &&
            <Field label='Alamat tautan' value={String(readTarget(snapshot, linkTarget))}
              onChange={value => update(writeTarget(snapshot, linkTarget, value))} />}
        </>}
      </aside>}
    </div>
  </section>
}
