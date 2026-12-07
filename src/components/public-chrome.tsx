import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUpRight, Compass, Menu, Users, X } from 'lucide-react'
import { Button } from './ui/button'
import { DropdownNavigation, type DropdownNavItem } from './ui/dorpdown-navigation'
import PushpinTearFooter from './ui/pushpin-tear-footer'
import { publicContact } from '@/content/cms'
import { useCms } from '@/content/cms-context'
import { landingAnchors } from '@/content/district'

type Link = { path: string; label: string }

function landingHref(path: string, current: string) {
  const section = landingAnchors.get(path)
  return section ? (current === '/' ? '' : '/') + '#' + section : path
}

export function Masthead({ brand, links, current, cta }: {
  brand: string; links: Link[]; current: string; cta: Link
}) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const navigation = useRef<HTMLElement>(null)
  const id = useId()
  const homeLink = links.find(link => link.path === '/') ?? { path: '/', label: 'Beranda' }
  const menuLinks = [homeLink, ...links.filter(link => link.path !== '/' && link.path !== '#home')]
  useEffect(() => {
    if (open) navigation.current?.querySelector('a')?.focus()
  }, [open])

  return (
    <header className='public-masthead' onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        menu.current?.focus()
      }
    }}>
      <div className='public-header-inner'>
        <a className='public-wordmark' href='/'>
          <span className='public-brand-mark' aria-hidden>DB.</span>
          <span>{brand}</span>
        </a>
        <nav ref={navigation} id={id} data-open={open} aria-label='Navigasi utama'>
          {menuLinks.map(link => <a key={link.path} href={landingHref(link.path, current)}
            aria-current={link.path === current ? 'page' : current.startsWith(link.path + '/') ? 'location' : undefined}
            onClick={() => setOpen(false)}>{link.label}</a>)}
        </nav>
        <Button asChild className='public-join'><a href={landingHref(cta.path, current)}>{cta.label}<ArrowUpRight aria-hidden size={16} /></a></Button>
        <Button ref={menu} className='public-menu-toggle' type='button' variant='ghost' size='icon'
          aria-controls={id} aria-expanded={open} aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen(!open)}>{open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}</Button>
      </div>
    </header>
  )
}

export function PublicFooter({ brand, links, current }: { brand: string; links: Link[]; current: string }) {
  const { snapshot } = useCms()
  const contact = publicContact(snapshot.contact)
  const midpoint = Math.ceil(links.length / 2)
  const asFooterLinks = (items: Link[]) => items.map(({ path, label }) => ({ href: landingHref(path, current), label }))
  const navItems: DropdownNavItem[] = [
    { id: 'explore', label: 'Jelajahi', links: links.slice(0, midpoint), icon: Compass },
    { id: 'district', label: brand, links: links.slice(midpoint), icon: Users },
  ].filter(group => group.links.length > 0).map(group => ({
    id: group.id,
    label: group.label,
    subMenus: [{ items: asFooterLinks(group.links).map(link => ({ ...link, icon: group.icon })) }],
  }))
  if (!links.some(link => link.path === '/contact')) navItems.push({ id: 'contact', label: 'Kontak', link: landingHref('/contact', current) })

  return <PushpinTearFooter
    flat
    brand={brand}
    socials={asFooterLinks(contact.social)}
    email={contact.email}
    status={contact.newsletterUrl ? { label: 'Daftar newsletter', href: contact.newsletterUrl } : undefined}
    navigation={<DropdownNavigation navItems={navItems} current={current} />}
  />
}
