import { VisualEditing } from '@/content/visual-editing'
import brandLogo from '@/assets/distrik-berisik-logo.webp'
import { useContext, useEffect, useId, useRef, useState } from 'react'
import { Compass, Menu, Users, X } from 'lucide-react'
import { Button } from './ui/button'
import { DropdownNavigation, type DropdownNavItem } from './ui/dorpdown-navigation'
import PushpinTearFooter from './ui/pushpin-tear-footer'
import { publicContact } from '@/content/cms'
import { useCms } from '@/content/cms-context'

type Link = { path: string; label: string }

export function Masthead({ brand, links, current, cta }: {
  brand: string; links: Link[]; current: string; cta: Link
}) {
  const editing = useContext(VisualEditing)
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const navigation = useRef<HTMLElement>(null)
  const id = useId()
  const homeLink = links.find(link => link.path === '/') ?? { path: '/', label: 'Beranda' }
  const menuLinks = [homeLink, ...links.filter(link => link.path !== '/' && link.path !== '#home')]
  useEffect(() => {
    if (open) navigation.current?.querySelector('a')?.focus()
  }, [open])

  return <>
    <header className='public-masthead' onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        menu.current?.focus()
      }
    }}>
      <div className='public-header-inner'>
        <svg width='0' height='0' aria-hidden='true' className='public-logo-filter'>
          <defs><filter id={id + '-wordmark'} colorInterpolationFilters='sRGB'>
            <feColorMatrix type='matrix' values='0 0 0 0 0.478 0 0 0 0 0.180 0 0 0 0 0.055 1 1 1 0 -1.7' />
          </filter></defs>
        </svg>
        <a className='public-wordmark' href='/'>
          <img className='public-brand-logo' src={brandLogo} alt={brand} width={132} height={48} style={{ filter: `url(#${id}-wordmark)` }} />
        </a>
        <nav ref={navigation} id={id} data-open={open} aria-label='Navigasi utama'>
          {menuLinks.map(link => <a key={link.path} href={link.path}
            aria-current={link.path === current ? 'page' : current.startsWith(link.path + '/') ? 'location' : undefined}
            onClick={() => setOpen(false)}>{link.label}</a>)}
        </nav>
        <Button asChild className='public-join'><a href={cta.path}>{cta.label}</a></Button>
        <Button ref={menu} className='public-menu-toggle' type='button' variant='ghost' size='icon'
          aria-controls={id} aria-expanded={open} aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen(!open)}>{open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}</Button>
      </div>
    </header>
    {editing && <button type='button' className='visual-edit-options visual-edit-main-menu' data-edit-menu>Kelola menu utama</button>}
  </>
}

export function PublicFooter({ brand, links, current }: { brand: string; links: Link[]; current: string }) {
  const { snapshot } = useCms()
  const editing = useContext(VisualEditing)
  const contact = publicContact(snapshot.contact)
  const midpoint = Math.ceil(links.length / 2)
  const asFooterLinks = (items: Link[]) => items.map(({ path, label }) => ({ href: path, label }))
  const navItems: DropdownNavItem[] = [
    { id: 'explore', label: 'Jelajahi', links: links.slice(0, midpoint), icon: Compass },
    { id: 'district', label: brand, links: links.slice(midpoint), icon: Users },
  ].filter(group => group.links.length > 0).map(group => ({
    id: group.id,
    label: group.label,
    subMenus: [{ items: asFooterLinks(group.links).map(link => ({ ...link, icon: group.icon })) }],
  }))
  if (!links.some(link => link.path === '/contact')) navItems.push({ id: 'contact', label: 'Kontak', link: '/contact#kirim-pesan' })

  return <PushpinTearFooter
    flat
    brand={brand}
    logo={<img className='public-brand-logo' src={brandLogo} alt={brand} width={132} height={48} loading='lazy' />}
    socials={asFooterLinks(contact.social)}
    status={contact.newsletterUrl ? { label: 'Daftar newsletter', href: '/contact?topik=Newsletter#kirim-pesan' } : undefined}
    navigation={<>
      <DropdownNavigation navItems={navItems} current={current} />
      {editing && <button type='button' className='visual-edit-options' data-edit-menu>Kelola menu footer</button>}
    </>}
  />
}
