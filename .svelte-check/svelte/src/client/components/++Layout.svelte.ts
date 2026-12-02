///<reference types="svelte" />
;
import { Link, router, usePage } from '@inertiajs/svelte'
import type { Snippet } from 'svelte'
import type { Role, SharedPageProps } from '../../shared/types'
import Brand from './Brand.svelte';
;

  type NavItem = {
    href: string
    label: string
    roles?: Role[]
    match: (path: string) => boolean
  };;

  type Theme = 'light' | 'dark';
;type $$ComponentProps =  { children: Snippet };function $$render() {

  
  
  
  

  let { children }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()

  const page = usePage<SharedPageProps>()
  const user = $derived(page.props.auth.user)
  const flash = $derived(page.flash)
  const url = $derived(page.url)


  const NAV_ITEMS: NavItem[] = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      match: (p) => p === '/dashboard' || p.startsWith('/dashboard'),
    },
    {
      href: '/profile',
      label: 'Profile',
      match: (p) => p === '/profile' || p.startsWith('/profile'),
    },
    {
      href: '/admin',
      label: 'Admin',
      roles: ['admin'],
      match: (p) => p === '/admin' || p.startsWith('/admin'),
    },
  ]


  function getInitialTheme(): Theme {
    if (typeof document !== 'undefined') {
      const attr = document.documentElement.getAttribute('data-theme')
      if (attr === 'light' || attr === 'dark') return attr
    }
    if (
      typeof matchMedia !== 'undefined' &&
      matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark'
    }
    return 'light'
  }

  function initials(name: string): string {
    return (
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('') || '?'
    )
  }

  let theme = $state<Theme>('light')
  let sidebarOpen = $state(false)
  let menuOpen = $state(false)
  let menuRef = $state<HTMLDivElement | null>(null)
  let skipApply = $state(true)

  // Sync state from <html data-theme> before paint.
  $effect(() => {
    theme = getInitialTheme()
  })

  // Persist + apply theme whenever the toggle changes it. Skipped on
  // initial mount (DOM already correct from inline head script).
  $effect(() => {
    if (skipApply) {
      skipApply = false
      return
    }
    const el = document.documentElement
    el.setAttribute('data-theme', theme)
    el.style.backgroundColor = theme === 'dark' ? '#0f1117' : '#f6f7fb'
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* ignore (private mode / SSR) */
    }
  })

  // Close dropdown on outside click.
  $effect(() => {
    if (!menuOpen) return
    const onDown = (e: MouseEvent) => {
      if (menuRef && !menuRef.contains(e.target as Node)) menuOpen = false
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (menuOpen = false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  })

  // Close mobile sidebar on route change.
  $effect(() => {
    url // track url
    sidebarOpen = false
    menuOpen = false
  })

  const currentPath = $derived(url?.split('?')[0] ?? '')
  const items = $derived(
    NAV_ITEMS.filter(
      (i) => !i.roles || (user && i.roles.includes(user.role)),
    ),
  )

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark'
  }

  function handleLogout() {
    menuOpen = false
    router.post('/logout')
  }
;
async () => {

 { svelteHTML.createElement("div", { "class":`dash`,});
  
  if(sidebarOpen){
     { svelteHTML.createElement("div", {       "class":`dash-backdrop`,"aria-hidden":`true`,"onclick":() => (sidebarOpen = false),}); }
  }

  
   { svelteHTML.createElement("aside", {     "class":`sidebar${sidebarOpen ? ' sidebar-open' : ''}`,"aria-label":`Primary`,});
     { svelteHTML.createElement("div", { "class":`sidebar-head`,});
       { const $$_dnarB3C = __sveltets_2_ensureComponent(Brand); new $$_dnarB3C({ target: __sveltets_2_any(), props: {  "href":user ? '/dashboard' : '/login',}});}
       { svelteHTML.createElement("button", {         "type":`button`,"class":`sidebar-close`,"aria-label":`Close navigation`,"onclick":() => (sidebarOpen = false),});
         { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`20`,"height":`20`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
           { svelteHTML.createElement("path", {  "d":`M18 6 6 18M6 6l12 12`,});}
         }
       }
     }

     { svelteHTML.createElement("nav", { "class":`sidebar-nav`,});
       { svelteHTML.createElement("p", { "class":`sidebar-section`,});  }
       { svelteHTML.createElement("ul", {});
           for(let item of __sveltets_2_ensureArray(items)){item.href;
          const active = item.match(currentPath);
           { svelteHTML.createElement("li", {});
             { const $$_kniL5C = __sveltets_2_ensureComponent(Link); new $$_kniL5C({ target: __sveltets_2_any(), props: {       children:() => { return __sveltets_2_any(0); },"href":item.href,"class":`sidebar-link${active ? ' sidebar-link-active' : ''}`,"aria-current":active ? 'page' : undefined,}});
               { svelteHTML.createElement("span", { "class":`sidebar-link-icon`,});
                if(item.href === '/dashboard'){
                   { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`18`,"height":`18`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
                     { svelteHTML.createElement("rect", {          "x":`3`,"y":`3`,"width":`7`,"height":`9`,"rx":`1`,});}
                     { svelteHTML.createElement("rect", {          "x":`14`,"y":`3`,"width":`7`,"height":`5`,"rx":`1`,});}
                     { svelteHTML.createElement("rect", {          "x":`14`,"y":`12`,"width":`7`,"height":`9`,"rx":`1`,});}
                     { svelteHTML.createElement("rect", {          "x":`3`,"y":`16`,"width":`7`,"height":`5`,"rx":`1`,});}
                   }
                } else if (item.href === '/profile'){
                   { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`18`,"height":`18`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
                     { svelteHTML.createElement("path", {  "d":`M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2`,});}
                     { svelteHTML.createElement("circle", {      "cx":`12`,"cy":`7`,"r":`4`,});}
                   }
                } else if (item.href === '/admin'){
                   { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`18`,"height":`18`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
                     { svelteHTML.createElement("path", {  "d":`M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z`,});}
                     { svelteHTML.createElement("path", {  "d":`m9 12 2 2 4-4`,});}
                   }
                }
               }
               { svelteHTML.createElement("span", {});item.label; }
             Link}
           }
        }
       }
     }

     { svelteHTML.createElement("div", { "class":`sidebar-foot`,});
       { svelteHTML.createElement("div", { "class":`sidebar-foot-card`,});
         { svelteHTML.createElement("p", { "class":`sidebar-foot-title`,});  }
         { svelteHTML.createElement("p", { "class":`sidebar-foot-sub`,});      }
       }
     }
   }

  
   { svelteHTML.createElement("div", { "class":`dash-main`,});
     { svelteHTML.createElement("header", { "class":`topbar`,});
       { svelteHTML.createElement("div", { "class":`topbar-left`,});
         { svelteHTML.createElement("button", {           "type":`button`,"class":`topbar-toggle`,"aria-label":`Open navigation`,"aria-expanded":sidebarOpen,"onclick":() => (sidebarOpen = !sidebarOpen),});
           { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`20`,"height":`20`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
             { svelteHTML.createElement("path", {  "d":`M3 6h18M3 12h18M3 18h18`,});}
           }
         }
         { svelteHTML.createElement("label", { "class":`topbar-search`,});
           { svelteHTML.createElement("span", { "class":`topbar-search-icon`,});
             { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`16`,"height":`16`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
               { svelteHTML.createElement("circle", {      "cx":`11`,"cy":`11`,"r":`7`,});}
               { svelteHTML.createElement("path", {  "d":`m21 21-4.3-4.3`,});}
             }
           }
           { svelteHTML.createElement("input", {      "type":`search`,"placeholder":`Search…`,"aria-label":`Search`,});}
           { svelteHTML.createElement("kbd", { "class":`topbar-search-kbd`,});  }
         }
       }

       { svelteHTML.createElement("div", { "class":`topbar-right`,});
         { svelteHTML.createElement("button", {       "type":`button`,"class":`topbar-icon-btn`,"aria-label":`Notifications`,});
           { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`18`,"height":`18`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
             { svelteHTML.createElement("path", {  "d":`M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9`,});}
             { svelteHTML.createElement("path", {  "d":`M10.3 21a1.94 1.94 0 0 0 3.4 0`,});}
           }
           { svelteHTML.createElement("span", {   "class":`topbar-dot`,"aria-hidden":`true`,}); }
         }

         { svelteHTML.createElement("button", {         "type":`button`,"class":`topbar-icon-btn`,"aria-label":`Toggle theme`,"onclick":toggleTheme,});
          if(theme === 'dark'){
             { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`18`,"height":`18`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
               { svelteHTML.createElement("circle", {      "cx":`12`,"cy":`12`,"r":`4`,});}
               { svelteHTML.createElement("path", {   "d":`M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4`,});}
             }
          }else{
             { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`18`,"height":`18`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
               { svelteHTML.createElement("path", {  "d":`M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z`,});}
             }
          }
         }

        if(user){
           { const $$_div4 = svelteHTML.createElement("div", {  "class":`user-menu`,});menuRef = $$_div4;
             { svelteHTML.createElement("button", {           "type":`button`,"class":`user-menu-trigger`,"aria-haspopup":`menu`,"aria-expanded":menuOpen,"onclick":() => (menuOpen = !menuOpen),});
              if(user.avatarUrl){
                 { svelteHTML.createElement("img", {      "class":`avatar avatar-img`,"src":user.avatarUrl,"alt":"",});}
              }else{
                 { svelteHTML.createElement("span", {   "class":`avatar`,"aria-hidden":`true`,});
                  initials(user.name);
                 }
              }
               { svelteHTML.createElement("span", { "class":`user-menu-meta`,});
                 { svelteHTML.createElement("span", { "class":`user-menu-name`,});user.name; }
                 { svelteHTML.createElement("span", { "class":`user-menu-role`,});user.role; }
               }
               { svelteHTML.createElement("span", { "class":`user-menu-chevron`,});
                 { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`14`,"height":`14`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
                   { svelteHTML.createElement("path", {  "d":`m6 9 6 6 6-6`,});}
                 }
               }
             }

            if(menuOpen){
               { svelteHTML.createElement("div", {   "class":`user-menu-panel`,"role":`menu`,});
                 { svelteHTML.createElement("div", { "class":`user-menu-head`,});
                  if(user.avatarUrl){
                     { svelteHTML.createElement("img", {      "class":`avatar avatar-lg avatar-img`,"src":user.avatarUrl,"alt":"",});}
                  }else{
                     { svelteHTML.createElement("span", {   "class":`avatar avatar-lg`,"aria-hidden":`true`,});
                      initials(user.name);
                     }
                  }
                   { svelteHTML.createElement("div", { "class":`user-menu-head-meta`,});
                     { svelteHTML.createElement("span", { "class":`user-menu-head-name`,});user.name; }
                     { svelteHTML.createElement("span", { "class":`user-menu-head-email`,});user.email; }
                   }
                 }
                 { svelteHTML.createElement("div", { "class":`user-menu-divider`,}); }
                 { const $$_kniL6C = __sveltets_2_ensureComponent(Link); new $$_kniL6C({ target: __sveltets_2_any(), props: {       children:() => { return __sveltets_2_any(0); },"href":`/dashboard`,"class":`user-menu-item`,"role":`menuitem`,}});
                  
                 Link}
                if(user.role === 'admin'){
                   { const $$_kniL6C = __sveltets_2_ensureComponent(Link); new $$_kniL6C({ target: __sveltets_2_any(), props: {       children:() => { return __sveltets_2_any(0); },"href":`/admin`,"class":`user-menu-item`,"role":`menuitem`,}});
                     
                   Link}
                }
                 { svelteHTML.createElement("div", { "class":`user-menu-divider`,}); }
                 { svelteHTML.createElement("button", {         "type":`button`,"class":`user-menu-item user-menu-danger`,"role":`menuitem`,"onclick":handleLogout,});
                   { svelteHTML.createElement("span", { "class":`user-menu-item-icon`,});
                     { svelteHTML.createElement("svg", {                   "viewBox":`0 0 24 24`,"width":`16`,"height":`16`,"fill":`none`,"stroke":`currentColor`,"stroke-width":`2`,"stroke-linecap":`round`,"stroke-linejoin":`round`,"aria-hidden":`true`,});
                       { svelteHTML.createElement("path", {  "d":`M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4`,});}
                       { svelteHTML.createElement("path", {  "d":`m16 17 5-5-5-5M21 12H9`,});}
                     }
                   }
                   { svelteHTML.createElement("span", {});  }
                 }
               }
            }
           }
        }else{
           { svelteHTML.createElement("div", { "class":`topbar-auth`,});
             { const $$_kniL5C = __sveltets_2_ensureComponent(Link); new $$_kniL5C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":`/login`,"class":`btn btn-ghost`,}});  Link}
             { const $$_kniL5C = __sveltets_2_ensureComponent(Link); new $$_kniL5C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":`/register`,"class":`btn btn-primary`,}});  Link}
           }
        }
       }
     }

    if(flash?.success){
       { svelteHTML.createElement("div", { "class":`flash flash-success`,});String(flash.success); }
    }
    if(flash?.error){
       { svelteHTML.createElement("div", { "class":`flash flash-error`,});String(flash.error); }
    }

     { svelteHTML.createElement("main", { "class":`content`,});
      ;__sveltets_2_ensureSnippet(children());
     }

     { svelteHTML.createElement("footer", { "class":`footer`,});
       { svelteHTML.createElement("span", {});  }
       { svelteHTML.createElement("span", { "class":`footer-stack`,});        }
     }
   }
 }


};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Layout__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Layout__SvelteComponent_ = ReturnType<typeof Layout__SvelteComponent_>;
/*Ωignore_endΩ*/export default Layout__SvelteComponent_;