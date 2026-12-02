///<reference types="svelte" />
;
import { Link, usePage } from '@inertiajs/svelte'
import Layout from '../components/Layout.svelte'
import type { Paginated, User } from '../../shared/types';

;type $$ComponentProps =  { users: Paginated<User> };function $$render() {

  
  
  

  let { users }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()

  const page = usePage()
  const user = $derived(page.props.auth.user)

  const { currentPage, lastPage } = $derived(users.meta)

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  function pageUrl(p: number): string {
    return `/admin?page=${p}`
  }
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

if(user && user.role === 'admin'){
   { const $$_tuoyaL0C = __sveltets_2_ensureComponent(Layout); new $$_tuoyaL0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
     { svelteHTML.createElement("h1", {});  }
     { svelteHTML.createElement("p", { "class":`page-sub`,});
      users.meta.total; users.meta.total === 1 ? '' : 's';   
      currentPage;  lastPage;
     }

     { svelteHTML.createElement("section", { "class":`panel`,});
       { svelteHTML.createElement("div", { "class":`table-wrap`,});
         { svelteHTML.createElement("table", { "class":`table`,});
           { svelteHTML.createElement("thead", {});
             { svelteHTML.createElement("tr", {});
               { svelteHTML.createElement("th", {});  }
               { svelteHTML.createElement("th", {});  }
               { svelteHTML.createElement("th", {});  }
               { svelteHTML.createElement("th", {});  }
             }
           }
           { svelteHTML.createElement("tbody", {});
               for(let u of __sveltets_2_ensureArray(users.data)){u.id;
               { svelteHTML.createElement("tr", {});
                 { svelteHTML.createElement("td", {});u.name; }
                 { svelteHTML.createElement("td", {});u.email; }
                 { svelteHTML.createElement("td", {});
                   { svelteHTML.createElement("span", { "class":`badge badge-${u.role}`,});u.role; }
                 }
                 { svelteHTML.createElement("td", {});formatDate(u.createdAt); }
               }
            }
            if(users.data.length === 0){
               { svelteHTML.createElement("tr", {});
                 { svelteHTML.createElement("td", {   "colspan":4,"class":`table-empty`,});   }
               }
            }
           }
         }
       }
     }

     { svelteHTML.createElement("nav", {   "class":`pagination`,"aria-label":`Pagination`,});
      if(currentPage > 1){
         { const $$_kniL2C = __sveltets_2_ensureComponent(Link); new $$_kniL2C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":pageUrl(currentPage - 1),"class":`btn btn-ghost`,}});
          
         Link}
      }else{
         { svelteHTML.createElement("span", {   "class":`btn btn-ghost`,"aria-disabled":`true`,});  }
      }
       { svelteHTML.createElement("span", { "class":`pagination-page`,});
         currentPage;  lastPage;
       }
      if(currentPage < lastPage){
         { const $$_kniL2C = __sveltets_2_ensureComponent(Link); new $$_kniL2C({ target: __sveltets_2_any(), props: {   children:() => { return __sveltets_2_any(0); },"href":pageUrl(currentPage + 1),"class":`btn btn-ghost`,}});
          
         Link}
      }else{
         { svelteHTML.createElement("span", {   "class":`btn btn-ghost`,"aria-disabled":`true`,});  }
      }
     }
   Layout}
}


};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Admin__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Admin__SvelteComponent_ = ReturnType<typeof Admin__SvelteComponent_>;
/*Ωignore_endΩ*/export default Admin__SvelteComponent_;