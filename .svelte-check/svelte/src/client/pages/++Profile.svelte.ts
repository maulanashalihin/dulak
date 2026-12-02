///<reference types="svelte" />
;
import { router, useForm, usePage } from '@inertiajs/svelte'
import Layout from '../components/Layout.svelte'
import Field from '../components/Field.svelte';
function $$render() {

  
  
  

  const page = usePage()
  const user = $derived(page.props.auth.user)

  type Phase = 'idle' | 'uploading' | 'done' | 'error'

  let info = $state(useForm({ name: '', email: '' }))
  let pass = $state(useForm({
    currentPassword: '',
    password: '',
    passwordConfirmation: '',
  }))
  let inputRef = $state<HTMLInputElement | null>(null)
  let phase = $state<Phase>('idle')
  let progress = $state(0)
  let message = $state<string | null>(null)
  let selectedName = $state<string | null>(null)

  // Initialize form defaults from user once available.
  $effect(() => {
    if (user) {
      info = useForm({ name: user.name, email: user.email })
    }
  })

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  /** Upload an avatar via regular multipart form-data. Files ≤ 100 MB use
   *  this path; the tus protocol at /uploads is reserved for larger
   *  resumable uploads. The server decodes, resizes and re-encodes the
   *  image to WebP with Bun.image before storing it. */
  function onFile(e: Event) {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    target.value = '' // allow re-selecting the same file
    if (!file) return

    phase = 'uploading'
    message = null
    progress = 0
    selectedName = file.name

    const fd = new FormData()
    fd.append('avatar', file)

    const xhr = new XMLHttpRequest()
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable)
        progress = Math.round((ev.loaded / ev.total) * 100)
    }
    xhr.onload = () => {
      if (xhr.status === 204) {
        phase = 'done'
        selectedName = null
        router.reload()
      } else {
        phase = 'error'
        message = `Request failed (HTTP ${xhr.status})`
      }
    }
    xhr.onerror = () => {
      phase = 'error'
      message = 'Network error'
    }
    xhr.open('POST', '/profile/avatar')
    xhr.send(fd)
  }

  function submitInfo(e: SubmitEvent) {
    e.preventDefault()
    info.patch('/profile')
  }

  function submitPass(e: SubmitEvent) {
    e.preventDefault()
    pass.post('/profile/password')
  }
;
async () => {

 { svelteHTML.createElement("svelte:head", {}); { svelteHTML.createElement("title", {});  } }

if(user){
   { const $$_tuoyaL0C = __sveltets_2_ensureComponent(Layout); new $$_tuoyaL0C({ target: __sveltets_2_any(), props: {children:() => { return __sveltets_2_any(0); },}});
     { svelteHTML.createElement("h1", {});  }
     { svelteHTML.createElement("p", { "class":`page-sub`,});
              
     }

     { svelteHTML.createElement("div", { "class":`profile-grid`,});
       { svelteHTML.createElement("aside", { "class":`profile-aside`,});
         { svelteHTML.createElement("section", { "class":`panel profile-card`,});
          if(user.avatarUrl){
             { svelteHTML.createElement("img", {      "class":`avatar avatar-lg avatar-img`,"src":user.avatarUrl,"alt":"",});}
          }else{
             { svelteHTML.createElement("span", {   "class":`avatar avatar-lg`,"aria-hidden":`true`,});
              user.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((s) => s[0]?.toUpperCase() ?? '')
                .join('') || '?';
             }
          }
           { svelteHTML.createElement("h2", { "class":`profile-name`,});user.name; }
           { svelteHTML.createElement("p", { "class":`page-sub`,});user.email; }
           { svelteHTML.createElement("div", { "class":`profile-meta`,});
             { svelteHTML.createElement("span", { "class":`badge badge-user`,});user.role; }
             { svelteHTML.createElement("span", { "class":`profile-since`,});
                formatDate(user.createdAt);
             }
           }

           { svelteHTML.createElement("div", { "class":`profile-upload`,});
             { const $$_input5 = svelteHTML.createElement("input", {         "type":`file`,"accept":`image/png,image/jpeg,image/gif,image/webp`,"hidden":true,"onchange":onFile,});inputRef = $$_input5;}
             { svelteHTML.createElement("button", {         "type":`button`,"class":`btn btn-primary`,"disabled":phase === 'uploading',"onclick":() => inputRef?.click(),});
              phase === 'uploading' ? 'Uploading…' : 'Change avatar';
             }
            if(selectedName){
               { svelteHTML.createElement("span", { "class":`upload-file`,});selectedName; }
            }
            if(message){
               { svelteHTML.createElement("p", { "class":`upload-error`,});message; }
            }
            if(phase === 'uploading'){
               { svelteHTML.createElement("div", {           "class":`progress`,"role":`progressbar`,"aria-valuenow":progress,"aria-valuemin":0,"aria-valuemax":100,});
                 { svelteHTML.createElement("div", {  "class":`progress-bar`,});__sveltets_2_ensureType(String, Number, `${progress}%`); }
               }
            }
            if(phase === 'done'){
               { svelteHTML.createElement("p", { "class":`upload-done`,});  }
            }
           }
         }
       }

       { svelteHTML.createElement("div", { "class":`profile-forms`,});
         { svelteHTML.createElement("section", { "class":`panel`,});
           { svelteHTML.createElement("h2", {});  }
           { svelteHTML.createElement("form", {  "onsubmit":submitInfo,"novalidate":true,});
             { const $$_dleiF5C = __sveltets_2_ensureComponent(Field); new $$_dleiF5C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`name`,"label":`Name`,"error":info.errors.name,}});
               { svelteHTML.createElement("input", {             "id":`name`,"type":`text`,"name":`name`,"autocomplete":`name`,"bind:value":info.name,"onchange":() => info.clearErrors('name'),});/*Ωignore_startΩ*/() => info.name = __sveltets_2_any(null);/*Ωignore_endΩ*/}
             Field}
             { const $$_dleiF5C = __sveltets_2_ensureComponent(Field); new $$_dleiF5C({ target: __sveltets_2_any(), props: {     children:() => { return __sveltets_2_any(0); },"id":`email`,"label":`Email`,"error":info.errors.email,}});
               { svelteHTML.createElement("input", {             "id":`email`,"type":`email`,"name":`email`,"autocomplete":`email`,"bind:value":info.email,"onchange":() => info.clearErrors('email'),});/*Ωignore_startΩ*/() => info.email = __sveltets_2_any(null);/*Ωignore_endΩ*/}
             Field}
             { svelteHTML.createElement("button", {     "class":`btn btn-primary`,"type":`submit`,"disabled":info.processing,});
              info.processing ? 'Saving…' : 'Save changes';
             }
           }
         }

         { svelteHTML.createElement("section", { "class":`panel`,});
           { svelteHTML.createElement("h2", {});  }
           { svelteHTML.createElement("form", {  "onsubmit":submitPass,"novalidate":true,});
             { const $$_dleiF5C = __sveltets_2_ensureComponent(Field); new $$_dleiF5C({ target: __sveltets_2_any(), props: {       children:() => { return __sveltets_2_any(0); },"id":`currentPassword`,"label":`Current password`,"error":pass.errors.currentPassword,}});
               { svelteHTML.createElement("input", {             "id":`currentPassword`,"type":`password`,"name":`currentPassword`,"autocomplete":`current-password`,"bind:value":pass.currentPassword,"onchange":() => pass.clearErrors('currentPassword'),});/*Ωignore_startΩ*/() => pass.currentPassword = __sveltets_2_any(null);/*Ωignore_endΩ*/}
             Field}
             { const $$_dleiF5C = __sveltets_2_ensureComponent(Field); new $$_dleiF5C({ target: __sveltets_2_any(), props: {       children:() => { return __sveltets_2_any(0); },"id":`password`,"label":`New password`,"error":pass.errors.password,}});
               { svelteHTML.createElement("input", {             "id":`password`,"type":`password`,"name":`password`,"autocomplete":`new-password`,"bind:value":pass.password,"onchange":() => pass.clearErrors('password'),});/*Ωignore_startΩ*/() => pass.password = __sveltets_2_any(null);/*Ωignore_endΩ*/}
             Field}
             { const $$_dleiF5C = __sveltets_2_ensureComponent(Field); new $$_dleiF5C({ target: __sveltets_2_any(), props: {       children:() => { return __sveltets_2_any(0); },"id":`passwordConfirmation`,"label":`Confirm new password`,"error":pass.errors.passwordConfirmation,}});
               { svelteHTML.createElement("input", {             "id":`passwordConfirmation`,"type":`password`,"name":`passwordConfirmation`,"autocomplete":`new-password`,"bind:value":pass.passwordConfirmation,"onchange":() => pass.clearErrors('passwordConfirmation'),});/*Ωignore_startΩ*/() => pass.passwordConfirmation = __sveltets_2_any(null);/*Ωignore_endΩ*/}
             Field}
             { svelteHTML.createElement("button", {     "class":`btn btn-primary`,"type":`submit`,"disabled":pass.processing,});
              pass.processing ? 'Updating…' : 'Update password';
             }
           }
         }
       }
     }
   Layout}
}


};
return { props: {} as Record<string, never>, exports: {}, bindings: __sveltets_$$bindings(''), slots: {}, events: {} }}
const Profile__SvelteComponent_ = __sveltets_2_fn_component($$render());
/*Ωignore_startΩ*/type Profile__SvelteComponent_ = ReturnType<typeof Profile__SvelteComponent_>;
/*Ωignore_endΩ*/export default Profile__SvelteComponent_;