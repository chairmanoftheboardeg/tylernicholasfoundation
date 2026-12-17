// Set only the PUBLIC site key, never the secret. Turnstile must allow the TNF hostname.
export const LAUNCH_CONFIG=Object.freeze({
 endpoint:'https://agdrqqqxajuippcfzcza.supabase.co/functions/v1/tnf-public',
 publishableKey:'sb_publishable_Urm-4JzpUyIOPCZUDeigFQ_jPyBj9mt',
 turnstileSiteKey:'',
 analyticsEnabled:false
});
