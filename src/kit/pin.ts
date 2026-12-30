export const key='cyvora.pinned.v1'
export function pinned(){
 try{const value=localStorage.getItem(key)||'';return /^[a-z0-9-]{1,70}$/.test(value)?value:''}catch{return ''}
}
