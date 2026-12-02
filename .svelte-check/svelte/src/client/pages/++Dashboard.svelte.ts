///<reference types="svelte" />
;
import { usePage } from '@inertiajs/svelte'
import Layout from '../components/Layout.svelte'
import type { DashboardStats } from '../../shared/types';

;type $$ComponentProps =  { stats: DashboardStats };function $$render() {

  
  
  

  let { stats }:/*Ωignore_startΩ*/$$ComponentProps/*Ωignore_endΩ*/ = $props()

  const page = usePage()
  const user = $derived(page.props.auth.user)

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

if(user){
   { const $$_tuoyaL0C = __sveltets_2_ensureComponent(Layout); new $$_tuoyaL0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
     { svelteHTML.createElement("h1", {});  }
     { svelteHTML.createElement("p", { "class":`page-sub`,});
            { svelteHTML.createElement("strong", {});user.email; }    
            
     }

     { svelteHTML.createElement("section", { "class":`stats`,});
       { svelteHTML.createElement("div", { "class":`stat-card`,});
         { svelteHTML.createElement("span", { "class":`stat-value`,});stats.userCount; }
         { svelteHTML.createElement("span", { "class":`stat-label`,});  }
       }
       { svelteHTML.createElement("div", { "class":`stat-card`,});
         { svelteHTML.createElement("span", { "class":`stat-value badge-value`,});user.role; }
         { svelteHTML.createElement("span", { "class":`stat-label`,});  }
       }
       { svelteHTML.createElement("div", { "class":`stat-card`,});
         { svelteHTML.createElement("span", { "class":`stat-value`,});formatDate(user.createdAt); }
         { svelteHTML.createElement("span", { "class":`stat-label`,});  }
       }
     }

     { svelteHTML.createElement("section", { "class":`panel`,});
       { svelteHTML.createElement("h2", {});  }
       { svelteHTML.createElement("div", { "class":`table-wrap`,});
         { svelteHTML.createElement("table", { "class":`table`,});
           { svelteHTML.createElement("thead", {});
             { svelteHTML.createElement("tr", {});
               { svelteHTML.createElement("th", {});  }
               { svelteHTML.createElement("th", {});  }
               { svelteHTML.createElement("th", {});  }
             }
           }
           { svelteHTML.createElement("tbody", {});
               for(let u of __sveltets_2_ensureArray(stats.recentUsers)){u.id;
               { svelteHTML.createElement("tr", {});
                 { svelteHTML.createElement("td", {});u.name; }
                 { svelteHTML.createElement("td", {});u.email; }
                 { svelteHTML.createElement("td", {});formatDate(u.createdAt); }
               }
            }
           }
         }
       }
     }
   Layout}
}


};
return { props: {} as any as $$ComponentProps, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Dashboard__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Dashboard__SvelteComponent_ = ReturnType<typeof Dashboard__SvelteComponent_>;
/*Ωignore_endΩ*/export default Dashboard__SvelteComponent_;